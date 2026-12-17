import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export function summarizeEvidence(value, {gate=false, notBefore=0}={}) {
  const unknown={format:'caelo-guard-check/v1',verified:false,comparison:'unconfirmed',introduced:null,critical:null,exitCode:2};
  if (!value || value.format!=='caelo-guard/v1' || value.caelo!=='0.1.7' || !value.summary || !value.coverage) return unknown;
  if (value.summary.comparison!=='complete' || value.coverage.comparison!=='complete' || value.coverage.head!=='completed') return unknown;
  const at=Date.parse(value.summary.at), introduced=value.summary.introduced, critical=value.summary.critical;
  if (!Number.isFinite(at)||at<notBefore-1000||at>Date.now()+300000||
      !Number.isSafeInteger(introduced)||introduced<0||!Number.isSafeInteger(critical)||critical<0||critical>introduced) return unknown;
  return {format:unknown.format,verified:true,comparison:'complete',introduced,critical,exitCode:gate&&critical>0?1:0};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    if(process.argv.length!==3)throw Error();
    const stat=fs.lstatSync(process.argv[2]);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>65536)throw Error();
    const result=summarizeEvidence(JSON.parse(fs.readFileSync(process.argv[2],'utf8')));
    process.stdout.write(JSON.stringify(result)+'\n');process.exitCode=result.exitCode;
  }catch{process.stdout.write('{"format":"caelo-guard-check/v1","verified":false,"comparison":"unconfirmed","exitCode":2}\n');process.exitCode=2;}
}
