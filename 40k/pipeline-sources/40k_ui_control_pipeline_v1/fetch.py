"""Acquire original UI and control projects; never execute upstream scripts."""
import argparse, hashlib, json, os, pathlib, re, shutil, struct, subprocess, sys, urllib.request, urllib.parse, zipfile
BASE = pathlib.Path(__file__).resolve().parent

def git(*args):
    return subprocess.check_output(['git', *map(str,args)], stderr=subprocess.STDOUT, text=True, env={**os.environ,'GIT_LFS_SKIP_SMUDGE':'1'}).strip()

def sha(p):
    with p.open('rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()

def model_json(p):
    if p.suffix.lower()=='.gltf': return json.loads(p.read_text(encoding='utf-8-sig'))
    with p.open('rb') as f:
        magic, version, length=struct.unpack('<4sII',f.read(12))
        n, kind=struct.unpack('<II',f.read(8))
        if magic!=b'glTF' or version!=2 or length!=p.stat().st_size or kind!=0x4e4f534a or n>length-20: raise ValueError('invalid GLB')
        return json.loads(f.read(n))

def inside(root,path):
    p=(root/path).resolve()
    if not p.is_relative_to(root.resolve()): raise ValueError('path escapes source: '+str(path))
    return p

def audit(root):
    models=[]; files=[]; issues=[]; clips=[]
    for p in sorted(root.rglob('*')):
        rel=p.relative_to(root)
        if '.git' in rel.parts: continue
        if p.is_symlink(): issues.append({'path':str(rel),'issue':'symlink not copied'}); continue
        if not p.is_file(): continue
        with p.open('rb') as f: pointer=f.read(100).startswith(b'version https://git-lfs.github.com/spec/v1')
        files.append({'path':rel.as_posix(),'bytes':p.stat().st_size,'sha256':sha(p)})
        if pointer: issues.append({'path':str(rel),'issue':'unresolved LFS pointer'}); continue
        if p.suffix.lower() in ('.glb','.gltf'):
            try:
                j=model_json(p); missing=[]
                for ref in j.get('buffers',[])+j.get('images',[]):
                    uri=ref.get('uri','')
                    if not uri or uri.startswith('data:'): continue
                    u=urllib.parse.urlsplit(uri)
                    if u.scheme or u.netloc: missing.append(uri); continue
                    dep=inside(root,p.parent.relative_to(root)/urllib.parse.unquote(u.path.replace('\\','/')))
                    if not dep.is_file(): missing.append(uri)
                names=[a.get('name',f'clip-{i}') for i,a in enumerate(j.get('animations',[]))]
                models.append({'path':rel.as_posix(),'skins':len(j.get('skins',[])),'animations':names,'missing_dependencies':missing})
                if missing: issues.append({'path':str(rel),'issue':'missing dependencies','missing':missing})
            except Exception as e: issues.append({'path':str(rel),'issue':str(e)})
        elif p.name=='quaternius-retargeted.json':
            try:
                j=json.loads(p.read_text()); clips.extend(x.get('name','') for x in j['clips'])
            except Exception as e: issues.append({'path':str(rel),'issue':str(e)})
    return {'files':files,'models':models,'retargeted_clips':clips,'issues':issues}

def fetch_repo(s,dst):
    url='https://github.com/'+s['repo']+'.git'
    if not dst.exists():
        cmd=['clone','--depth=1']
        if s.get('branch'): cmd+=['--branch',s['branch']]
        if s.get('paths'): cmd+=['--filter=blob:none','--no-checkout']
        git(*cmd,url,dst)
        if s.get('commit') and git('-C',dst,'rev-parse','HEAD')!=s['commit']: git('-C',dst,'fetch','--depth=1','origin',s['commit'])
        if s.get('paths'):
            git('-C',dst,'sparse-checkout','init','--no-cone')
            git('-C',dst,'sparse-checkout','set',*['/'+p for p in s['paths']])
        git('-C',dst,'checkout','--detach',s.get('commit','HEAD'))
    if git('-C',dst,'remote','get-url','origin')!=url: raise ValueError('origin mismatch')
    head=git('-C',dst,'rev-parse','HEAD')
    if s.get('commit') and head!=s['commit']: raise ValueError('commit mismatch')
    # Resolve LFS only through the upstream provider. Any unresolved pointers fail audit.
    if (dst/'.gitattributes').exists() or any(p.name=='.gitattributes' for p in dst.rglob('.gitattributes') if '.git' not in p.parts):
        try: git('-C',dst,'lfs','pull','--include='+','.join(p+'/**' for p in s['paths']) if s.get('paths') else '--include=*','--exclude=')
        except subprocess.CalledProcessError: pass
    for p in s.get('required',[]):
        if not (dst/p).is_file(): raise ValueError('missing required file '+p)
    return head

def release_assets(s,dst):
    req=urllib.request.Request('https://api.github.com/repos/'+s['repo']+'/releases',headers={'Accept':'application/vnd.github+json','User-Agent':'40k-animation-pipeline'})
    with urllib.request.urlopen(req,timeout=60) as r: releases=json.load(r)
    names=set(s['release_files']); selected=next((r for r in releases if names.issubset({a['name'] for a in r['assets']}) and not r.get('draft') and not r.get('prerelease')),None)
    if not selected: raise ValueError('No release contains both expected archives; use upstream download page')
    dest=dst/'release-downloads'/selected['tag_name']; dest.mkdir(parents=True,exist_ok=True)
    for a in selected['assets']:
        if a['name'] not in names: continue
        p=dest/a['name']; tmp=p.with_suffix('.part')
        if not p.exists():
            with urllib.request.urlopen(a['browser_download_url'],timeout=120) as r, tmp.open('wb') as f: shutil.copyfileobj(r,f)
            if tmp.stat().st_size!=a['size']: raise ValueError('release size mismatch')
            tmp.replace(p)
        if p.stat().st_size!=a['size']: raise ValueError('cached release size mismatch')
        if a.get('digest') and a['digest'].startswith('sha256:') and sha(p)!=a['digest'][7:]: raise ValueError('release digest mismatch')
        unpack(dest/p.stem,p)
    return selected['tag_name']

def unpack(dest,archive):
    dest.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(archive) as z:
        for m in z.infolist():
            p=inside(dest,m.filename)
            if (m.external_attr>>16)&0o170000==0o120000: raise ValueError('archive contains symlink')
            if m.is_dir(): p.mkdir(parents=True,exist_ok=True); continue
            p.parent.mkdir(parents=True,exist_ok=True)
            with z.open(m) as r,p.open('wb') as f: shutil.copyfileobj(r,f)

def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--review',action='store_true'); ap.add_argument('--output',default='workspace'); ap.add_argument('--only',nargs='+'); ap.add_argument('--manual-dir',type=pathlib.Path,help='Directory containing ual1.zip and/or ual2.zip downloaded from author'); a=ap.parse_args()
    out=pathlib.Path(a.output).resolve(); upstream=out/'upstream'; upstream.mkdir(parents=True,exist_ok=True); report=[]; failed=False
    for s in json.loads((BASE/'sources.json').read_text()):
        if a.only and s['id'] not in a.only: continue
        row=dict(s); report.append(row); dst=upstream/s['id']
        try:
            if s['mode']=='review' and not a.review: row['status']='review only, not fetched'; continue
            if s['mode']=='manual':
                archive=a.manual_dir/(s['id']+'.zip') if a.manual_dir else None
                if not archive or not archive.is_file(): row['status']='manual author download required'; continue
                row['archive_sha256']=sha(archive); unpack(dst,archive)
            else:
                row['commit']=fetch_repo(s,dst)
                if s.get('release_files'): row['release']=release_assets(s,dst)
            row['inventory']=audit(dst); row['status']='fetched; review required' if s['mode']=='review' else 'fetched and inventoried'
            if row['inventory']['issues']: row['status']='fetched with issues'; failed=True
        except Exception as e: row['status']='failed'; row['error']=str(e); failed=True
        finally:
            print(s['id'],row.get('status'),flush=True)
            (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    return int(failed)
if __name__=='__main__': sys.exit(main())
