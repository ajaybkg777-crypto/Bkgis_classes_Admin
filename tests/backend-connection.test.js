import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import {createBackendConnection,installBackendGate} from '../src/services/backendConnection.js';
import {installColdStartRecovery} from '../src/services/coldStartRecovery.js';
test('reads bypass a slow readiness probe; a write waits and sends once',async()=>{
 let release,probes=0,sends=0;const connection=createBackendConnection({probe:()=>{probes++;return new Promise(resolve=>{release=resolve;});}});
 const client=axios.create({adapter:async config=>{sends++;return {status:200,data:{ok:true},config,headers:{}};}});installBackendGate(client,connection);
 const tasks=[client.get('/public/site'),client.get('/public/talent/settings'),client.post('/registration',{name:'Test'})];
 await new Promise(resolve=>setImmediate(resolve));assert.equal(probes,1);assert.equal(sends,2);release(true);await Promise.all(tasks);assert.equal(sends,3);assert.equal(connection.getState(),'ready');
});
test('successful API reads remove the extra readiness round trip for the next write',async()=>{
 let probes=0,sends=0;const connection=createBackendConnection({probe:async()=>{probes++;return true;}});
 const client=axios.create({adapter:async config=>{sends++;return {status:200,data:{data:{name:'BKG CLASSES'}},config,headers:{'content-type':'application/json'}};}});installBackendGate(client,connection);
 await client.get('/public/site');await client.post('/registration',{});assert.equal(probes,0);assert.equal(sends,2);
});
test('concurrent writes share one probe and each write is sent once',async()=>{
 let release,probes=0,sends=0;const connection=createBackendConnection({probe:()=>{probes++;return new Promise(resolve=>{release=resolve;});}});
 const client=axios.create({adapter:async config=>{sends++;return {status:200,data:{},config,headers:{}};}});installBackendGate(client,connection);
 const tasks=[client.post('/registration',{}),client.patch('/settings',{})];await new Promise(resolve=>setImmediate(resolve));assert.equal(probes,1);assert.equal(sends,0);release(true);await Promise.all(tasks);assert.equal(sends,2);
});
test('Render HTML loading pages are retried once as safe reads and never establish readiness',async()=>{
 for(const headers of [{'content-type':'text/html'},{}]){
  let sends=0;const connection=createBackendConnection({probe:async()=>true});const client=axios.create({adapter:async config=>{sends++;return {status:200,data:'<!doctype html><html>Starting</html>',config,headers};}});installBackendGate(client,connection);installColdStartRecovery(client,{pause:async()=>{}});
  await assert.rejects(client.get('/public/site'),{code:'ERR_BACKEND_WAKING'});assert.equal(sends,2);assert.equal(connection.getState(),'idle');
 }
});
test('a write receiving a loading page is never replayed',async()=>{
 let sends=0;const connection=createBackendConnection({probe:async()=>true});const client=axios.create({adapter:async config=>{sends++;return {status:200,data:'<html>Starting</html>',config,headers:{'content-type':'text/html'}};}});installBackendGate(client,connection);installColdStartRecovery(client,{pause:async()=>{}});
 await assert.rejects(client.post('/registration',{}),{code:'ERR_BACKEND_WAKING'});assert.equal(sends,1);
});
test('a late failed probe does not overwrite readiness established by a successful API read',async()=>{
 let release;const connection=createBackendConnection({probe:()=>new Promise(resolve=>{release=resolve;})});const waiting=connection.wait();connection.markReady();release(false);await waiting;assert.equal(connection.getState(),'ready');
});
test('a sleep or HTML readiness response can recover within the bounded wait',async()=>{
 let clock=0,probes=0;const states=[];const connection=createBackendConnection({probe:async()=>++probes>=3,now:()=>clock,pause:async ms=>{clock+=ms;},budget:10000});connection.subscribe(state=>states.push(state));await connection.wait();assert.equal(probes,3);assert.deepEqual(states,['connecting','ready']);
 await connection.wait();assert.equal(probes,3);clock+=31000;await connection.wait();assert.equal(probes,4);
});
test('a cancelled visitor request does not cancel another caller waking the backend',async()=>{
 let release;const connection=createBackendConnection({probe:()=>new Promise(resolve=>{release=resolve;})});const controller=new AbortController();const cancelled=connection.wait(controller.signal);const other=connection.wait();controller.abort();await assert.rejects(cancelled,{name:'AbortError'});release(true);await other;assert.equal(connection.getState(),'ready');
});
test('a long outage stops waiting and never sends a queued write; retry can recover',async()=>{
 let clock=0,sends=0,online=false;const connection=createBackendConnection({probe:async()=>online,now:()=>clock,pause:async ms=>{clock+=ms;},budget:5000});const client=axios.create({adapter:async config=>{sends++;return {status:200,data:{},config,headers:{}};}});installBackendGate(client,connection);
 await assert.rejects(client.post('/payment'),{code:'BACKEND_WAKING'});assert.equal(sends,0);assert.equal(clock,5000);assert.equal(connection.getState(),'waiting');online=true;await client.post('/payment');assert.equal(sends,1);
});
