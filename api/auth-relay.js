const backend='https://veteran-darkgoldenrod-bison-02.hostingersite.com';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 const operation=req.query?.operation;
 if(!['login','logout','me'].includes(operation)||!(['login','logout'].includes(operation)?req.method==='POST':req.method==='GET')){
  res.statusCode=404;return res.end(JSON.stringify({error:{code:'NOT_FOUND',message:'Not found'}}));
 }
 const headers=new Headers({Accept:'application/json'});
 for(const name of ['origin','cookie','x-csrf-token'])if(typeof req.headers[name]==='string')headers.set(name,req.headers[name]);
 let body;
 if(req.method==='POST'){
  if(req.headers['content-type']&&!req.headers['content-type'].includes('application/json')){res.statusCode=415;return res.end();}
  headers.set('Content-Type','application/json');body=typeof req.body==='string'?req.body:JSON.stringify(req.body||{});
  if(Buffer.byteLength(body)>8192){res.statusCode=413;return res.end();}
 }
 try{
  const upstream=await fetch(backend+'/api/v1/auth/'+operation,{method:req.method,headers,body,redirect:'manual',signal:AbortSignal.timeout(20000)});
  for(const name of ['content-type','retry-after','ratelimit','ratelimit-policy']){const value=upstream.headers.get(name);if(value)res.setHeader(name,value);}
  const cookies=upstream.headers.getSetCookie();if(cookies.length)res.setHeader('Set-Cookie',cookies);
  res.statusCode=upstream.status;
  if(upstream.status===204)return res.end();
  if(!upstream.headers.get('content-type')?.includes('json')){
   res.setHeader('Content-Type','application/json');
   if(upstream.status<400)res.statusCode=502;
   return res.end(JSON.stringify({error:{code:upstream.status===429?'UPSTREAM_RATE_LIMITED':'UPSTREAM_UNAVAILABLE',message:'Authentication service is temporarily unavailable. Please try again later.'}}));
  }
  return res.end(Buffer.from(await upstream.arrayBuffer()));
 }catch{
  res.statusCode=503;res.setHeader('Content-Type','application/json');
  return res.end(JSON.stringify({error:{code:'AUTH_SERVICE_UNAVAILABLE',message:'Sign-in service is temporarily unavailable. Please try again shortly.'}}));
 }
}
