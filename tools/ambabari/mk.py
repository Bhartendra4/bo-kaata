import json,math,numpy as np
from rasterio.warp import transform
from PIL import Image,ImageDraw,ImageFont
la,lo=26.9446,75.7768;kx=111320*math.cos(math.radians(la));ky=110800
A=np.load('ht.npy')[1];tr=json.load(open('ht.json'))
def poly(b):
  r=b['g']['coordinates'];return r[0] if b['g']['type']=='Polygon' else r[0][0]
B=[json.loads(l) for l in open('b.json')]
R=300
# the turn that lines most walls up with the axes
def ang(rng):
  s=c=0
  for b in B:
    r=poly(b);P=[((x-lo)*kx,(y-la)*ky) for x,y in r]
    if not(-20<P[0][0]<200 and -90<P[0][1]<180):continue
    for p,q in zip(P,P[1:]):
      l=math.dist(p,q);a=math.atan2(q[1]-p[1],q[0]-p[0])*4;s+=l*math.sin(a);c+=l*math.cos(a)
  return math.atan2(s,c)/4
rot=ang(0);print('rot',math.degrees(rot));c,s=math.cos(-rot),math.sin(-rot)
def f(x,y):
  X=(x-lo)*kx;Y=(y-la)*ky;return X*c-Y*s,-(X*s+Y*c)
def height(r):
  xs,ys=transform('EPSG:4326','EPSG:32643',[p[0] for p in r],[p[1] for p in r]);px=[((x-tr[2])/.5,(tr[5]-y)/.5) for x,y in zip(xs,ys)]
  x0=int(min(p[0] for p in px));y0=int(min(p[1] for p in px));w=int(max(p[0] for p in px))-x0+2;h=int(max(p[1] for p in px))-y0+2
  if x0<0 or y0<0 or x0+w>=A.shape[1] or y0+h>=A.shape[0]:return None
  m=Image.new('1',(w,h));ImageDraw.Draw(m).polygon([(p[0]-x0,p[1]-y0) for p in px],fill=1);v=A[y0:y0+h,x0:x0+w][np.array(m)]
  return float(np.percentile(v,75)) if len(v)>4 else None
S=.25
def rects(P,depth=0):
  x0=min(p[0] for p in P)-.5;z0=min(p[1] for p in P)-.5;w=int((max(p[0] for p in P)-x0+.5)/S)+1;h=int((max(p[1] for p in P)-z0+.5)/S)+1
  m=Image.new('1',(w,h));ImageDraw.Draw(m).polygon([((p[0]-x0)/S,(p[1]-z0)/S) for p in P],fill=1);M=np.array(m)
  def bb(m):
    n=m.sum()
    if n<8:return None
    # edges where at least a third of the usual width is filled, so slanted corners do not swell the box
    a=m.sum(0);b=m.sum(1);i=np.where(a>.4*np.percentile(a[a>0],80))[0];j=np.where(b>.4*np.percentile(b[b>0],80))[0]
    return i[0],i[-1]+1,j[0],j[-1]+1
  def err(m,q):
    if q is None:return m.sum()
    t=np.zeros_like(m);t[q[2]:q[3],q[0]:q[1]]=1;return (t!=m).sum()
  def go(m,k):
    q=bb(m);e=err(m,q);n=m.sum()
    if q is None:return []
    if k==0 or e<.13*n or e*S*S<14:return [q]
    best=None
    for ax,L in((0,range(q[0]+16,q[1]-16,4)),(1,range(q[2]+16,q[3]-16,4))):
      for t in L:
        a=m.copy();b=m.copy()
        if ax==0:a[:,t:]=0;b[:,:t]=0
        else:a[t:]=0;b[:t]=0
        v=err(a,bb(a))+err(b,bb(b))
        if best is None or v<best[0]:best=(v,a,b)
    if best is None or best[0]>.75*e:return [q]
    return go(best[1],k-1)+go(best[2],k-1)
  return [[x0+a*S,x0+b*S,z0+c_*S,z0+d*S] for a,b,c_,d in go(M,2)]
out=[]
for b in B:
  r=poly(b);P=[f(*p) for p in r]
  if max(math.hypot(*p) for p in P)>R*1.35:continue
  h=height(r)
  for q in rects(P):out.append(q+[h,b['n'],b['src'][0]])
# no two may overlap: give back half each along the thinner side
for _ in range(6):
  n=0
  for i,a in enumerate(out):
    for b in out[i+1:]:
      dx=min(a[1],b[1])-max(a[0],b[0]);dz=min(a[3],b[3])-max(a[2],b[2])
      if dx>.01 and dz>.01:
        n+=1
        if dx<dz:
          t=dx/2
          if a[0]<b[0]:a[1]-=t;b[0]+=t
          else:a[0]+=t;b[1]-=t
        else:
          t=dz/2
          if a[2]<b[2]:a[3]-=t;b[2]+=t
          else:a[2]+=t;b[3]-=t
  print('overlaps',n)
out=[q for q in out if q[1]-q[0]>1.5 and q[3]-q[2]>1.5]
ways=[]
for e in json.load(open('osm.json'))['elements']:
  t=e.get('tags',{})
  if e['type']=='way' and 'highway' in t and t['highway'] not in('footway','steps','path'):
    P=[f(g['lon'],g['lat']) for g in e['geometry']]
    if min(math.hypot(*p) for p in P)<R*1.3:ways.append([t['highway'],t.get('name'),[[round(a,1),round(b,1)] for a,b in P]])
parks=[[t.get('name'),[[round(a,1),round(b,1)] for a,b in [f(g['lon'],g['lat']) for g in e['geometry']]]] for e in json.load(open('osm.json'))['elements'] for t in [e.get('tags',{})] if e['type']=='way' and t.get('leisure') in('park','garden') and math.hypot(*f(e['geometry'][0]['lon'],e['geometry'][0]['lat']))<R]
pl=[]
for l in open('p.json'):
  q=json.loads(l);x,z=f(q['x'],q['y'])
  if math.hypot(x,z)<R:pl.append([q['n'],q['c'],q['bc'],round(q['cf'],2),round(x,1),round(z,1)])
json.dump(dict(rot=rot,b=out,w=ways,g=parks,p=pl),open('town.json','w'),ensure_ascii=False)
hs=sorted(q[4] for q in out if q[4] is not None);print(len(out),'h',[round(hs[len(hs)*k//10],1) for k in range(10)])
