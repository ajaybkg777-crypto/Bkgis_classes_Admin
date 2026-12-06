import test from 'node:test';
import assert from 'node:assert/strict';
import { rupeesToPaise } from '../src/utils/fees.js';
test('registration fee converts INR to paise without accepting rounded or invalid input',()=>{
 for(const [value,amount] of [['1',100],['1.50',150],['100',10000],['100000',10000000],['29.99',2999]])assert.equal(rupeesToPaise(value),amount);
 for(const value of ['',0,'0','0.99','-1','1.005','100001','1e2','Infinity'])assert.throws(()=>rupeesToPaise(value));
});
