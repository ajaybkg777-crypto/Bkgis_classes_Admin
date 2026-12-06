// Restore navigation position without interfering with form inputs or payment dialogs.
export function scrollForNavigation(hash='',{view=window,page=document}={}){
  let id='';
  try{id=decodeURIComponent(hash.replace(/^#/,''));}catch{/* A malformed/private hash is not a page anchor. */}
  if(!/^[a-z][a-z0-9_.:-]{0,150}$/i.test(id))id='';
  const top=()=>view.scrollTo({top:0,left:0,behavior:'instant'});
  if(!id){top();return()=>{};}
  const scrollTarget=()=>{
    const target=page.getElementById(id);if(!target)return false;
    target.scrollIntoView({block:'start',behavior:view.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    return true;
  };
  if(scrollTarget())return()=>{};
  top();
  if(!view.MutationObserver)return()=>{};
  let timer;
  const stop=()=>{observer.disconnect();view.clearTimeout(timer);};
  const observer=new view.MutationObserver(()=>{if(scrollTarget())stop();});
  observer.observe(page.body,{childList:true,subtree:true});
  timer=view.setTimeout(stop,10000);
  return stop;
}
