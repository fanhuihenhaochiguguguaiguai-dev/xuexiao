"""Bounded official COLMAP CPU pilot; one perspective per independent station."""
from pathlib import Path
import json,shutil,pycolmap
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'.cache/sfm';I=D/'images';I.mkdir(parents=True,exist_ok=True)
inputs=[('library-ground.jpg',ROOT/'.cache/library-reference.jpg',2000,1200,1000),('lake-west.jpg',ROOT/'.cache/photos/scene_6d97932898a28489/l.jpg',1536,1536,768),('lake-east.jpg',ROOT/'.cache/photos/scene_14639954a942a1c0/l.jpg',1536,1536,768),('library-aerial.jpg',ROOT/'.cache/photos/scene_c5fd9763ca141592/f.jpg',1536,1536,768)]
database=D/'database.db'
for name,path,w,h,f in inputs:
    shutil.copy2(path,I/name)
    opts=pycolmap.FeatureExtractionOptions({'num_threads':4,'max_image_size':2000,'use_gpu':False,'sift':{'max_num_features':6000}})
    reader=pycolmap.ImageReaderOptions({'camera_model':'PINHOLE','camera_params':f'{f},{f},{w/2-.5},{h/2-.5}'})
    pycolmap.extract_features(database,I,[name],pycolmap.CameraMode.PER_IMAGE,reader,opts,pycolmap.Device.cpu)
pycolmap.match_exhaustive(database,matching_options=pycolmap.FeatureMatchingOptions({'num_threads':4,'use_gpu':False,'guided_matching':True}),device=pycolmap.Device.cpu)
options=pycolmap.IncrementalPipelineOptions({'num_threads':4,'ba_refine_focal_length':False,'ba_refine_extra_params':False})
models=pycolmap.incremental_mapping(database,I,D/'sparse',options=options)
stats=[{'registered_images':r.num_reg_images(),'points3D':r.num_points3D(),'mean_reprojection_error':r.compute_mean_reprojection_error(),'images':[im.name for im in r.images.values() if im.has_pose]} for r in models.values()]
passed=any(r['registered_images']>=3 and r['points3D']>=100 and r['mean_reprojection_error']<=1.5 for r in stats)
report={'tool':'Official pycolmap '+pycolmap.__version__,'device':'CPU','independent_stations':4,'same_station_faces_not_used_as_independent_views':True,'sparse_gate_passed':passed,'models':stats,'absolute_metric_scale':'MISSING_MEASURED_ANCHOR','dense_mesh':'NOT_RUN','conclusion':'SPARSE_CANDIDATE_ONLY_NOT_COMPLETE_MODEL' if passed else 'SPARSE_NOT_RELIABLE_ENOUGH_DO_NOT_RUN_DENSE'}
(ROOT/'reports/colmap-pilot.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
