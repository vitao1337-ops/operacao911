import { useState, type FormEvent } from 'react';
import { PencilLine, LockKeyhole, BookOpen } from 'lucide-react';
import { useLearning } from '../features/learning/LearningProvider';
import { useAuth } from '../features/auth/AuthProvider';
import { Button, GlassCard, Notice, PageHeading } from '../components/ui/Primitives';
import s from './Profile.module.css';

export default function Profile() {
  const d = useLearning();
  const auth = useAuth();
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [success,setSuccess] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = new FormData(e.currentTarget); setBusy(true);setError('');setSuccess(false);
    try { await d.saveProfile({display_name:String(form.get('name')).trim(),bio:String(form.get('bio')).trim(),goal:String(form.get('goal')).trim()});setSuccess(true); }
    catch(e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar seu perfil.'); }
    finally { setBusy(false); }
  }
  return <><PageHeading eyebrow="SEU JEITO DE CONSTRUIR" title={<>Um espaço com a <em className={s.editorial}>sua cara.</em></>}>Conte um pouco de você e do que quer tirar do papel.</PageHeading><div className={s.grid}><GlassCard className={s.identity}><span className={s.avatar}>{(d.profile?.display_name ?? 'V').slice(0,1).toUpperCase()}</span><h2>{d.profile?.display_name ?? 'Estudante'}</h2><p>{d.demo ? 'Perfil demonstrativo' : auth.user?.email}</p><span className={s.label}><BookOpen size={14}/> Estudante · Operação911</span><div className={s.personalNote}><h3>Uma ideia.<br /><em>Um próximo passo.</em></h3><p>Seu caminho não precisa ser igual ao de ninguém.</p></div></GlassCard><GlassCard className={s.formCard}><div className={s.formHeading}><PencilLine size={20}/><h2>Meu perfil</h2></div><form onSubmit={submit} key={d.profile?.id}><label htmlFor="profile-name">Como quer ser chamado?<input id="profile-name" name="name" required minLength={2} maxLength={80} autoComplete="name" defaultValue={d.profile?.display_name}/></label><label htmlFor="profile-bio">Um pouco sobre você<textarea id="profile-bio" name="bio" maxLength={600} defaultValue={d.profile?.bio} placeholder="Sua história, seus interesses, seu momento…"/></label><label htmlFor="profile-goal">O que você quer construir?<textarea id="profile-goal" name="goal" maxLength={600} defaultValue={d.profile?.goal} placeholder="A ideia que você quer tirar do papel…"/></label>{error&&<Notice error>{error}</Notice>}{success&&<Notice>{d.demo?'Perfil salvo nesta demonstração, apenas neste navegador.':'Seu perfil foi atualizado.'}</Notice>}<Button type="submit" disabled={busy}>{busy?'Salvando…':'Salvar meu perfil'}</Button></form><span className={s.privacy}><LockKeyhole size={15}/> {d.demo?'Este perfil pertence à demonstração local.':'Seu perfil é pessoal e tem acesso protegido.'}</span></GlassCard></div></>;
}
