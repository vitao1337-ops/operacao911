import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { demoData, demoProfile, DEMO_STORAGE_KEY } from '../../data/demo';
import { supabase } from '../../lib/supabase';
import type { LearningData, LessonContent, MaterialContent, Profile, Progress } from '../../lib/types';
import { useAuth } from '../auth/AuthProvider';

type DemoState = { progress: Progress[]; profile: Profile; notes: Record<string,string> };
function readDemo(): DemoState {
  const initial = { progress: [], profile: demoProfile, notes: {} };
  try { const raw = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) ?? 'null');
    if (raw && Array.isArray(raw.progress) && typeof raw.profile?.display_name === 'string' && raw.notes && typeof raw.notes === 'object') return raw;
  } catch { /* Storage can be unavailable in private or constrained browsers. */ }
  return initial;
}
type Value = LearningData & { demo: boolean; profile: Profile | null; loading: boolean; error: string;
  reload: () => Promise<void>; setProgress: (lessonId: string, completed: boolean, position?: number) => Promise<void>;
  getLessonContent: (id: string) => Promise<LessonContent | null>; getMaterialContent: (id: string) => Promise<MaterialContent | null>;
  saveProfile: (profile: Pick<Profile,'display_name'|'bio'|'goal'>) => Promise<void>;
  notes: Record<string,string>; saveNote: (id: string, body: string) => void;
};
const LearningContext = createContext<Value | null>(null);
const emptyData: LearningData = { courses: [], modules: [], lessons: [], materials: [], progress: [] };

export function LearningProvider({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const auth = useAuth();
  const [local, setLocal] = useState<DemoState>(readDemo);
  const [data, setData] = useState<LearningData>(emptyData);
  const [loading, setLoading] = useState(!demo);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const invalidate = useCallback(() => { generation.current++; }, []);
  const notesKey = `operacao911-notes-${auth.user?.id ?? 'none'}`;
  const [personalNotes,setPersonalNotes] = useState<Record<string,string>>(() => {
    try { return JSON.parse(localStorage.getItem(notesKey) ?? '{}'); } catch { return {}; }
  });
  const reload = useCallback(async () => {
    if (demo || !supabase || !auth.user) { setLoading(false); return; }
    const seq = ++generation.current; setLoading(true); setError('');
    try {
      const responses = await Promise.all([
        supabase.from('courses').select('*').eq('status','published'),
        supabase.from('course_modules').select('*').order('position'),
        supabase.from('lessons').select('*').order('position'),
        supabase.from('materials').select('*'),
        supabase.from('lesson_progress').select('lesson_id,completed,position_seconds,updated_at').eq('user_id',auth.user.id),
      ]);
      if (responses.some(r => r.error)) throw new Error('Falha ao carregar seu espaço.');
      if (seq === generation.current) setData({ courses: responses[0].data!, modules: responses[1].data!, lessons: responses[2].data!, materials: responses[3].data!, progress: responses[4].data! } as LearningData);
    } catch { if (seq === generation.current) setError('Não conseguimos carregar seus cursos. Confira sua conexão e tente novamente.'); }
    finally { if (seq === generation.current) setLoading(false); }
  }, [auth.user, demo]);
  useEffect(() => { let mounted=true; queueMicrotask(() => { if(mounted)void reload(); }); return () => { mounted=false; invalidate(); }; }, [reload,invalidate]);
  useEffect(() => { if (demo) { try { localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(local)); } catch { /* Device-local demo data is optional. */ } } }, [local,demo]);
  const userId=auth.user?.id;
  const setProgress = useCallback(async (lessonId: string, completed: boolean, position = 0) => {
    const progress: Progress = { lesson_id: lessonId, completed, position_seconds: Math.max(0,Math.floor(position)), updated_at: new Date().toISOString() };
    if (demo) { setLocal(s => ({ ...s, progress: [...s.progress.filter(p => p.lesson_id !== lessonId), progress] })); return; }
    if (!supabase || !userId) throw new Error('Entre na sua conta para salvar seu progresso.');
    const { error: e } = await supabase.from('lesson_progress').upsert({ ...progress, user_id: userId }, { onConflict: 'user_id,lesson_id' });
    if (e) throw new Error('Não foi possível salvar seu progresso. Tente novamente.');
    setData(d => ({ ...d, progress: [...d.progress.filter(p => p.lesson_id !== lessonId),progress] }));
  }, [demo,userId]);
  const getLessonContent = useCallback(async (id: string) => {
    if (demo) return demoData.lessonContents.find(c => c.lesson_id === id) ?? null;
    if (!supabase) throw new Error('Conexão indisponível.');
    const { data: c, error: e } = await supabase.from('lesson_contents').select('*').eq('lesson_id',id).maybeSingle();
    if (e) throw new Error('Não foi possível abrir esta aula. Tente novamente.');
    return c as LessonContent | null;
  }, [demo]);
  const getMaterialContent = useCallback(async (id: string) => {
    if (demo) return demoData.materialContents.find(c => c.material_id === id) ?? null;
    if (!supabase) throw new Error('Conexão indisponível.');
    const { data: c, error: e } = await supabase.from('material_contents').select('*').eq('material_id',id).maybeSingle();
    if (e) throw new Error('Não foi possível abrir este material. Tente novamente.');
    return c as MaterialContent | null;
  }, [demo]);
  const saveProfile = async (p: Pick<Profile,'display_name'|'bio'|'goal'>) => {
    if (demo) { setLocal(s => ({ ...s, profile: { ...s.profile,...p } })); return; }
    if (!supabase || !auth.user) throw new Error('Entre na sua conta para editar seu perfil.');
    const { error: e } = await supabase.from('profiles').update(p).eq('id',auth.user.id).select('id').single();
    if (e) throw new Error('Não foi possível salvar seu perfil. Tente novamente.');
    await auth.refresh();
  };
  const notes = demo ? local.notes : personalNotes;
  const saveNote = (id: string, body: string) => {
    if (demo) setLocal(s => ({ ...s,notes: { ...s.notes,[id]: body } }));
    else { try { const updated={ ...personalNotes,[id]:body };localStorage.setItem(notesKey,JSON.stringify(updated));setPersonalNotes(updated); } catch { throw new Error('Seu navegador não permitiu salvar as anotações.'); } }
  };
  const current = demo ? { ...demoData, progress: local.progress } : data;
  return <LearningContext.Provider value={{ ...current, demo, profile: demo ? local.profile : auth.profile, loading, error, reload, setProgress, getLessonContent, getMaterialContent, saveProfile, notes, saveNote }}>{children}</LearningContext.Provider>;
}
export function useLearning() { const ctx = useContext(LearningContext); if (!ctx) throw new Error('LearningProvider ausente'); return ctx; }
