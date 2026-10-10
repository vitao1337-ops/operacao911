import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import s from './Primitives.module.css';

export function Button({ children, variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <button type="button" className={`${s.button} ${s[variant]} ${className}`} {...props}>{children}</button>;
}
export function ButtonLink({ children, to, variant = 'primary', className = '' }: { children: ReactNode; to: string; variant?: 'primary' | 'secondary' | 'ghost'; className?: string }) {
  return <Link to={to} className={`${s.button} ${s[variant]} ${className}`}>{children}</Link>;
}
export function Badge({ children, neutral = false }: { children: ReactNode; neutral?: boolean }) {
  return <span className={`${s.badge} ${neutral ? s.neutral : ''}`}>{children}</span>;
}
export function GlassCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`${s.card} ${className}`}>{children}</section>;
}
export function ProgressMeter({ value, label = 'Progresso do curso' }: { value: number; label?: string }) {
  return <div className={s.progress} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${Math.min(100,Math.max(0,value))}%` }} /></div>;
}
export function PageHeading({ eyebrow, title, children, action }: { eyebrow: string; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return <header className={s.heading}><div><p className={s.eyebrow}>{eyebrow}</p><h1>{title}</h1>{children && <p className={s.subtitle}>{children}</p>}</div>{action}</header>;
}
export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <GlassCard className={s.empty}><h2>{title}</h2>{children && <p>{children}</p>}{action}</GlassCard>;
}
export function LoadingState() { return <div className={s.loading} role="status"><LoaderCircle size={24} className={s.spinner} /> Preparando seu espaço…</div>; }
export function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) { return <div className={`${s.notice} ${error ? s.error : ''}`} role={error ? 'alert' : 'status'}>{children}</div>; }
