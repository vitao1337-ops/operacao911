import { useEffect, useRef, useState } from 'react';
import { Search, FileText, Copy, Download, X, Check, BookOpen, ListChecks, Sparkles } from 'lucide-react';
import { useLearning } from '../features/learning/LearningProvider';
import type { Material, MaterialContent } from '../lib/types';
import { Badge, Button, EmptyState, LoadingState, Notice, PageHeading } from '../components/ui/Primitives';
import s from './Library.module.css';

const kinds = { prompt: { label:'Prompt',icon:Sparkles }, guide: {label:'Guia',icon:BookOpen}, checklist:{label:'Checklist',icon:ListChecks} };
export default function Library() {
  const d = useLearning();
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('all');
  const [selected,setSelected] = useState<Material | null>(null);
  const [content,setContent] = useState<MaterialContent | null>(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [copied,setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const results = d.materials.filter(m => (filter==='all'||m.kind===filter) && `${m.title} ${m.description} ${m.tag}`.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR')));
  useEffect(() => { if(selected) dialog.current?.showModal(); else dialog.current?.close(); }, [selected]);
  async function openMaterial(m: Material) {
    const revision = ++request.current;
    setSelected(m);setContent(null);setError('');setCopied(false);setLoading(true);
    try { const c = await d.getMaterialContent(m.id); if (request.current===revision) { setContent(c); if(!c) setError('Seu acesso a este material ainda não foi liberado.'); } }
    catch(e) { if(request.current===revision) setError(e instanceof Error ? e.message : 'Não conseguimos abrir este material.'); }
    finally { if(request.current===revision) setLoading(false); }
  }
  function close() { request.current++;setSelected(null); }
  async function copy() {
    if(!content) return;
    try { await navigator.clipboard.writeText(content.body);setCopied(true);setError(''); }
    catch { setError('Seu navegador não permitiu copiar. Você pode selecionar o texto abaixo.'); }
  }
  function download() {
    if(!content) return;
    const blob = new Blob([content.body],{type:'text/markdown;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=content.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <><PageHeading eyebrow="GUARDE POR PERTO" title={<>Sua biblioteca de <em className={s.editorial}>possibilidades.</em></>}>Prompts, guias e pequenas referências para quando você precisar de direção.</PageHeading><div className={s.toolbar}><div className={s.filters} role="group" aria-label="Filtrar materiais">{[['all','Tudo'],['prompt','Prompts'],['guide','Guias'],['checklist','Checklists']].map(([v,label]) => <button type="button" key={v} aria-pressed={filter===v} className={filter===v?s.filterActive:''} onClick={()=>setFilter(v)}>{label}</button>)}</div><label className={s.search}><Search size={18} /><input aria-label="Buscar materiais" placeholder="Buscar na biblioteca" value={query} onChange={e=>setQuery(e.target.value)} /></label></div><p className={s.results}>{results.length} {results.length===1?'material':'materiais'} {d.demo ? 'demonstrativos' : 'disponíveis'}</p>{results.length ? <div className={s.grid}>{results.map(m=>{const {icon:Icon,label}=kinds[m.kind];return <article key={m.id} className={s.material}><div className={s.materialTop}><span className={s.materialIcon}><Icon size={21}/></span><Badge neutral>{label}</Badge></div><span className={s.tag}>{m.tag}</span><h2>{m.title}</h2><p>{m.description}</p><div className={s.materialBottom}><span>{m.is_demo?'Demonstração':'Material do curso'}</span><Button variant="ghost" onClick={()=>{void openMaterial(m);}}>Abrir material</Button></div></article>;})}</div> : <EmptyState title="Nenhum material encontrado.">Tente outro termo ou escolha outra categoria.</EmptyState>}
    <dialog ref={dialog} className={s.dialog} aria-labelledby="material-title" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}><div className={s.dialogInner}><header><span className={s.dialogIcon}><FileText size={20}/></span><h2 id="material-title">{selected?.title}</h2><Button variant="ghost" aria-label="Fechar material" onClick={close}><X size={19}/></Button></header>{selected?.is_demo && <Badge>Conteúdo demonstrativo</Badge>}{loading ? <LoadingState/> : content && <pre className={s.materialText}>{content.body}</pre>}{error && <Notice error>{error}</Notice>}<footer><Button variant="secondary" onClick={()=>{void copy();}} disabled={!content||loading}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'Copiado':'Copiar texto'}</Button>{d.demo&&content&&!loading?<a className={s.downloadLink} href={`/demo/materiais/${content.filename}`} download={content.filename}><Download size={16}/> Baixar material</a>:<Button onClick={download} disabled={!content||loading}><Download size={16}/> Baixar material</Button>}</footer></div></dialog>
  </>;
}
