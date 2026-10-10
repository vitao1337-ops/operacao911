import type { CourseModule, Lesson, Progress } from './types';

export function courseLessons(courseId: string, modules: CourseModule[], lessons: Lesson[]) {
  return modules.filter(m => m.course_id === courseId).sort((a,b) => a.position-b.position)
    .flatMap(m => lessons.filter(l => l.module_id === m.id).sort((a,b) => a.position-b.position));
}
export function courseProgress(lessons: Lesson[], progress: Progress[]) {
  const completed = new Set(progress.filter(p => p.completed).map(p => p.lesson_id));
  const count = lessons.filter(l => completed.has(l.id)).length;
  return { count, total: lessons.length, percentage: lessons.length ? Math.round(count/lessons.length*100) : 0 };
}
export function continueLesson(lessons: Lesson[], progress: Progress[]) {
  const ids = new Set(lessons.map(l => l.id));
  const latest = [...progress].filter(p => ids.has(p.lesson_id) && !p.completed).sort((a,b) => b.updated_at.localeCompare(a.updated_at))[0];
  return lessons.find(l => l.id === latest?.lesson_id) ?? lessons.find(l => !progress.some(p => p.lesson_id === l.id && p.completed)) ?? lessons[0];
}
export function safeNextPath(value: string | null) {
  return value?.startsWith('/app/') || value === '/admin' ? value : '/app/inicio';
}
