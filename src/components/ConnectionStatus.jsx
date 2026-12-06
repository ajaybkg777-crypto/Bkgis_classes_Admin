import { useEffect,useState } from 'react';
import { backendConnection } from '../services/api';
export default function ConnectionStatus(){
  const [state,setState]=useState(backendConnection.getState),[visible,setVisible]=useState(false);
  useEffect(()=>backendConnection.subscribe(setState),[]);
  useEffect(()=>{setVisible(false);if(state!=='connecting'&&state!=='waiting')return;const timer=setTimeout(()=>setVisible(true),state==='waiting'?0:2000);return()=>clearTimeout(timer);},[state]);
  useEffect(()=>{const wake=()=>backendConnection.wait().catch(()=>{});const online=()=>{backendConnection.invalidate();wake();};wake();window.addEventListener('online',online);return()=>window.removeEventListener('online',online);},[]);
  if(!visible)return null;
  return <aside className="backend-connection-status" role="status" aria-live="polite"><span className="connection-indicator" aria-hidden="true"/><div><strong>{state==='connecting'?'Connecting to online services...':'Connection is taking longer than usual.'}</strong><p>{state==='connecting'?'You can browse while we connect. Your entries will stay here.':'Your entries are still here. Retry, or call 9203171375 for help.'}</p></div>{state==='waiting'&&<button type="button" onClick={()=>backendConnection.wait().catch(()=>{})}>Retry connection</button>}</aside>;
}
