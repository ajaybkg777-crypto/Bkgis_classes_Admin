import test from 'node:test';
import assert from 'node:assert/strict';
import {scrollForNavigation} from '../src/utils/navigationScroll.js';
function environment(){
 const calls=[],targets=new Map();let observe,disconnected=false,cleared=false;
 const view={scrollTo:options=>calls.push(['top',options]),matchMedia:()=>({matches:false}),setTimeout:()=>1,clearTimeout:()=>{cleared=true;},MutationObserver:class{constructor(callback){observe=callback;}observe(){}disconnect(){disconnected=true;}}};
 const page={body:{},getElementById:id=>targets.get(id)};
 return {view,page,calls,targets,mutate:()=>observe(),stopped:()=>disconnected&&cleared};
}
test('page navigation resets the viewport; private/malformed hashes are never treated as anchors',()=>{
 for(const hash of ['', '#token=private', '#registrationId=private&token=private','#%E0%A4%A']){
  const env=environment();const stop=scrollForNavigation(hash,env);assert.equal(env.calls[0][0],'top');assert.equal(env.calls[0][1].top,0);stop();
 }
});
test('section links scroll to their target and honor reduced motion',()=>{
 const env=environment();env.targets.set('talent-registration',{scrollIntoView:options=>env.calls.push(['anchor',options])});
 scrollForNavigation('#talent-registration',env);assert.equal(env.calls[0][0],'anchor');assert.equal(env.calls[0][1].behavior,'smooth');
 env.view.matchMedia=()=>({matches:true});scrollForNavigation('#talent-registration',env);assert.equal(env.calls[1][1].behavior,'instant');
});
test('lazy page anchors are reached after rendering and observers are cleaned up',()=>{
 const env=environment();const stop=scrollForNavigation('#talent-registration',env);assert.equal(env.calls[0][0],'top');
 env.targets.set('talent-registration',{scrollIntoView:()=>env.calls.push(['anchor'])});env.mutate();assert.equal(env.calls[1][0],'anchor');assert.equal(env.stopped(),true);stop();
});
