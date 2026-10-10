import { Brand } from '../components/Brand';
import { ButtonLink } from '../components/ui/Primitives';
import s from './NotFound.module.css';

export default function NotFound(){return <main className={s.page}><Brand/><span>ESTE CAMINHO AINDA NÃO EXISTE</span><h1>Vamos encontrar<br /><em>o próximo passo.</em></h1><p>A página que você procurou não está disponível. Volte ao início para continuar.</p><ButtonLink to="/">Voltar ao início</ButtonLink></main>;}
