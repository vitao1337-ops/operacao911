import { Link } from 'react-router-dom';
import { Check, ChevronDown, Play } from 'lucide-react';
import type { CourseModule, Lesson, Progress } from '../lib/types';
import s from './ModuleList.module.css';

export function ModuleList({ modules, lessons, progress, lessonBase, current, compact = false }: { modules: CourseModule[]; lessons: Lesson[]; progress: Progress[]; lessonBase: string; current?: string; compact?: boolean }) {
  return <div className={`${s.list} ${compact ? s.compact : ''}`}>{[...modules].sort((a,b) => a.position-b.position).map((m,i) => {
    const moduleLessons = lessons.filter(l => l.module_id === m.id).sort((a,b) => a.position-b.position);
    const completed = moduleLessons.filter(l => progress.some(p => p.lesson_id === l.id && p.completed)).length;
    return <details key={m.id} open={current ? moduleLessons.some(l => l.id === current) : i===0} className={s.module}><summary><span className={s.number}>{String(m.position).padStart(2,'0')}</span><div><h3>{m.title}</h3><span>{moduleLessons.length} aulas · {completed}/{moduleLessons.length} concluídas</span></div><ChevronDown size={17} /></summary>{!compact && <p className={s.description}>{m.description}</p>}<div className={s.lessons}>{moduleLessons.map(l => { const done = progress.some(p => p.lesson_id === l.id && p.completed); return <Link key={l.id} to={`${lessonBase}/${l.id}`} className={`${s.lesson} ${current === l.id ? s.current : ''}`} aria-current={current === l.id ? 'page' : undefined}><span className={`${s.lessonIcon} ${done ? s.done : ''}`}>{done ? <Check size={14} /> : <Play size={12} />}</span><span className={s.lessonTitle}>{l.title}</span><span className={s.duration}>{l.duration_minutes} min</span></Link>; })}</div></details>;
  })}</div>;
}
