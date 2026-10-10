import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Check, Play, BookOpen, FileText, PencilLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLearning } from '../features/learning/LearningProvider';
import { courseLessons, courseProgress } from '../lib/progress';
import type { LessonContent } from '../lib/types';
import { Button, ButtonLink, EmptyState, LoadingState, Notice, ProgressMeter } from '../components/ui/Primitives';
import { ModuleList } from '../components/ModuleList';
import s from './Classroom.module.css';

export default function ClassroomRoute() { const { slug,lessonId }=useParams(); return <Classroom key={`${slug}:${lessonId}`} />; }

function Classroom() {
  const { slug,lessonId } = useParams();
  const d = useLearning();
  const navigate = useNavigate();
  const [content,setContent] = useState<LessonContent | null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [tab,setTab] = useState<'lesson'|'materials'|'notes'>('lesson');
  const [note,setNote] = useState(() => d.notes[lessonId ?? ''] ?? '');
  const [noteSaved,setNoteSaved] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const position = useRef(0);
  const initialProgress = useRef(d.progress.find(p=>p.lesson_id===lessonId));
  const base = d.demo ? '/demonstracao' : '/app';
  const course = d.courses.find(c => c.slug === slug);
  const lessons = course ? courseLessons(course.id,d.modules,d.lessons) : [];
  const lesson = lessons.find(l => l.id === lessonId);
  const module = d.modules.find(m => m.id === lesson?.module_id);
  const index = lessons.findIndex(l => l.id === lessonId);
  const completed = d.progress.some(p => p.lesson_id === lessonId && p.completed);
  const p = courseProgress(lessons,d.progress);
  const getContent = d.getLessonContent;
  const saveProgress = d.setProgress;
  const validLessonId=lesson?.id;
  useEffect(() => {
    let alive = true;
    if (!validLessonId) return;
    void getContent(validLessonId).then(async c => { if (alive) { setContent(c); if(c)await saveProgress(validLessonId,initialProgress.current?.completed??false,initialProgress.current?.position_seconds??0); } }).catch(e => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive=false; };
  }, [validLessonId,getContent,saveProgress]);
  if (!course || !lesson) return <EmptyState title="Esta aula não está disponível." action={<ButtonLink to={`${base}/cursos`}>Ver cursos</ButtonLink>}>Escolha uma aula pela página do curso.</EmptyState>;
  async function saveResume(e: SyntheticEvent<HTMLVideoElement>) {
    const at = e.currentTarget.currentTime;
    if (!content || Math.abs(at-position.current)<3) return;
    position.current=at;
    try { await d.setProgress(lesson!.id,completed,at); } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar seu progresso.'); }
  }
  async function toggleCompleted() {
    setBusy(true); setError('');
    try { await d.setProgress(lesson!.id,!completed,video.current?.currentTime ?? position.current); }
    catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar seu progresso.'); }
    finally { setBusy(false); }
  }
  function saveNotes() {
    try { d.saveNote(lesson!.id,note); setNoteSaved(true); }
    catch(e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar sua anotação.'); }
  }
  return <>
    <div className={s.breadcrumb}><Link to={`${base}/cursos/${course.slug}`}>{course.title}</Link><span>/</span><span>Sala de aula</span></div>
    <div className={s.workspace}><div className={s.lessonArea}>
      <section className={s.player} aria-label="Player da aula">
        {loading ? <LoadingState /> : content?.video_url ? <video ref={video} controls playsInline preload="metadata" key={lessonId} onLoadedMetadata={e => { const saved = d.progress.find(p => p.lesson_id===lessonId)?.position_seconds ?? 0; if (saved>0 && saved<e.currentTarget.duration-1) { e.currentTarget.currentTime=saved; position.current=saved; } }} onPause={e => { void saveResume(e); }} onEnded={e => { void saveResume(e); }} onError={() => setError('Não conseguimos carregar este vídeo. Você pode acompanhar o resumo abaixo.')}><source src={content.video_url} type="video/mp4" /><track kind="captions" src="/demo/legendas.vtt" srcLang="pt" label="Português" default />Seu navegador não oferece suporte a vídeo.</video> : <div className={s.playerPlaceholder}><span className={s.playerBrand}>NINE ONE ONE <span>·</span> SALA DE AULA</span><span className={s.playMark}><Play size={26} /></span><h2>{content ? lesson.title : 'Acesso ainda não liberado'}</h2><p>{content ? 'A gravação desta aula ainda está em produção. Enquanto isso, explore o roteiro demonstrativo abaixo.' : 'Esta aula precisa de um acesso válido ao curso. Volte ao catálogo para conferir os cursos disponíveis.'}</p><span className={s.playerLabel}>{course.is_demo ? 'CONTEÚDO DEMONSTRATIVO' : course.title}</span></div>}
      </section>
      <div className={s.lessonHeading}><div><span>MÓDULO {String(module?.position??1).padStart(2,'0')} · AULA {String(lesson.position).padStart(2,'0')}</span><h1>{lesson.title}</h1></div>{content && <Button variant={completed ? 'secondary' : 'primary'} disabled={busy} onClick={() => { void toggleCompleted(); }}><Check size={17} />{busy ? 'Salvando…' : completed ? 'Aula concluída' : 'Marcar como concluída'}</Button>}</div>
      {error && <Notice error>{error}</Notice>}
      <div className={s.tabs} role="tablist" aria-label="Conteúdo complementar">{([{key:'lesson',label:'Sobre a aula',icon:BookOpen},{key:'materials',label:'Materiais',icon:FileText},{key:'notes',label:'Meu caderno',icon:PencilLine}] as const).map(({key,label,icon:Icon}) => <button key={key} id={`tab-${key}`} type="button" role="tab" aria-selected={tab===key} aria-controls={`panel-${key}`} tabIndex={tab===key ? 0 : -1} className={tab===key ? s.tabActive : ''} onClick={() => setTab(key)} onKeyDown={e => { const keys=['lesson','materials','notes'] as const; const at=keys.indexOf(key); if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=keys[(at+(e.key==='ArrowRight'?1:2))%3];setTab(next);document.getElementById(`tab-${next}`)?.focus();}}}><Icon size={16} />{label}</button>)}</div>
      <section id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className={s.tabContent}>
        {tab==='lesson' && <><h2>Uma pequena ação para hoje.</h2>{loading ? <LoadingState /> : content ? <div className={s.bodyText}>{content.body.split('\n\n').map((paragraph,i) => <p key={i}>{paragraph}</p>)}</div> : <p>O conteúdo desta aula aparece quando seu acesso ao curso estiver liberado.</p>}</>}
        {tab==='materials' && <><h2>Referências para esta etapa.</h2><p>Abra a biblioteca para consultar, copiar ou baixar os materiais do curso.</p><ButtonLink to={`${base}/biblioteca`} variant="secondary"><FileText size={16} /> Abrir biblioteca</ButtonLink></>}
        {tab==='notes' && <><h2>O que você quer guardar?</h2><p>Seu caderno é pessoal. Estas anotações ficam apenas neste navegador, não são sincronizadas com outros dispositivos.</p><label className={s.noteLabel} htmlFor="lesson-note">Minhas anotações<textarea id="lesson-note" value={note} maxLength={10000} onChange={e=>{setNote(e.target.value);setNoteSaved(false);}} placeholder="Uma ideia, uma dúvida ou seu próximo passo…" /></label><Button variant="secondary" onClick={saveNotes}>Salvar anotação</Button>{noteSaved && <Notice>Anotação salva neste navegador.</Notice>}</>}
      </section>
      <div className={s.lessonNavigation}><Button variant="ghost" disabled={index<=0} onClick={() => navigate(`${base}/aula/${course.slug}/${lessons[index-1].id}`)}><ChevronLeft size={17} /> Aula anterior</Button>{index<lessons.length-1 ? <Button variant="secondary" onClick={() => navigate(`${base}/aula/${course.slug}/${lessons[index+1].id}`)}>Próxima aula <ChevronRight size={17} /></Button> : <ButtonLink to={`${base}/cursos/${course.slug}`} variant="secondary">Voltar à jornada</ButtonLink>}</div>
    </div><aside className={s.curriculum}><div className={s.curriculumHead}><span>SUA JORNADA</span><h2>{course.title}</h2><div><span>{p.count} de {p.total} aulas</span><span>{p.percentage}%</span></div><ProgressMeter value={p.percentage} /></div><ModuleList compact modules={d.modules.filter(m=>m.course_id===course.id)} lessons={lessons} progress={d.progress} lessonBase={`${base}/aula/${course.slug}`} current={lesson.id} /></aside></div>
  </>;
}
