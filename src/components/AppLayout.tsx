import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { BookOpen, Library, LayoutGrid, UserRound, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Brand } from './Brand';
import { Button, ButtonLink, LoadingState, Notice } from './ui/Primitives';
import { useLearning } from '../features/learning/LearningProvider';
import { useAuth } from '../features/auth/AuthProvider';
import s from './AppLayout.module.css';

export function AppLayout() {
  const data = useLearning();
  const auth = useAuth();
  const location = useLocation();
  const [exitError,setExitError] = useState('');
  const base = data.demo ? '/demonstracao' : '/app';
  const links = [{ to: '/inicio', label: 'Meu espaço', icon: LayoutGrid },{ to: '/cursos',label: 'Cursos',icon: BookOpen },{ to: '/biblioteca',label: 'Biblioteca',icon: Library }];
  const classroom = location.pathname.includes('/aula/');
  return <div className={s.page}>
    <a href="#conteudo" className={s.skip}>Pular para o conteúdo</a>
    {data.demo && <div className={s.demoBanner}><span>Você está na demonstração. Conteúdos fictícios; progresso salvo neste navegador.</span><Link to="/cadastro">Criar minha conta</Link></div>}
    <header className={s.header}>
      <Brand />
      <nav className={s.nav} aria-label="Navegação do aluno">{links.map(({to,label,icon: Icon}) => <NavLink key={to} to={`${base}${to}`} className={({isActive}) => `${s.navLink} ${isActive ? s.active : ''}`}><Icon size={17} /><span>{label}</span></NavLink>)}</nav>
      <div className={s.account}><NavLink to={`${base}/perfil`} className={({isActive}) => `${s.profileLink} ${isActive ? s.active : ''}`} aria-label="Meu perfil"><span className={s.avatar}>{(data.profile?.display_name ?? 'V').slice(0,1).toUpperCase()}</span><UserRound className={s.profileIcon} size={18} /></NavLink>{!data.demo && <Button variant="ghost" aria-label="Sair da conta" className={s.logout} onClick={() => { void auth.signOut().catch(e => setExitError(e.message)); }}><LogOut size={18} /></Button>}</div>
    </header>
    <main id="conteudo" className={`${s.main} ${classroom ? s.classroom : ''}`}>
      {exitError && <Notice error>{exitError}</Notice>}
      {data.loading ? <LoadingState /> : data.error ? <div className={s.error}><Notice error>{data.error}</Notice><Button onClick={() => { void data.reload(); }}>Tentar novamente</Button></div> : <Outlet />}
    </main>
    <footer className={s.footer}><span>Feito por quem também está construindo.</span><span>nine one one <span className={s.footerDot}>·</span> operação911</span>{auth.isAdmin && !data.demo && <ButtonLink to="/admin" variant="ghost">Administração</ButtonLink>}</footer>
  </div>;
}
