// A visible visitor tab helps keep the API warm. This is not an external uptime monitor.
export function startVisibleHeartbeat({connection,document,window,setIntervalFn=setInterval,clearIntervalFn=clearInterval}){
  const wake=()=>{if(document.visibilityState==='visible'&&window.navigator.onLine!==false)connection.wait().catch(()=>{});};
  const online=()=>{connection.invalidate();wake();};
  wake();
  const timer=setIntervalFn(wake,5*60*1000);
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('online',online);
  return()=>{clearIntervalFn(timer);document.removeEventListener('visibilitychange',wake);window.removeEventListener('online',online);};
}
