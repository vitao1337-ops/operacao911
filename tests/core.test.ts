import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateProjectConfig, PROJECT_URL } from '../src/lib/config';
import { continueLesson, courseLessons, courseProgress, safeNextPath } from '../src/lib/progress';
import { demoData } from '../src/data/demo';

test('conexão recusa projetos antigos, ausência de chave e chaves de servidor',()=>{
  assert.equal(validateProjectConfig('https://other.supabase.co','sb_publishable_example').ready,false);
  assert.equal(validateProjectConfig(PROJECT_URL,'sb_secret_example').ready,false);
  assert.equal(validateProjectConfig(PROJECT_URL,'').ready,false);
  assert.equal(validateProjectConfig(PROJECT_URL,'sb_publishable_example').ready,true);
});
test('redirecionamento após login não aceita destinos externos',()=>{
  for(const value of ['//evil.example','https://evil.example','/login','/app','/admin/else'])assert.equal(safeNextPath(value),'/app/inicio');
  assert.equal(safeNextPath('/app/perfil'),'/app/perfil');assert.equal(safeNextPath('/admin'),'/admin');
});
test('jornada ordena módulos e aulas sem alterar a fonte',()=>{
  const result=courseLessons(demoData.courses[0].id,[...demoData.modules].reverse(),[...demoData.lessons].reverse());
  assert.equal(result.length,12);assert.equal(result[0].title,'Uma ideia que resolve algo');assert.equal(result[11].title,'Preparar a primeira publicação');
});
test('progresso ignora duplicatas e aulas de outro curso',()=>{
  const lessons=demoData.lessons;const progress=[{lesson_id:lessons[0].id,completed:true,position_seconds:0,updated_at:'2026-10-08'},{lesson_id:lessons[0].id,completed:true,position_seconds:0,updated_at:'2026-10-08'},{lesson_id:'other',completed:true,position_seconds:0,updated_at:'2026-10-08'}];
  assert.deepEqual(courseProgress(lessons,progress),{count:1,total:12,percentage:8});assert.deepEqual(courseProgress([],progress),{count:0,total:0,percentage:0});
});
test('continuar prioriza última aula incompleta e avança após conclusão',()=>{
  const lessons=demoData.lessons;const seen={lesson_id:lessons[2].id,completed:false,position_seconds:9,updated_at:'2026-10-08T10:00:00Z'};
  assert.equal(continueLesson(lessons,[seen])?.id,lessons[2].id);
  assert.equal(continueLesson(lessons,[{...seen,lesson_id:lessons[0].id,completed:true}])?.id,lessons[1].id);
});
