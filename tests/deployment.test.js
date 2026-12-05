import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('API and media proxy precede SPA fallback on Vercel',async()=>{
 const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
 assert.equal(config.outputDirectory,'dist');
 assert.deepEqual(config.rewrites.slice(0,2),[
  {source:'/api/:path*',destination:'https://api.bkgclasses.in/api/:path*'},
  {source:'/media/:path*',destination:'https://api.bkgclasses.in/media/:path*'}
 ]);
 assert.equal(config.rewrites.at(-1).destination,'/index.html');
 assert.ok(config.headers.find(rule=>rule.source==='/api/:path*').headers.some(h=>h.key==='Cache-Control'&&h.value.includes('no-store')));
});
