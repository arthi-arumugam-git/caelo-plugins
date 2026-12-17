import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const sha=value=>typeof value==='string'&&/^[a-f0-9]{40}$/.test(value)&&!/^[0]+$/.test(value);
const repo=value=>typeof value==='string'&&/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(value);
const skipped=reason=>({should_run:false,reason});
export function requestNumber(event,eventName) {
  if(eventName==='workflow_dispatch'){
    const value=String(event.inputs?.pr_number||'');
    if(!/^[1-9][0-9]{0,9}$/.test(value))throw Error('invalid_pr_number');return Number(value);
  }
  if(eventName==='workflow_run'){
    const run=event.workflow_run;
    if(run?.event!=='pull_request'||!['success','failure'].includes(run.conclusion)||!Array.isArray(run.pull_requests)||run.pull_requests.length!==1)return null;
    const value=run.pull_requests[0].number;
    return Number.isSafeInteger(value)&&value>0?value:null;
  }
  return null;
}
export function resolveContext(event,eventName,repository,ref,pull) {
  if(!repo(repository)||event.repository?.full_name?.toLowerCase()!==repository.toLowerCase())throw Error('repository_mismatch');
  if(ref!=='refs/heads/'+event.repository.default_branch)return skipped('trusted_default_branch_required');
  if(eventName==='push'){
    if(!sha(event.after)||!sha(event.before))return skipped('complete_push_baseline_required');
    return {should_run:true,head_sha:event.after,head_ref:event.after,base_sha:event.before,mode:'default_branch_push'};
  }
  const number=requestNumber(event,eventName);
  if(!number)return skipped('unambiguous_pr_required');
  if(!pull||pull.number!==number||pull.base?.repo?.full_name?.toLowerCase()!==repository.toLowerCase()||!sha(pull.base?.sha)||!sha(pull.head?.sha))throw Error('invalid_pull_request');
  if(eventName==='workflow_run'){
    if(pull.head?.repo?.full_name?.toLowerCase()!==repository.toLowerCase())return skipped('fork_requires_manual_approval');
    if(event.workflow_run.head_sha!==pull.head.sha)return skipped('pull_request_head_changed');
  }else if(eventName!=='workflow_dispatch')return skipped('unsupported_event');
  else if(!sha(event.inputs?.expected_head_sha)||event.inputs.expected_head_sha!==pull.head.sha)return skipped('approved_head_changed');
  return {should_run:true,head_sha:pull.head.sha,head_ref:'refs/pull/'+number+'/head',base_sha:pull.base.sha,mode:eventName==='workflow_run'?'same_repository_pull_request':'approved_manual_pull_request'};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const event=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
    const name=process.env.GITHUB_EVENT_NAME,repository=process.env.GITHUB_REPOSITORY,number=requestNumber(event,name);
    let pull=null;
    if(number){
      if(!repo(repository))throw Error();
      const run=spawnSync('gh',['api','--method','GET','repos/'+repository+'/pulls/'+number],{encoding:'utf8',windowsHide:true,timeout:30000,maxBuffer:2*1024*1024,stdio:['ignore','pipe','pipe']});
      if(run.status!==0)throw Error('pull_request_metadata_unavailable');
      pull=JSON.parse(run.stdout);
    }
    const result=resolveContext(event,name,repository,process.env.GITHUB_REF,pull);
    if(process.env.GITHUB_OUTPUT)for(const [key,value]of Object.entries(result))fs.appendFileSync(process.env.GITHUB_OUTPUT,key+'='+String(value)+'\n');
    process.stdout.write(JSON.stringify(result)+'\n');
  }catch{process.stdout.write('{"should_run":false,"reason":"context_unconfirmed"}\n');process.exitCode=2;}
}
