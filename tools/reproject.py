"""Rectilinear views from original cube faces. Produces no new geometry."""
from pathlib import Path
import sys,math
import numpy as np
import cv2
ROOT=Path(__file__).resolve().parents[1]
def rays(width,height,fov,yaw,pitch):
    f=width/(2*np.tan(np.deg2rad(fov)/2));yy,xx=np.mgrid[:height,:width]
    v=np.stack([(xx+.5-width/2)/f,-(yy+.5-height/2)/f,np.ones_like(xx)],axis=-1)
    y,p=np.deg2rad([yaw,pitch]);R=np.array([[np.cos(y),np.sin(y)*np.sin(p),np.sin(y)*np.cos(p)],[0,np.cos(p),-np.sin(p)],[-np.sin(y),np.cos(y)*np.sin(p),np.cos(y)*np.cos(p)]])
    # Positive pitch looks up.
    return v@R.T
def view(scene,yaw,pitch,fov,width=2000,height=1200):
    v=rays(width,height,fov,yaw,-pitch);x,y,z=np.moveaxis(v,-1,0);absx,absy,absz=abs(x),abs(y),abs(z);out=np.zeros((height,width,3),np.uint8)
    selections=[('f',(absz>=absx)&(absz>=absy)&(z>0),x/absz,-y/absz),('b',(absz>=absx)&(absz>=absy)&(z<=0),-x/absz,-y/absz),('l',(absx>absz)&(absx>=absy)&(x<0),z/absx,-y/absx),('r',(absx>absz)&(absx>=absy)&(x>=0),-z/absx,-y/absx),('u',(absy>absx)&(absy>absz)&(y>0),x/absy,z/absy),('d',(absy>absx)&(absy>absz)&(y<=0),x/absy,-z/absy)]
    for face,mask,u,v in selections:
        im=cv2.imread(str(ROOT/'.cache/photos'/scene/(face+'.jpg')));n=im.shape[0]
        mapped=cv2.remap(im,((u+1)*n/2-.5).astype('float32'),((v+1)*n/2-.5).astype('float32'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);out[mask]=mapped[mask]
    return out
if __name__=='__main__':
    cv2.imwrite(str(ROOT/'.cache/library-reference.jpg'),view('scene_ef8a1b1d35eefd7f',-135,10,90,2000,1200))
