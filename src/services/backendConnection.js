// Reads wake the API directly. Writes share a bounded database-readiness check.
export function createBackendConnection({probe,now=Date.now,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms)),budget=90000,ttl=30000}){
  let inFlight=null,readyUntil=0,state='idle';const listeners=new Set();
  function publish(value){state=value;for(const listener of listeners)listener(value);}
  function markReady(){readyUntil=now()+ttl;if(state!=='ready')publish('ready');}
  async function connect(){
    const deadline=now()+budget;publish('connecting');
    try{
      while(now()<deadline){
        if(now()<readyUntil)return;
        try{if(await probe(Math.min(12000,deadline-now()))){markReady();return;}}catch{/* Retry readiness, never repeat a write. */}
        if(now()<readyUntil)return;
        const remaining=deadline-now();if(remaining>0)await pause(Math.min(2500,remaining));
      }
      if(now()<readyUntil)return;
      publish('waiting');const error=new Error('Connection is taking longer than usual. Your entries are still here. Please try again.');error.code='BACKEND_WAKING';throw error;
    }finally{inFlight=null;}
  }
  function wait(signal){
    if(signal?.aborted)return Promise.reject(Object.assign(new Error('Cancelled'),{name:'AbortError'}));
    const promise=now()<readyUntil?Promise.resolve():(inFlight||(inFlight=connect()));
    if(!signal)return promise;
    return new Promise((resolve,reject)=>{
      const aborted=()=>{cleanup();reject(Object.assign(new Error('Cancelled'),{name:'AbortError'}));};
      const cleanup=()=>signal.removeEventListener('abort',aborted);
      signal.addEventListener('abort',aborted,{once:true});
      promise.then(value=>{cleanup();resolve(value);},error=>{cleanup();reject(error);});
    });
  }
  return {wait,markReady,invalidate(){readyUntil=0;},subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},getState:()=>state};
}
export function installBackendGate(client,connection){
  client.interceptors.request.use(async config=>{
    if(!['get','head','options'].includes((config.method||'get').toLowerCase()))await connection.wait(config.signal);
    return config;
  });
  client.interceptors.response.use(response=>{
    const contentType=response.headers?.['content-type']||'';
    if(/text\/html/i.test(contentType)||(typeof response.data==='string'&&/^\s*(?:<!doctype\s+html|<html)/i.test(response.data))){
      connection.invalidate();
      throw Object.assign(new Error('Online services are starting. Please wait a moment.'),{code:'ERR_BACKEND_WAKING',config:response.config,response});
    }
    // Only an API JSON reply can establish readiness, never a cached asset or HTML loading page.
    if(response.data&&typeof response.data==='object'&&!(response.data instanceof ArrayBuffer)&&(!contentType||/\bjson\b/i.test(contentType)))connection.markReady();
    return response;
  },error=>{
    if([502,503,504].includes(error.response?.status)||(!error.response&&['ECONNABORTED','ETIMEDOUT','ERR_NETWORK'].includes(error.code)))connection.invalidate();
    return Promise.reject(error);
  });
}
