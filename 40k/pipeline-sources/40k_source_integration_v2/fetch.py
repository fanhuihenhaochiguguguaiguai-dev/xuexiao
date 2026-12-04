#!/usr/bin/env python3
"""Acquire selected original files at the locked commit; never execute upstream code."""
import argparse, fnmatch, hashlib, json, os, pathlib, re, shutil, subprocess, sys
BASE=pathlib.Path(__file__).resolve().parent
CFG=json.loads((BASE/'sources.json').read_text(encoding='utf-8'))

def git(repo,*args,raw=False,env=None):
    out=subprocess.check_output(['git','-C',str(repo),*args],env=env)
    return out if raw else out.decode('utf-8').strip()

def match(path, group):
    return path in group.get('exact',[]) or any(path.startswith(p) for p in group.get('prefix',[])) or any(fnmatch.fnmatchcase(path,p) for p in group.get('match',[]))

def select(entries,groups):
    return [(path,sha,[g for g in groups if match(path,CFG['groups'][g])]) for path,sha in entries if any(match(path,CFG['groups'][g]) for g in groups)]

def tree(repo,commit):
    rows=git(repo,'ls-tree','-rz',commit,raw=True).split(b'\0')
    for row in rows:
        if not row:continue
        metadata,path=row.split(b'\t',1)
        mode,kind,sha=metadata.decode().split()
        if kind=='blob' and mode in ('100644','100755'):
            yield path.decode('utf-8'),sha

def blobsha(data):
    return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--output',default='workspace');ap.add_argument('--local-repo',type=pathlib.Path,help='Existing upstream Git repository containing the locked commit');ap.add_argument('--only',nargs='+',choices=list(CFG['groups']));ap.add_argument('--plan',action='store_true');args=ap.parse_args()
    out=pathlib.Path(args.output).resolve();out.mkdir(parents=True,exist_ok=True)
    repo=args.local_repo.resolve() if args.local_repo else out/'git-cache'
    commit=CFG['commit'];groups=list(dict.fromkeys(['license']+(args.only or list(CFG['groups']))))
    if not args.local_repo:
        if not repo.exists():
            repo.mkdir();git(repo,'init','-q');git(repo,'remote','add','origin',CFG['repository']);git(repo,'config','remote.origin.promisor','true');git(repo,'config','remote.origin.partialclonefilter','blob:none')
        try:git(repo,'cat-file','-e',commit+'^{commit}')
        except subprocess.CalledProcessError:git(repo,'fetch','--depth=1','--filter=blob:none','origin',commit)
    assert git(repo,'rev-parse',commit+'^{commit}')==commit
    chosen=select(list(tree(repo,commit)),groups)
    paths={p for p,_,_ in chosen};required=[p for p in CFG['required'] if any(match(p,CFG['groups'][g]) for g in groups)]
    missing=sorted(set(required)-paths)
    report={'source':CFG['repository'],'commit':commit,'groups':groups,'selected':len(chosen),'missing_required':missing,'files':[],'status':'planned' if args.plan else 'incomplete'}
    def save(): (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    if args.plan:
        report['files']=[{'path':p,'git_blob':sha,'groups':gs} for p,sha,gs in chosen];save();print('Selected',len(chosen));return int(bool(missing))
    dest=out/'original';dest.mkdir(exist_ok=True)
    failures=[]
    # Batch requests preserve exact repository bytes. Git partial clone may retrieve blobs on demand.
    proc=subprocess.Popen(['git','-C',str(repo),'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    try:
        for p,sha,gs in chosen:
            item={'path':p,'git_blob':sha,'groups':gs}
            try:
                proc.stdin.write((sha+'\n').encode());proc.stdin.flush()
                header=proc.stdout.readline().decode().strip().split()
                if len(header)!=3 or header[1]!='blob':raise ValueError('missing git blob '+str(header))
                data=proc.stdout.read(int(header[2]));assert proc.stdout.read(1)==b'\n'
                if blobsha(data)!=sha:raise ValueError('Git blob mismatch')
                target=dest/p;target.parent.mkdir(parents=True,exist_ok=True)
                if data.startswith(b'version https://git-lfs.github.com/spec/v1\n'):
                    oid=re.search(rb'oid sha256:([0-9a-f]{64})',data);size=re.search(rb'size (\d+)',data)
                    if not oid or not size:raise ValueError('Invalid LFS pointer')
                    env=os.environ.copy();env.pop('GIT_LFS_SKIP_SMUDGE',None)
                    result=subprocess.run(['git','-C',str(repo),'lfs','smudge','--',p],input=data,stdout=subprocess.PIPE,check=True,env=env)
                    data=result.stdout
                    if hashlib.sha256(data).hexdigest()!=oid[1].decode() or len(data)!=int(size[1]):raise ValueError('LFS payload unavailable or invalid')
                    item['lfs_sha256']=oid[1].decode()
                target.write_bytes(data);item.update(status='verified',size=len(data),sha256=hashlib.sha256(data).hexdigest())
            except Exception as exc:
                item.update(status='failed',error=str(exc));failures.append(p)
            report['files'].append(item)
    finally:
        proc.stdin.close();proc.wait();report['failed']=failures;report['status']='complete' if not missing and not failures and proc.returncode==0 else 'incomplete';save()
    print(report['status'],len(chosen),'selected;',len(failures),'failed')
    return int(report['status']!='complete')

if __name__=='__main__':sys.exit(main())
