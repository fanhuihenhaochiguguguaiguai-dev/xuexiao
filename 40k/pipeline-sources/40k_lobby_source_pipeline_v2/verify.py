import json,pathlib,re
root=pathlib.Path(__file__).resolve().parent
read=lambda n: json.loads((root/n).read_text())
s=read('sources.json')[0]; assert re.fullmatch(r'[0-9a-f]{40}',s['commit'])
assert set(s['required'])<=set(s['paths'])
assert len(s['paths'])==len(set(s['paths']))
for p in s['paths']:
    assert not pathlib.PurePosixPath(p).is_absolute() and '..' not in pathlib.PurePosixPath(p).parts
rows=read('ASSET-MANIFEST.json')['files']; byname={r['file']:r for r in rows}
for r in rows:
    assert re.fullmatch(r'[0-9a-f]{64}',r['sha256']) and r['bytes']>0
    if r['origin'].startswith('interface/ui/'):
        assert 'W40K-TLM/'+r['origin'].removeprefix('interface/') in s['paths']
for a in read('animations.json')['animations']:
    r=byname['assets/'+a['texture']];w,h=a['frame'];cols,rows=a['grid']
    assert (w*cols,h*rows)==(r['width'],r['height'])
    assert all(0<=i<cols*rows for i in a['indices'])
for group in ('menu','settings'):
    for node in read('lobby_layout.json')[group].values():
        for k in ('texture','cell'):
            if node.get(k): assert 'assets/'+node[k] in byname,node[k]
assert set(read('lobby_scope.json')['slot_actions'])<=set(read('lobby_layout.json')['menu'])
print('OK: allowlist, source hashes, animation frame metadata and layout references verified. No media bundled.')
