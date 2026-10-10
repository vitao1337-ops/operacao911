export const PROJECT_REF = 'alvhxdjqndpmlumlyxoy';
export const PROJECT_URL = `https://${PROJECT_REF}.supabase.co`;

export function validateProjectConfig(url?: string, key?: string) {
  if (!key?.trim()) return { ready: false, message: 'A conexão ainda precisa da chave pública do projeto Operação911.' };
  if (url !== PROJECT_URL) return { ready: false, message: 'Configuração recusada: use somente o Supabase da Operação911.' };
  if (!key.startsWith('sb_publishable_')) return { ready: false, message: 'Use uma chave publishable do Supabase. Chaves de servidor não são aceitas.' };
  return { ready: true, message: '' };
}

const environment = import.meta.env ?? {};
export const projectConfig = validateProjectConfig(environment.VITE_SUPABASE_URL, environment.VITE_SUPABASE_PUBLISHABLE_KEY);
