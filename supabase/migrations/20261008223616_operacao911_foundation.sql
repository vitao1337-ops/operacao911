-- Operação911 only. Remote application target: alvhxdjqndpmlumlyxoy.
-- Roles never come from user_metadata or a browser-managed profile.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  bio text not null default '' check (char_length(bio) <= 600),
  goal text not null default '' check (char_length(goal) <= 600),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table private.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','editor')),
  created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  title text not null check (char_length(title) between 1 and 180),
  kind text not null default 'course' check (kind in ('course','collection','membership')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.courses (
  id uuid primary key default gen_random_uuid(), product_id uuid not null unique references public.products(id) on delete restrict,
  slug text not null unique, title text not null check (char_length(title) between 1 and 180),
  subtitle text not null default '' check (char_length(subtitle) <= 180),
  description text not null default '' check (char_length(description) <= 4000),
  level text not null default 'Comece do zero', duration_minutes integer not null default 0 check (duration_minutes between 0 and 20000),
  cover_tone text not null default 'lavender', instructor_name text not null, instructor_role text not null default '',
  access_mode text not null default 'purchase' check (access_mode in ('free','purchase')),
  is_demo boolean not null default false, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.course_modules (
  id uuid primary key default gen_random_uuid(), course_id uuid not null references public.courses(id) on delete cascade,
  title text not null, description text not null default '', position integer not null check (position > 0),
  unique(course_id,position)
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(), module_id uuid not null references public.course_modules(id) on delete cascade,
  title text not null, duration_minutes integer not null default 0 check (duration_minutes between 0 and 600),
  position integer not null check (position > 0), is_preview boolean not null default false,
  unique(module_id,position)
);
-- Sensitive lesson content is separate from public curriculum metadata.
create table public.lesson_contents (
  lesson_id uuid primary key references public.lessons(id) on delete cascade,
  body text not null default '', video_url text check (video_url is null or video_url like 'https://%' or video_url like '/demo/%'),
  updated_at timestamptz not null default now()
);
create table public.materials (
  id uuid primary key default gen_random_uuid(), course_id uuid references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null, description text not null default '', kind text not null check (kind in ('prompt','guide','checklist')),
  tag text not null default '', access_mode text not null default 'course' check (access_mode in ('public','course')),
  is_demo boolean not null default false, check (access_mode='public' or course_id is not null)
);
create index materials_course_idx on public.materials(course_id);
create index materials_lesson_idx on public.materials(lesson_id);
create table public.material_contents (
  material_id uuid primary key references public.materials(id) on delete cascade,
  body text not null, filename text not null check (filename ~ '^[a-zA-Z0-9_.-]+$')
);
create table public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false, position_seconds integer not null default 0 check (position_seconds between 0 and 21600),
  updated_at timestamptz not null default now(), primary key(user_id,lesson_id)
);
create index lesson_progress_lesson_idx on public.lesson_progress(lesson_id);
create table public.purchases (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete restrict,
  provider text not null check (provider in ('kiwify','manual')), provider_purchase_id text not null,
  status text not null check (status in ('pending','paid','refunded','chargeback','cancelled')),
  amount_cents integer not null check (amount_cents >= 0), currency text not null default 'BRL',
  purchased_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(provider,provider_purchase_id)
);
create index purchases_user_idx on public.purchases(user_id);
create table public.purchase_items (
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  amount_cents integer not null check (amount_cents >= 0), primary key(purchase_id,product_id)
);
create index purchase_items_product_idx on public.purchase_items(product_id);
create table public.entitlements (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  purchase_id uuid references public.purchases(id) on delete restrict,
  source text not null check (source in ('purchase','manual','subscription')),
  starts_at timestamptz not null default now(), expires_at timestamptz, revoked_at timestamptz,
  created_at timestamptz not null default now(), check (expires_at is null or expires_at>starts_at)
);
create index entitlements_access_idx on public.entitlements(user_id,product_id) where revoked_at is null;
create index entitlements_product_idx on public.entitlements(product_id);
create index entitlements_purchase_idx on public.entitlements(purchase_id);
-- Future recurrence model only: no billing jobs or active integration.
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  provider_subscription_id text unique,
  status text not null check (status in ('pending','active','past_due','cancelled','expired')),
  current_period_end timestamptz, created_at timestamptz not null default now()
);
create index subscriptions_user_idx on public.subscriptions(user_id);
create index subscriptions_product_idx on public.subscriptions(product_id);
create table private.payment_events (
  id uuid primary key default gen_random_uuid(), provider text not null, provider_event_id text not null,
  payload jsonb not null, verified_at timestamptz not null, processed_at timestamptz,
  created_at timestamptz not null default now(), unique(provider,provider_event_id)
);

create function private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and exists(select 1 from private.user_roles where user_id=(select auth.uid()) and role='admin');
$$;
create function public.current_user_is_admin() returns boolean language sql stable security invoker set search_path='' as $$ select private.is_admin(); $$;
create function private.can_access_course(course_uuid uuid) returns boolean language sql stable security definer set search_path='' as $$
  select private.is_admin() or ((select auth.uid()) is not null and exists(
    select 1 from public.courses c join public.products p on p.id=c.product_id
    where c.id=course_uuid and c.status='published' and p.status='published' and (
      c.access_mode='free' or exists(select 1 from public.entitlements e
        where e.user_id=(select auth.uid()) and e.product_id=c.product_id and e.revoked_at is null
        and e.starts_at<=now() and (e.expires_at is null or e.expires_at>now())
        and (e.purchase_id is null or exists(select 1 from public.purchases pu where pu.id=e.purchase_id and pu.status='paid'))
      )
    )
  ));
$$;
create function public.current_user_has_course_access(course_uuid uuid) returns boolean language sql stable security invoker set search_path='' as $$ select private.can_access_course(course_uuid); $$;
create function private.can_access_lesson(lesson_uuid uuid) returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and exists(select 1 from public.lessons l join public.course_modules m on m.id=l.module_id where l.id=lesson_uuid and private.can_access_course(m.course_id));
$$;
create function private.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,display_name) values(new.id,left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),'Estudante'),80));
  return new;
end;
$$;
create trigger operacao911_profile_after_signup after insert on auth.users for each row execute function private.handle_new_user();
create function private.touch_updated_at() returns trigger language plpgsql security invoker set search_path='' as $$ begin new.updated_at=now(); return new; end; $$;
create trigger profiles_updated before update on public.profiles for each row execute function private.touch_updated_at();
create trigger courses_updated before update on public.courses for each row execute function private.touch_updated_at();
create trigger products_updated before update on public.products for each row execute function private.touch_updated_at();
create trigger purchases_updated before update on public.purchases for each row execute function private.touch_updated_at();
create trigger progress_updated before insert or update on public.lesson_progress for each row execute function private.touch_updated_at();

-- Explicitly remove automatic PUBLIC function execution.
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin() to anon,authenticated;
grant execute on function private.can_access_course(uuid),private.can_access_lesson(uuid) to authenticated;
revoke all on function public.current_user_is_admin(),public.current_user_has_course_access(uuid) from public,anon;
grant execute on function public.current_user_is_admin(),public.current_user_has_course_access(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table private.user_roles enable row level security;
alter table public.products enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_contents enable row level security;
alter table public.materials enable row level security;
alter table public.material_contents enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.entitlements enable row level security;
alter table public.subscriptions enable row level security;
alter table private.payment_events enable row level security;

create policy profiles_read on public.profiles for select to authenticated using(id=(select auth.uid()) or (select private.is_admin()));
create policy profiles_edit_self on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy products_public on public.products for select to anon,authenticated using(status='published' or (select private.is_admin()));
create policy products_admin on public.products for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy courses_public on public.courses for select to anon,authenticated using(status='published' or (select private.is_admin()));
create policy courses_admin on public.courses for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy modules_public on public.course_modules for select to anon,authenticated using(exists(select 1 from public.courses c where c.id=course_id));
create policy modules_admin on public.course_modules for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy lessons_public on public.lessons for select to anon,authenticated using(exists(select 1 from public.course_modules m where m.id=module_id));
create policy lessons_admin on public.lessons for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy lesson_content_learner on public.lesson_contents for select to authenticated using(private.can_access_lesson(lesson_id));
create policy lesson_content_preview on public.lesson_contents for select to anon,authenticated using(exists(select 1 from public.lessons l join public.course_modules m on m.id=l.module_id join public.courses c on c.id=m.course_id where l.id=lesson_id and l.is_preview and c.status='published'));
create policy lesson_content_admin on public.lesson_contents for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy materials_visible on public.materials for select to anon,authenticated using((course_id is null and access_mode='public') or exists(select 1 from public.courses c where c.id=course_id));
create policy materials_admin on public.materials for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy material_content_public on public.material_contents for select to anon,authenticated using(exists(select 1 from public.materials m where m.id=material_id and m.access_mode='public'));
create policy material_content_learner on public.material_contents for select to authenticated using(exists(select 1 from public.materials m where m.id=material_id and private.can_access_course(m.course_id)));
create policy material_content_admin on public.material_contents for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy progress_read on public.lesson_progress for select to authenticated using(user_id=(select auth.uid()));
create policy progress_insert on public.lesson_progress for insert to authenticated with check(user_id=(select auth.uid()) and private.can_access_lesson(lesson_id));
create policy progress_update on public.lesson_progress for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and private.can_access_lesson(lesson_id));
create policy purchases_read on public.purchases for select to authenticated using(user_id=(select auth.uid()) or (select private.is_admin()));
create policy purchase_items_read on public.purchase_items for select to authenticated using(exists(select 1 from public.purchases p where p.id=purchase_id));
create policy entitlements_read on public.entitlements for select to authenticated using(user_id=(select auth.uid()) or (select private.is_admin()));
create policy subscriptions_read on public.subscriptions for select to authenticated using(user_id=(select auth.uid()) or (select private.is_admin()));

revoke all on all tables in schema private from anon,authenticated;
revoke all on public.profiles,public.products,public.courses,public.course_modules,public.lessons,public.lesson_contents,public.materials,public.material_contents,public.lesson_progress,public.purchases,public.purchase_items,public.entitlements,public.subscriptions from anon,authenticated;
grant select on public.products,public.courses,public.course_modules,public.lessons,public.lesson_contents,public.materials,public.material_contents to anon,authenticated;
grant insert,update,delete on public.products,public.courses,public.course_modules,public.lessons,public.lesson_contents,public.materials,public.material_contents to authenticated;
grant select on public.profiles,public.lesson_progress,public.purchases,public.purchase_items,public.entitlements,public.subscriptions to authenticated;
grant update(display_name,bio,goal) on public.profiles to authenticated;
grant insert,update on public.lesson_progress to authenticated;
grant all on all tables in schema private to service_role;
grant all on public.profiles,public.products,public.courses,public.course_modules,public.lessons,public.lesson_contents,public.materials,public.material_contents,public.lesson_progress,public.purchases,public.purchase_items,public.entitlements,public.subscriptions to service_role;
notify pgrst, 'reload schema';
