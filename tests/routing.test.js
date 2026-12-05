import test from 'node:test';
import assert from 'node:assert/strict';
import { loginDestination } from '../src/utils/routing.js';
test('sign-in restores deep links including query and hash',()=>{
 for (const path of ['/talent','/website/homepage','/manage/students?page=2#record','/']) assert.equal(loginDestination(path),path);
});
test('sign-in return destinations reject external redirects and login loops',()=>{
 for (const path of [undefined,null,{},'https://example.test','//example.test','/\\example.test','/login','/login/?next=/talent','/login#again','/\t/evil']) assert.equal(loginDestination(path),'/');
});
