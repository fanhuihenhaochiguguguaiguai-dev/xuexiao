#!/usr/bin/env python3
import argparse,hashlib,json,pathlib,zipfile
p=argparse.ArgumentParser();p.add_argument('--workspace',default='workspace');p.add_argument('--output',default='40k_original_selected.zip');a=p.parse_args();w=pathlib.Path(a.workspace);r=json.loads((w/'report.json').read_text(encoding='utf-8'))
if r['status']!='complete':raise SystemExit('Acquisition incomplete: inspect report.json; no complete package claimed')
with zipfile.ZipFile(a.output,'w',zipfile.ZIP_DEFLATED,allowZip64=True) as z:
    z.write(w/'report.json','report.json')
    for i in r['files']:
        f=w/'original'/i['path'];assert i['status']=='verified' and hashlib.sha256(f.read_bytes()).hexdigest()==i['sha256'];z.write(f,'original/'+i['path'])
print(a.output)
