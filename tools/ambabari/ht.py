import json,math,rasterio,numpy as np
from rasterio.warp import transform
from rasterio.features import geometry_mask
from rasterio.windows import from_bounds
j=json.load(open('h.json'));print([b.get('id') for b in j['bands']])
X,Y=577109.5,2980536.
S=[]
for q in j['tilesets'][0]['sources']:
  a=q['affineTransform'];d=q['dimensions'];x0,y1=a['translateX'],a['translateY']
  if x0+600<X<x0+d['width']*.5-600 and y1-d['height']*.5+600<Y<y1-600:S.append(q)
print(S)
u=j['uriPrefix'].replace('gs://','/vsicurl/https://storage.googleapis.com/')+S[0]['uris'][0]
with rasterio.open(u) as r:
  print(r.profile)
  w=from_bounds(X-520,Y-520,X+520,Y+520,r.transform).round_offsets().round_lengths();A=r.read(window=w);t=r.window_transform(w)
np.save('ht.npy',A);print(A.shape,[(b.min(),float(np.nanmean(b)),b.max()) for b in A])
H=json.dumps(list(t)[:6]);open('ht.json','w').write(H);print(H)
