"""Test two genuinely different capture positions, not faces from one panorama."""
from pathlib import Path
import cv2,numpy as np,json
ROOT=Path(__file__).resolve().parents[1]
detector=cv2.SIFT_create(nfeatures=5000)
data={}
for scene in ['scene_ef8a1b1d35eefd7f','scene_c5fd9763ca141592']:
    for face in 'fblr':
        image=cv2.imread(str(ROOT/'.cache/photos'/scene/(face+'.jpg')),0)
        points,desc=detector.detectAndCompute(image,None);data[scene,face]=(points,desc)
results=[]
for ground in 'bl':
    for aerial in 'fblr':
        a,da=data['scene_ef8a1b1d35eefd7f',ground];b,db=data['scene_c5fd9763ca141592',aerial]
        forward=cv2.BFMatcher().knnMatch(da,db,k=2);reverse=cv2.BFMatcher().knnMatch(db,da,k=2)
        rev={(x.trainIdx,x.queryIdx) for x,y in reverse if x.distance<.68*y.distance}
        good=[x for x,y in forward if x.distance<.68*y.distance and (x.queryIdx,x.trainIdx) in rev]
        if len(good)<12:results.append({'ground':ground,'aerial':aerial,'matches':len(good),'status':'INSUFFICIENT_MATCHES'});continue
        p=np.float32([a[x.queryIdx].pt for x in good]);q=np.float32([b[x.trainIdx].pt for x in good]);K=np.array([[768,0,767.5],[0,768,767.5],[0,0,1.]])
        E,mask=cv2.findEssentialMat(p,q,K,cv2.USAC_MAGSAC,prob=.999,threshold=1.5)
        if E is None:continue
        n,R,t,posemask=cv2.recoverPose(E,p,q,K,mask=mask);inliers=posemask.ravel()!=0
        _,Hmask=cv2.findHomography(p,q,cv2.USAC_MAGSAC,2)
        rays1=np.c_[p,np.ones(len(p))]@np.linalg.inv(K).T;rays2=np.c_[q,np.ones(len(q))]@np.linalg.inv(K).T@R
        rays1/=np.linalg.norm(rays1,axis=1)[:,None];rays2/=np.linalg.norm(rays2,axis=1)[:,None]
        angles=np.rad2deg(np.arccos(np.clip((rays1*rays2).sum(1),-1,1)))
        median=float(np.median(angles[inliers])) if n else 0.
        result={'ground':ground,'aerial':aerial,'matches':len(good),'positive_depth_inliers':n,'homography_inliers':int(Hmask.sum()) if Hmask is not None else 0,'median_parallax_degrees':median,'status':'CANDIDATE_ONLY_NEEDS_DISTRIBUTION_AND_REPEAT_VALIDATION' if n>=50 and median>=2 else 'INSUFFICIENT_RELIABLE_3D_CONSTRAINTS'}
        results.append(result)
report={'purpose':'Feasibility probe, not COLMAP reconstruction or mesh','independent_capture_points':2,'absolute_scale_available':False,'pairs':results}
(ROOT/'reports/multiview-probe.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
