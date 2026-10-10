import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { Brand } from '../components/Brand';
import { Button, ButtonLink, Notice } from '../components/ui/Primitives';
import { useAuth } from '../features/auth/AuthProvider';
import { projectConfig } from '../lib/config';
import { supabase } from '../lib/supabase';
import { safeNextPath } from '../lib/progress';
import s from './AuthPage.module.css';

export default function AuthPage({ register = false }: { register?: boolean }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [showPassword,setShowPassword] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [success,setSuccess] = useState('');
  const next = safeNextPath(params.get('next'));
  if (auth.user && !auth.loading) return <Navigate to={next} replace />;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!supabase) { setError(projectConfig.message); return; }
    const fields = new FormData(e.currentTarget);
    const email = String(fields.get('email')).trim();
    const password = String(fields.get('password'));
    setBusy(true); setError(''); setSuccess('');
    try {
      if (register) {
        const { data,error: err } = await supabase.auth.signUp({ email,password,options: { data: { display_name: String(fields.get('name')).trim() },emailRedirectTo: `${window.location.origin}/app/inicio` } });
        if (err) throw new Error(err.status === 429 ? 'Muitas tentativas. Aguarde um pouco antes de tentar novamente.' : 'Não conseguimos criar sua conta. Confira os dados e tente novamente.');
        if (data.session) { await auth.refresh(); navigate(next,{ replace:true }); }
        else setSuccess('Confira seu e-mail para confirmar sua conta. Depois, volte aqui para entrar.');
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email,password });
        if (err) throw new Error(err.status === 429 ? 'Muitas tentativas. Aguarde um pouco e tente novamente.' : 'Não conseguimos entrar com esses dados. Confira seu e-mail e sua senha.');
        await auth.refresh(); navigate(next,{ replace:true });
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Ocorreu um problema. Tente novamente.'); }
    finally { setBusy(false); }
  }
  return <div className={s.page}><header className={s.header}><Brand /><Link to="/">Voltar ao início</Link></header><main className={s.main}><aside className={s.aside}><span className={s.eyebrow}>UM ESPAÇO SEU</span><h2>Tem uma ideia<br />aí dentro.<br /><em>Vamos dar<br />forma a ela.</em></h2><p>Seus cursos, seus materiais e o próximo passo da sua construção. Tudo no seu ritmo.</p><span className={s.asideFooter}>NINE ONE ONE <span>·</span> OPERAÇÃO911</span></aside><section className={s.formCard}><span className={s.smallBrand}>BOM TER VOCÊ POR AQUI</span><h1>{register ? 'Comece sua jornada.' : 'Seu espaço te espera.'}</h1><p>{register ? 'Crie sua conta e dê o primeiro passo.' : 'Entre para continuar de onde você parou.'}</p>
    {!projectConfig.ready && <Notice>{projectConfig.message} Você pode explorar a demonstração agora.</Notice>}
    {success ? <><Notice>{success}</Notice><ButtonLink to="/login">Voltar ao login</ButtonLink></> : <form onSubmit={submit} className={s.form}>{register && <label htmlFor="name">Como você quer ser chamado?<input id="name" name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Seu nome" /></label>}<label htmlFor="email">E-mail<input id="email" type="email" name="email" required maxLength={254} autoComplete="email" placeholder="voce@exemplo.com" /></label><label htmlFor="password">Senha<div className={s.password}><input id="password" type={showPassword ? 'text' : 'password'} name="password" required minLength={register ? 8 : undefined} maxLength={128} autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'Pelo menos 8 caracteres' : 'Sua senha'} /><button type="button" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={showPassword} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></div></label>{error && <Notice error>{error}</Notice>}<Button type="submit" disabled={busy || !projectConfig.ready}>{busy ? 'Só um instante…' : register ? 'Criar minha conta' : 'Entrar no meu espaço'}</Button></form>}
    <p className={s.switch}>{register ? 'Já tem uma conta?' : 'Primeira vez aqui?'} <Link to={register ? '/login' : '/cadastro'}>{register ? 'Entrar' : 'Criar minha conta'}</Link></p><div className={s.divider}><span>ou conheça primeiro</span></div><ButtonLink to="/demonstracao/inicio" variant="secondary">Explorar a demonstração</ButtonLink><span className={s.security}><LockKeyhole size={14} /> Seu espaço, com acesso individual.</span></section></main></div>;
}
