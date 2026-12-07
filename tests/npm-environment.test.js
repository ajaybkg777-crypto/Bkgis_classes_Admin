import test from 'node:test';import assert from 'node:assert/strict';import {cleanNpmEnvironment} from '../tooling/vercelNpm.mjs';
test('Vercel npm commands remove only the unsupported cache key and preserve supported settings',()=>{
 const source={npm_config_cache_dir:'/vercel/pnpm-cache',NPM_CONFIG_CACHE_DIR:'/legacy-cache',npm_config_cache:'/npm-cache',npm_config_registry:'https://registry.npmjs.org',APP_SETTING:'kept'};
 const env=cleanNpmEnvironment(source);assert.equal(env.npm_config_cache_dir,undefined);assert.equal(env.NPM_CONFIG_CACHE_DIR,undefined);assert.equal(env.npm_config_cache,'/npm-cache');assert.equal(env.npm_config_registry,source.npm_config_registry);assert.equal(env.APP_SETTING,'kept');assert.equal(source.npm_config_cache_dir,'/vercel/pnpm-cache');
});
