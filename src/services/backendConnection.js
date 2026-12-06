// One readiness check wakes the API for all requests in this browser tab.
export function createBackendConnection({probe,now=Date.now,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms)),budget=90000,ttl=30000}){
  let inFlight=null,readyUntil=0,state='idle';const listeners=new Set();
  function publish(value){state=value;for(const listener of listeners)listener(value);}
  async function connect(){
    const deadline=now()+budget;publish('connecting');
    try{
      while(now()<deadline){
        try{if(await probe(Math.min(12000,deadline-now()))){readyUntil=now()+ttl;publish('ready');return;}}catch{/* Retry readiness, never repeat a write. */}
        const remaining=deadline-now();if(remaining>0)await pause(Math.min(2500,remaining));
      }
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
  return {wait,invalidate(){readyUntil=0;},subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);},getState:()=>state};
}
export function installBackendGate(client,connection){
  client.interceptors.request.use(async config=>{await connection.wait(config.signal);return config;});
  client.interceptors.response.use(response=>response,error=>{
    if([502,503,504].includes(error.response?.status)||(!error.response&&['ECONNABORTED','ETIMEDOUT','ERR_NETWORK'].includes(error.code)))connection.invalidate();
    return Promise.reject(error);
  });
}
