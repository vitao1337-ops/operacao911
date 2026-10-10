import source from './demo.json';
import type { LearningData, LessonContent, MaterialContent, Profile } from '../lib/types';

export const demoData = source as LearningData & { lessonContents: LessonContent[]; materialContents: MaterialContent[] };
export const demoProfile: Profile = { id: 'demo', display_name: 'Visitante', bio: '', goal: 'Transformar minha primeira ideia em um sistema.' };
export const DEMO_STORAGE_KEY = 'operacao911-demo-v1';
