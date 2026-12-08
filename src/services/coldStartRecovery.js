// Only repeat safe reads. Registration, payment and admin writes run once.
export function installColdStartRecovery(client,{pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
  client.interceptors.response.use(response=>response,async error=>{
    const config=error.config,status=error.response?.status;
    const transient=error.code==='ERR_BACKEND_WAKING'||[502,503,504].includes(status)||(!error.response&&['ECONNABORTED','ETIMEDOUT','ERR_NETWORK'].includes(error.code));
    if(!config||!['get','head'].includes((config.method||'get').toLowerCase())||config._coldStartRetried||config.signal?.aborted||!transient)throw error;
    await pause(1500);
    if(config.signal?.aborted)throw error;
    return client.request({...config,_coldStartRetried:true});
  });
}
