import { useParams, Link } from 'react-router-dom';
import { BookOpen, Clock3, Layers, Play, FolderOpen } from 'lucide-react';
import { useLearning } from '../features/learning/LearningProvider';
import { courseLessons, courseProgress, continueLesson } from '../lib/progress';
import { Badge, ButtonLink, EmptyState, GlassCard, ProgressMeter } from '../components/ui/Primitives';
import { ModuleList } from '../components/ModuleList';
import s from './CourseDetail.module.css';

export default function CourseDetail() {
  const { slug } = useParams();
  const d = useLearning();
  const base = d.demo ? '/demonstracao' : '/app';
  const course = d.courses.find(c => c.slug === slug);
  if (!course) return <EmptyState title="Esse curso não está disponível." action={<ButtonLink to={`${base}/cursos`}>Ver cursos</ButtonLink>}>Confira o endereço ou escolha um curso no catálogo.</EmptyState>;
  const modules = d.modules.filter(m => m.course_id === course.id);
  const lessons = courseLessons(course.id,d.modules,d.lessons);
  const p = courseProgress(lessons,d.progress);
  const next = continueLesson(lessons,d.progress);
  return <><Link to={`${base}/cursos`} className={s.back}>Todos os cursos</Link><header className={s.hero}><div><div className={s.badges}><Badge>{course.level}</Badge>{course.is_demo && <Badge neutral>Conteúdo demonstrativo</Badge>}</div><h1>{course.title}<br /><em>{course.subtitle}</em></h1><p>{course.description}</p><div className={s.meta}><span><Layers size={16} /> {modules.length} módulos</span><span><BookOpen size={16} /> {lessons.length} aulas</span><span><Clock3 size={16} /> {Math.floor(course.duration_minutes/60)}h {course.duration_minutes%60}min previstos</span></div><div className={s.instructor}><span className={s.avatar}>VM</span><div><strong>{course.instructor_name}</strong><span>{course.instructor_role}</span></div></div></div><div className={s.heroNote}><span>SEU CADERNO DE CONSTRUÇÃO</span><h2>De “será que<br />eu consigo?”<br /><em>para “eu fiz”.</em></h2><p>Uma primeira versão.<br />Uma conquista sua.</p></div></header><div className={s.content}><section><div className={s.sectionHead}><h2>Seu caminho, etapa por etapa.</h2><span>{modules.length} módulos</span></div><ModuleList modules={modules} lessons={lessons} progress={d.progress} lessonBase={`${base}/aula/${course.slug}`} /><div className={s.demoNotice}>{course.is_demo && 'Aulas e materiais demonstrativos para explorar a experiência. As gravações finais ainda estão em produção.'}</div></section><aside><GlassCard className={s.enrollment}><span className={s.eyebrow}>ESTE É O SEU PRÓXIMO PASSO</span><h2>{p.count ? 'Continue a construção.' : 'Comece pela primeira ideia.'}</h2><p>{p.count} de {p.total} aulas concluídas</p><ProgressMeter value={p.percentage} />{next && <ButtonLink to={`${base}/aula/${course.slug}/${next.id}`}><Play size={16} /> {p.count ? 'Continuar aprendendo' : 'Entrar na sala de aula'}</ButtonLink>}<div className={s.includes}><span><BookOpen size={16} /> Aulas organizadas por módulos</span><span><FolderOpen size={16} /> {d.materials.filter(m => m.course_id===course.id).length} materiais complementares</span><span><Layers size={16} /> Progresso salvo a cada etapa</span></div><Link to={`${base}/biblioteca`}>Explorar os materiais deste curso</Link></GlassCard></aside></div></>;
}
