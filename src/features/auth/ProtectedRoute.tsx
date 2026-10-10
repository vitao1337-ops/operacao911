import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { ButtonLink, EmptyState, LoadingState } from '../../components/ui/Primitives';
import s from './ProtectedRoute.module.css';

export function ProtectedRoute({ admin = false }: { admin?: boolean }) {
  const auth = useAuth();
  const location = useLocation();
  if (auth.loading) return <LoadingState />;
  if (!auth.user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (admin && !auth.isAdmin) return <main className={s.denied}><EmptyState title="Este espaço é da equipe." action={<ButtonLink to="/app/inicio">Voltar ao meu espaço</ButtonLink>}>Sua conta não tem permissão para acessar a administração.</EmptyState></main>;
  return <Outlet />;
}
