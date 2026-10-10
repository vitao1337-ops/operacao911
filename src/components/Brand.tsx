import { Link } from 'react-router-dom';
import s from './Brand.module.css';

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link to="/" className={s.brand} aria-label="Operação911, página inicial"><span className={s.mark}>911<span className={s.dot} /></span><span className={s.name}>operação<span className={s.number}>911</span>{!compact && <small>BY NINE ONE ONE</small>}</span></Link>;
}
