import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('API and media proxy precede SPA fallback on Vercel',async()=>{
 const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
 assert.equal(config.outputDirectory,'dist');
 assert.deepEqual(config.rewrites[0],{source:'/api/v1/auth/:operation',destination:'/api/auth-relay?operation=:operation'});
 assert.deepEqual(config.rewrites.slice(2,4),[
  {source:'/api/:path*',destination:'https://veteran-darkgoldenrod-bison-02.hostingersite.com/api/:path*'},
  {source:'/media/:path*',destination:'https://veteran-darkgoldenrod-bison-02.hostingersite.com/media/:path*'}
 ]);
 assert.equal(config.rewrites.at(-1).destination,'/index.html');
 assert.ok(config.headers.find(rule=>rule.source==='/api/:path*').headers.some(h=>h.key==='Cache-Control'&&h.value.includes('no-store')));
});

test('lockfile includes Linux and other native build package variants',async()=>{
 const {packages}=JSON.parse(await readFile(new URL('../package-lock.json',import.meta.url),'utf8'));
 for(const name of ['esbuild','rollup']){
  assert.ok(packages['node_modules/'+name],name+' must be locked');
  for(const dependency of Object.keys(packages['node_modules/'+name].optionalDependencies||{}))
   assert.ok(packages['node_modules/'+dependency],dependency+' is missing from the lockfile');
 }
 assert.ok(packages['node_modules/@esbuild/linux-x64']);
 assert.ok(packages['node_modules/@rollup/rollup-linux-x64-gnu']);
});
