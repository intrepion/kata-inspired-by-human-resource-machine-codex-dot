import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const tool=path.dirname(fileURLToPath(import.meta.url));
const cwd=path.resolve(tool,'../..');
const work=fs.mkdtempSync(path.join(os.tmpdir(),'copperline-coverage-'));
const raw=path.join(work,'raw');
fs.mkdirSync(raw);
const env={...process.env,KATA_COVERAGE_CONFIG:path.join(tool,'scope.json')};
delete env.KATA_COVERAGE_RUN;
function run(args, extra={}) {
  const result=spawnSync(process.execPath,args,{cwd,env:{...env,...extra},stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error('Coverage run failed: '+(result.status??result.signal));
}
try {
  const tests=[path.join(cwd,'tests/vm.test.ts'),...['app.test.mjs','vm-extended.test.ts'].map(f=>path.join(tool,'tests',f))];
  run(['--import',path.join(tool,'loader.mjs'),'--test',...tests],{KATA_COVERAGE_RUN:raw});
  run([path.join(tool,'report.mjs'),raw,path.join(work,'coverage.json')]);
} finally {fs.rmSync(work,{recursive:true,force:true});}
