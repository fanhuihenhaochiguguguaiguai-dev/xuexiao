"""Recover indexed reference inputs in the new environment without rescanning VR."""
import argparse,concurrent.futures,hashlib,json,urllib.request
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
def fetch(entry):
    dest=ROOT/'.cache/photos'/entry['capture_point']/(entry['face']+'.jpg')
    dest.parent.mkdir(parents=True,exist_ok=True)
    cached=dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest()==entry['sha256']
    if not cached:
        with urllib.request.urlopen(entry['source_url'],timeout=45) as response:data=response.read()
        assert hashlib.sha256(data).hexdigest()==entry['sha256'],'Source changed: '+entry['source_url']
        dest.write_bytes(data)
    with Image.open(dest) as image:
        image.load();assert image.format==entry['format'] and list(image.size)==entry['dimensions']
    return {'scene':entry['capture_point'],'face':entry['face'],'sha256':entry['sha256'],'cache_hit':cached,'bytes':dest.stat().st_size}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('scenes',nargs='+');args=p.parse_args()
    entries=[e for e in json.loads((ROOT/'sources/panorama-index.json').read_text())['entries'] if e['capture_point'] in args.scenes]
    assert len(entries)==6*len(set(args.scenes))
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(fetch,entries))
    report_path=ROOT/'reports/source-recovery.json';old=json.loads(report_path.read_text()) if report_path.exists() else {}
    combined={(e['scene'],e['face']):e for e in old.get('entries',[]) if (ROOT/'.cache/photos'/e['scene']/(e['face']+'.jpg')).exists()}
    combined.update({(e['scene'],e['face']):e for e in results})
    for key,e in combined.items():assert hashlib.sha256((ROOT/'.cache/photos'/e['scene']/(e['face']+'.jpg')).read_bytes()).hexdigest()==e['sha256']
    report_path.write_text(json.dumps({'passed':True,'originals_public':False,'current_call':{'requested_faces':len(results),'new_downloads':sum(not e['cache_hit'] for e in results)},'entries':list(combined.values())},indent=2)+'\n')
    print(json.dumps({'passed':True,'faces':len(results),'cache_hits':sum(e['cache_hit'] for e in results)}))
