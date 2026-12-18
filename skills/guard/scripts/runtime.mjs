import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

const manifest=JSON.parse(fs.readFileSync(new URL('./runtime-integrity.json',import.meta.url),'utf8'));
function moduleFiles(root,folder,prefix=folder+'/'){
  return fs.readdirSync(path.join(root,folder),{withFileTypes:true}).flatMap(entry=>{
    if(entry.isSymbolicLink())throw new Error('runtime_integrity_mismatch');
    return entry.isDirectory()?moduleFiles(root,folder+'/'+entry.name,prefix+entry.name+'/'):[prefix+entry.name];
  });
}

export function runtimePath(value) {
  if (!value) throw new Error('pinned_runtime_required');
  const entry = fs.realpathSync.native(path.resolve(value));
  if (path.basename(entry) !== 'caelo.js' || path.basename(path.dirname(entry)) !== 'bin')
    throw new Error('pinned_runtime_required');
  const packageFile=path.join(path.dirname(entry),'../package.json');
  const packageStat=fs.lstatSync(packageFile), packageBytes=fs.readFileSync(packageFile);
  if(!packageStat.isFile()||packageStat.isSymbolicLink()||createHash('sha256').update(packageBytes).digest('hex')!==manifest.packageSha256)
    throw new Error('runtime_integrity_mismatch');
  const pkg = JSON.parse(packageBytes.toString('utf8'));
  if (pkg.name !== 'caelo' || pkg.version !== '0.1.9') throw new Error('pinned_runtime_required');
  const root=path.dirname(path.dirname(entry));
  const actual=['bin','lib'].flatMap(folder=>moduleFiles(root,folder)).sort();
  const expected=Object.keys(manifest.files).sort();
  if(JSON.stringify(actual)!==JSON.stringify(expected))throw new Error('runtime_integrity_mismatch');
  for(const name of expected){
    const file=path.join(root,name),stat=fs.lstatSync(file);
    if(!stat.isFile()||stat.isSymbolicLink()||createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==manifest.files[name])
      throw new Error('runtime_integrity_mismatch');
  }
  return entry;
}

export function cleanNodeEnvironment(env){
  const result={...env};
  for(const name of Object.keys(result))if(['NODE_OPTIONS','NODE_PATH'].includes(name.toUpperCase()))delete result[name];
  return result;
}

export function argumentsFor(args, allowed) {
  const values = {};
  for (let i = 0; i < args.length; i++) {
    if (!allowed.includes(args[i]) || values[args[i]] !== undefined) throw new Error('invalid_arguments');
    if (args[i] === '--fail-on-new-critical') values[args[i]] = true;
    else if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error('invalid_arguments');
    else values[args[i]] = args[++i];
  }
  return values;
}
