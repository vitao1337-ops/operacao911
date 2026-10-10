import { useState } from 'react';
import { Search, BookOpen } from 'lucide-react';
import { useLearning } from '../features/learning/LearningProvider';
import { CourseCard } from '../components/CourseCard';
import { EmptyState, PageHeading } from '../components/ui/Primitives';
import { courseLessons, courseProgress } from '../lib/progress';
import s from './Catalog.module.css';

export default function Catalog() {
  const d = useLearning();
  const [query,setQuery] = useState('');
  const base = d.demo ? '/demonstracao' : '/app';
  const courses = d.courses.filter(c => `${c.title} ${c.subtitle}`.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')));
  return <><PageHeading eyebrow="APRENDA. EXPERIMENTE. CONSTRUA." title={<>Sua próxima <em className={s.editorial}>construção.</em></>}>Escolha um caminho e transforme a curiosidade em prática.</PageHeading><div className={s.toolbar}><span>{d.courses.length} {d.courses.length === 1 ? 'curso disponível' : 'cursos disponíveis'}</span><label className={s.search}><Search size={18} /><input aria-label="Buscar cursos" value={query} onChange={e => setQuery(e.target.value)} placeholder="O que você quer aprender?" /></label></div>{courses.length ? <div className={s.grid}>{courses.map(c => { const lessons = courseLessons(c.id,d.modules,d.lessons); return <CourseCard key={c.id} course={c} to={`${base}/cursos/${c.slug}`} progress={courseProgress(lessons,d.progress).percentage} lessonCount={lessons.length} />; })}<aside className={s.note}><BookOpen size={24} /><h2>Uma jornada,<br /><em>no seu ritmo.</em></h2><p>Os módulos têm uma sequência para ajudar você a começar. Volte às aulas e aos materiais sempre que precisar.</p><span>A melhor primeira versão é a que você consegue começar.</span></aside></div> : <EmptyState title="Nenhum curso encontrado.">Tente buscar por “sistema” ou limpe a busca para ver os cursos disponíveis.</EmptyState>}</>;
}
