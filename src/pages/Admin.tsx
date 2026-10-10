import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ShieldCheck, PencilLine, Save } from 'lucide-react';
import { Brand } from '../components/Brand';
import { Badge, Button, GlassCard, LoadingState, Notice, PageHeading } from '../components/ui/Primitives';
import { supabase } from '../lib/supabase';
import type { Course } from '../lib/types';
import s from './Admin.module.css';

export default function Admin() {
  const [courses,setCourses] = useState<Course[]>([]);
  const [counts,setCounts] = useState({students:0,lessons:0});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [editing,setEditing] = useState<Course | null>(null);
  const [busy,setBusy] = useState(false);
  const [success,setSuccess] = useState('');
  const load = useCallback(async () => {
    if(!supabase) return;
    try {
      const [c,p,l] = await Promise.all([supabase.from('courses').select('*').order('created_at'),supabase.from('profiles').select('id',{count:'exact',head:true}),supabase.from('lessons').select('id',{count:'exact',head:true})]);
      if(c.error||p.error||l.error)throw new Error('Não conseguimos carregar a administração. Confira sua permissão e tente novamente.');
      setCourses(c.data as Course[]);setCounts({students:p.count??0,lessons:l.count??0});setError('');
    }catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar a administração.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{let mounted=true;queueMicrotask(()=>{if(mounted)void load();});return()=>{mounted=false;};},[load]);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();if(!editing||!supabase)return;const form=new FormData(e.currentTarget);setBusy(true);setError('');setSuccess('');
    const changes={title:String(form.get('title')).trim(),subtitle:String(form.get('subtitle')).trim(),description:String(form.get('description')).trim(),status:String(form.get('status'))};
    try{const{error:err}=await supabase.from('courses').update(changes).eq('id',editing.id).select('id').single();if(err)throw new Error('Não foi possível salvar. Confira os campos e sua permissão.');await load();setEditing(null);setSuccess('Curso atualizado. A área do aluno usa a versão publicada.');}
    catch(e){setError(e instanceof Error?e.message:'Não foi possível salvar o curso.');}finally{setBusy(false);}
  }
  return <div className={s.page}><header className={s.header}><Brand/><Badge><ShieldCheck size={14}/> Administração</Badge><Link to="/app/inicio">Voltar ao meu espaço</Link></header><main className={s.main}><PageHeading eyebrow="NINE ONE ONE · BASTIDORES" title="Cuidar da jornada também é construir.">Organize seus cursos e acompanhe a estrutura da plataforma.</PageHeading>{loading?<LoadingState/>:<>{error&&<Notice error>{error}</Notice>}{success&&<Notice>{success}</Notice>}{!error&&<><div className={s.stats}><GlassCard><BookOpen size={20}/><strong>{courses.length}</strong><span>Cursos cadastrados</span></GlassCard><GlassCard><Users size={20}/><strong>{counts.students}</strong><span>Perfis de alunos</span></GlassCard><GlassCard><PencilLine size={20}/><strong>{counts.lessons}</strong><span>Aulas estruturadas</span></GlassCard></div><section className={s.courses}><h2>Cursos da plataforma</h2><div className={s.courseList}>{courses.map(c=><GlassCard key={c.id} className={s.courseRow}><div><Badge neutral>{c.status==='published'?'Publicado':c.status==='draft'?'Rascunho':'Arquivado'}</Badge><h3>{c.title}</h3><p>{c.subtitle}{c.is_demo?' · Conteúdo demonstrativo':''}</p></div><Button variant="secondary" onClick={()=>{setEditing(c);setSuccess('');}}>Editar curso</Button></GlassCard>)}</div></section></>}{error&&<Button onClick={()=>{void load();}}>Tentar novamente</Button>}</>}
    {editing&&<GlassCard className={s.editor}><div className={s.editorHeading}><h2>Editar {editing.title}</h2><Button variant="ghost" onClick={()=>setEditing(null)}>Cancelar</Button></div><form onSubmit={save} key={editing.id}><label>Título<input name="title" required maxLength={180} defaultValue={editing.title}/></label><label>Subtítulo<input name="subtitle" maxLength={180} defaultValue={editing.subtitle}/></label><label>Descrição<textarea name="description" maxLength={4000} defaultValue={editing.description}/></label><label>Disponibilidade<select name="status" defaultValue={editing.status}><option value="draft">Rascunho · oculto no catálogo</option><option value="published">Publicado · visível no catálogo</option><option value="archived">Arquivado · oculto no catálogo</option></select></label><Button type="submit" disabled={busy}><Save size={16}/>{busy?'Salvando…':'Salvar curso'}</Button></form></GlassCard>}
    <GlassCard className={s.commercial}><h2>O próximo capítulo comercial.</h2><p>A estrutura de compras e direitos de acesso está preparada para a Kiwify. Pagamento, checkout e webhook serão conectados em uma próxima etapa.</p><Badge neutral>Integração ainda não ativada</Badge></GlassCard></main></div>;
}
