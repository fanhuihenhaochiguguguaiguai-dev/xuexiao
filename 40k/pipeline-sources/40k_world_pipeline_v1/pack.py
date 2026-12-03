"""Package only files inventoried and verified by fetch.py; no .git directory."""
import argparse, hashlib, json, pathlib, zipfile
p=argparse.ArgumentParser();p.add_argument('--workspace',default='workspace');p.add_argument('--output',default='40k_world_sources.zip');a=p.parse_args()
root=pathlib.Path(a.workspace).resolve();report=root/'report.json';rows=json.loads(report.read_text());accepted=[]
for row in rows:
    if row.get('status') not in ('fetched and inventoried','fetched; review required'):continue
    base=root/'upstream'/row['id']
    for f in row['inventory']['files']:
        path=base/f['path']
        if not path.resolve().is_relative_to(base.resolve()) or path.is_symlink() or not path.is_file():raise ValueError(f'Unsafe or missing file: {path}')
        with path.open('rb') as stream: digest=hashlib.file_digest(stream,'sha256').hexdigest()
        if path.stat().st_size!=f['bytes'] or digest!=f['sha256']:raise ValueError(f'File changed: {path}')
        accepted.append((path,f"upstream/{row['id']}/{f['path']}"))
if not accepted:raise SystemExit('No verified upstream files to package')
out=pathlib.Path(a.output).resolve();out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as z:
    z.write(report,'report.json')
    z.write(pathlib.Path(__file__).with_name('sources.json'),'sources.json')
    z.write(pathlib.Path(__file__).with_name('world_scope.json'),'world_scope.json')
    for path,name in accepted:z.write(path,name)
with zipfile.ZipFile(out) as z:
    if z.testzip():raise ValueError('ZIP validation failed')
print(len(accepted),'verified source files:',out)
