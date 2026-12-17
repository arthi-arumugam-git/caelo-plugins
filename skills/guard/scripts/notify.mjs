import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {requestNumber} from './context.mjs';
import {summarizeEvidence} from './evidence.mjs';

export async function notify(env, event, evidence, result, send=fetch) {
  const s=summarizeEvidence(evidence,{notBefore:Date.now()-15*60*1000});
  if (!s.verified || result?.format!==s.format || result.verified!==true ||
      result.comparison!=='complete' || result.introduced!==s.introduced || result.critical!==s.critical)
    throw Error('unconfirmed');
  if (!s.introduced) return [];
  const repo=env.GITHUB_REPOSITORY, sha=env.REVIEWED_SHA;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || event.repository.full_name!==repo ||
      !/^[a-f0-9]{40}$/.test(sha) || !/^\d+$/.test(env.GITHUB_RUN_ID)) throw Error('invalid_context');
  const pr=requestNumber(event,env.GITHUB_EVENT_NAME);
  const text='Caelo Guard found '+s.introduced+' new finding(s), including '+s.critical+
    ' critical, in '+repo+' at '+sha.slice(0,12)+'. Review the comparison before merging. '+
    'https://github.com/'+repo+'/actions/runs/'+env.GITHUB_RUN_ID;
  const done=[];
  async function post(channel,url,body,headers={}) {
    const target=new URL(url);
    if (target.protocol!=='https:' || target.username || target.password || target.hash) throw Error('invalid_channel');
    if (channel==='slack' && target.origin!=='https://hooks.slack.com') throw Error('invalid_slack');
    const response=await send(target,{method:'POST',headers:{'content-type':'application/json',...headers},
      body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok) throw Error('delivery_unconfirmed');
    done.push(channel);
  }
  if(env.CAELO_SLACK_WEBHOOK) await post('slack',env.CAELO_SLACK_WEBHOOK,{text});
  if(env.CAELO_ALERT_URL) await post('https',env.CAELO_ALERT_URL,{event:'caelo.guard.new_findings',repository:repo,
    sha,total:s.introduced,critical:s.critical,runId:env.GITHUB_RUN_ID});
  if(pr && env.CAELO_POST_PR==='yes'){
    if(!env.GH_TOKEN) throw Error('token_required');
    await post('github','https://api.github.com/repos/'+repo+'/issues/'+pr+'/comments',{body:text},
      {authorization:'Bearer '+env.GH_TOKEN,accept:'application/vnd.github+json'});
  }
  return done;
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
    const channels=await notify(process.env,read(process.env.GITHUB_EVENT_PATH),
      read(path.join(process.env.RUNNER_TEMP,'caelo-guard-evidence.json')),
      read(path.join(process.env.RUNNER_TEMP,'caelo-guard-result.json')));
    console.log(JSON.stringify({accepted:channels}));
  }catch{console.error('Guard notification unconfirmed. Check destinations before retrying.');process.exitCode=2;}
}
