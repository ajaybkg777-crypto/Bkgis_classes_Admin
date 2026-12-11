import test from 'node:test';
import assert from 'node:assert/strict';
import relay from '../api/auth-relay.js';
function response(){return{headers:{},setHeader(k,v){this.headers[k]=v;},end(body){this.body=body;}};}
test('auth relay pins its destination, preserves cookie/CSRF and never replays a sign-in',async()=>{
 const original=globalThis.fetch;let calls=0;
 try{
  globalThis.fetch=async(url,options)=>{calls++;assert.equal(url,'https://veteran-darkgoldenrod-bison-02.hostingersite.com/api/v1/auth/login');assert.equal(options.headers.get('Origin'),'https://bkgis-classes-admin.vercel.app');assert.equal(options.headers.get('Cookie'),'session=private');assert.equal(options.headers.get('x-forwarded-for'),null);assert.equal(options.redirect,'manual');return new Response('{"data":{"ok":true}}',{headers:{'Content-Type':'application/json','Set-Cookie':'session=new; Secure; HttpOnly; SameSite=Strict'}});};
  const res=response();await relay({query:{operation:'login'},method:'POST',headers:{origin:'https://bkgis-classes-admin.vercel.app',cookie:'session=private','x-forwarded-for':'spoof'},body:{email:'synthetic@example.test',password:'synthetic'}},res);
  assert.equal(res.statusCode,200);assert.match(res.headers['Set-Cookie'][0],/HttpOnly/);assert.equal(res.headers['Cache-Control'],'private, no-store');assert.equal(calls,1);
  const bad=response();await relay({query:{operation:'https://evil.example'},method:'GET',headers:{}},bad);assert.equal(bad.statusCode,404);assert.equal(calls,1);
  globalThis.fetch=async()=>{calls++;throw Error('offline');};const down=response();await relay({query:{operation:'login'},method:'POST',headers:{},body:{}},down);assert.equal(down.statusCode,503);assert.equal(calls,2);
 }finally{globalThis.fetch=original;}
});
