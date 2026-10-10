-- Run ONLY on alvhxdjqndpmlumlyxoy or its isolated local database.
-- All fixture writes are rolled back; no e-mails or real account registrations.
begin;
create temp table o911_test_ids(user_a uuid,user_b uuid,product_paid uuid,course_paid uuid,module_paid uuid,lesson_paid uuid,material_paid uuid,lesson_free uuid) on commit drop;
insert into o911_test_ids select gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),gen_random_uuid(),(select l.id from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where c.slug='do-zero-ao-sistema' and m.position=1 and l.position=2);
grant select on o911_test_ids to anon,authenticated;
insert into auth.users(id,email,raw_user_meta_data) select user_a,'fixture-a@operacao911.invalid','{"display_name":"Fixture A","role":"admin"}'::jsonb from o911_test_ids;
insert into auth.users(id,email,raw_user_meta_data) select user_b,'fixture-b@operacao911.invalid','{"display_name":"Fixture B"}'::jsonb from o911_test_ids;
insert into public.products(id,slug,title,kind,status) select product_paid,'o911-test-paid','Test paid course','course','published' from o911_test_ids;
insert into public.courses(id,product_id,slug,title,instructor_name,access_mode,status) select course_paid,product_paid,'o911-test-paid','Test paid course','Fixture','purchase','published' from o911_test_ids;
insert into public.course_modules(id,course_id,title,position) select module_paid,course_paid,'Paid module',1 from o911_test_ids;
insert into public.lessons(id,module_id,title,position) select lesson_paid,module_paid,'Paid lesson',1 from o911_test_ids;
insert into public.lesson_contents(lesson_id,body) select lesson_paid,'Private paid lesson content' from o911_test_ids;
insert into public.materials(id,course_id,title,kind,access_mode) select material_paid,course_paid,'Private paid material','prompt','course' from o911_test_ids;
insert into public.material_contents(material_id,body,filename) select material_paid,'Private paid material content','paid.md' from o911_test_ids;

set local role anon;
do $$ begin
  if (select count(*) from public.courses)<1 then raise exception 'FAIL anonymous catalog'; end if;
  if exists(select 1 from public.lesson_contents where lesson_id=(select lesson_paid from o911_test_ids)) then raise exception 'FAIL paid lesson leaked to anonymous'; end if;
  if exists(select 1 from public.material_contents where material_id=(select material_paid from o911_test_ids)) then raise exception 'FAIL paid material leaked to anonymous'; end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub',(select user_a::text from o911_test_ids),true);
set local role authenticated;
do $$ begin
  if public.current_user_is_admin() then raise exception 'FAIL user_metadata escalated privileges'; end if;
  if (select count(*) from public.profiles)<>1 then raise exception 'FAIL profile isolation'; end if;
  if public.current_user_has_course_access((select course_paid from o911_test_ids)) then raise exception 'FAIL paid access without entitlement'; end if;
  if exists(select 1 from public.lesson_contents where lesson_id=(select lesson_paid from o911_test_ids)) then raise exception 'FAIL paid content without entitlement'; end if;
  begin
    update public.courses set title='Unauthorized change' where slug='do-zero-ao-sistema';
    if found then raise exception 'FAIL student edited a course'; end if;
  end;
  begin
    insert into public.entitlements(user_id,product_id,source) select user_a,product_paid,'manual' from o911_test_ids;
    raise exception 'FAIL student granted own access';
  exception when insufficient_privilege then null; end;
  begin
    insert into private.user_roles(user_id,role) select user_a,'admin' from o911_test_ids;
    raise exception 'FAIL student granted admin role';
  exception when insufficient_privilege then null; end;
  insert into public.lesson_progress(user_id,lesson_id,completed,position_seconds) select user_a,lesson_free,true,6 from o911_test_ids;
  update public.lesson_progress set position_seconds=9 where user_id=(select user_a from o911_test_ids);
  if not found then raise exception 'FAIL own progress update'; end if;
  begin
    insert into public.lesson_progress(user_id,lesson_id) select user_b,lesson_free from o911_test_ids;
    raise exception 'FAIL cross-user progress insert';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.lesson_progress(user_id,lesson_id) select user_a,lesson_paid from o911_test_ids;
    raise exception 'FAIL locked course progress insert';
  exception when insufficient_privilege then null; end;
  update public.profiles set display_name='Fixture A updated' where id=(select user_a from o911_test_ids);
  if not found then raise exception 'FAIL own profile update'; end if;
end $$;
reset role;
insert into public.entitlements(user_id,product_id,source) select user_a,product_paid,'manual' from o911_test_ids;
set local role authenticated;
do $$ begin
  if not public.current_user_has_course_access((select course_paid from o911_test_ids)) then raise exception 'FAIL valid access entitlement'; end if;
  if (select count(*) from public.lesson_contents where lesson_id=(select lesson_paid from o911_test_ids))<>1 then raise exception 'FAIL entitled lesson visibility'; end if;
  if (select count(*) from public.material_contents where material_id=(select material_paid from o911_test_ids))<>1 then raise exception 'FAIL entitled material visibility'; end if;
end $$;
reset role;
update public.entitlements set expires_at=now()+interval '1 second', starts_at=now()-interval '1 day' where product_id=(select product_paid from o911_test_ids);
update public.entitlements set expires_at=now()-interval '1 second' where product_id=(select product_paid from o911_test_ids);
set local role authenticated;
do $$ begin if public.current_user_has_course_access((select course_paid from o911_test_ids)) then raise exception 'FAIL expired entitlement'; end if; end $$;
reset role;
update public.entitlements set expires_at=null,revoked_at=now() where product_id=(select product_paid from o911_test_ids);
set local role authenticated;
do $$ begin if public.current_user_has_course_access((select course_paid from o911_test_ids)) then raise exception 'FAIL revoked entitlement'; end if; end $$;
reset role;
select set_config('request.jwt.claim.sub',(select user_b::text from o911_test_ids),true);
set local role authenticated;
do $$ begin
  if exists(select 1 from public.lesson_progress where user_id=(select user_a from o911_test_ids)) then raise exception 'FAIL cross-user progress read'; end if;
  update public.lesson_progress set completed=false where user_id=(select user_a from o911_test_ids);
  if found then raise exception 'FAIL cross-user progress update'; end if;
  if public.current_user_has_course_access((select course_paid from o911_test_ids)) then raise exception 'FAIL entitlement transferred to another user'; end if;
end $$;
reset role;
insert into private.user_roles(user_id,role) select user_b,'admin' from o911_test_ids;
set local role authenticated;
do $$ begin
  if not public.current_user_is_admin() then raise exception 'FAIL explicit admin role'; end if;
  if (select count(*) from public.profiles)<2 then raise exception 'FAIL admin profile visibility'; end if;
  update public.courses set title='Authorized temporary edit' where id=(select course_paid from o911_test_ids);
  if not found then raise exception 'FAIL admin course edit'; end if;
end $$;
reset role;
select 'PASS: anonymous catalog, content gating, profile/progress isolation, denied escalation, valid/expired/revoked entitlements, admin edit; all fixtures rolled back' as result;
rollback;
