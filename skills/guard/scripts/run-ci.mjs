import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {runtimePath,argumentsFor,cleanNodeEnvironment} from './runtime.mjs';
import {summarizeEvidence} from './evidence.mjs';

const inside=(parent,child)=>{const rel=path.relative(parent,child);return rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel));};
export function runCi(values) {
  const cli=runtimePath(values['--cli']);
  const head=fs.realpathSync.native(values['--head']),base=fs.realpathSync.native(values['--base']);
  if(!fs.statSync(head).isDirectory()||!fs.statSync(base).isDirectory()||inside(head,base)||inside(base,head))throw Error('comparison_directories_required');
  const destination=value=>{
    if(!value)throw Error('new_output_required');
    const file=path.join(fs.realpathSync.native(path.dirname(path.resolve(value))),path.basename(value));
    if(fs.existsSync(file)||inside(head,file)||inside(base,file))throw Error('new_output_outside_checkout_required');
    return file;
  };
  const output=destination(values['--evidence']);
  const report=values['--human-report']?destination(values['--human-report']):null;
  for(const [dir,key] of [[head,'--head-sha'],[base,'--base-sha']]){
    if(values[key]){
      if(!/^[a-f0-9]{40}$/.test(values[key]))throw Error('invalid_sha');
      const git=spawnSync('git',['--no-optional-locks','-c','core.fsmonitor=false','-C',dir,'rev-parse','HEAD'],{encoding:'utf8',windowsHide:true,timeout:10000});
      if(git.status!==0||git.stdout.trim()!==values[key])throw Error('checkout_sha_mismatch');
    }
  }
  const env={...cleanNodeEnvironment(process.env),CI:'true',CAELO_NO_PROMPTS:'1'};
  // Optional alert addresses are credentials and are not enabled by this helper.
  for(const name of ['GITHUB_STEP_SUMMARY','CAELO_SLACK_WEBHOOK','CAELO_ALERT_URL'])delete env[name];
  const start=Date.now();
  const args=[cli,'guard','ci',head,'--base',base,'--evidence',output];
  if(values['--fail-on-new-critical'])args.push('--fail-on-new-critical');
  const child=spawnSync(process.execPath,args,{cwd:path.dirname(cli),env,encoding:'utf8',windowsHide:true,timeout:120000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
  let value=null;
  try{const stat=fs.lstatSync(output);if(stat.isFile()&&!stat.isSymbolicLink()&&stat.size<=65536)value=JSON.parse(fs.readFileSync(output,'utf8'));}catch{}
  const result=summarizeEvidence(value,{gate:Boolean(values['--fail-on-new-critical']),notBefore:start});
  if(child.error||![0,1].includes(child.status))return {...result,verified:false,comparison:'unconfirmed',introduced:null,critical:null,exitCode:2};
  if(report&&result.verified)fs.writeFileSync(report,child.stdout||'',{flag:'wx',mode:0o600});
  return result;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const args=argumentsFor(process.argv.slice(2),['--cli','--head','--base','--evidence','--human-report','--head-sha','--base-sha','--fail-on-new-critical']);
    const result=runCi(args);process.stdout.write(JSON.stringify(result)+'\n');process.exitCode=result.exitCode;
  }catch{process.stdout.write('{"format":"caelo-guard-check/v1","verified":false,"comparison":"unconfirmed","exitCode":2}\n');process.exitCode=2;}
}
