import { Component, type ReactNode } from 'react';
import s from './ErrorBoundary.module.css';

export class ErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return{failed:true};}
  render(){if(this.state.failed)return <main className={s.page}><div><span>OPERAÇÃO911</span><h1>Precisamos retomar este passo.</h1><p>Ocorreu um problema ao abrir seu espaço. Recarregue a página para tentar novamente.</p><button type="button" onClick={()=>window.location.reload()}>Recarregar página</button></div></main>;return this.props.children;}
}
