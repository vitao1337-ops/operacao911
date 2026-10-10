import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthProvider';
import { LearningProvider } from './features/learning/LearningProvider';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import { LoadingState } from './components/ui/Primitives';
import { ErrorBoundary } from './components/ErrorBoundary';
const Landing=lazy(()=>import('./pages/Landing'));
const AuthPage=lazy(()=>import('./pages/AuthPage'));
const Dashboard=lazy(()=>import('./pages/Dashboard'));
const Catalog=lazy(()=>import('./pages/Catalog'));
const CourseDetail=lazy(()=>import('./pages/CourseDetail'));
const Classroom=lazy(()=>import('./pages/Classroom'));
const Library=lazy(()=>import('./pages/Library'));
const Profile=lazy(()=>import('./pages/Profile'));
const Admin=lazy(()=>import('./pages/Admin'));
const NotFound=lazy(()=>import('./pages/NotFound'));

const learnerRoutes = <><Route index element={<Navigate to="inicio" replace />} /><Route path="inicio" element={<Dashboard />} /><Route path="cursos" element={<Catalog />} /><Route path="cursos/:slug" element={<CourseDetail />} /><Route path="aula/:slug/:lessonId" element={<Classroom />} /><Route path="biblioteca" element={<Library />} /><Route path="perfil" element={<Profile />} /></>;
export default function App() {
  const {pathname}=useLocation();
  useEffect(()=>{window.scrollTo(0,0);const titles:Record<string,string>={ '/':'Uma ideia sua. Um sistema de verdade.','/login':'Meu espaço','/cadastro':'Criar minha conta','/admin':'Administração'};document.title=`${titles[pathname]??(pathname.includes('/aula/')?'Sala de aula':'Seu espaço de construção')} · Operação911`;},[pathname]);
  return <ErrorBoundary><AuthProvider><Suspense fallback={<LoadingState/>}><Routes><Route path="/" element={<Landing />} /><Route path="/login" element={<AuthPage />} /><Route path="/cadastro" element={<AuthPage register />} /><Route path="/demonstracao" element={<LearningProvider demo><AppLayout /></LearningProvider>}>{learnerRoutes}</Route><Route element={<ProtectedRoute />}><Route path="/app" element={<LearningProvider><AppLayout /></LearningProvider>}>{learnerRoutes}</Route></Route><Route element={<ProtectedRoute admin/>}><Route path="/admin" element={<Admin/>}/></Route><Route path="*" element={<NotFound/>}/></Routes></Suspense></AuthProvider></ErrorBoundary>;
}
