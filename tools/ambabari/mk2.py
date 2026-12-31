import json,math,numpy as np
from rasterio.warp import transform
from PIL import Image,ImageDraw,ImageFont
T=json.load(open('town.json'));A=np.load('ht.npy');tr=json.load(open('ht.json'));rot=T['rot'];la,lo=26.9446,75.7768;kx=111320*math.cos(math.radians(la));ky=110800
X0,X1,Z0,Z1=-53,112,-210,72;CX,CZ=30,-66
g0x,g1x,g0z,g1z=-215,275,-320,190;S=.5
xs=np.arange(g0x,g1x,S)+S/2;zs=np.arange(g0z,g1z,S)+S/2;X,Z=np.meshgrid(xs,zs);c,s=math.cos(rot),math.sin(rot)
E=X*c+Z*s;N=X*s-Z*c
u,v=transform('EPSG:4326','EPSG:32643',(lo+E/kx).ravel(),(la+N/ky).ravel())
i=((np.array(u)-tr[2])/.5).astype(int).clip(0,2079);j=((tr[5]-np.array(v))/.5).astype(int).clip(0,2079);H=A[1][j,i].reshape(X.shape);P=A[2][j,i].reshape(X.shape)
ix=lambda x:int(round((x-g0x)/S));iz=lambda z:int(round((z-g0z)/S))
B=[q[:4]+['f'] for q in T['b'] if g0x+2<q[0] and q[1]<g1x-2 and g0z+2<q[2] and q[3]<g1z-2]
# roads: distance of every cell from the middle of a road
HW=dict(tertiary=4,primary=5,secondary=5,residential=2.8,service=2.4)
ways=[]
for h,n,W in T['w']:
  if h not in HW:continue
  if any(-60<a<45 and -112<b<-20 for a,b in W) and h in('residential','service') and all(b<0 and b>-115 for a,b in W) and all(a<46 for a,b in W): tag='c'
  else: tag=''
  ways.append([h,n,W,HW[h],tag])
road=np.full(X.shape,99.)
for h,n,W,w,t in ways:
  for (ax,az),(bx,bz) in zip(W,W[1:]):
    l2=(bx-ax)**2+(bz-az)**2 or 1e-9;x_=slice(max(0,ix(min(ax,bx)-12)),ix(max(ax,bx)+12));z_=slice(max(0,iz(min(az,bz)-12)),iz(max(az,bz)+12))
    x,z=X[z_,x_],Z[z_,x_]
    if not x.size:continue
    k=np.clip(((x-ax)*(bx-ax)+(z-az)*(bz-az))/l2,0,1);d=np.hypot(x-ax-k*(bx-ax),z-az-k*(bz-az))-w;road[z_,x_]=np.minimum(road[z_,x_],d)
# houses the outline data missed but the height data shows
def ero(M,n):
  for _ in range(n):
    m=M.copy();m[1:]&=M[:-1];m[:-1]&=M[1:];m[:,1:]&=M[:,:-1];m[:,:-1]&=M[:,1:];M=m
  return M
full=ero((H>3.4)&(P>.35),2)&(road>1.7);free=full.copy()
for q in B:free[max(0,iz(q[2])):iz(q[3]),max(0,ix(q[0])):ix(q[1])]=0
def biggest(F,cap):
  h=np.zeros(F.shape[1],int);best=(0,)
  for r in range(F.shape[0]):
    h=np.where(F[r],np.minimum(h+1,cap),0);st=[]
    for k in range(len(h)+1):
      cur=h[k] if k<len(h) else 0;s0=k
      while st and st[-1][1]>=cur:
        s0,hh=st.pop();w=min(k-s0,cap)
        if w>=11 and hh>=11 and w*hh>best[0]:best=(w*hh,s0,s0+w,r-hh+1,r+1)
      st.append((s0,cur))
  return best
new=0
for z in range(0,free.shape[0],50):   # work in tiles, quick enough
  for x in range(0,free.shape[1],50):
    while True:
      F=free[z:z+76,x:x+76];b=biggest(F,28)
      if b[0]==0:break
      a0,a1,b0,b1=x+b[1],x+b[2],z+b[3],z+b[4];free[b0:b1,a0:a1]=0;new+=1
      B.append([g0x+a0*S,g0x+a1*S,g0z+b0*S,g0z+b1*S,'r'])
print('outlines',len(B)-new,'from heights',new)
# keep every wall off the road: pull in the side that is in the way
out=[]
for q in B:
  q=q[:]
  for _ in range(60):
    R=road[iz(q[2]):iz(q[3]),ix(q[0]):ix(q[1])]
    if not R.size or R.min()>1.7:break
    e=[(R[:,0]<=1.7).sum()/R.shape[0],(R[:,-1]<=1.7).sum()/R.shape[0],(R[0]<=1.7).sum()/R.shape[1],(R[-1]<=1.7).sum()/R.shape[1]];k=int(np.argmax(e))
    if e[k]==0:break
    q[k]+=.5 if k in(0,2) else -.5
  if q[1]-q[0]<2 or q[3]-q[2]<2:continue
  v=H[iz(q[2]):iz(q[3]),ix(q[0]):ix(q[1])];h=float(np.percentile(v,75))
  q[4:]=[h,q[4]];out.append(q)
# grow small gaps shut: neighbours nearer than 0.7 m touch in reality
for n,a in enumerate(out):
  for b in out:
    if a is b:continue
    if min(a[3],b[3])-max(a[2],b[2])>1 and 0<b[0]-a[1]<.75:a[1]=b[0]
    if min(a[1],b[1])-max(a[0],b[0])>1 and 0<b[2]-a[3]<.75:a[3]=b[2]
bad=0
for n,a in enumerate(out):
  for b in out[n+1:]:
    dx=min(a[1],b[1])-max(a[0],b[0]);dz=min(a[3],b[3])-max(a[2],b[2])
    if dx>.01 and dz>.01:
      bad+=1
      if dx<dz:
        if a[0]<b[0]:a[1]=b[0]
        else:b[1]=a[0]
      else:
        if a[2]<b[2]:a[3]=b[2]
        else:b[3]=a[2]
print('overlaps left',bad)
out=[q for q in out if q[1]-q[0]>1.5 and q[3]-q[2]>1.5]
sh=lambda x,z:(round(x-CX,2),round(z-CZ,2))
res=[]
for x0,x1,z0,z1,h,k in out:
  a,b=sh(x0,z0);c_,d=sh(x1,z1);inside=x0>=X0+.9 and x1<=X1-.9 and z0>=Z0+.9 and z1<=Z1-.9
  big=min(x1-x0,z1-z0)>=5.5 and h>=3.6
  if h<1 and not inside:continue
  if not inside and math.hypot((x0+x1)/2-CX,(z0+z1)/2-CZ)>235:continue
  y=max(4.5,round(h/1.5)*1.5) if big else max(2.4,round(h/1.5)*1.5)
  res.append([a,c_,b,d,y,2 if inside and big else 1 if inside else 0,0 if k=='f' else 1])
W=[[h,n,[list(sh(*p)) for p in P],w,t] for h,n,P,w,t in ways if min(math.hypot(p[0]-CX,p[1]-CZ) for p in P)<260]
G=[[n,[list(sh(*p)) for p in Q]] for n,Q in T['g']]
json.dump(dict(t=[X0-CX,X1-CX,Z0-CZ,Z1-CZ],b=res,w=W,g=G),open('map.json','w'))
print('roofs',sum(q[5]==2 for q in res),'sheds',sum(q[5]==1 for q in res),'outer',sum(q[5]==0 for q in res),'roof area',round(sum((q[1]-q[0])*(q[3]-q[2]) for q in res if q[5]==2)))
osm=[[e['tags']['name'],e.get('lat'),e.get('lon')] for e in json.load(open('osm.json'))['elements'] if e['type']=='node' and 'name' in e.get('tags',{})]
c,s=math.cos(-rot),math.sin(-rot);print([(n,round(((o-lo)*kx*c-(a-la)*ky*s)-CX),round(-((o-lo)*kx*s+(a-la)*ky*c)-CZ)) for n,a,o in osm if abs(o-lo)<.0025 and abs(a-la)<.003])
print([(p[0],p[1],p[3],round(p[4]-CX),round(p[5]-CZ)) for p in T['p'] if X0-15<p[4]<X1+25 and Z0-40<p[5]<Z1+30])
x0,x1,z0,z1=X0-CX-10,X1-CX+10,Z0-CZ-10,Z1-CZ+10;k=5.6;pp=lambda x,z:((x-x0)*k,(z-z0)*k);im=Image.new('RGB',(int((x1-x0)*k),int((z1-z0)*k)),'#e9e4d8');d=ImageDraw.Draw(im);F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf',11)
for n,Q in G:d.polygon([pp(*q) for q in Q],fill='#b8d8a0')
for h,n,Q,w,t in W:d.line([pp(*q) for q in Q],fill='#fff' if t=='' else '#ccd',width=int(2*w*k))
for n,q in enumerate(res):
  y=q[4];g=int(max(60,240-y*12));d.rectangle([*pp(q[0],q[2]),*pp(q[1],q[3])],fill=((g,int(g*.75),int(g*.6)) if q[6]==0 else (int(g*.7),int(g*.8),g)) if q[5]==2 else '#ddd',outline='#332');d.text((pp(q[0],q[2])[0]+2,pp(q[0],q[2])[1]),'%d:%g'%(n,y),fill='#fff' if g<140 and q[5]==2 else '#000',font=F)
a=pp(X0-CX,Z0-CZ);b=pp(X1-CX,Z1-CZ);d.rectangle([*a,*b],outline='#00f')
for z in range(-140,150,20):d.text((2,pp(0,z)[1]),str(z),fill='red',font=F)
for x in range(-80,90,20):d.text((pp(x,0)[0],2),str(x),fill='red',font=F)
im.save('map.png')
# ---- the file the game loads ----
def clip(Q,m=245):
  o=[];cur=[]
  for a,b in zip(Q,Q[1:]):
    if min(math.hypot(*a),math.hypot(*b))<m or (min(a[0],b[0])<m and max(a[0],b[0])>-m and min(a[1],b[1])<m and max(a[1],b[1])>-m and math.dist(a,b)<200 and math.hypot((a[0]+b[0])/2,(a[1]+b[1])/2)<m+60):
      if not cur:cur=[a]
      cur.append(b)
    elif cur:o.append(cur);cur=[]
  if cur:o.append(cur)
  return o
kind=dict(tertiary=1,primary=1,secondary=1)
R=[[kind.get(h,0),w,[round(v,1) for p in Q for v in p]] for h,n,P,w,t in W for Q in clip(P)]
PL=[["Santa Kidz Play School",35,-89,'o'],["ICICI Bank",32,-85,'o'],["Egg Tadka",45,-71,1],["Blossoms Beauty Salon",32,-45,7],["Giftmitra Gifts",38,-46,9],["HDFC Bank",43,-15,'o'],["The Drapery Store",38,-2,5],["Sharrets Nutritions",34,4,8],["Saavi Boutique",66,-22,5],["MDD Hospital",63,-110,'o'],["Pandia Hospital",45,-143,'o'],["OYO Utsav Niwas",-60,104,'o']]
D=dict(t=[X0-CX,X1-CX,Z0-CZ,Z1-CZ],b=[[round(v,1) for v in q[:5]]+[q[5]] for q in res],r=R,park=[v for p in G[0][1] for v in p],circle=[23.5,99.8,30.3],places=PL,home=[47,-79])
open('jagah.js','w').write('/* Ambabari, Jaipur: houses [x0,x1,z0,z1,height,kind] and roads [main,half width,points] in metres.\n   Made by tools/ambabari from OpenStreetMap (ODbL), Overture Maps (ODbL) and Google Open Buildings (CC BY 4.0). */\nwindow.AMBABARI='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
print('roads',len(R),'home',[q for q in res if q[0]<47<q[1] and q[2]<-79<q[3]])
