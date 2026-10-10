import { Link } from 'react-router-dom';
import { Play, BookOpen, FileText, Check, Sparkles } from 'lucide-react';
import { useLearning } from '../features/learning/LearningProvider';
import { courseLessons, continueLesson, courseProgress } from '../lib/progress';
import { Badge, ButtonLink, EmptyState, GlassCard, PageHeading, ProgressMeter } from '../components/ui/Primitives';
import s from './Dashboard.module.css';

export default function Dashboard() {
  const d = useLearning();
  const base = d.demo ? '/demonstracao' : '/app';
  const course = d.courses[0];
  if (!course) return <EmptyState title="Seu próximo capítulo começa aqui." action={<ButtonLink to={`${base}/cursos`}>Explorar cursos</ButtonLink>}>Seus cursos vão aparecer neste espaço assim que estiverem disponíveis.</EmptyState>;
  const lessons = courseLessons(course.id,d.modules,d.lessons);
  const next = continueLesson(lessons,d.progress);
  const p = courseProgress(lessons,d.progress);
  const module = d.modules.find(m => m.id === next?.module_id);
  const name = d.profile?.display_name.split(' ')[0] || 'você';
  return <>
    <PageHeading eyebrow="SEU ESPAÇO DE CONSTRUÇÃO" title={<>Bom te ver por aqui, <em className={s.name}>{name}.</em></>}>Uma pequena etapa hoje já é um passo à frente.</PageHeading>
    <div className={s.topGrid}>
      <section className={s.continueCard}><div className={s.continueTop}><Badge neutral><BookOpen size={13} /> SUA JORNADA</Badge><span className={s.courseNumber}>01</span></div><h2>{course.title}<br /><em>{course.subtitle}</em></h2><p>Da primeira ideia à primeira versão.<br />Com calma, contexto e prática.</p><div className={s.lessonBox}><span><Play size={17} /> {p.count ? 'CONTINUE DE ONDE PAROU' : 'SEU PRIMEIRO PASSO'}</span><h3>{next?.title ?? 'Explore o curso'}</h3><p>{module ? `Módulo ${String(module.position).padStart(2,'0')} · ${module.title}` : 'Seu próximo passo está aqui'}</p>{next ? <ButtonLink to={`${base}/aula/${course.slug}/${next.id}`}><Play size={15} fill="currentColor" /> {p.count ? 'Continuar aula' : 'Começar minha jornada'}</ButtonLink> : <ButtonLink to={`${base}/cursos/${course.slug}`}>Ver curso</ButtonLink>}</div></section>
      <div className={s.sideCards}><GlassCard className={s.progressCard}><span className={s.eyebrow}>CADA PASSO CONTA</span><div className={s.bigProgress}>{p.percentage}<span>%</span></div><h2>{p.count === p.total && p.total > 0 ? 'Você chegou até aqui.' : 'Seu caminho está tomando forma.'}</h2><p>{p.count} de {p.total} aulas concluídas</p><ProgressMeter value={p.percentage} /><div className={s.steps} aria-hidden="true">{lessons.map(l => <span key={l.id} className={d.progress.some(q => q.lesson_id === l.id && q.completed) ? s.done : ''}>{d.progress.some(q => q.lesson_id === l.id && q.completed) && <Check size={10} />}</span>)}</div><Link to={`${base}/cursos/${course.slug}`}>Ver todos os módulos</Link></GlassCard><GlassCard className={s.supportCard}><span className={s.supportIcon}><FileText size={19} /></span><div><h3>Um apoio para construir.</h3><p>Prompts, guias e referências para ter por perto.</p><Link to={`${base}/biblioteca`}>Abrir minha biblioteca</Link></div></GlassCard></div>
    </div>
    <section className={s.nextSection}><div className={s.sectionHeader}><h2>Os próximos passos</h2><span>No seu ritmo.</span></div><div className={s.lessonList}>{lessons.slice(0,3).map((l,i) => <Link key={l.id} to={`${base}/aula/${course.slug}/${l.id}`} className={s.lessonRow}><span className={s.rowIndex}>{d.progress.some(p => p.lesson_id === l.id && p.completed) ? <Check size={16} /> : String(i+1).padStart(2,'0')}</span><div><h3>{l.title}</h3><span>Módulo 01 · {l.duration_minutes} min previstos</span></div><span className={s.playIcon}><Play size={14} /></span></Link>)}</div></section>
    <div className={s.note}><Sparkles size={18} /><p>Você não precisa construir tudo hoje. Só precisa saber qual é o próximo passo.</p><span>um recado da 911</span></div>
  </>;
}
