import test from 'node:test';
import assert from 'node:assert/strict';
import {Writable} from 'node:stream';
import relay from '../api/admin-relay.js';
function response(){const chunks=[];const res=new Writable({write(chunk,_encoding,done){chunks.push(Buffer.from(chunk));done();}});res.headers={};res.setHeader=(k,v)=>{res.headers[k]=v;};res.chunks=chunks;return res;}
test('management relay preserves private access headers, filters and binary downloads',async()=>{
 const original=globalThis.fetch;let calls=0;
 try{
  globalThis.fetch=async(url,options)=>{calls++;assert.equal(url.origin,'https://veteran-darkgoldenrod-bison-02.hostingersite.com');assert.equal(url.pathname,'/api/v1/admin/talent/export');assert.equal(url.searchParams.get('fields'),'name,className');assert.equal(options.headers.get('cookie'),'private=session');assert.equal(options.headers.get('x-csrf-token'),'csrf');assert.equal(options.redirect,'manual');return new Response(Buffer.from('%PDF-synthetic'),{headers:{'content-type':'application/pdf','content-disposition':'attachment; filename="report.pdf"'}});};
  const res=response();await relay({query:{adminPath:'talent/export',fields:'name,className'},method:'GET',headers:{cookie:'private=session','x-csrf-token':'csrf'}},res);
  assert.equal(res.statusCode,200);assert.equal(res.headers['Cache-Control'],'private, no-store');assert.equal(Buffer.concat(res.chunks).toString(),'%PDF-synthetic');assert.match(res.headers['content-disposition'],/report.pdf/);
  const invalid=response();await relay({query:{adminPath:'../auth/login'},method:'GET',headers:{}},invalid);assert.equal(invalid.statusCode,404);assert.equal(calls,1);
 }finally{globalThis.fetch=original;}
});
