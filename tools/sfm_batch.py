"""Single direct COLMAP batch for all ready exterior stations; final reporting."""
from pathlib import Path
import hashlib,json,shutil,pycolmap
ROOT=Path(__file__).resolve().parents[1];H=ROOT/'.cache/highres';cfg=json.loads((ROOT/'configs/exterior-batch.json').read_text());inputs=json.loads((ROOT/'reports/highres-inputs.json').read_text())['views'];source_batch=json.loads((ROOT/'reports/exterior-source-batch.json').read_text());names=[r['view'] for r in source_batch['results'] if r['status']=='READY'];assert len(names)>=3
if not cfg.get('run_sparse',True):
    (ROOT/'reports/colmap-exterior-batch.json').write_text(json.dumps({'status':'DEFERRED_FOR_USER_REQUESTED_WEB_DELIVERY','ready_source_views':len(names),'reason':'User requested whole campus assembly and web delivery now; no further sparse experiment on delivery critical path','complete_campus_mesh':False},indent=2)+'\n');print('BATCH_SPARSE_DEFERRED_FOR_WEB_DELIVERY',flush=True);raise SystemExit(0)
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
identity={'tool':pycolmap.__version__,'driver':sha(Path(__file__)),'options':cfg['sparse_options'],'inputs':{n:sha(H/(n+'.jpg')) for n in names}}
for n in names:assert identity['inputs'][n]==inputs[n]['output_sha256']
fingerprint=hashlib.sha256(json.dumps(identity,sort_keys=True).encode()).hexdigest();D=ROOT/'.cache/sfm-batch'/fingerprint;I=D/'images';I.mkdir(parents=True,exist_ok=True);receipt=D/'receipt.json';report_path=ROOT/'reports/colmap-exterior-batch.json'
if receipt.exists():
 report_path.write_bytes(receipt.read_bytes());print('CACHED_BATCH_RESULT');raise SystemExit(0)
database=D/'database.db'
for i,n in enumerate(names):
 source=H/(n+'.jpg');shutil.copy2(source,I/source.name);spec=inputs[n]['spec'];f=inputs[n]['projection_focal_px'];w,h=spec['width'],spec['height'];options=pycolmap.FeatureExtractionOptions({'num_threads':4,'max_image_size':cfg['sparse_options']['max_image_size'],'use_gpu':False,'sift':{'max_num_features':cfg['sparse_options']['max_num_features']}});reader=pycolmap.ImageReaderOptions({'camera_model':'PINHOLE','camera_params':f'{f},{f},{w/2-.5},{h/2-.5}'})
 pycolmap.extract_features(database,I,[source.name],pycolmap.CameraMode.PER_IMAGE,reader,options,pycolmap.Device.cpu);print(f'BATCH_EXTRACTED {i+1}/{len(names)} {n}',flush=True)
pycolmap.match_exhaustive(database,matching_options=pycolmap.FeatureMatchingOptions({'num_threads':4,'use_gpu':False,'guided_matching':True,'sift':{'cross_check':True}}),device=pycolmap.Device.cpu)
options=pycolmap.IncrementalPipelineOptions({'num_threads':4,'ba_refine_focal_length':False,'ba_refine_extra_params':False});models=pycolmap.incremental_mapping(database,I,D/'sparse',options=options);stats=[]
for k,m in models.items():
 m.export_PLY(D/f'sparse-{k}.ply');registered=[im.name for im in m.images.values() if im.has_pose];stats.append({'model':k,'registered_images':m.num_reg_images(),'points3D':m.num_points3D(),'mean_reprojection_error':m.compute_mean_reprojection_error(),'images':registered,'includes_library_ground':'library-ground.jpg' in registered,'cloud_contains_faces':False})
result={'fingerprint':fingerprint,'identity':identity,'mode':'DIRECT_WHOLE_BATCH_FINAL_ACCEPTANCE','requested_stations':len(cfg['views']),'processed_stations':len(names),'source_failures':source_batch['requested']-source_batch['ready'],'models':stats,'registered_in_any_model':len({n for m in stats for n in m['images']}),'library_pose_recovered':any(m['includes_library_ground'] and m['registered_images']>=3 for m in stats),'metric_scale':'NO_MEASURED_ANCHOR','dense_mesh':'NOT_RUN_CPU_ENVIRONMENT_NO_VERIFIED_GPU','complete_campus_mesh':False,'overall':'SPARSE_PARTIAL_RESULTS_ONLY' if stats else 'NO_RELIABLE_SPARSE_MODEL','same_input_retries':0}
receipt.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');report_path.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result),flush=True)
