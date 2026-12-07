import test from 'node:test';import assert from 'node:assert/strict';import {clientBuildWarning} from '../tooling/clientBuild.js';
test('expected dependency client directives are quiet; real build warnings remain visible',()=>{
 const warnings=[],warn=value=>warnings.push(value);
 clientBuildWarning({code:'MODULE_LEVEL_DIRECTIVE',message:'"use client" was ignored',id:'/project/node_modules/react-router/dist/index.mjs'},warn);assert.equal(warnings.length,0);
 for(const warning of [{code:'CIRCULAR_DEPENDENCY',message:'Cycle',id:'/project/node_modules/react-router/dist/index.mjs'},{code:'UNRESOLVED_IMPORT',message:'Missing import'},{code:'MODULE_LEVEL_DIRECTIVE',message:'"use client" was ignored',id:'/project/src/App.jsx'},{code:'MODULE_LEVEL_DIRECTIVE',message:'"use server" was ignored',id:'/project/node_modules/react-router/dist/index.mjs'}])clientBuildWarning(warning,warn);
 assert.equal(warnings.length,4);
});
