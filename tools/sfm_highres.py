"""One bounded native-resolution COLMAP trial, cached by verified inputs."""
from pathlib import Path
import hashlib,json,shutil,pycolmap
ROOT=Path(__file__).resolve().parents[1];H=ROOT/'.cache/highres';names=['library-ground','library-aerial','bridge-library'];inputs=json.loads((ROOT/'reports/highres-inputs.json').read_text())['views']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
identity={'tool':pycolmap.__version__,'driver':sha(Path(__file__)),'inputs':{n:sha(H/(n+'.jpg')) for n in names}}
for n in names:assert identity['inputs'][n]==inputs[n]['output_sha256']
fingerprint=hashlib.sha256(json.dumps(identity,sort_keys=True).encode()).hexdigest();D=ROOT/'.cache/sfm-highres'/fingerprint;receipt=D/'receipt.json';report_path=ROOT/'reports/colmap-highres.json'
if receipt.exists():
    cached=json.loads(receipt.read_text());assert cached['fingerprint']==fingerprint;report_path.write_text(json.dumps(cached,indent=2)+'\n');print('CACHED_COLMAP_RESULT',cached['sparse_gate_passed']);raise SystemExit(0)
I=D/'images';I.mkdir(parents=True,exist_ok=True);database=D/'database.db'
for name in names:
    source=H/(name+'.jpg');shutil.copy2(source,I/source.name);cfg=inputs[name];w,h=cfg['spec']['width'],cfg['spec']['height'];f=cfg['projection_focal_px']
    options=pycolmap.FeatureExtractionOptions({'num_threads':4,'max_image_size':4000,'use_gpu':False,'sift':{'max_num_features':15000}});reader=pycolmap.ImageReaderOptions({'camera_model':'PINHOLE','camera_params':f'{f},{f},{w/2-.5},{h/2-.5}'})
    pycolmap.extract_features(database,I,[source.name],pycolmap.CameraMode.PER_IMAGE,reader,options,pycolmap.Device.cpu)
pycolmap.match_exhaustive(database,matching_options=pycolmap.FeatureMatchingOptions({'num_threads':4,'use_gpu':False,'guided_matching':True,'sift':{'cross_check':True}}),device=pycolmap.Device.cpu)
options=pycolmap.IncrementalPipelineOptions({'num_threads':4,'ba_refine_focal_length':False,'ba_refine_extra_params':False});models=pycolmap.incremental_mapping(database,I,D/'sparse',options=options)
stats=[]
for k,m in models.items():
    m.export_PLY(D/f'sparse-{k}.ply');stats.append({'registered_images':m.num_reg_images(),'points3D':m.num_points3D(),'mean_reprojection_error':m.compute_mean_reprojection_error(),'images':[im.name for im in m.images.values() if im.has_pose]})
passed=any(m['registered_images']>=3 and m['points3D']>=100 and m['mean_reprojection_error']<=1.5 for m in stats)
result={'fingerprint':fingerprint,'identity':identity,'tool':'Official COLMAP '+pycolmap.__version__,'independent_stations':3,'source':'Public listed native 3200px/5760px tiles; not upscaled VR previews','sparse_gate_passed':passed,'models':stats,'metric_scale':'NOT_MEASURED','dense_mesh':'NOT_RUN','scope':'Sparse pose feasibility only; not a complete building or 1:1 acceptance','same_input_retries':0}
receipt.write_text(json.dumps(result,indent=2)+'\n');report_path.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
