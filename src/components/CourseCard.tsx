import { Link } from 'react-router-dom';
import { BookOpen, Clock3, Play } from 'lucide-react';
import type { Course } from '../lib/types';
import { Badge, ProgressMeter } from './ui/Primitives';
import s from './CourseCard.module.css';

export function CourseCard({ course, to, progress, lessonCount }: { course: Course; to: string; progress?: number; lessonCount: number }) {
  return <article className={s.card}><Link to={to} className={s.cover} aria-label={`Conhecer ${course.title}`}><span className={s.coverBrand}>NINE ONE ONE <span>CURSO 01</span></span><span className={s.coverTitle}>{course.title === 'Do Zero ao Sistema' ? <>Do zero<br />ao <em>sistema.</em></> : course.title}</span><span className={s.coverFooter}>uma ideia de cada vez <span className={s.coverPlay}><Play size={17} fill="currentColor" /></span></span><span className={s.coverNumber} aria-hidden="true">01</span></Link><div className={s.body}><Badge>{course.is_demo ? 'Curso demonstrativo' : course.level}</Badge><h2><Link to={to}>{course.title}</Link></h2><p>{course.subtitle}</p><div className={s.meta}><span><BookOpen size={15} /> {lessonCount} aulas</span><span><Clock3 size={15} /> {Math.floor(course.duration_minutes/60)}h {course.duration_minutes%60}min previstos</span></div>{progress !== undefined && <div className={s.progress}><div><span>Seu progresso</span><span>{progress}%</span></div><ProgressMeter value={progress} /></div>}<Link to={to} className={s.link}>Explorar o curso</Link></div></article>;
}
