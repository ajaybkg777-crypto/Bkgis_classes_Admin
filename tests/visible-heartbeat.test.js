import test from 'node:test';
import assert from 'node:assert/strict';
import {startVisibleHeartbeat} from '../src/services/visibleHeartbeat.js';
test('heartbeat runs only for visible online tabs and removes its timer and listeners',async()=>{
 const document=new EventTarget(),window=new EventTarget();document.visibilityState='visible';window.navigator={onLine:true};let calls=0,invalidations=0,tick,cleared=false;
 const stop=startVisibleHeartbeat({connection:{wait:async()=>{calls++;},invalidate:()=>invalidations++},document,window,setIntervalFn:(fn,ms)=>{tick=fn;assert.equal(ms,300000);return 12;},clearIntervalFn:id=>{assert.equal(id,12);cleared=true;}});
 assert.equal(calls,1);tick();assert.equal(calls,2);document.visibilityState='hidden';tick();assert.equal(calls,2);document.visibilityState='visible';window.navigator.onLine=false;tick();assert.equal(calls,2);
 window.navigator.onLine=true;window.dispatchEvent(new Event('online'));assert.equal(calls,3);assert.equal(invalidations,1);document.dispatchEvent(new Event('visibilitychange'));assert.equal(calls,4);stop();assert.equal(cleared,true);window.dispatchEvent(new Event('online'));document.dispatchEvent(new Event('visibilitychange'));assert.equal(calls,4);
});
test('heartbeat failures are handled without an unhandled rejection',async()=>{
 const document=new EventTarget(),window=new EventTarget();document.visibilityState='visible';window.navigator={onLine:true};
 const stop=startVisibleHeartbeat({connection:{wait:async()=>{throw new Error('offline');},invalidate(){}},document,window,setIntervalFn:()=>1,clearIntervalFn:()=>{}});await new Promise(resolve=>setImmediate(resolve));stop();
});
