"""Verify the exact install candidate and every byte of the offline scene content."""
from pathlib import Path
import subprocess,zipfile,hashlib,base64,json,re
root=Path(__file__).resolve().parent.parent
out=root/'android-release/1.0.5-r14'
apk=out/'Longhu-1.0.5-r14-Android.apk'
import os,gzip
sdk=Path(os.environ['ANDROID_BUILD_TOOLS'])
def check(*args):
 return subprocess.check_output(args,stderr=subprocess.STDOUT,text=True)
def cert(f):
 s=check('java','-jar',sdk/'lib/apksigner.jar','verify','--verbose','--print-certs',f)
 assert 'Verified using v2 scheme (APK Signature Scheme v2): true' in s
 assert 'Verified using v3 scheme (APK Signature Scheme v3): true' in s
 return re.search(r'certificate SHA-256 digest: (\S+)',s).group(1)
cert(apk)
check(sdk/'zipalign','-c','4',apk)
print('PASS local signature v2, v3, alignment')
badges=check(sdk/'aapt','dump','badging',apk)
assert "name='org.longzihu.afterlight' versionCode='14' versionName='1.0.5'" in badges
assert "launchable-activity: name='org.longzihu.afterlight.Afterlight'" in badges
assert 'INTERNET' not in badges and "sdkVersion:'26'" in badges
assert 'screenOrientation(0x0101001e)=(type 0x10)0x6' in check(sdk/'aapt','dump','xmltree',apk,'AndroidManifest.xml')
print('PASS landscape sensor orientation')
print('PASS launchable activity, package, Android 8+, no network permission')
with zipfile.ZipFile(apk) as z:
 assert z.testzip() is None
 assert {'AndroidManifest.xml','classes.dex','assets/campus.dat','resources.arsc'}.issubset(set(z.namelist()))
 assert z.read('classes.dex')[:3]==b'dex'
 assert b'longzihu.local/index.html' in z.read('classes.dex')
 assert not [f for f in z.namelist() if f.lower().endswith(('.p12','.pem','.keystore','.mp4','.zip','.exe'))]
 raw=z.read('assets/campus.dat')
 assert hashlib.sha256(raw).hexdigest().encode() in z.read('classes.dex')
 h=gzip.decompress(raw)
 assert b'sourceMappingURL' not in h
 print('PASS SHA256 resource binding in DEX, no source maps')
 assert h==(out/'dist/index.html').read_bytes() and h==(root/'dist/index.html').read_bytes()
 assert b'window.testGame' not in h and b'window.manual' not in h
 assert "制作信息".encode() not in h and b"confirmFree" in h
 assert not re.search(rb'<(?:script|img|link)[^>]*(?:src|href)=["\']https?://',h)
 assert all(k.encode() in h for k in ['1.0.5','id="jump"','id="fly"','id="joystick"','id="down"','id="realm"','id="fire"','id="weekend"','id="outbreak"','id="pass22"','id="book21"','id="hitBall"','id="cloud"','id="reticle"','id="rain"','id="shape"'])
 pack=json.JSONDecoder().raw_decode(h.split(b'window.PACK=',1)[1].decode())[0]
 for name,data in pack.items():
  path=root/('ref/actor.glb' if name=='character' else 'assets/'+name)
  asset=base64.b64decode(data,validate=True)
  assert len(asset)>0
  if name=='forest.bin':assert path.read_bytes().startswith(asset)
  elif name=='character':assert hashlib.sha256(asset).hexdigest()=='dfb230fc1f942f259dd00281a1186953ad602fc5d69067ce63e24b2aa439736b'
  else:assert asset==path.read_bytes()
 assert {'character','forest.bin'}.issubset(pack)
 assert set(pack)=={f.name for f in (root/'assets').iterdir() if not f.name.endswith('.txt') and f.name!='leaf3.png'}|{'character'}
 print('PASS APK CRC, complete embedded page,',len(pack),'runtime resources verified and no test API')
d=hashlib.sha256(apk.read_bytes()).hexdigest()
(out/'SHA256SUMS.txt').write_text(d+'  '+apk.name+'\n')
print(apk.name,apk.stat().st_size,'bytes',d)
