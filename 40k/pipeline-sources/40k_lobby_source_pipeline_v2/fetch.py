"""Fetch only allowlisted original UI source. Never execute original Lua or scenes."""
import argparse, json, pathlib, subprocess, os, hashlib, shutil, tempfile
BASE=pathlib.Path(__file__).resolve().parent

def main():
 p=argparse.ArgumentParser();p.add_argument('--output',default='workspace/upstream-lobby');a=p.parse_args()
 s=json.loads((BASE/'sources.json').read_text())[0]; out=pathlib.Path(a.output).resolve()
 if out.exists(): raise SystemExit('Output already exists; select a new directory')
 env={**os.environ,'GIT_LFS_SKIP_SMUDGE':'1'}
 def git(*args): return subprocess.check_output(['git',*map(str,args)],env=env,text=True).strip()
 with tempfile.TemporaryDirectory() as tmp:
  repo=pathlib.Path(tmp)/'repo';git('clone','--depth=1','--filter=blob:none','--no-checkout','--branch',s['branch'],'https://github.com/'+s['repo']+'.git',repo)
  if git('-C',repo,'rev-parse','HEAD')!=s['commit']:git('-C',repo,'fetch','--depth=1','origin',s['commit'])
  git('-C',repo,'sparse-checkout','init','--no-cone')
  git('-C',repo,'sparse-checkout','set',*['/'+x for x in s['paths']])
  git('-C',repo,'checkout','--detach',s['commit'])
  if git('-C',repo,'rev-parse','HEAD')!=s['commit']:raise ValueError('Commit mismatch')
  try:git('-C',repo,'lfs','pull','--include='+','.join(s['paths']),'--exclude=')
  except subprocess.CalledProcessError:pass
  out.mkdir(parents=True);inventory=[];missing=[]
  for name in s['paths']:
   src=repo/name
   if not src.is_file():missing.append(name);continue
   if src.is_symlink():raise ValueError('Symlink: '+name)
   data=src.read_bytes()
   if data.startswith(b'version https://git-lfs.github.com/spec/v1'):raise ValueError('Unresolved LFS: '+name)
   dest=out/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
   inventory.append(dict(path=name,sha256=hashlib.sha256(data).hexdigest(),bytes=len(data)))
  expected={('W40K-TLM/'+f['origin'].removeprefix('interface/')):f['sha256'] for f in json.loads((BASE/'ASSET-MANIFEST.json').read_text())['files'] if f['origin'].startswith('interface/ui/')}
  mismatches=[f['path'] for f in inventory if f['path'] in expected and f['sha256']!=expected[f['path']]]
  missing_required=sorted(set(s['required'])&set(missing))
  (out/'report.json').write_text(json.dumps(dict(commit=s['commit'],files=inventory,missing=missing,missing_required=missing_required,hash_mismatches=mismatches),indent=2))
  if missing_required or mismatches:raise ValueError('Source validation failed: see report.json')
  print(len(inventory),'original source files copied')
if __name__=='__main__':main()
