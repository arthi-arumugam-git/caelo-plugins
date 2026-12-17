import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {runtimePath, argumentsFor,cleanNodeEnvironment} from './runtime.mjs';

export function summarizeAccount(text, exitCode) {
  const result = {format:'caelo-guard-account/v1', state:'unconfirmed', paidUntil:null, renewal:'unknown'};
  if (exitCode !== 0 || /could not be checked|could not confirm|unexpected answer/i.test(text)) return result;
  if (/^Not signed in\./m.test(text)) return {...result, state:'needs_login'};
  if (/^Plan: Caelo Guard \(US\$249\/month\)$/m.test(text)) {
    const date = /^Paid until (\d{4}-\d{2}-\d{2})[.,]/m.exec(text)?.[1];
    if (!date || !Number.isFinite(Date.parse(date))) return result;
    return {...result, state:'active', paidUntil:date,
      renewal:/then renews monthly\./.test(text)?'on':/not set to renew\./.test(text)?'off':'unknown'};
  }
  if (/^Plan: Free$/m.test(text)) return {...result, state:'not_active'};
  return result;
}

export function accountStatus(cli) {
  const command = runtimePath(cli);
  const run = spawnSync(process.execPath, [command,'account'], {
    encoding:'utf8', windowsHide:true, timeout:45000, maxBuffer:2*1024*1024,
    env:{...cleanNodeEnvironment(process.env), CAELO_NO_PROMPTS:'1'}, stdio:['ignore','pipe','pipe'],
  });
  return summarizeAccount(run.stdout || '', run.error?2:run.status);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = argumentsFor(process.argv.slice(2), ['--cli']);
    const result = accountStatus(args['--cli']);
    process.stdout.write(JSON.stringify(result)+'\n');
    process.exitCode = result.state === 'unconfirmed' ? 2 : 0;
  } catch {
    process.stdout.write(JSON.stringify({format:'caelo-guard-account/v1',state:'unconfirmed',reason:'pinned_runtime_or_account_check_unavailable'})+'\n');
    process.exitCode=2;
  }
}
