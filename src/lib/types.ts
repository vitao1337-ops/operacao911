export type Course = {
  id: string; product_id: string; slug: string; title: string; subtitle: string;
  description: string; level: string; duration_minutes: number; cover_tone: string;
  instructor_name: string; instructor_role: string; access_mode: 'free' | 'purchase';
  is_demo: boolean; status: 'draft' | 'published' | 'archived';
};
export type CourseModule = { id: string; course_id: string; title: string; description: string; position: number };
export type Lesson = { id: string; module_id: string; title: string; duration_minutes: number; position: number; is_preview: boolean };
export type LessonContent = { lesson_id: string; body: string; video_url: string | null };
export type Material = { id: string; course_id: string | null; lesson_id: string | null; title: string; description: string; kind: 'prompt' | 'guide' | 'checklist'; tag: string; access_mode: 'public' | 'course'; is_demo: boolean };
export type MaterialContent = { material_id: string; body: string; filename: string };
export type Profile = { id: string; display_name: string; bio: string; goal: string };
export type Progress = { lesson_id: string; completed: boolean; position_seconds: number; updated_at: string };
export type LearningData = { courses: Course[]; modules: CourseModule[]; lessons: Lesson[]; materials: Material[]; progress: Progress[] };
