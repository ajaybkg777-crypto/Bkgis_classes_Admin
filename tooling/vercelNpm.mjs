import { spawn } from 'node:child_process';
import { existsSync,realpathSync } from 'node:fs';
import { basename,dirname,join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function cleanNpmEnvironment(source){
  const env={...source};
  // Vercel can inject this pnpm-style key. npm's supported cache setting is kept.
  for(const key of Object.keys(env))if(key.toLowerCase()==='npm_config_cache_dir')delete env[key];
  return env;
}
export function runNpm(args){
  if(!(args.length===1&&args[0]==='ci')&&!(args.length===2&&args[0]==='run'&&args[1]==='build')){
    console.error('Usage: node tooling/vercelNpm.mjs ci | run build');process.exitCode=64;return;
  }
  const env=cleanNpmEnvironment(process.env),inherited=env.npm_execpath;
  const windowsCli=join(dirname(process.execPath),'node_modules','npm','bin','npm-cli.js');
  const cli=inherited&&basename(inherited)==='npm-cli.js'&&existsSync(inherited)?inherited:process.platform==='win32'&&existsSync(windowsCli)?windowsCli:null;
  const child=spawn(cli?process.execPath:'npm',cli?[cli,...args]:args,{env,stdio:'inherit',shell:false});
  child.once('error',error=>{console.error('Unable to start npm ('+error.code+').');process.exitCode=1;});
  child.once('exit',code=>{process.exitCode=typeof code==='number'?code:1;});
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>child.kill(signal));
}
if(process.argv[1]&&realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url)))runNpm(process.argv.slice(2));
