import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
const backend='https://veteran-darkgoldenrod-bison-02.hostingersite.com';
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 const path=req.query?.adminPath;
 if(typeof path!=='string'||path.length>500||!/^[A-Za-z0-9_/-]+$/.test(path)||!['GET','POST','PATCH','PUT','DELETE','HEAD'].includes(req.method)){
  res.statusCode=404;return res.end();
 }
 const target=new URL('/api/v1/admin/'+path,backend);
 for(const [key,value]of Object.entries(req.query||{}))if(key!=='adminPath')for(const entry of Array.isArray(value)?value:[value])target.searchParams.append(key,String(entry));
 const headers=new Headers({Accept:req.headers.accept||'application/json'});
 for(const key of ['origin','cookie','x-csrf-token','content-type'])if(typeof req.headers[key]==='string')headers.set(key,req.headers[key]);
 let body;
 if(!['GET','HEAD'].includes(req.method)){
  if(req.body!==undefined&&req.body!==null)body=Buffer.isBuffer(req.body)||typeof req.body==='string'?req.body:JSON.stringify(req.body);
  else body=req;
 }
 try{
  const upstream=await fetch(target,{method:req.method,headers,body,...body===req?{duplex:'half'}:{},redirect:'manual',signal:AbortSignal.timeout(55000)});
  res.statusCode=upstream.status;
  for(const key of ['content-type','content-disposition','retry-after','ratelimit','ratelimit-policy']){const value=upstream.headers.get(key);if(value)res.setHeader(key,value);}
  const cookies=upstream.headers.getSetCookie();if(cookies.length)res.setHeader('Set-Cookie',cookies);
  if(req.method==='HEAD'||upstream.status===204)return res.end();
  if(/text\/html/i.test(upstream.headers.get('content-type')||'')){
   if(upstream.status<400)res.statusCode=502;
   res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({error:{code:upstream.status===429?'UPSTREAM_RATE_LIMITED':'UPSTREAM_UNAVAILABLE',message:'Management service is temporarily unavailable. Please try again shortly.'}}));
  }
  if(!upstream.body)return res.end();
  await pipeline(Readable.fromWeb(upstream.body),res);
 }catch{
  if(res.headersSent){res.destroy();return;}
  res.statusCode=503;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:{code:'ADMIN_SERVICE_UNAVAILABLE',message:'Management service is temporarily unavailable. Please try again shortly.'}}));
 }
}
