/* 3D chhat: a separate real-time mode. index.html loads this file only when the player opens it,
   and lends it the kite art, coins and sounds. Nothing here touches the 1 v 1 game. Needs three.js r128. */
window.CHHAT=function(api,duo=null){
const T=THREE,{KITES,tex,noise,clamp,store}=api;
const lerp=(a,b,t)=>a+(b-a)*t,ease=(k,dt)=>1-Math.exp(-k*dt),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),lin=c=>new T.Color(c).convertSRGBToLinear();
const turn=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
let seed=20261;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pickOf=a=>a[rnd()*a.length|0];

/* ---------- time of day ---------- */
const LOOKS={
subah:{n:'Subah',sun:'#ffbd8a',power:2.1,at:[-.62,.34,-.7],dome:'#c3cdf0',earth:'#b98f70',amb:.75,fog:'#e3c6b2',haze:.0085,win:.1,cover:-.03,star:0,zen:[.36,.53,.76],mid:[.8,.76,.8],hor:[1,.79,.58],glow:[.6,.36,.14],lit:[1,.88,.76],shade:[.66,.6,.7]},
din:{n:'Din',sun:'#fff0d8',power:2.15,at:[-.55,.72,.42],dome:'#bcd8f7',earth:'#b39474',amb:.8,fog:'#cfd6da',haze:.0055,win:0,cover:0,star:0,zen:[.2,.45,.75],mid:[.58,.75,.89],hor:[.9,.88,.84],glow:[.12,.08,.03],lit:[1,.985,.95],shade:[.7,.75,.83]},
shaam:{n:'Shaam',sun:'#ff9a58',power:2.3,at:[.5,.27,-.82],dome:'#a79fd6',earth:'#a5705c',amb:.68,fog:'#d8957a',haze:.0075,win:.28,cover:.05,star:0,zen:[.17,.22,.46],mid:[.72,.44,.5],hor:[1,.6,.29],glow:[.7,.3,.06],lit:[1,.62,.42],shade:[.4,.27,.42]},
raat:{n:'Raat',sun:'#a8c0ff',power:.75,at:[-.4,.66,-.5],dome:'#5a70b4',earth:'#5a4a56',amb:.5,fog:'#1a2038',haze:.0075,win:.5,cover:-.08,star:1,zen:[.018,.035,.1],mid:[.05,.08,.2],hor:[.2,.16,.25],glow:[0,0,0],lit:[.2,.23,.36],shade:[.06,.08,.16]}};
const saved=(()=>{try{return JSON.parse(store.get('bk-3d'))||{}}catch{return{}}})();
const int=(v,n,d=0)=>Number.isInteger(v)&&v>=0&&v<n?v:d;

/* ---------- people: one smooth skinned body, built from stacked rings ---------- */
const SKINS=['#e8b88f','#c98f62','#a26a42','#6f4529'],DYES=['#c62f3d','#1f5fa8','#e9a227','#2f8a5b','#7b3f98','#f0ebe0','#24283a','#e4708f'];
const DRESS=['Kurta pajama','T-shirt jeans','Kurta jacket','Kurti salwar'],HAIR=['Chhote baal','Lambe baal','Choti','Pagdi','Topi'];
const me={dress:int(saved.dress,4),dye:int(saved.dye,8),dye2:int(saved.dye2,8,6),skin:int(saved.skin,4,1),hair:int(saved.hair,5)};
const keep=()=>store.set('bk-3d',JSON.stringify({...me,look,hint,tip}));
const JOINT=[[-1,0,.93,0],[0,0,.16,0],[1,0,.17,0],[2,0,.21,0],[3,0,.07,0],[2,-.2,.13,0],[5,0,-.27,0],[6,0,-.25,0],[2,.2,.13,0],[8,0,-.27,0],[9,0,-.25,0],[0,-.095,-.03,0],[11,0,-.42,0],[12,0,-.4,0],[0,.095,-.03,0],[14,0,-.42,0],[15,0,-.4,0]];
const bodyMat=new T.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.78,side:T.DoubleSide});
function human(o){
 const P=[],C=[],SI=[],SW=[],IX=[],tint=c=>{const q=lin(c);return[q.r,q.g,q.b]};
 const put=(x,y,z,c,w)=>{P.push(x,y,z);C.push(...c);const a=w.slice(0,4);while(a.length<4)a.push([0,0]);const s=a.reduce((t,q)=>t+q[1],0)||1;SI.push(...a.map(q=>q[0]));SW.push(...a.map(q=>q[1]/s))};
 /* rings: [y, half width, half depth, x, z, colour] from top or bottom, w(x,y,z) gives the bones */
 const stack=(rings,col,w,n=14,shape)=>{const b=P.length/3,base=tint(col);rings.forEach(([y,a,d,x=0,z=0,c])=>{const q=c?tint(c):base;for(let i=0;i<n;i++){const t=i/n*2*Math.PI,s=shape?shape(t,y):1,X=x+Math.sin(t)*a*s,Z=z+Math.cos(t)*d*s;put(X,y,Z,q,w(X,y,Z))}});
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,p=b+r*n;IX.push(p+i,p+n+i,p+j,p+j,p+n+i,p+n+j)}
  for(const r of[0,rings.length-1]){const[y,,,x=0,z=0,c]=rings[r],m=P.length/3;put(x,y,z,c?tint(c):base,w(x,y,z));for(let i=0;i<n;i++)IX.push(m,b+r*n+i,b+r*n+(i+1)%n)}};
 const blob=(bone,x,y,z,a,h,d,c,n=9)=>{const r=[];for(let i=0;i<=6;i++){const t=i/6*Math.PI,s=Math.max(.05,Math.sin(t));r.push([y+Math.cos(t)*h,a*s,d*s,x,z])}stack(r,c,()=>[[bone,1]],n)};
 const mix=(y,a,b,lo,hi,s=.05)=>{const m=clamp((y-(hi-s))/(2*s),0,1);return[[b,m],[a,1-m]]};
 const trunk=(x,y)=>y<1.17?mix(y,0,1,0,1.07,.07):y<1.4?mix(y,1,2,0,1.24,.07):mix(y,2,3,0,1.45,.03);
 const skin=SKINS[o.skin],top=DYES[o.dye],two=DYES[o.dye2],hairC=o.grey?'#b9b5ae':'#17120f',long=o.dress!==1,gold='#e3b34a',f=o.dress===3;
 const legC=o.dress===1?'#2c4468':o.dress===3?two:'#efe9dc',loose=o.dress===1?.012:.026;
 /* trunk */
 const wd=f?.93:1;stack([[.88,.15,.105],[.98,.148*(f?.9:1),.104],[1.08,.15*wd,.107],[1.2,.17*wd,.12],[1.32,.186*wd,.122],[1.385,.178*wd,.106],[1.43,.125,.085],[1.465,.066,.062],[1.485,.058,.056]],top,trunk,18);
 stack([[1.44,.05,.052],[1.5,.047,.05,0,.004],[1.56,.05,.055,0,.008]],skin,(x,y)=>mix(y,3,4,0,1.53,.03),10);
 if(long){const leg=(x,y)=>{const t=clamp((.95-y)/.4,0,1)*.8,r=clamp(.5-x*4,0,1);return[[0,1-t],[11,t*r],[14,t*(1-r)]]},end=f?.5:.56;stack([[.99,.155*wd,.112],[.93,.18,.13],[.86,.198,.15],[.76,.21,.166],[.66,.22,.176],[end+.035,.231,.186],[end+.034,.232,.187,0,0,gold],[end,.235,.19,0,0,gold]],top,leg,20)}
 if(long)for(let i=0;i<4;i++)blob(2,0,1.42-i*.055,.098+i*.009-(i?0:.008),.008,.008,.006,gold,6);
 if(o.dress===2)stack([[.93,.164,.12],[1.08,.163,.121],[1.2,.182,.133],[1.32,.197,.134],[1.39,.186,.115],[1.44,.118,.09]],two,trunk,18);
 if(f)stack([[1.44,.075,.012,.03,-.092],[1.3,.08,.01,.04,-.142],[1.1,.085,.01,.05,-.138],[.9,.095,.01,.055,-.165],[.74,.1,.01,.06,-.18]],two,(x,y)=>trunk(x,Math.max(y,1)),10);
 /* arms and hands */
 for(const s of[-1,1]){const b=s<0?5:8,x=s*.194,w=(X,y)=>y>1.24?mix(y,b,2,0,1.43,.035):mix(y,b+1,b,0,1.12,.04),sl=long?.011:.014;
  stack([[1.43,.03,.03,x*.86],[1.41,.045+sl,.05+sl,x*.93],[1.36,.05+sl,.054+sl,x],[1.25,.05+sl,.05+sl,x],[1.17,.046+sl,.046+sl,x],...(long?[[1.12,.045+sl,.045+sl,x],[1.0,.042+sl,.042+sl,x],[.91,.038+sl,.038+sl,x]]:[])],top,w,12);
  stack([[1.2,.045,.045,x],[1.12,.042,.042,x],[1.03,.041,.041,x],[.93,.033,.031,x],[.865,.027,.024,x]],skin,w,10);
  const h=()=>[[b+2,1]];stack([[.88,.026,.022,x],[.84,.022,.038,x,.004],[.8,.019,.042,x,.004],[.775,.016,.04,x,.004]],skin,h,10);
  for(let i=0;i<4;i++)stack([[.785,.0095,.0095,x,-.026+i*.02],[.75,.0092,.0092,x-s*.006,-.026+i*.02],[.715+Math.abs(i-1.5)*.006,.0075,.0075,x-s*.018,-.025+i*.019]],skin,h,6);
  stack([[.845,.012,.012,x-s*.008,.036],[.81,.011,.011,x-s*.018,.054],[.785,.008,.008,x-s*.024,.058]],skin,h,6)}
 /* legs and shoes */
 for(const s of[-1,1]){const b=s<0?11:14,x=s*.095,w=(X,y)=>y>.7?mix(y,b,0,0,.93,.04):mix(y,b+1,b,0,.48,.05),e=loose;
  stack([[.95,long?.05:.08,.08,x*.8],[.88,(long?.07:.09)+e*.4,.09+e*.4,x*(long?.9:1)],[.74,.08+e,.085+e,x],[.6,.068+e,.072+e,x],[.48,.058+e,.062+e,x],[.34,.055+e,.06+e,x],[.2,.045+e*.9,.05+e*.9,x],[.1,.04+(o.dress===1?e:0),.046+(o.dress===1?e:0),x]],legC,w,12);
  const c=o.dress===1?'#e8e6e2':'#7a4526',t=()=>[[b+2,1]];blob(b+2,x,.05,.055,.046,.045,.135,c,12);stack([[.012,.047,.13,x,.055],[.0,.046,.128,x,.055]],o.dress===1?'#9a9a98':'#3a2114',t,12);if(o.dress!==1)blob(b+2,x,.075,.185,.014,.022,.02,c,6)}
 /* head: skull, face, hair */
 const hd=()=>[[4,1]],y0=1.545,k=1.1,H=y=>y0+(y-y0)*k;
 stack([[1.492,.026,.026,0,.05],[1.508,.045,.05,0,.034],[1.535,.059,.072,0,.02],[1.57,.068,.085,0,.011],[1.605,.073,.091,0,.005],[1.645,.075,.094,0,0],[1.69,.071,.089,0,-.004],[1.725,.056,.071,0,-.006],[1.748,.03,.04,0,-.006]].map(([y,a,d,x,z])=>[H(y),a*k,d*k,x,z*k]),skin,hd,20);
 const dark='#'+lin(skin).multiplyScalar(.62).convertLinearToSRGB().getHexString();
 blob(4,0,H(1.598),.101,.0125,.026,.012,skin,8);blob(4,0,H(1.58),.107,.0165,.0095,.0125,skin,8);
 blob(4,0,H(1.548),.0935,.024,.0058,.009,f?'#a8404a':dark,10);blob(4,0,H(1.54),.0925,.019,.0055,.009,f?'#b04a52':dark,10);
 for(const s of[-1,1]){blob(4,s*.031,H(1.622),.083,.0155,.0095,.012,'#f4f1ea',10);blob(4,s*.031,H(1.622),.0915,.0075,.0078,.005,'#2a1a10',8);blob(4,s*.031,H(1.632),.0885,.018,.0032,.0085,dark,8);blob(4,s*.033,H(1.645),.092,.021,.0042,.007,hairC,8);blob(4,s*.083,H(1.605),-.004,.011,.027,.017,skin,8)}
 if(o.beard)stack([[1.482,.02,.02,0,.05],[1.505,.052,.056,0,.032],[1.535,.064,.076,0,.018],[1.56,.068,.082,0,.012]].map(([y,a,d,x,z])=>[H(y),a*k,d*k,x,z*k]),hairC,hd,20,(t,y)=>Math.cos(t)>.93&&y>1.53&&y<1.555?.93:1.02);
 else if(!f&&o.hair!==1&&o.hair!==2)for(const s of[-1,1])blob(4,s*.013,H(1.563),.0965,.015,.0045,.007,hairC,8);
 const shell=[[1.545,.07,.086,-.012],[1.58,.076,.094,-.008],[1.62,.08,.099,-.006],[1.66,.0815,.1015,-.006],[1.7,.077,.096,-.007],[1.735,.06,.076,-.008],[1.762,.03,.04,-.008]].map(([y,a,d,z])=>[H(y),a*k,d*k,0,z*k]);
 const line=(t,y)=>{const c=Math.cos(t);return y<H(1.68)&&c>.28?.86:y<H(1.6)&&c>-.25?.9:1};
 if(o.hair===3){const q=two;stack([[1.648,.083,.102,-.002],[1.665,.101,.12,-.002],[1.7,.108,.127,-.004],[1.74,.1,.117,-.008],[1.775,.075,.09,-.012],[1.79,.03,.04,-.012]].map(([y,a,d,z])=>[H(y),a*k,d*k,0,z]),q,hd,20,(t,y)=>1+.02*Math.sin(t*5+y*160));blob(4,.02,H(1.735),.128,.03,.045,.014,gold,8);stack(shell.slice(0,4),hairC,hd,20,(t,y)=>Math.cos(t)>-.15?.84:1)}
 else if(o.hair===4){stack(shell.slice(0,5),hairC,hd,20,line);stack([[1.675,.083,.103],[1.73,.08,.1],[1.755,.074,.094],[1.758,.03,.04]].map(([y,a,d])=>[H(y),a*k,d*k,0,-.006]),'#f3efe4',hd,20)}
 else{stack(shell,hairC,hd,20,line);if(o.hair===1)stack([[1.66,.08,.06,0,-.05],[1.55,.092,.055,0,-.062],[1.42,.1,.045,0,-.085],[1.34,.085,.03,0,-.1]],hairC,(x,y)=>mix(y,2,4,0,1.5,.05),14);
  if(o.hair===2){blob(4,0,1.62,-.115,.035,.035,.03,hairC);stack([[1.6,.026,.026,0,-.125],[1.5,.03,.026,0,-.14],[1.42,.024,.022,0,-.152],[1.34,.028,.024,0,-.158],[1.24,.022,.02,0,-.158],[1.2,.025,.022,0,-.156],[1.12,.008,.008,0,-.15]],hairC,(x,y)=>mix(y,2,4,0,1.52,.05),10);blob(2,0,1.19,-.156,.026,.02,.024,top,8)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));g.setIndex(IX);g.computeVertexNormals();
 const B=JOINT.map(()=>new T.Bone());JOINT.forEach(([p,x,y,z],i)=>{B[i].position.set(x,y,z);if(p>=0)B[p].add(B[i])});
 const mesh=new T.SkinnedMesh(g,bodyMat);mesh.add(B[0]);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(B));g.computeBoundingSphere();g.boundingSphere.radius=1.5;
 const root=new T.Group();root.add(mesh);return{root,mesh,B,ph:rnd()*6,now:new Float32Array(26)}}
/* pose numbers: 0 hip drop, 1 lean, 2 twist, 3 head up, 4 head turn, then for right and left: arm forward, arm out, elbow, then legs forward, knee */
const pose=new Float32Array(26);
function animate(h,dt,s){const q=pose,t=s.t;q.fill(0);h.ph+=dt*(s.v>2.4?s.v/3:s.v/1.55)*2*Math.PI;const run=clamp((s.v-1.8)/2,0,1),go=clamp(s.v/1,0,1),a=lerp(.5,.9,run)*go,sn=Math.sin(h.ph),co=Math.cos(h.ph);
 q[0]=-.012*go-(run*.03)+(.018+run*.03)*go*Math.cos(2*h.ph);q[1]=run*.22+.03*go;q[2]=.12*sn*go;q[3]=0;
 for(const[i,d]of[[0,1],[1,-1]]){const A=5+i*3,L=11+i*2;q[A]=-d*sn*a*.75;q[A+1]=.07+run*.08;q[A+2]=lerp(.18+.12*go,1.35,run);q[L]=d*sn*a+run*.1*go;q[L+1]=(.08+lerp(.95,1.75,run)*Math.max(0,d*co))*go+.02}
 if(s.v<.1){q[1]=.012*Math.sin(t*1.4);q[4]=.25*Math.sin(t*.37+h.ph);q[5]+=.02*Math.sin(t*1.4);q[8]-=.02*Math.sin(t*1.4)}
 if(s.act==='kite'){const p=s.pull?Math.sin(t*9):0;q[3]=clamp(s.el*.75,0,.9);q[4]=0;q[1]=s.pull?-.12:-.04;q[5]=s.pull?1.55+p*.35:s.slack?2.25:1.95+.1*Math.sin(t*2.1);q[6]=.12;q[7]=s.pull?1.35-p*.4:s.slack?.35:.85;q[8]=.42;q[9]=.16;q[10]=1.35;q[11]=-.12;q[12]=.1;q[13]=.2;q[14]=.12}
 if(s.act==='cheer'){const w=Math.sin(t*8+h.ph);q[0]=.05*Math.abs(Math.sin(t*6+h.ph));q[3]=.35;q[5]=2.7;q[8]=2.7;q[6]=.35+w*.25;q[9]=.35-w*.25;q[7]=q[10]=.35}
 if(s.act==='sit'){q[0]=-.42;q[1]=-.05;q[11]=q[13]=1.5;q[12]=q[14]=1.45;q[5]=q[8]=.55;q[7]=q[10]=.7;q[3]=.3+.05*Math.sin(t*.6)}
 if(s.act==='ride'){q[0]=-.33;q[1]=.05;q[11]=q[13]=1.35;q[12]=q[14]=1.25;q[5]=q[8]=.95;q[6]=q[9]=.12;q[7]=q[10]=.55}
 if(s.act==='wave'){q[5]=2.6;q[6]=.3+.3*Math.sin(t*7);q[7]=.5}
 const k=ease(s.v>.1?20:9,dt),n=h.now,B=h.B;for(let i=0;i<15;i++)n[i]+=(q[i]-n[i])*k;
 B[0].position.y=.93+n[0];B[0].rotation.x=n[1]*.4;B[1].rotation.set(n[1]*.35,-n[2]*.5,0);B[2].rotation.set(n[1]*.35,-n[2],0);B[3].rotation.x=-n[3]*.4;B[4].rotation.set(-n[3]*.6-n[1]*.6,n[4],0);
 B[5].rotation.set(-n[5],0,-n[6]);B[6].rotation.x=-n[7];B[8].rotation.set(-n[8],0,n[9]);B[9].rotation.x=-n[10];
 B[11].rotation.x=-n[11];B[12].rotation.x=n[12];B[13].rotation.x=clamp(n[11]-n[12]*.6,-.5,.5);B[14].rotation.x=-n[13];B[15].rotation.x=n[14];B[16].rotation.x=clamp(n[13]-n[14]*.6,-.5,.5)}

/* ---------- renderer and textures ---------- */
const phone=matchMedia('(pointer:coarse)').matches,cv=document.createElement('canvas');cv.id='c3';cv.setAttribute('aria-label','3D chhat');
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=phone?T.PCFShadowMap:T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,1500);sc.fog=new T.FogExp2(0,.006);
const aniso=Math.min(phone?4:8,R.capabilities.getMaxAnisotropy());
const tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=aniso;return t};
const grime=(c,w,h,n)=>{c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.3;c.drawImage(noise(),0,0,18,18,0,0,w,h);c.globalAlpha=.28;c.drawImage(noise(),30,30,70,70,0,0,w,h);c.globalAlpha=.22;c.drawImage(noise(),0,0,w,h);c.globalAlpha=1;for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h*.7,l=h*(.08+rnd()*.3),g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'#6b5a4c55');g.addColorStop(1,'#6b5a4c00');c.fillStyle=g;c.fillRect(x,y,2+rnd()*9,l)}c.restore()};
const std=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.92,...o}),glowing=[];
const wallMat=()=>{const em=document.createElement('canvas');em.width=em.height=512;const e=em.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,512,512);
 const map=tx(512,512,c=>{c.fillStyle='#f3ece0';c.fillRect(0,0,512,512);for(let f=0;f<3;f++){const y=f*171;c.fillStyle='#ffffff60';c.fillRect(0,y,512,9);c.fillStyle='#00000040';c.fillRect(0,y+9,512,6);for(let k=0;k<4;k++){const x=k*128+34,w=y+46,q=rnd();if(q<.1)continue;c.fillStyle='#ffffff70';c.fillRect(x-7,w-7,74,102);c.fillStyle='#2a2422';c.fillRect(x,w,60,88);
  if(q<.45){c.fillStyle=pickOf(['#3f7f78','#4f7ea6','#8a5230','#9a8f6c']);c.fillRect(x+2,w+2,27,84);c.fillRect(x+31,w+2,27,84);c.fillStyle='#00000040';for(let j=6;j<82;j+=6)c.fillRect(x+4,w+j,52,2)}
  else{const g=c.createLinearGradient(x,w,x+60,w+88);g.addColorStop(0,'#8fa6b8');g.addColorStop(.5,'#36424b');g.addColorStop(1,'#1c2024');c.fillStyle=g;c.fillRect(x+4,w+4,52,80);c.fillStyle='#d8cfbe';c.fillRect(x+28,w,4,88);c.fillRect(x,w+30,60,4)}
  c.fillStyle='#00000058';c.fillRect(x,w,60,10);c.fillStyle='#ffffff80';c.fillRect(x-9,w+90,78,6);c.fillStyle='#00000050';c.fillRect(x-9,w+96,78,7);
  if(rnd()<.45){e.fillStyle=pickOf(['#ffc46b','#ffd99a','#ffb14e','#dfe8ff']);e.fillRect(x+3,w+10,54,76);e.fillStyle='#00000088';e.fillRect(x+27,w,5,88);e.fillRect(x,w+30,60,4)}}}grime(c,512,512,40)});
 const et=new T.CanvasTexture(em);et.wrapS=et.wrapT=T.RepeatWrapping;et.encoding=T.sRGBEncoding;const m=std({map,emissiveMap:et,emissive:lin('#ffa347'),emissiveIntensity:0});glowing.push(m);return m};
const plaster=tx(512,512,c=>{c.fillStyle='#fbf6ec';c.fillRect(0,0,512,512);grime(c,512,512,26)});
const slab=tx(1024,1024,c=>{c.fillStyle='#c9b7a2';c.fillRect(0,0,1024,1024);for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=`rgba(${rnd()<.5?'255,240,220':'90,60,45'},${rnd()*.14})`;c.fillRect(i*128,j*128,128,128);c.strokeStyle='#5e4c3e70';c.lineWidth=3;c.strokeRect(i*128,j*128,128,128)}grime(c,1024,1024,0);c.strokeStyle='#4a3a3055';c.lineWidth=2;for(let i=0;i<9;i++){let x=rnd()*1024,y=rnd()*1024;c.beginPath();c.moveTo(x,y);for(let k=0;k<9;k++)c.lineTo(x+=rnd()*60-30,y+=rnd()*60-15);c.stroke()}});
const jali=tx(512,256,c=>{c.fillStyle='#f6eee2';c.fillRect(0,0,512,256);for(let i=0;i<8;i++){const x=i*64+12;c.fillStyle='#00000030';c.fillRect(x-3,57,46,140);const arch=(q,t,s)=>{c.fillStyle=s;c.beginPath();c.moveTo(x+q,190);c.lineTo(x+q,96+t);c.quadraticCurveTo(x+2+q,68+t,x+20,60+t);c.quadraticCurveTo(x+38-q,68+t,x+40-q,96+t);c.lineTo(x+40-q,190);c.fill()};arch(0,0,'#54453d');arch(5,7,'#8c7a69')}grime(c,512,256,26)});
const twig=tx(128,128,c=>{for(let k=0;k<46;k++){const t=rnd()*7,q=rnd()*50;c.save();c.translate(64+Math.cos(t)*q,64+Math.sin(t)*q);c.rotate(rnd()*7);c.fillStyle=pickOf(['#4f7a2e','#6b9440','#86a950','#3c6325','#77963f']);c.beginPath();c.ellipse(0,0,10,4.2,0,0,7);c.fill();c.restore()}});
const bars=tx(128,128,c=>{c.fillStyle='#fff';c.fillRect(0,0,128,10);c.fillRect(0,116,128,10);for(let i=0;i<8;i++)c.fillRect(i*16+5,0,5,128)});
const edge=tx(8,64,c=>{const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,8,64)});
const road=tx(256,256,c=>{c.fillStyle='#6d665f';c.fillRect(0,0,256,256);grime(c,256,256,0)});
const M={w0:wallMat(),w1:wallMat(),w2:wallMat(),plain:std({map:plaster}),floor:std({map:slab}),jali:std({map:jali}),metal:std({roughness:.42,metalness:.45}),dark:std({roughness:.5}),cloth:std({side:T.DoubleSide}),leaf:std({map:twig,alphaTest:.5,side:T.DoubleSide}),rail:std({map:bars,alphaTest:.5,side:T.DoubleSide,roughness:.5,metalness:.3}),bulb:new T.MeshBasicMaterial({vertexColors:true,fog:false}),shade:new T.MeshBasicMaterial({map:edge,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})};

/* leaves right in front of the lens are skipped */
M.leaf.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <clipping_planes_fragment>','if(vViewPosition.z<2.7)discard;\n#include <clipping_planes_fragment>')};

/* ---------- the neighbourhood: everything is gathered per material, so the whole place is about a dozen draws ---------- */
const bag={},m4=new T.Matrix4(),v3=V(),up=V(0,1,0);
function geo(mat,g,x,y,z,col='#fff',ry=0,rx=0,rz=0){const b=bag[mat]||(bag[mat]={p:[],n:[],u:[],c:[],i:[]}),q=lin(col),o=b.p.length/3,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;m4.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
 for(let i=0;i<p.count;i++){v3.fromBufferAttribute(p,i).applyMatrix4(m4);b.p.push(v3.x+x,v3.y+y,v3.z+z);v3.fromBufferAttribute(n,i).applyMatrix4(m4);b.n.push(v3.x,v3.y,v3.z);b.u.push(u.getX(i),u.getY(i));b.c.push(q.r,q.g,q.b)}
 const ix=g.index;if(ix)for(let i=0;i<ix.count;i++)b.i.push(o+ix.getX(i));else for(let i=0;i<p.count;i++)b.i.push(o+i);g.dispose()}
function box(mat,w,h,d,x,y,z,col,us=4,vs=us,ry=0,rx=0,rz=0){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv;for(let i=0;i<24;i++){const f=i>>2;u.setXY(i,u.getX(i)*(f<2?d:w)/us,u.getY(i)*(f===2||f===3?d:h)/vs)}geo(mat,g,x,y+h/2,z,col,ry,rx,rz)}
const cyl=(mat,a,b,h,x,y,z,col,n=14)=>geo(mat,new T.CylinderGeometry(a,b,h,n),x,y+h/2,z,col);
const quad=(mat,w,h,x,y,z,col,ry=0,rx=0,us=1,vs=1,rz=0)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*us,u.getY(i)*vs);geo(mat,g,x,y,z,col,ry,rx,rz)};
/* soft dark edges on the floor: inside a rectangle or around it */
function hug(x0,x1,z0,z1,y,s,out){const w=x1-x0,d=z1-z0,q=out?1:-1,F=-Math.PI/2,o=s/2*q;quad('shade',w,s,(x0+x1)/2,y+.012,z0-o,'#fff',out?0:Math.PI,F);quad('shade',w,s,(x0+x1)/2,y+.012,z1+o,'#fff',out?Math.PI:0,F);quad('shade',d,s,x0-o,y+.012,(z0+z1)/2,'#fff',out?Math.PI/2:-Math.PI/2,F);quad('shade',d,s,x1+o,y+.012,(z0+z1)/2,'#fff',out?-Math.PI/2:Math.PI/2,F)}
const roofs=[],floors=[],solids=[],PAINT=['#e0b48a','#cf8f72','#e3cda2','#c7b2ab','#d9a660','#a9bfc2','#dfae9f','#cdbf9f','#c47c62','#e9dcc2'],CLOTH=['#c23b3b','#e9e4d6','#2f66a8','#e2a93a','#4c8a5c','#b2578f','#f2efe8','#38445e'];
const solid=(x0,x1,z0,z1,y0,y1)=>solids.push({x0,x1,z0,z1,y0,y1});
const COLS=5,ROWS=4,at=(c,r)=>roofs[r*COLS+c];
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const hx=5+rnd()*.7,hz=5+rnd()*.7;roofs.push({c,r,x:(c-2)*15+(rnd()-.5)*.6,z:20-r*15+(rnd()-.5)*.6,hx,hz,y:c===2&&r===0?9:[7.5,9,9,10.5,12][rnd()*5|0],gaps:[],busy:[],near:[],col:pickOf(PAINT)})}
/* paths: a tree that reaches every roof, then a few extra so there are loops */
function join(a,b){const along=a.r===b.r,hi=a.y>=b.y?a:b,lo=hi===a?b:a,dh=hi.y-lo.y,o=(along?(a.z+b.z):(a.x+b.x))/2+(rnd()-.5)*6,s=along?Math.sign(lo.x-hi.x):Math.sign(lo.z-hi.z),e0=along?hi.x+s*hi.hx:hi.z+s*hi.hz,e1=along?lo.x-s*lo.hx:lo.z-s*lo.hz,len=Math.abs(e1-e0)+dh*1.35,end=e0+s*len,w=.62;
 const rect=(p,q,m)=>{const[u,v]=[Math.min(p,q),Math.max(p,q)];return along?{x0:u,x1:v,z0:o-m,z1:o+m}:{x0:o-m,x1:o+m,z0:u,z1:v}};
 floors.push({...rect(e0-s*.3,end,w),along,a:e0,b:end,ya:hi.y,yb:lo.y});a.near.push(b);b.near.push(a);
 hi.gaps.push({along,s,o});lo.gaps.push({along,s:-s,o});hi.busy.push(rect(e0-s*2.6,e0,1));lo.busy.push(rect(e1,end+s*2.2,1));
 const wood='#9a6b3f',place=(t,y,l,h,W,m,c,off=0)=>along?box(m,l,h,W,e0+s*t,y,o+off,c):box(m,W,h,l,o+off,y,e0+s*t,c);
 if(dh<.01){place(len/2,hi.y-.02,len+.6,.07,1.2,'plain',wood);for(const q of[-1,1])place(len/2,hi.y+.05,len+.5,.05,.06,'plain','#7a5230',q*.57)}
 else{const n=Math.round(dh/.19);for(let i=0;i<n;i++){const t=(i+.5)/n*len;place(t,hi.y-dh*(i+1)/n+.1,len/n+.03,.06,1.16,'metal','#8d5a45')}
  const sl=Math.atan2(dh,len),L=Math.hypot(dh,len);for(const q of[-1,1]){const x=along?e0+s*len/2:o+q*.6,z=along?o+q*.6:e0+s*len/2,y=(hi.y+lo.y)/2;for(const[k,h]of[[0,.16],[.95,.05]])box('metal',along?L:.05,h,along?.05:L,x,y+k-h/2+.03,z,'#6f4436',4,4,0,along?0:s*sl,along?-s*sl:0);for(let i=0;i<=4;i++){const t=i/4*len,py=hi.y-dh*i/4;place(t,py,.045,1,.045,'metal','#6f4436',q*.6)}
   const g=rect(e0+s*.05,end-s*.25,0);if(along)solid(g.x0,g.x1,o+q*.62-.03,o+q*.62+.03,lo.y,hi.y+1);else solid(o+q*.62-.03,o+q*.62+.03,g.z0,g.z1,lo.y,hi.y+1)}}}
{const seen=new Set([at(2,0)]),nb=a=>[[1,0],[-1,0],[0,1],[0,-1]].map(([i,j])=>a.c+i>=0&&a.c+i<COLS&&a.r+j>=0&&a.r+j<ROWS?at(a.c+i,a.r+j):null).filter(Boolean);
 while(seen.size<roofs.length){const e=[];for(const a of seen)for(const b of nb(a))if(!seen.has(b)&&Math.abs(a.y-b.y)<3.1)e.push([a,b]);if(!e.length){const a=[...seen].find(a=>nb(a).some(b=>!seen.has(b)));nb(a).find(b=>!seen.has(b)).y=a.y;continue}const[a,b]=pickOf(e);seen.add(b);join(a,b)}
 for(const a of roofs)for(const b of nb(a))if(roofs.indexOf(a)<roofs.indexOf(b)&&!a.near.includes(b)&&Math.abs(a.y-b.y)<1.6&&rnd()<.4)join(a,b)}
const hit=(a,b,m=0)=>a.x0<b.x1+m&&a.x1>b.x0-m&&a.z0<b.z1+m&&a.z1>b.z0-m;
/* find a free spot of a given size on a roof */
function spot(f,w,d,m=.15,rim=.45){for(let i=0;i<60;i++){const x=f.x+(rnd()*2-1)*(f.hx-rim-w/2),z=f.z+(rnd()*2-1)*(f.hz-rim-d/2),q={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2};if(!f.busy.some(b=>hit(q,b,m))){f.busy.push(q);return{x,z}}}return null}
/* leaves near the camera would fill the screen, so it stays clear of them */
function plant(x,y,z,s){cyl('plain',.24*s,.16*s,.4*s,x,y,z,'#b05c34');cyl('plain',.27*s,.27*s,.06*s,x,y+.36*s,z,'#b05c34');for(let k=0;k<26;k++){const t=rnd()*6.3,q=Math.sqrt(rnd())*.36*s;quad('leaf',.42*s,.42*s,x+Math.cos(t)*q,y+(.55+rnd()*.55)*s,z+Math.sin(t)*q,'#fff',rnd()*6,rnd()*2-1)}solid(x-.2*s,x+.2*s,z-.2*s,z+.2*s,y,y+.8*s);bushes.push([x,y+.85*s,z,.75*s])}
const lamps=[],bushes=[];
for(const f of roofs){const{x,z,hx,hz,y,col}=f,w=2*hx,d=2*hz,home=f===at(2,0),wall='w'+(rnd()*3|0);
 floors.push({x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz,ya:y,yb:y});solid(x-hx,x+hx,z-hz,z+hz,0,y-.05);
 for(const[ry,a,X,Z]of[[0,w,x,z+hz],[Math.PI,w,x,z-hz],[Math.PI/2,d,x+hx,z],[-Math.PI/2,d,x-hx,z]])quad(wall,a,y,X,y/2,Z,col,ry,0,a/8,y/9);
 quad('floor',w,d,x,y,z,'#fff',0,-Math.PI/2,w/6,d/6);hug(x-hx+.2,x+hx-.2,z-hz+.2,z+hz-.2,y,.8,false);
 /* parapet, open where a path crosses */
 for(const along of[true,false])for(const s of[-1,1]){const L=along?hz:hx,mid=along?z:x,cuts=f.gaps.filter(g=>g.along===along&&g.s===s).map(g=>[g.o-.68,g.o+.68]).sort((a,b)=>a[0]-b[0]);let p=mid-L;const seg=(a,b)=>{if(b-a<.05)return;const l=b-a,c=(a+b)/2,X=along?x+s*(hx-.11):c,Z=along?c:z+s*(hz-.11);box('jali',along?.2:l,.86,along?l:.2,X,y,Z,col,3.2,.86);box('plain',along?.32:l+.06,.08,along?l+.06:.32,X,y+.86,Z,'#efe3cd');solid(along?X-.13:a,along?X+.13:b,along?a:Z-.13,along?b:Z+.13,y,y+1)};
  for(const[a,b]of cuts){seg(p,a);for(const e of[a-.06,b+.06])box('plain',.3,1.12,.3,along?x+s*(hx-.12):e,y,along?e:z+s*(hz-.12),col),box('plain',.38,.08,.38,along?x+s*(hx-.12):e,y+1.12,along?e:z+s*(hz-.12),'#efe3cd');p=b}seg(p,mid+L)}
 f.busy.push({x0:x-1.1,x1:x+1.1,z0:z-1.1,z1:z+1.1});
 /* stair room */
 let q=home?{x:x+hx-1.9,z:z+hz-1.8}:spot(f,2.9,2.7);if(q){const g=home||q.z>z?-1:1,dz=q.z+g*1.2;if(home)f.busy.push({x0:q.x-1.45,x1:q.x+1.45,z0:q.z-1.35,z1:q.z+1.35});f.busy.push({x0:q.x-1.1,x1:q.x+.4,z0:Math.min(dz,dz+g*1.3),z1:Math.max(dz,dz+g*1.3)});f.door={x:q.x-.4,z:dz+g*.6,g};f.sign=[q.x-.4,y+2.13,dz+g*.05,g>0?0:Math.PI];box('plain',2.6,2.4,2.4,q.x,y,q.z,col);box('plain',2.95,.13,2.75,q.x,y+2.4,q.z,'#efe3cd');box('plain',.92,1.95,.06,q.x-.4,y,dz,'#2f6d79');box('metal',.05,.05,.05,q.x-.1,y+.95,dz+g*.05,'#e8c25a');quad(wall,.01,.01,q.x,y,q.z,col);solid(q.x-1.3,q.x+1.3,q.z-1.2,q.z+1.2,y,y+2.5);hug(q.x-1.3,q.x+1.3,q.z-1.2,q.z+1.2,y,.55,true);lamps.push([q.x+.55,y+2.05,dz+g*.08]);
  if(rnd()<.6){cyl('metal',.02,.02,1.9,q.x+.8,y+2.5,q.z+.6,'#9aa0a5',6);for(let k=0;k<4;k++)box('metal',.8-k*.14,.025,.025,q.x+.8,y+3.6+k*.2,q.z+.6,'#9aa0a5')}}
 if(q=(rnd()<.85||home)&&spot(f,1.5,1.5)){for(const a of[-1,1])box('plain',.2,.5,1.2,q.x+a*.4,y,q.z,'#b9a48c');cyl('dark',.55,.58,1.05,q.x,y+.5,q.z,'#23262a',20);for(let k=0;k<4;k++)cyl('dark',.6,.6,.05,q.x,y+.6+k*.25,q.z,'#23262a',20);cyl('dark',.22,.5,.18,q.x,y+1.55,q.z,'#23262a',20);solid(q.x-.6,q.x+.6,q.z-.6,q.z+.6,y,y+1.7);hug(q.x-.5,q.x+.5,q.z-.6,q.z+.6,y,.6,true)}
 /* charpai */
 if(q=rnd()<.6&&spot(f,1,2)){f.cot=q;for(const a of[-1,1])for(const b of[-1,1])cyl('plain',.035,.045,.46,q.x+a*.42,y,q.z+b*.9,'#7a4a26',8);for(const a of[-1,1]){box('plain',.06,.06,1.85,q.x+a*.42,y+.37,q.z,'#8a5830');box('plain',.86,.06,.06,q.x,y+.37,q.z+a*.9,'#8a5830')}box('cloth',.8,.03,1.76,q.x,y+.4,q.z,pickOf(['#d8c79a','#b8504a','#3f6f9a']),.5);box('cloth',.6,.1,.32,q.x,y+.43,q.z-.68,'#eee6d6');solid(q.x-.45,q.x+.45,q.z-.95,q.z+.95,y,y+.5);hug(q.x-.4,q.x+.4,q.z-.9,q.z+.9,y,.4,true)}
 /* washing line */
 if(q=rnd()<.6&&spot(f,4.2,.3)){for(const a of[-1,1]){cyl('metal',.025,.03,2,q.x+a*2,y,q.z,'#8b9196',6);solid(q.x+a*2-.06,q.x+a*2+.06,q.z-.06,q.z+.06,y,y+2)}box('dark',4,.012,.012,q.x,y+1.95,q.z,'#e8e8e8');for(let k=0;k<6;k++)if(rnd()<.8){const h=.6+rnd()*.5;quad('cloth',.52,h,q.x-1.6+k*.64,y+1.95-h/2,q.z,pickOf(CLOTH),0,(rnd()-.5)*.2)}}
 for(let k=0;k<2+rnd()*4;k++)if(q=spot(f,.6,.6,.05,.4))plant(q.x,y,q.z,.7+rnd()*.5);
 if(q=rnd()<.4&&spot(f,.8,.8)){cyl('metal',.03,.03,.7,q.x,y,q.z,'#9aa0a5',6);geo('cloth',new T.SphereGeometry(.42,14,6,0,6.3,0,.9),q.x,y+.75,q.z,'#d9dcde',rnd()*6,2.2);solid(q.x-.2,q.x+.2,q.z-.2,q.z+.2,y,y+1.2)}
 /* balconies on the outside */
 for(const[ry,a,X,Z,nx,nz]of[[0,w,x,z+hz,0,1],[Math.PI,w,x,z-hz,0,-1],[Math.PI/2,d,x+hx,z,1,0],[-Math.PI/2,d,x-hx,z,-1,0]])for(let k=1;k<4;k++)if(rnd()<.45&&y-3*k>1){const o=(rnd()-.5)*(a-3.4),px=X+nx*.42+(nz?o:0),pz=Z+nz*.42+(nx?o:0),py=y-3*k+.1;box('plain',nz?2.4:.84,.12,nz?.84:2.4,px,py,pz,'#e6dac4');quad('rail',2.4,.9,px+nx*.4,py+.57,pz+nz*.4,'#3d4a52',ry,0,2.4,1);box('plain',nz?2.6:.95,.08,nz?.95:2.6,px,py+2.6,pz,'#e6dac4');if(rnd()<.5)quad('cloth',.5,.7,px+nx*.44,py+.75,pz+nz*.44,pickOf(CLOTH),ry)}}
/* the rest of the town, too far to walk to */
quad('ground',900,900,0,0,0,'#fff',0,-Math.PI/2,90,90);
for(let gx=-13;gx<=13;gx++)for(let gz=-13;gz<=6;gz++){const near=Math.abs(gx)<=2.5&&gz>=-1&&gz<=2;if(near)continue;const ring=Math.abs(gx)<=3&&gz>=-2&&gz<=3;if(rnd()<.07&&!ring)continue;const X=gx*15+(rnd()-.5)*(ring?.5:2),Z=-10+gz*15+(rnd()-.5)*(ring?.5:2);if(Math.abs(X)<37.5&&Z<27.5&&Z>-32.5)continue;const far=Math.hypot(X,Z+5),w=ring?11:11+rnd()*2.5,d=ring?11:11+rnd()*2.5,h=6+rnd()*6.5+(rnd()<.12?6:0),c=pickOf(PAINT),mt='w'+(rnd()*3|0);if(far>205)continue;if(ring)solid(X-w/2,X+w/2,Z-d/2,Z+d/2,0,h);
 for(const[ry,a,x,z]of[[0,w,X,Z+d/2],[Math.PI,w,X,Z-d/2],[Math.PI/2,d,X+w/2,Z],[-Math.PI/2,d,X-w/2,Z]])quad(mt,a,h,x,h/2,z,c,ry,0,a/8,h/9);quad('floor',w,d,X,h,Z,'#fff',0,-Math.PI/2,w/6,d/6);
 if(far<120){for(const s of[-1,1]){box('plain',w,.8,.2,X,h,Z+s*(d/2-.1),c);box('plain',.2,.8,d,X+s*(w/2-.1),h,Z,c)}if(rnd()<.6)box('plain',2.6,2.4,2.4,X+(rnd()-.5)*6,h,Z+(rnd()-.5)*6,c);if(rnd()<.6){const a=X+(rnd()-.5)*7,b=Z+(rnd()-.5)*7;cyl('dark',.58,.6,1.2,a,h+.3,b,'#23262a',12)}}}

/* ---------- the streets below ---------- */
const TOWN={x0:-39.2,x1:39.2,z0:-34.2,z1:29.2},SHOPS=[['पतंग भण्डार','Patang Bhandar'],['चाय नाश्ता','Chai Nashta'],['किराना स्टोर','Kirana Store'],['मिठाई घर','Mithai Ghar'],['ताज़ी सब्ज़ी','Taazi Sabzi'],['कपड़ा बाज़ार','Kapda Bazaar'],['मोबाइल पॉइंट','Mobile Point'],['श्री सैलून','Shree Salon'],['दवाई स्टोर','Dawai Store'],['चूड़ी केन्द्र','Chudi Kendra']];
const TALK=['','','Kirana wale: aaj nagad, kal udhaar!','Mithai wale: til ke laddu garam hain, Sankranti aa rahi hai!','Sabzi wale: taaza matar le lo, bilkul hari!','Kapde wale: naya kurta pehno, phir pech lado!','Mobile wale: photo kheencho, patang ki bhi!','Salon wale: pagdi baandh kar aao, hawa tez hai!','Dawai wale: manjhe se ungli bachana!','Chudi wale: rang birangi chudiyan, dekh lo!'];
floors.push({...TOWN,ya:0,yb:0});
const sheet=(cols,rows,cw,ch,n,f)=>tx(cols*cw,rows*ch,c=>{for(let i=0;i<n;i++){c.save();c.translate(i%cols*cw,(i/cols|0)*ch);c.beginPath();c.rect(0,0,cw,ch);c.clip();f(c,i,cw,ch);c.restore()}});
const boards=sheet(2,8,512,128,16,(c,i,w,h)=>{const t=i<10?SHOPS[i]:[['नीचे गली ▼',''],['ऊपर छत ▲',''],['पतंग मेला','Is Sankranti, sab chhat par'],['ट्यूशन','Class 1 se 10'],['कमरा किराये पर','Do kamre, khuli chhat'],['पानी बचाओ','Kal kaam aayega']][i-10],bg=['#b3203a','#8a4a1c','#1f6b45','#c2521a','#2e7a34','#6a2c7d','#1c4f8f','#17707a','#0f6d5b','#b02a6b','#12606e','#12606e','#f0c02e','#e9e4d6','#dfe9ef','#cfe6f5'][i],dark=i>11;c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=dark?'#7a2030':'#ffd76b';c.lineWidth=7;c.strokeRect(8,8,w-16,h-16);c.fillStyle=dark?'#4a1626':'#fff3d0';c.textAlign='center';c.textBaseline='middle';c.font='800 '+(t[1]?58:70)+'px "Baloo 2","Noto Sans Devanagari",sans-serif';c.fillText(t[0],w/2,t[1]?h*.4:h*.54,w-50);if(t[1]){c.font='700 27px "Baloo 2",sans-serif';c.fillStyle=dark?'#4a1626':'#ffd76b';c.fillText(t[1],w/2,h*.79,w-50)}});
const insides=sheet(5,2,204,256,10,(c,i,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c98f4e');g.addColorStop(1,'#5a3820');c.fillStyle=g;c.fillRect(0,0,w,h);const P=[['#d43d5a','#f2b632','#3b8fd0','#57b85c','#8f55b5'],['#e8dcc0','#b3672c','#7c4a22'],['#d8342c','#f1c232','#2f7dc0','#f3efe4','#3f9a4e'],['#f29a2e','#fff0c9','#e8632a','#f7d34a'],['#4d9a34','#d8402b','#f2902a','#7fb83e'],['#c2264f','#2c62b0','#efb02e','#1e8a66','#7a3496'],['#1d2733','#3f83d6','#e8eef4','#d23f5e'],['#cfe4ea','#f4f1ea','#37708a'],['#f4f7f7','#3aa37a','#d94848','#eef2f3'],['#e23b7a','#f4bd2f','#35a3c2','#7cc04a','#a24bc0']][i];
 for(let s=0;s<4;s++){const y=22+s*58;c.fillStyle='#00000055';c.fillRect(0,y+44,w,12);c.fillStyle='#8a5c34';c.fillRect(0,y+44,w,6);let x=5;while(x<w-14){const a=i===0?34:9+rnd()*16,b=18+rnd()*24;c.fillStyle=pickOf(P);if(i===0){c.beginPath();c.moveTo(x+17,y);c.lineTo(x+34,y+20);c.lineTo(x+17,y+42);c.lineTo(x,y+20);c.fill();c.strokeStyle='#fff8';c.lineWidth=2;c.beginPath();c.moveTo(x+17,y);c.lineTo(x+17,y+42);c.stroke()}else if(i===4||i===3||i===9){c.beginPath();c.arc(x+9,y+34,10,0,7);c.fill();c.beginPath();c.arc(x+15,y+22,9,0,7);c.fill()}else if(i===5)c.fillRect(x,y+4+rnd()*8,a,40);else{c.fillRect(x,y+44-b,a,b);c.fillStyle='#fff7';c.fillRect(x+2,y+48-b,a-4,5)}x+=i===0?40:a+4}}const v=c.createLinearGradient(0,0,w,0);v.addColorStop(0,'#0009');v.addColorStop(.2,'#0000');v.addColorStop(.8,'#0000');v.addColorStop(1,'#0009');c.fillStyle=v;c.fillRect(0,0,w,h)});
const paver=tx(512,512,c=>{c.fillStyle='#756a60';c.fillRect(0,0,512,512);for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const v=112+rnd()*40;c.fillStyle=`rgb(${v+16|0},${v|0},${v-14|0})`;c.fillRect(x*64+(y%2)*32+2,y*32+2,60,28)}grime(c,512,512,0)});
M.sign=std({map:boards,emissiveMap:boards,emissive:'#fff',emissiveIntensity:0});M.shop=std({map:insides,emissiveMap:insides,emissive:lin('#ffd9a0'),emissiveIntensity:.2});M.gali=std({map:paver});
const cell=(mat,w,h,x,y,z,cols,rows,i,ry=0)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,(i%cols+u.getX(k))/cols,1-((i/cols|0)+1-u.getY(k))/rows);geo(mat,g,x,y,z,'#fff',ry)};
/* build something at the origin facing +z, then turn it and put it in place */
function put(fn,x,y,z,ry){const was={};for(const k in bag)was[k]=bag[k].p.length;fn();const c=Math.cos(ry),s=Math.sin(ry);for(const k in bag)for(const a of['p','n'])for(let q=bag[k][a],i=was[k]||0;i<q.length;i+=3){const X=q[i],Z=q[i+2];q[i]=X*c+Z*s+(a==='p'?x:0);q[i+1]+=a==='p'?y:0;q[i+2]=-X*s+Z*c+(a==='p'?z:0)}}
const spin=(x,z,ry,a,b)=>[x+a*Math.cos(ry)+b*Math.sin(ry),z-a*Math.sin(ry)+b*Math.cos(ry)],block=(x,z,ry,a0,a1,b0,b1,h)=>{const p=spin(x,z,ry,a0,b0),q=spin(x,z,ry,a1,b1);solid(Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1]),0,h)};
const round=(mat,a,b,h,x,y,z,col,rx,rz,n=14)=>geo(mat,new T.CylinderGeometry(a,b,h,n),x,y,z,col,0,rx,rz),ball=(mat,a,b,c,x,y,z,col,n=10)=>{const g=new T.SphereGeometry(1,n,n*.7|0);g.scale(a,b,c);geo(mat,g,x,y,z,col)};
function scooter(col){for(const z of[-.52,.56]){round('dark',.21,.21,.1,0,.21,z,'#1b1c1f',0,Math.PI/2,16);round('dark',.09,.09,.11,0,.21,z,'#b9bec4',0,Math.PI/2,10)}box('dark',.3,.07,.55,0,.24,.1,'#3a3d42');box('dark',.3,.36,.62,0,.3,-.38,col);ball('dark',.17,.17,.3,0,.52,-.42,col);box('dark',.28,.09,.68,0,.68,-.32,'#22201f');box('dark',.4,.62,.05,0,.3,.42,col,4,4,0,-.16);box('dark',.06,.4,.06,0,.68,.46,'#8c9298',4,4,0,-.2);box('dark',.62,.04,.04,0,1.04,.4,'#2a2c30');ball('dark',.08,.08,.06,0,.95,.47,'#fff2c8')}
function auto(){for(const[x,z]of[[-.5,-.75],[.5,-.75],[0,.95]])round('dark',.21,.21,.12,x,.21,z,'#1b1c1f',0,Math.PI/2,16);box('dark',1.15,.55,1.25,0,.28,-.55,'#2f7d3a');box('dark',1.05,.14,.95,0,.28,.45,'#2f7d3a');box('dark',.8,.55,.1,0,.4,.98,'#2f7d3a',4,4,0,-.2);quad('dark',.9,.55,0,1.25,.86,'#9fb4bf',0,-.2);for(const x of[-.5,.5])for(const z of[-1.1,.72])box('dark',.05,1.1,.05,x,.7,z,'#23262a');box('dark',1.2,.12,2.05,0,1.75,-.18,'#e8b820');ball('dark',.58,.14,1,0,1.86,-.18,'#e8b820',14);box('dark',1,.35,.12,0,.85,-1,'#3a2a22');box('dark',1,.14,.5,0,.8,-.7,'#3a2a22')}
function cow(){const w='#e9e2d4';ball('plain',.34,.36,.72,0,.98,0,w,16);ball('plain',.2,.2,.24,0,1.3,-.34+.7,w,12);ball('plain',.16,.24,.3,0,1.22,.72,w,12);ball('plain',.13,.14,.26,0,1.2,1.02,w,12);ball('plain',.1,.09,.09,0,1.15,1.24,'#8f7a6c');for(const x of[-1,1]){ball('plain',.12,.05,.07,x*.2,1.3,.86,w);round('plain',.012,.03,.2,x*.09,1.44,.9,'#6b5a48',0,-x*.4,8);for(const z of[-.45,.45]){round('plain',.075,.05,.72,x*.19,.4,z,w,0,0,10);round('plain',.055,.06,.08,x*.19,.04,z,'#3a302a',0,0,10)}ball('dark',.018,.022,.012,x*.09,1.25,1.2,'#140f0c',6)}round('plain',.015,.02,.7,0,.85,-.72,w,.08,0,6);ball('plain',.04,.1,.04,0,.48,-.76,'#4a3c32',6);ball('plain',.2,.18,.2,.2,1.05,-.2,'#b98a5e')}
const stalls=[],acts=[],LX=[],LZ=[],minOf=(k,v,f)=>Math.min(...roofs.filter(q=>q[k]===v).map(f)),maxOf=(k,v,f)=>Math.max(...roofs.filter(q=>q[k]===v).map(f)),DEEP=.95;
for(let k=0;k<=COLS;k++)LX.push(((k?maxOf('c',k-1,f=>f.x+f.hx)+DEEP:-39.25)+(k<COLS?minOf('c',k,f=>f.x-f.hx):39.25))/2);
for(let k=0;k<=ROWS;k++)LZ.push(((k<ROWS?maxOf('r',k,f=>f.z+f.hz)+DEEP:-34.25)+(k?minOf('r',k-1,f=>f.z-f.hz):29.25))/2);
quad('gali',TOWN.x1-TOWN.x0+2,TOWN.z1-TOWN.z0+2,0,.012,-2.5,'#fff',0,-Math.PI/2,27,22);
for(const s of[-1,1]){box('plain',.3,2.6,66,s*39.95,0,-2.5,'#b99a80');box('plain',80,2.6,.3,0,0,s>0?29.95:-34.95,'#b99a80')}
/* gates where the lanes end */
{const gate=i=>{for(const a of[-1,1]){box('plain',1.15,2.3,.1,a*.59,0,0,'#2f5f6d');box('plain',.95,.9,.05,a*.59,.25,.06,'#3d7685');box('plain',.95,.75,.05,a*.59,1.35,.06,'#3d7685');box('plain',.3,3,.4,a*1.4,0,0,'#e0c9a4')}box('plain',3.3,.3,.45,0,2.9,0,'#efe3cd');cell('sign',2.2,.5,0,2.62,.1,2,8,12+i%4)};
 LZ.forEach((z,i)=>{put(()=>gate(i),-39.75,0,z,Math.PI/2);put(()=>gate(i+1),39.75,0,z,-Math.PI/2)});LX.forEach((x,i)=>{put(()=>gate(i+2),x,0,-34.75,0);put(()=>gate(i+3),x,0,29.75,Math.PI)})}
function shop(x,z,ry,t){const ch=pickOf(CLOTH);put(()=>{cell('shop',2.44,2.3,0,1.2,.03,5,2,t);for(const a of[-1,1])box('plain',.14,2.5,.3,a*1.28,0,.15,'#d9c6a6');box('plain',2.7,.62,.12,0,2.5,.12,'#4a3226');cell('sign',2.56,.56,0,2.81,.19,2,8,t);
  for(let k=0;k<6;k++)quad('cloth',.45,1.05,-1.125+k*.45,2.3,.62,k%2?'#f4ecdc':ch,0,-1.22);for(let k=0;k<6;k++)quad('cloth',.45,.16,-1.125+k*.45,2.05,1.11,k%2?'#f4ecdc':ch);
  box('plain',2.3,.78,.36,0,0,.72,t===1?'#7a4a2a':t===4?'#6a7a3a':'#a8683a');box('plain',2.4,.05,.44,0,.78,.72,'#5e3c24');
  if(t===0){for(let k=0;k<5;k++)round('dark',.07,.07,.13,-.95+k*.24,.9,.72,pickOf(['#d11149','#f2a71b','#1b8ac0','#3a9b52']),0,Math.PI/2);for(let k=0;k<4;k++)quad('cloth',.42,.42,-.85+k*.57,1.74,1.02,['#d43d5a','#f2b632','#3b8fd0','#57b85c'][k],0,0,1,1,Math.PI/4)}
  else if(t===1){round('metal',.13,.16,.2,-.7,.93,.72,'#b9bec4',0,0);ball('metal',.13,.08,.13,-.7,1.04,.72,'#b9bec4');round('metal',.02,.03,.2,-.52,.98,.72,'#b9bec4',0,-.9,8);for(let k=0;k<6;k++)round('dark',.032,.026,.09,-.2+k*.17,.875,.7+(k%2)*.1,'#c98a4a',0,0,8)}
  else if(t===4)for(let k=0;k<5;k++){box('plain',.4,.1,.4,-.9+k*.45,.83,.72,'#8a6a42');for(let j=0;j<8;j++)ball('plain',.065,.065,.065,-1.03+k*.45+(j%3)*.13,.95+(j>5?.08:0),.6+(j/3|0)*.12,['#4d9a34','#d8402b','#f2902a','#7a3c8c','#e9d9a0'][k],7)}
  else if(t===3)for(let k=0;k<5;k++){box('metal',.38,.04,.34,-.9+k*.45,.83,.72,'#c9ced2');for(let j=0;j<9;j++)ball('plain',.05,.045,.05,-1.02+k*.45+(j%3)*.12,.9,.62+(j/3|0)*.1,['#f29a2e','#fff0d0','#e8632a','#f7d34a','#b5602a'][k],7)}
  else for(let k=0;k<7;k++){const h=.12+rnd()*.2;box('plain',.18,h,.2,-.95+k*.31,.83,.72,pickOf(CLOTH))}},x,0,z,ry);
 block(x,z,ry,-1.35,1.35,0,DEEP-.05,2.4);const a=spin(x,z,ry,0,1.5),l=spin(x,z,ry,.9,.9);lamps.push([l[0],2.2,l[1]]);stalls.push({t,x,z,ry});acts.push({x:a[0],y:0,z:a[1],r:1.15,shop:t})}
let taken=0;
for(const f of roofs){const{x,z,hx,hz}=f,home=f===at(2,0);hug(x-hx,x+hx,z-hz,z+hz,.014,1.1,true);
 /* front: the way up, with a shop on each side */
 const F=z+hz,E=x+hx;box('plain',1.1,2.15,.08,x,0,F,'#7a4526');box('plain',1.5,.14,.5,x,0,F+.2,'#cdbda4');box('plain',1.5,.12,.3,x,2.18,F+.1,'#efe3cd');cell('sign',1.3,.33,x,2.5,F+.06,2,8,11);
 if(f.door){const g=f.sign;cell('sign',.96,.24,g[0],g[1],g[2],2,8,10,g[3]);const up={x:f.door.x,y:f.y,z:f.door.z},down={x,y:0,z:F+.75};acts.push({...up,r:1,to:{...down,z:F+1.45}},{...down,r:1.05,to:up})}
 for(const s of[-1,1])shop(x+s*3.3,F,0,home?(s<0?0:1):rnd()<.12?0:rnd()<.12?1:2+rnd()*8|0);
 for(const s of[-1,1])if(rnd()<.62)shop(E,z+s*(1.7+rnd()*.8),Math.PI/2,rnd()<.12?1:2+rnd()*8|0);
 /* backs: doors, notices, drains, parked things where the lane is wide enough */
 for(const[ry,X,Z,half,room]of[[Math.PI,x,z-hz,hx,z-hz-LZ[f.r+1]],[-Math.PI/2,x-hx,z,hz,x-hx-LX[f.c]]]){const o=(rnd()-.5)*3,c=pickOf(['#2f6d79','#7a4526','#4f7ea6','#6a7a3a']);put(()=>{box('plain',1.05,2.1,.06,o,0,0,c);box('plain',1.4,.1,.22,o,2.12,.08,'#efe3cd');for(const s of[-1,1])if(rnd()<.5)cell('sign',1.1,.62,s*(half-1.2),1.75,.02,2,8,12+(rnd()*4|0));quad('plain',2*half,.24,0,.03,.14,'#5a5048',0,-Math.PI/2)},X,0,Z,ry);
  for(const s of[-1,1]){const p=o+s*2.7;if(Math.abs(p)>half-1||rnd()<.25)continue;const w=spin(X,Z,ry,p,0);if(taken<3&&room>1.95&&rnd()<.6){taken++;const q=spin(X,Z,ry,p,.72);put(auto,q[0],0,q[1],ry+Math.PI/2);block(X,Z,ry,p-1.2,p+1.2,0,1.32,1.9)}else if(room>1.25){const q=spin(X,Z,ry,p,.36);put(()=>scooter(pickOf(['#c62f3d','#1f5fa8','#e9e4d6','#2b2d33','#2f8a5b'])),q[0],0,q[1],ry+Math.PI/2);block(X,Z,ry,p-.8,p+.8,0,.62,1.1)}}}
 /* a lamp on the corner, wires and paper flags over the lane */
 box('metal',.9,.05,.05,E+.35,4.1,F-.4,'#5b6066');lamps.push([E+.8,4.02,F-.4]);const n=f.c<COLS-1&&at(f.c+1,f.r);if(n){const a=E,b=n.x-n.hx;for(let k=0;k<3;k++)box('dark',b-a,.018,.018,(a+b)/2,5+k*.35,z-3+k*.4,'#1c1a1a');if(rnd()<.7)for(let k=0;k<9;k++)quad('cloth',.26,.26,a+(k+.5)/9*(b-a),4.6-.35*Math.sin((k+.5)/9*Math.PI),z+2,CLOTH[k%8],0,0,1,1,Math.PI/4)}}
/* she stands in the one lane that nobody's walk uses */
{const X=(LX[4]+LX[5])/2,Z=LZ[1]+.5;put(cow,X,0,Z,Math.PI/2);solid(X-.8,X+1.3,Z-.4,Z+.4,0,1.4)}
/* walks are pure functions of the shared clock, so two friends see the same crowd in the same place */
const ringAt=(L,s)=>{const w=L[1]-L[0],h=L[3]-L[2],n=2*(w+h);s=(s%n+n)%n;return s<w?[L[0]+s,L[3]]:s<w+h?[L[1],L[3]-(s-w)]:s<2*w+h?[L[1]-(s-w-h),L[2]]:[L[0],L[2]+(s-2*w-h)]};
function along(w,c){const L=w.loop,s=w.ph+c*w.sp*w.dir,a=ringAt(L,s-w.soft),b=ringAt(L,s+w.soft),dx=(b[0]-a[0])*w.dir,dz=(b[1]-a[1])*w.dir,l=Math.hypot(dx,dz)||1;return[(a[0]+b[0])/2,(a[1]+b[1])/2,dx/l,dz/l]}

{const iv='#eadfca',dome=(x,z,s)=>{box('plain',9*s,14*s,8*s,x,0,z,iv);geo('plain',new T.SphereGeometry(3.6*s,28,18),x,16*s,z,iv);cyl('plain',3.2*s,3.4*s,2*s,x,14*s,z,iv,28);cyl('metal',.05*s,.16*s,2.6*s,x,19.5*s,z,'#c9983a',8);for(const q of[-1,1]){cyl('plain',.7*s,.85*s,20*s,x+q*6.4*s,0,z,iv,16);geo('plain',new T.SphereGeometry(1*s,16,10),x+q*6.4*s,20.4*s,z,iv)}};dome(-52,-92,1.25);
 for(let k=0;k<13;k++){const w=6-.42*k-k*k*.008;box('plain',w,1.25,w,46,9+k*1.2,-78,iv)}box('plain',8,9,8,46,0,-78,iv);cyl('metal',.08,.1,3,46,24.5,-78,'#c9983a',6)}
for(const[x,y,z]of lamps)geo('bulb',new T.SphereGeometry(.07,10,8),x,y,z,'#ffd79a');
{const f=at(2,0),cs=['#ffb347','#ff6b5e','#6bd0ff','#ffd76b','#8dff9a'];for(const g of[f,...f.near])for(const s of[-1,1])for(let i=0;i<26;i++){const u=i/25*2-1;geo('bulb',new T.SphereGeometry(.03,6,5),g.x+u*g.hx,g.y+1.02-.12*Math.abs(Math.sin(i*.8)),g.z+s*(g.hz-.02),cs[i%5]);}}
M.ground=std({map:road});
const statics=[];for(const k in bag){const b=bag[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);const e=new T.Mesh(g,M[k]);e.castShadow=!['bulb','shade','ground'].includes(k);e.receiveShadow=k!=='bulb'&&k!=='shade';if(k==='shade')e.renderOrder=1;e.frustumCulled=false;e.matrixAutoUpdate=false;sc.add(e);statics.push(e);delete bag[k]}

/* ---------- light and sky ---------- */
const sun=new T.DirectionalLight('#fff',2),fill=new T.HemisphereLight('#fff','#888',1);sun.castShadow=true;{const o=sun.shadow.camera,m=phone?2048:4096;sun.shadow.mapSize.set(m,m);o.left=-46;o.right=46;o.top=40;o.bottom=-40;o.near=1;o.far=220;sun.shadow.bias=-.0005;sun.shadow.normalBias=.06}sun.target.position.set(0,8,-2);sc.add(sun,sun.target,fill);
const glow=[0,1].map(()=>{const l=new T.PointLight(lin('#ffb869'),0,14,1.6);sc.add(l);return l});
const dots=new Uint8Array(65536*4);for(let i=0;i<dots.length;i++)dots[i]=rnd()*256;const dice=new T.DataTexture(dots,256,256,T.RGBAFormat);dice.wrapS=dice.wrapT=T.RepeatWrapping;dice.magFilter=dice.minFilter=T.LinearFilter;dice.needsUpdate=true;
const skyRT=new T.WebGLRenderTarget(2048,1024,{depthBuffer:false}),skyU=Object.fromEntries(['zen','mid','hor','glow','lit','shade','sd'].map(k=>[k,{value:V()}]));Object.assign(skyU,{t:{value:dice},cover:{value:0},star:{value:0}});
const skyPaint=new T.Scene();skyPaint.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:skyU,depthTest:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 q;uniform sampler2D t;uniform vec3 zen,mid,hor,glow,lit,shade,sd;uniform float cover,star;
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return texture2D(t,(i+f+.5)/256.).r;}
 float b(vec2 p){float s=0.,a=.5;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
 void main(){float th=(1.-q.y)*3.14159265,ph=q.x*6.2831853;vec3 v=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));float y=max(v.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.2,y));c=mix(c,zen,smoothstep(.12,.75,y));float k=max(dot(v,sd),0.);c+=glow*(pow(k,6.)*.45+pow(k,60.)*.55);c=mix(c,vec3(1.,.96,.86),smoothstep(.9989,.9998,k)*(1.-star));
 if(star>0.){float row=floor(th*42.);vec2 g=vec2(ph*floor(sin((row+.5)/42.)*42.),th*42.);vec2 id=vec2(floor(g.x),row),f=fract(g)-.5;vec4 r=texture2D(t,(id+.5)/256.);c+=step(.86,r.r)*smoothstep(.055,.01,length(f+(r.gb-.5)*.8))*vec3(.9,.95,1.)*(.3+r.a*.7);c=mix(c,vec3(.96,.95,.88),smoothstep(.9992,.9995,k));c+=vec3(.2,.24,.34)*pow(k,220.);}
 vec2 p=v.xz/(y+.13)*1.15+vec2(3.1,1.7);float w=b(p),m=smoothstep(.5-cover,.78-cover,w)*smoothstep(.02,.2,y);float l=clamp((w-b(p+vec2(-.13,.1)))*3.2+.62,0.,1.);c=mix(c,mix(shade,lit,l)+glow*pow(k,8.)*.4,m*.93);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`})));
const sky=new T.Mesh(new T.SphereGeometry(900,48,24,0,2*Math.PI,0,Math.PI*.56),new T.ShaderMaterial({uniforms:{m:{value:skyRT.texture}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform sampler2D m;void main(){gl_FragColor=texture2D(m,vec2(q.x,1.-(1.-q.y)*.56));}'}));sky.renderOrder=-1;sc.add(sky);
let look='din';const flat2=new T.OrthographicCamera(-1,1,1,-1,0,1);
function light(id){look=LOOKS[id]?id:'din';const k=LOOKS[look],d=V(...k.at).normalize();for(const n of['zen','mid','hor','glow','lit','shade'])skyU[n].value.set(...k[n]);skyU.sd.value.copy(d);skyU.cover.value=k.cover;skyU.star.value=k.star;R.setRenderTarget(skyRT);R.render(skyPaint,flat2);R.setRenderTarget(null);
 sun.color.copy(lin(k.sun));sun.intensity=k.power;sun.position.copy(d).multiplyScalar(110).add(sun.target.position);fill.color.copy(lin(k.dome));fill.groundColor.copy(lin(k.earth));fill.intensity=k.amb*1.15;sc.fog.color.copy(lin(k.fog));sc.fog.density=k.haze;for(const m of glowing)m.emissiveIntensity=k.win;M.shop.emissiveIntensity=.18+k.win*1.3;M.sign.emissiveIntensity=k.win*.9;M.bulb.color.setScalar(k.star||look==='shaam'?1.6:.13);M.shade.opacity=k.star?.55:.42;glow.forEach(l=>l.intensity=k.star?1.3:look==='shaam'?.5:0);glow.forEach(l=>l.visible=l.intensity>0);R.shadowMap.needsUpdate=true}

/* ---------- walking: stand on the highest floor within a step, never off an edge ---------- */
const RAD=.27;
function floorAt(x,z,y){let b=-1e9;for(const f of floors)if(x>=f.x0&&x<=f.x1&&z>=f.z0&&z<=f.z1){const h=f.a===undefined?f.ya:lerp(f.ya,f.yb,clamp(((f.along?x:z)-f.a)/(f.b-f.a),0,1));if(h<=y+.5&&h>b)b=h}return b}
function free(x,z,y){const h=floorAt(x,z,y);if(h<y-.6)return false;for(const s of solids)if(s.y1>h+.25&&s.y0<h+1.6&&x>s.x0-RAD&&x<s.x1+RAD&&z>s.z0-RAD&&z<s.z1+RAD)return false;return true}
function step(o,dx,dz){let m=0;if(dx&&free(o.x+dx,o.z,o.y)){o.x+=dx;m=1}if(dz&&free(o.x,o.z+dz,o.y)){o.z+=dz;m=1}o.y=floorAt(o.x,o.z,o.y);return m}

/* ---------- strings and kites ---------- */
class Ribbon{constructor(n,mat){this.n=n;this.g=new T.BufferGeometry();this.a=new T.BufferAttribute(new Float32Array(n*6),3);this.g.setAttribute('position',this.a);const i=[];for(let k=0;k<n-1;k++){const p=k*2;i.push(p,p+1,p+2,p+2,p+1,p+3)}this.g.setIndex(i);this.m=new T.Mesh(this.g,mat);this.m.frustumCulled=false;sc.add(this.m);this.p=Array.from({length:n},()=>V())}
 draw(w,px){const t=V(),e=V();for(let i=0;i<this.n;i++){const p=this.p[i];t.copy(this.p[Math.min(this.n-1,i+1)]).sub(this.p[Math.max(0,i-1)]);e.copy(cam.position).sub(p);const d=e.length();t.cross(e).normalize().multiplyScalar(px?Math.max(.0025,d*w):w*(1-i/this.n*.5));this.a.setXYZ(i*2,p.x+t.x,p.y+t.y,p.z+t.z);this.a.setXYZ(i*2+1,p.x-t.x,p.y-t.y,p.z-t.z)}this.a.needsUpdate=true}
 gone(){sc.remove(this.m);this.g.dispose()}}
const kiteTex=new Map(),kiteGeo=(()=>{const g=new T.PlaneGeometry(320/116,416/116,8,6);g.translate(0,-58/116,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.16*p.getX(i)*p.getX(i));g.computeVertexNormals();return g})();
function kiteMesh(i){if(!kiteTex.has(i)){const t=new T.CanvasTexture(tex(i));t.encoding=T.sRGBEncoding;t.anisotropy=aniso;kiteTex.set(i,new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.22,transparent:true,alphaTest:.35,side:T.DoubleSide,roughness:.7,fog:false}))}return new T.Mesh(kiteGeo,kiteTex.get(i))}
const LMIN=11,LMAX=95,label=L=>Math.round(30+(L-LMIN)/(LMAX-LMIN)*370);
let clock=0,windOff=0,wind={a:0,v:1};
function blow(){const c=clock+windOff;wind.a=.5*Math.sin(c*.05)+.15*Math.sin(c*.23);wind.v=clamp(.95+.35*Math.sin(c*.31)+.18*Math.sin(c*1.7),.45,1.6)}
const mkKite=i=>({i,mesh:null,line:null,tail:null,az:0,el:.6,L:6,va:0,ve:0,pull:0,slack:0,st:100,tired:0,T:.42,hp:100,x:0,y:0,on:false,fall:0,pos:V(),hand:V(),roll:0});
function launch(k,i,dye){k.i=i;if(k.mesh)sc.remove(k.mesh);k.mesh=kiteMesh(i);sc.add(k.mesh);if(!k.line)k.line=new Ribbon(16,new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide,fog:false,transparent:true,opacity:.95}));k.line.m.visible=true;k.line.m.material.color.set(dye||'#fffdf5');k.dye=dye||'#fffdf5';if(k.tail){k.tail.gone();k.tail=null}if(KITES[i][6]){k.tail=new Ribbon(9,new T.MeshBasicMaterial({color:lin(KITES[i][4]),side:T.DoubleSide,fog:false}));k.tail.p.forEach(p=>p.set(0,-99,0));k.fresh=true}
 Object.assign(k,{az:wind.a,el:.35,L:5,va:0,ve:0,hp:100,st:100,tired:0,on:true,fall:0,T:.4,age:0})}
function drop(k){if(k.mesh)sc.remove(k.mesh);k.mesh=null;if(k.line)k.line.m.visible=false;if(k.tail){k.tail.gone();k.tail=null}k.on=false;k.fall=0}
/* the kite rides on a sphere around the hand: wind pushes it downwind and holds it up, the hand steers */
function fly(k,dt){k.age+=dt;if(k.tired&&k.st>30)k.tired=0;const pull=k.pull&&!k.tired?1:0,slack=k.slack&&!pull?1:0;k.st=clamp(k.st+(pull?-34:slack?30:15)*dt,0,100);if(k.st<=0)k.tired=1;k.p=pull;k.s=slack;
 if(k.age<2.4)k.L+=9*dt;else k.L=clamp(k.L+(slack?15:pull?-17:0)*dt,LMIN,LMAX);
 const v=(pull?17:slack?9:13)*Math.sqrt(k.L/30)*(k.keen||1),hold=clamp(.35+.42*wind.v,.4,1)-(slack?.12:0)+(pull?.12:0),f=ease(4.5,dt);
 k.va+=(k.x*v+Math.sin(turn(k.az,wind.a))*4*wind.v+Math.sin(clock*1.9+k.i)*.9*wind.v-k.va)*f;k.ve+=(-k.y*v+(hold-k.el)*(k.y?3:9)+Math.sin(clock*2.7+k.i*2)*.7*wind.v-k.ve)*f;
 k.az+=k.va/k.L*dt;k.el=clamp(k.el+k.ve/k.L*dt,.14,1.28);const o=turn(wind.a,k.az);if(Math.abs(o)>1.3){k.az=wind.a+Math.sign(o)*1.3;k.va*=.5}
 k.T+=(clamp(.42+.1*(wind.v-1)+(pull?.38:slack?-.34:0),0,1)-k.T)*ease(7,dt);k.speed=Math.hypot(k.va,k.ve)/(k.keen||1);
 k.pos.set(Math.sin(k.az)*Math.cos(k.el),Math.sin(k.el),-Math.cos(k.az)*Math.cos(k.el)).multiplyScalar(k.L).add(k.hand)}
const tmp=V(),tm2=V();
function show(k,dt){const s=.62+k.L*.014;k.mesh.position.copy(k.pos);k.roll+=(clamp(-k.va/16,-.9,.9)-k.roll)*ease(5,dt);
 if(k.fall){k.mesh.rotation.set(Math.sin(clock*2.3)*.9,clock*1.6,Math.sin(clock*3.1)*.8)}else{k.mesh.up.set(0,1,0);k.mesh.lookAt(k.hand);k.mesh.rotateX(-.35);k.mesh.rotateZ(k.roll+Math.sin(clock*6+k.i)*.03)}k.mesh.scale.setScalar(k.fall?Math.max(.62,k.size*=1-dt*.12):k.size=s);
 const p=k.line.p,n=p.length-1;if(!k.fall){const sag=clamp(.13-k.T*.17,.004,.12)*k.L;for(let j=0;j<=n;j++){const t=j/n;p[j].lerpVectors(k.hand,k.pos,t);p[j].y-=4*t*(1-t)*sag}}
 else for(let j=0;j<=n;j++){const t=j/n;p[n-j].set(k.pos.x+Math.sin(clock*2+t*4)*t*1.4,k.pos.y-t*6,k.pos.z+Math.cos(clock*1.6+t*5)*t*1.2)}
 k.line.draw(.0014,true);k.line.m.material.color.set(k.T>.93?'#ff5a4a':(k===foe?.kite||k===pal?.kite)&&k.dye==='#fffdf5'?'#7fe3ff':k===mine&&k.dye==='#fffdf5'?'#ffb3cc':k.dye==='rainbow'?'hsl('+(clock*90%360|0)+',95%,68%)':k.dye);
 if(k.tail){const q=k.tail.p;tmp.set(0,-.95,0).applyQuaternion(k.mesh.quaternion).multiplyScalar(s).add(k.pos);if(k.fresh){q.forEach(e=>e.copy(tmp));k.fresh=false}q[0].copy(tmp);for(let j=1;j<q.length;j++){tm2.copy(q[j]).sub(q[j-1]);tm2.y-=1.6*dt;tm2.x+=Math.sin(wind.a+Math.sin(clock*5-j))*wind.v*dt*1.4;tm2.z-=wind.v*dt*1.4;q[j].copy(q[j-1]).add(tm2.setLength(s*.3))}k.tail.draw(s*.09,false)}}
/* closest approach of two strings */
function gap(a,b){const d1=tmp.copy(a.pos).sub(a.hand),d2=tm2.copy(b.pos).sub(b.hand),rx=a.hand.x-b.hand.x,ry=a.hand.y-b.hand.y,rz=a.hand.z-b.hand.z,A=d1.dot(d1),E=d2.dot(d2),F=d2.x*rx+d2.y*ry+d2.z*rz,C=d1.x*rx+d1.y*ry+d1.z*rz,B=d1.dot(d2),D=A*E-B*B;let s=D>1e-6?clamp((B*F-C*E)/D,0,1):0,t=(B*s+F)/E;if(t<0){t=0;s=clamp(-C/A,0,1)}else if(t>1){t=1;s=clamp((B-C)/A,0,1)}
 const x=a.hand.x+d1.x*s,y=a.hand.y+d1.y*s,z=a.hand.z+d1.z*s;return{s,t,x,y,z,d:Math.hypot(x-b.hand.x-d2.x*t,y-b.hand.y-d2.y*t,z-b.hand.z-d2.z*t)}}
const bite=k=>(.45+Math.min(1,k.speed/14))*(k.p?(k.L>LMIN+1?1.9:1.1):k.s?(k.L<LMAX-1?.8:.5):1),soak=k=>k.s?(k.L<LMAX-1?.5:.95):k.p?1.2:1;

/* ---------- people on the roofs ---------- */
const blobTex=tx(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#000b');g.addColorStop(.5,'#0006');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64)});
const blobMat=new T.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),blobGeo=new T.PlaneGeometry(.95,.8);blobGeo.rotateX(-Math.PI/2);
const reelGeo=(()=>{bag.r=undefined;delete bag.r;cyl('r',.045,.045,.16,0,-.08,0,'#d11149',14);for(const y of[-.09,.08])cyl('r',.085,.085,.015,0,y,0,'#c98a4a',16);cyl('r',.011,.011,.42,0,-.21,0,'#8a5a2c',8);const b=bag.r,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);delete bag.r;g.rotateZ(Math.PI/2);return g})();
function person(o,x,y,z,ry){const h=human(o);h.root.position.set(x,y,z);h.root.rotation.y=ry;const b=new T.Mesh(blobGeo,blobMat);b.position.y=.02;h.root.add(b);sc.add(h.root);const reel=new T.Mesh(reelGeo,M.dark);reel.position.set(-.03,-.1,.03);h.B[10].add(reel);reel.visible=false;return Object.assign(h,{o,x,y,z,ry,reel,act:'',v:0})}
const NAMES=['Pappu','Chintu','Guddu','Raju','Bablu','Pinky','Munna','Sonu'],folk=[],flyers=[];
const randomLook=()=>({dress:rnd()*4|0,dye:rnd()*8|0,dye2:rnd()*8|0,skin:rnd()*4|0,hair:rnd()*5|0,beard:0,grey:rnd()<.12});
const dress=()=>{const o=randomLook();if(o.dress===3)o.hair=1+(rnd()*2|0);else{if(o.hair===1||o.hair===2)o.hair=0;o.beard=rnd()<.35}return o};
[[1,0],[3,0],[0,1],[4,1],[1,2],[3,2]].forEach(([c,r],i)=>{const f=at(c,r),q=spot(f,1,1,.1,1)||{x:f.x,z:f.z},p=person(dress(),q.x,f.y,q.z,Math.PI);p.name=NAMES[i];p.skill=[.62,.84,.72,1,.78,.9][i];p.kite=mkKite(0);p.wait=1+i*1.3;p.mind=0;p.goal=[0,.6];p.roof=f;p.reel.visible=true;folk.push(p);flyers.push(p)});
for(const f of roofs){if(flyers.some(p=>p.roof===f)&&rnd()<.5)continue;if(f===at(2,0))continue;if(f.cot&&rnd()<.75){const p=person(dress(),f.cot.x+.12,f.y,f.cot.z,Math.PI/2);p.rest='sit';folk.push(p)}else if(rnd()<.6){const q=spot(f,.8,.8);if(q){const p=person(dress(),q.x,f.y,q.z,rnd()*6);p.rest=rnd()<.3?'wave':'';folk.push(p)}}}
/* people of the street, made one per frame after the start so opening stays quick */
const crowd=[],todo=[];
{const L=(a,b,c,d)=>[LX[a],LX[b],LZ[d],LZ[c]],loops=[L(2,3,0,1),L(1,2,0,1),L(3,4,0,1),L(1,3,1,2),L(2,4,1,2),L(0,2,1,3),L(3,5,0,2),L(2,3,2,4),L(1,4,1,3)];
 for(let i=0;i<30;i++)todo.push({seed:500+i*91,walk:{loop:loops[i%9],dir:i%2?1:-1,ph:i*17.3,sp:1.05+(i*7%5)*.09,soft:.9,off:i%2?.33:-.33}});
 for(let i=0;i<3;i++)todo.push({seed:3000+i*77,ride:['#c62f3d','#1f5fa8','#2f8a5b'][i],walk:{loop:[L(0,5,0,4),L(1,4,0,2),L(0,3,1,4)][i],dir:i%2?-1:1,ph:i*40,sp:4.1,soft:1.5,off:i%2?-.2:.2}});
 stalls.map((s,i)=>[s,i,Math.hypot(s.x,s.z-26)]).sort((a,b)=>a[2]-b[2]).forEach(([s,i],n)=>{const k=spin(s.x,s.z,s.ry,-.2,.3);todo.push({seed:7000+i*53,x:k[0],z:k[1],ry:s.ry,rest:n%5===2?'wave':''});if(n%3===1&&n<42){const c=spin(s.x,s.z,s.ry,.75,1.22);todo.push({seed:9000+i*31,x:c[0],z:c[1],ry:s.ry+Math.PI-.2,rest:''})}});
 todo.sort((a,b)=>(a.walk?0:Math.hypot(a.x,a.z-26))-(b.walk?0:Math.hypot(b.x,b.z-26)))}
function recruit(){const o=todo.shift();if(!o)return;const was=seed;seed=o.seed*7919%2147483647;rnd();rnd();rnd();const h=person(dress(),o.x||0,0,o.z||0,o.ry||0);if(o.ride){const old={...bag};for(const k in bag)delete bag[k];scooter(o.ride);const b=bag.dark,g=new T.BufferGeometry();for(const[n,a]of[['position','p'],['normal','n'],['color','c']])g.setAttribute(n,new T.Float32BufferAttribute(b[a],3));g.setIndex(b.i);delete bag.dark;Object.assign(bag,old);const v=new T.Mesh(g,M.dark);h.mesh.position.set(0,.12,-.22);h.root.add(v)}seed=was;h.root.visible=false;crowd.push(Object.assign(h,{walk:o.walk,ride:!!o.ride,rest:o.rest||'',side:0,beep:0}))}
function street(dt){recruit();const c=clock+windOff,low=hero.y<3,on=low?null:roofs.find(f=>Math.abs(hero.x-f.x)<f.hx&&Math.abs(hero.z-f.z)<f.hz),peek=low||!on||Math.min(on.hx-Math.abs(hero.x-on.x),on.hz-Math.abs(hero.z-on.z))<2.2;/* from the middle of a roof the street cannot be seen */
 for(const h of crowd){if(h.walk){const[x,z,dx,dz]=along(h.walk,c);let want=0;if(low){const ex=hero.x-x,ez=hero.z-z,d=Math.hypot(ex,ez),front=ex*dx+ez*dz;if(d<(h.ride?3.2:1.4)&&front>-.6)want=(ex*dz-ez*dx-h.walk.off>0?-1:1)*.62;if(h.ride&&d<8&&front>0&&clock>h.beep){h.beep=clock+6;api.tone(610,.1);api.tone(610,.14,.16)}}h.side+=(want-h.side)*ease(5,dt);const o=h.walk.off+h.side;h.x=x+dz*o;h.z=z-dx*o;h.ry=Math.atan2(dx,dz)}
  const d=(h.x-cam.position.x)**2+(h.z-cam.position.z)**2;h.root.visible=peek&&d<(low?1100:600)&&(!low||d<110||Math.abs(h.x-cam.position.x)<4||Math.abs(h.z-cam.position.z)<4);if(!h.root.visible)continue;h.root.position.set(h.x,0,h.z);h.root.rotation.y=h.ry;animate(h,dt,{v:h.ride||!h.walk?0:h.walk.sp,t:clock+h.ph,act:h.ride?'ride':h.rest})}}
const home=at(2,0);let hero=person({...me},home.x,home.y,home.z,Math.PI);
const flock=Array.from({length:phone?9:16},(_,i)=>{const m=kiteMesh((i*7+3)%api.FREE);sc.add(m);return{m,a:-1.6+rnd()*3.2,r:80+rnd()*110,h:38+rnd()*60,p:rnd()*7}});
const ring=new T.Mesh(new T.CylinderGeometry(.9,.9,7,24,1,true),new T.MeshBasicMaterial({map:tx(8,64,c=>{const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#ffd34d00');g.addColorStop(1,'#ffd34dcc');c.fillStyle=g;c.fillRect(0,0,8,64)}),transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));ring.visible=false;sc.add(ring);
const sparkN=40,sparkP=new Float32Array(sparkN*3).fill(-999),sparkV=Array.from({length:sparkN},()=>[0,0,0,0]),sparkG=new T.BufferGeometry();sparkG.setAttribute('position',new T.BufferAttribute(sparkP,3));const sparks=new T.Points(sparkG,new T.PointsMaterial({map:tx(32,32,c=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffe08a');g.addColorStop(1,'#ff9a2000');c.fillStyle=g;c.fillRect(0,0,32,32)}),size:.6,transparent:true,depthWrite:false,toneMapped:false,fog:false}));sparks.frustumCulled=false;sc.add(sparks);let sparkI=0;
const burst=(x,y,z,n)=>{for(let i=0;i<n;i++){const j=sparkI++%sparkN;sparkP.set([x,y,z],j*3);sparkV[j]=[(Math.random()-.5)*9,(Math.random()-.3)*9,(Math.random()-.5)*9,.5+Math.random()*.4]}};

/* ---------- screen ---------- */
const ui=document.createElement('div');ui.id='r3';ui.innerHTML=`<div class="r3t"><button id="r3x">Bahar niklo</button><button id="r3l"></button><button id="r3d">Kapde</button></div>
<div class="r3s"><b class="coin" data-coins>0</b><span id="r3w"></span><span id="r3q" hidden></span></div>
<div id="r3f" hidden><div><span>Tum</span><div class="bar"><i></i></div></div><div><span></span><div class="bar"><i></i></div></div></div>
<p id="r3h" role="status"></p><div id="r3b"></div>
<div class="pads" id="r3p"><button class="slack" data-k="slack">Dheel<small>door bhejo</small><kbd>Shift</kbd></button><button class="pull" data-k="pull">Kheench<small>paas lao</small><kbd>Space</kbd></button></div>
<button class="main" id="r3k"></button><button class="main" id="r3e" hidden></button><div id="r3j" hidden><i></i></div>
<section class="panel" id="r3c" hidden><div class="top"><h2>Kapde</h2><button class="main" id="r3o">Ho gaya</button></div></section>
<section class="panel" id="r3z" hidden><div class="top"><h2>Patang Bhandar</h2><button class="soft" id="r3y">Wapas</button></div><p id="r3m"></p><button class="main" id="r3u"></button><div class="r3g"></div></section><div id="r3v"></div>`;
const css=document.createElement('style');css.textContent=`#c3{z-index:8;background:#9fb8c8}#r3{position:fixed;inset:0;z-index:9;pointer-events:none;color:#fff;font-weight:700}#r3 button,#r3 .panel{pointer-events:auto}
.r3t{position:absolute;left:max(10px,env(safe-area-inset-left,0px));top:max(10px,env(safe-area-inset-top,0px));display:flex;gap:6px}.r3t button{background:#fff8e6e0;color:var(--ink);min-height:44px;padding:4px 14px;font-size:14px}
.r3s{position:absolute;right:max(10px,env(safe-area-inset-right,0px));top:max(10px,env(safe-area-inset-top,0px));background:var(--ink);border-radius:12px;padding:5px 12px;display:grid;justify-items:end;font-size:14px;line-height:1.35}.r3s .coin{font-size:18px}.r3dress .r3t,.r3dress .r3s{display:none}
#r3h{position:absolute;left:50%;transform:translateX(-50%);top:calc(74px + env(safe-area-inset-top,0px));margin:0;width:max-content;max-width:min(440px,calc(100vw - 24px));background:#fff8e6f0;color:var(--ink);border-radius:12px;padding:8px 14px;line-height:1.3;text-align:center}#r3h:empty{display:none}#r3q{grid-row:2}#r3q[hidden]{display:none!important}
#r3f{position:absolute;left:50%;transform:translateX(-50%);top:calc(136px + env(safe-area-inset-top,0px));width:min(360px,calc(100vw - 24px));display:grid;grid-template-columns:1fr 1fr;gap:8px}#r3f>div{background:var(--ink);border-radius:10px;padding:4px 10px 8px}#r3f>div:last-child{text-align:right}#r3f>div:last-child i{margin-left:auto}
#r3b{position:absolute;inset:30% 12px auto;text-align:center;font:400 clamp(40px,9vw,92px)/1 Modak,"Baloo 2",sans-serif;-webkit-text-stroke:2px var(--ink);text-shadow:0 5px 0 var(--ink)}#r3b small{display:block;font:800 21px/1.3 "Baloo 2",sans-serif;-webkit-text-stroke:0;text-shadow:0 2px 0 var(--ink)}
#r3p{position:absolute;right:max(16px,env(safe-area-inset-right,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:auto}#r3k{position:absolute;right:max(16px,env(safe-area-inset-right,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));min-height:60px;padding:8px 22px;font-size:18px}.r3fly #r3k{bottom:calc(126px + env(safe-area-inset-bottom,0px));min-height:46px;font-size:15px;padding:6px 16px;background:#fff8e6e0;color:var(--ink)}
#r3e{position:absolute;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 72px);min-height:54px;padding:8px 20px;font-size:17px;background:var(--teal)}.r3low #r3e{bottom:max(16px,env(safe-area-inset-bottom,0px))}.r3fly #r3e,.r3low #r3k,.r3shop #r3e,.r3shop #r3k,.r3shop #r3h{display:none}#r3v{position:absolute;inset:0;background:#120a18;opacity:0;transition:opacity .16s;z-index:3}#r3v.on{opacity:1}.r3g{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px}#r3z .r3g button{background:#cfe3ea;color:var(--ink);padding:6px 4px;font-size:12px;display:grid;justify-items:center;line-height:1.15}#r3z .r3g canvas{position:static;inset:auto;width:58px;height:75px}#r3z .r3g button[aria-pressed=true]{background:var(--sun);box-shadow:inset 0 0 0 3px var(--ink)}#r3z p{margin:0}
#r3j{position:absolute;width:104px;height:104px;margin:-52px;border-radius:50%;border:2px solid #fff8e6;background:#fff8e633}#r3j i{position:absolute;left:30px;top:30px;width:44px;height:44px;border-radius:50%;background:#fff8e6}
#r3c,#r3z{color:var(--ink);align-content:start;z-index:2}#r3c .row{flex-wrap:wrap;gap:8px}#r3c .row button{flex:1 1 auto;background:#cfe3ea;color:var(--ink);padding:6px 12px;min-height:46px;font-size:15px}#r3c .row .dab{flex:0 0 46px;width:46px;padding:0;border-radius:50%}#r3c .row button[aria-pressed=true]{box-shadow:0 0 0 3px var(--paper),0 0 0 6px var(--ink)}#r3c .row button[aria-pressed=true]:not(.dab){background:var(--sun);box-shadow:inset 0 0 0 3px var(--ink)}
body.in3d>:not(#c3):not(#r3):not(#toast):not(script){display:none!important}body.in3d #toast{z-index:12;top:calc(196px + env(safe-area-inset-top,0px));left:50%;right:auto;transform:translateX(-50%)}body.in3d #toast[hidden]{display:none!important}
@media(orientation:portrait) and (max-width:900px){#r3c,#r3z{max-height:56%}#r3z{max-height:70%}.r3s{top:calc(62px + env(safe-area-inset-top,0px));left:max(10px,env(safe-area-inset-left,0px));right:auto;grid-template-columns:auto auto;justify-items:start;align-items:center;gap:0 12px;padding:3px 12px}.r3s #r3q{grid-column:1/-1}#r3h{top:calc(104px + env(safe-area-inset-top,0px))}#r3f{top:calc(170px + env(safe-area-inset-top,0px))}body.in3d #toast{top:calc(232px + env(safe-area-inset-top,0px))}.r3duo #r3h{top:calc(124px + env(safe-area-inset-top,0px))}.r3duo #r3f{top:calc(190px + env(safe-area-inset-top,0px))}}@media(orientation:landscape){#r3f{top:auto;bottom:14px}}@media(orientation:landscape) and (max-height:500px){#r3h{top:calc(60px + env(safe-area-inset-top,0px))}}`;
const $=q=>ui.querySelector(q),fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t};let bigT=0;
const big=(a,b,t)=>{const e=$('#r3b');e.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}bigT=t};

/* ---------- controls ---------- */
const stop=new AbortController(),on=(e,t,f,o={})=>e.addEventListener(t,f,{signal:stop.signal,...o});
const keys=new Set(),held={},stick={id:null,x:0,y:0,sx:0,sy:0},eye={id:null,x:0,y:0};let yaw=0,pitch=.12,dressing=false,flying=false,mine=mkKite(0),over=0,foe=null,dare=null,dareIn=6,loot=null,live=true,hint=int(saved.hint,9);
const lootOver=()=>{loot&&drop(loot.k);loot=null;ring.visible=false};
on(cv,'pointerdown',e=>{e.preventDefault();api.wake();try{cv.setPointerCapture(e.pointerId)}catch{}const look=!flying&&(e.pointerType==='mouse'||e.clientX>innerWidth*.5||stick.id!==null);if(look){if(eye.id===null)Object.assign(eye,{id:e.pointerId,x:e.clientX,y:e.clientY})}else if(stick.id===null){Object.assign(stick,{id:e.pointerId,x:0,y:0,sx:e.clientX,sy:e.clientY});const j=$('#r3j');j.hidden=false;j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.firstChild.style.transform=''}});
on(cv,'pointermove',e=>{if(e.pointerId===eye.id){yaw-=(e.clientX-eye.x)*.006;pitch=clamp(pitch+(e.clientY-eye.y)*.004,-.5,.9);eye.x=e.clientX;eye.y=e.clientY}else if(e.pointerId===stick.id){let x=(e.clientX-stick.sx)/48,y=(e.clientY-stick.sy)/48;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=y;$('#r3j').firstChild.style.transform=`translate(${x*46}px,${y*46}px)`}});
const lift=e=>{if(e.pointerId===eye.id)eye.id=null;if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;$('#r3j').hidden=true}};for(const t of['pointerup','pointercancel','lostpointercapture'])on(cv,t,lift);
on(window,'keydown',e=>{if(e.metaKey||e.ctrlKey||dressing||buying)return;if(/^(Arrow|Space|Shift|Key[WASDEF]$)/.test(e.code)){e.preventDefault();if(e.code==='KeyE'&&!e.repeat)$('#r3k').click();if(e.code==='KeyF'&&!e.repeat&&here)$('#r3e').click();keys.add(e.code);document.activeElement?.blur?.()}});on(window,'keyup',e=>keys.delete(e.code));
const letGo=()=>{keys.clear();held.pull=held.slack=0;stick.id=eye.id=null;stick.x=stick.y=0;$('#r3j').hidden=true};on(window,'blur',letGo);on(window,'contextmenu',e=>e.preventDefault());on(window,'touchmove',e=>{if(!dressing&&!buying&&e.cancelable)e.preventDefault()},{passive:false});
for(const b of ui.querySelectorAll('.pads button')){const set=v=>{held[b.dataset.k]=v;b.classList.toggle('on',!!v)};b.onpointerdown=e=>{e.preventDefault();api.wake();try{b.setPointerCapture(e.pointerId)}catch{}set(1)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(0)}
const input=()=>{const k=c=>keys.has(c)?1:0;let x=stick.x+(k('KeyD')||k('ArrowRight'))-(k('KeyA')||k('ArrowLeft')),y=stick.y+(k('KeyS')||k('ArrowDown'))-(k('KeyW')||k('ArrowUp'));const l=Math.max(1,Math.hypot(x,y));return{x:x/l,y:y/l,run:k('ShiftLeft')||k('ShiftRight')||(stick.id!==null&&Math.hypot(stick.x,stick.y)>.93)}};

/* ---------- a friend in the same place ----------
   Each side moves its own player and kite and sends them. The host decides pech, cuts and who caught the fallen kite. */
const boss=!!duo?.host,num=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d,short=v=>Math.round(v*1000)/1000,WEAR=['dress','dye','dye2','skin','hair'];
let pal=null,palSeq=-1,apart=0,sendT=0,sendSeq=0,launches=0,lookN=boss?1:0,kaat=[0,0],ev=[0],evSeen=null,got=[0,0],gotSeen=null,limp=false;
const tagOf=n=>{const m=new T.SpriteMaterial({map:tx(256,64,c=>{c.font='800 34px "Baloo 2",sans-serif';const w=Math.min(250,c.measureText(n).width+34);c.fillStyle='#fff8e6';c.beginPath();c.moveTo(128-w/2+12,8);c.arcTo(128+w/2,8,128+w/2,56,12);c.arcTo(128+w/2,56,128-w/2,56,12);c.arcTo(128-w/2,56,128-w/2,8,12);c.arcTo(128-w/2,8,128+w/2,8,12);c.fill();c.fillStyle='#2a1538';c.textAlign='center';c.textBaseline='middle';c.fillText(n,128,34,w-20)}),depthTest:false,sizeAttenuation:false,transparent:true,toneMapped:false,fog:false}),e=new T.Sprite(m);e.scale.set(.2,.05,1);e.renderOrder=9;sc.add(e);return e};
const wipe=h=>{sc.remove(h.root);h.mesh.geometry.dispose()};
function parcel(){const m={r:4,q:++sendSeq,n:api.me(),w:WEAR.map(k=>me[k]),p:[hero.x,hero.y,hero.z,hero.ry%(2*Math.PI),hero.v].map(short),l:[look,lookN],k:mine.on&&!mine.fall?[mine.i,mine.dye,...[mine.az,mine.el,mine.L,mine.va,mine.ve].map(short),mine.p?1:0,mine.s?1:0,short(mine.age),launches]:0};
 if(boss)m.h={hp:[mine.hp,pal?pal.kite.hp:100].map(short),f:foe?1:0,c:kaat,e:ev,g:got,t:short(clock)};return m}
function heard(o){if(!live||!duo||!o||o.r!==4||!Array.isArray(o.p)||!Array.isArray(o.w)||!(o.q>palSeq))return;palSeq=o.q;apart=0;
 const n=typeof o.n==='string'&&o.n.trim()?o.n.trim().slice(0,14):'Dost',lim=[4,8,8,4,5],w=o.w.slice(0,5).map((v,i)=>int(v,lim[i])),id=w.join(),to={x:num(o.p[0],-60,60),y:num(o.p[1],0,30),z:num(o.p[2],-60,60),ry:num(o.p[3],-7,7),v:num(o.p[4],0,6)};
 if(!pal||pal.id!==id){const old=pal,h=person(Object.fromEntries(WEAR.map((k,i)=>[k,w[i]])),...(old?[old.x,old.y,old.z,old.ry]:[to.x,to.y,to.z,to.ry]));if(old){h.now.set(old.now);wipe(old)}else{say=n+' bhi isi chhat par hai! Dono patang udao aur dor takrao.';sayT=7;api.tone(660,.12);api.tone(880,.2,.12)}Object.assign(h,{id,name:old?.name,tag:old?.tag,kite:old?.kite||mkKite(0),dead:old?.dead,joy:old?.joy||0});if(foe===old&&old)foe=h;pal=h}
 if(pal.name!==n){pal.name=n;if(pal.tag){sc.remove(pal.tag);pal.tag.material.map.dispose();pal.tag.material.dispose()}pal.tag=tagOf(n)}
 pal.to=to;if(Math.hypot(to.x-pal.x,to.z-pal.z)>5||Math.abs(to.y-pal.y)>4)Object.assign(pal,{x:to.x,y:to.y,z:to.z});
 if(Array.isArray(o.l)&&o.l[1]>lookN&&Object.keys(LOOKS).includes(o.l[0])){lookN=num(o.l[1],0,1e6);light(o.l[0]);txt($('#r3l'),'Samay: '+LOOKS[look].n)}
 const h=!boss&&o.h;if(h&&Array.isArray(h.e)&&Array.isArray(h.g)&&Array.isArray(h.hp)&&Array.isArray(h.c)){const t=num(h.t,0,1e7);if(evSeen===null)windOff=t-clock;else windOff+=(t-clock-windOff)*.05;
  kaat=[int(h.c[0],1e4),int(h.c[1],1e4)];if(evSeen===null){evSeen=h.e[0];gotSeen=h.g[0]}else if(h.e[0]!==evSeen){evSeen=h.e[0];fell(h.e)}if(h.g[0]!==gotSeen){gotSeen=h.g[0];took(h.g[1]===1)}
  const f=h.f&&mine.on&&pal.kite.on&&!mine.fall?pal:null;if(f&&!foe){api.tone(520,.1);if(hint<3)hint=3}foe=f;mine.hp=num(h.hp[1],0,100,100);pal.kite.hp=num(h.hp[0],0,100,100)}
 const a=o.k,k=pal.kite;if(Array.isArray(a)&&a[10]!==pal.dead){if(!k.on||k.no!==a[10]){const dye=typeof a[1]==='string'&&/^(#[0-9a-f]{3,8}|rainbow)$/i.test(a[1])?a[1]:null;launch(k,int(a[0],KITES.length),dye);k.no=a[10];k.az=num(a[2],-7,7);k.el=num(a[3],.1,1.4,.5);k.L=num(a[4],3,LMAX,11)}
   k.to={az:num(a[2],-7,7),el:num(a[3],.1,1.4,.5),L:num(a[4],3,LMAX,11),va:num(a[5],-60,60),ve:num(a[6],-60,60),t:0};k.p=a[7]?1:0;k.s=a[8]?1:0;k.age=num(a[9],0,1e6)}
 else if(k.on){drop(k);if(foe===pal)foe=null}}
function palMove(dt){const o=pal,t=o.to,k=o.kite,e=ease(11,dt);o.x+=(t.x-o.x)*e;o.y+=(t.y-o.y)*e;o.z+=(t.z-o.z)*e;o.ry+=turn(o.ry,t.ry)*e;o.v+=((apart>.6?0:t.v)-o.v)*e;o.joy=Math.max(0,o.joy-dt);
 o.root.position.set(o.x,o.y,o.z);o.root.rotation.y=o.ry;o.reel.visible=k.on;if(k.on)o.reel.rotation.x+=dt*(k.s?22:k.p?-18:0);animate(o,dt,{v:o.v,t:clock+1,act:k.on?'kite':o.joy>0&&o.v<.2?'cheer':'',pull:k.p,slack:k.s,el:k.el});
 o.tag.position.set(o.x,o.y+2.12,o.z);o.tag.visible=!dressing;
 if(k.on){const q=k.to;q.t=Math.min(.35,q.t+dt);const f=ease(13,dt);k.az+=turn(k.az,q.az+q.va/q.L*q.t)*f;k.el+=(clamp(q.el+q.ve/q.L*q.t,.1,1.35)-k.el)*f;k.L+=(q.L-k.L)*f;k.va=q.va;k.ve=q.ve;k.speed=Math.hypot(q.va,q.ve);k.T+=(clamp(.42+(k.p?.38:k.s?-.34:0),0,1)-k.T)*ease(7,dt);handOf(o,k.hand);
  k.pos.set(Math.sin(k.az)*Math.cos(k.el),Math.sin(k.el),-Math.cos(k.az)*Math.cos(k.el)).multiplyScalar(k.L).add(k.hand);show(k,dt);if(flying)o.tag.position.set(k.pos.x,k.pos.y+1.9*k.size,k.pos.z)}}
/* only the host runs this */
function judge(dt){const k=pal.kite;let q=null;if(mine.on&&!mine.fall&&k.on&&mine.age>2.5&&k.age>2.5){q=gap(mine,k);const h=foe===pal,m=h?.02:.08;if(!(q.s>m&&q.t>m&&q.d<(h?4:1.2)))q=null}
 if(!!q!==!!foe){foe=q?pal:null;if(q){api.tone(520,.1);if(hint<3)hint=3}}
 if(!q){mine.hp=Math.min(100,mine.hp+5*dt);k.hp=Math.min(100,k.hp+5*dt);return}
 const a=11*bite(mine)*soak(k)*dt,b=11*bite(k)*soak(mine)*dt;k.hp-=a;mine.hp-=b;
 if(Math.min(k.hp,mine.hp)<=0){const who=k.hp<mine.hp||(k.hp===mine.hp&&Math.random()<.5)?1:0,l=who?pal:hero;kaat[1-who]++;ev=[ev[0]+1,who,...landing(l.x,l.z).map(short)];fell(ev)}}
/* a cut, told to both sides: e = [number, who lost, x, y, z of the landing] */
function fell(e){const at=[num(e[2],-60,60),num(e[3],0,30),num(e[4],-60,60)];if(!pal)return;if(e[1]===(boss?0:1))lostMine(at);else{pal.dead=pal.kite.no;cutDown(pal,true,at)}if(pal)pal.joy=e[1]===(boss?0:1)?3:0}
function took(byMe){if(byMe)caught();else if(pal){big(pal.name+' ne loot li!','',2.4);api.tone(300,.2);lootOver()}}
function lonely(msg){duo=null;if(pal){drop(pal.kite);sc.remove(pal.tag);wipe(pal)}pal=null;foe=null;$('#r3q').hidden=true;ui.classList.remove('r3duo');say=msg+' Naye room ke liye bahar niklo.';sayT=9;dareIn=6}

/* ---------- actions ---------- */
function setFly(v){flying=v;letGo();ui.classList.toggle('r3fly',v);$('#r3p').hidden=!v;$('#r3k').textContent=v?'Patang samet lo'+(fine?' (E)':''):'Patang udao'+(fine?' (E)':'');hero.reel.visible=v;if(v){launches++;launch(mine,api.skin(),api.dye());hero.ry=Math.PI-wind.a;dareIn=5}else{drop(mine);foe=null;dare=null;yaw=-(mine.az||0);pitch=.12}}
$('#r3k').onclick=()=>{api.wake();if(over>0||dressing||buying||passing||(!flying&&hero.y<3))return;setFly(!flying);api.tone(flying?660:440,.15)};
$('#r3l').onclick=()=>{const k=Object.keys(LOOKS);light(k[(k.indexOf(look)+1)%4]);lookN++;keep();txt($('#r3l'),'Samay: '+LOOKS[look].n)};
/* doors and shops */
let here=null,passing=false,buying=false,josh=0,eyed=-1,tip=int(saved.tip,2);
function pass(d){if(passing)return;passing=true;letGo();tip=1;$('#r3v').classList.add('on');api.thud(.09);setTimeout(()=>{if(!live)return;arrive(d);$('#r3v').classList.remove('on');passing=false},190)}
function arrive(d){Object.assign(hero,{x:d.x,y:d.y,z:d.z,v:0});hero.root.position.y=d.y;let b=[0,-9];for(const a of[Math.PI/2,-Math.PI/2,0,Math.PI]){let k=0;while(k<4&&free(d.x+Math.sin(a)*(k+.5),d.z+Math.cos(a)*(k+.5),d.y))k+=.5;if(k>b[1])b=[a,k]}yaw=b[0];pitch=.12;hero.ry=yaw+Math.PI;first=true}
$('#r3e').onclick=()=>{api.wake();const a=here;if(!a||flying||dressing||buying)return;if(a.to){pass(a.to);return}
 if(a.shop===0){eyed=api.skin();buying=true;letGo();ui.classList.add('r3shop');$('#r3z').hidden=false;stock()}
 else if(a.shop===1){if(josh>0){say='Chai wale: abhi to pi hai! Josh khatam hone do.'}else if(api.spend(5)){josh=60;say='Kadak chai pi li! Ek minute tak tez daudoge.';api.tone(520,.1);api.tone(780,.16,.1)}else say='Chai 5 coins ki hai. Pehle ek patang kaato!';sayT=4}
 else{say=TALK[a.shop];sayT=4;api.tone(440,.08)}};
function stock(){const g=$('.r3g');if(!g.children.length)KITES.forEach((k,i)=>{const b=document.createElement('button'),c=document.createElement('canvas');c.width=116;c.height=150;c.getContext('2d').drawImage(tex(i),0,0,116,150);b.append(c,k[0]);b.onclick=()=>{eyed=i;if(api.owns(i))api.take(i);stock()};g.append(b)});
 [...g.children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===eyed);b.style.opacity=api.owns(i)?1:.62});const own=api.owns(eyed),cost=api.cost(eyed),less=cost-api.coins();$('#r3m').textContent=own?KITES[eyed][0]+' ab tumhare haath me hai.':KITES[eyed][0]+' ki keemat '+cost+' coins'+(less>0?', '+less+' kam hain.':'.');const u=$('#r3u');u.hidden=own;u.disabled=less>0;u.textContent=cost+' coins me lo'}
$('#r3u').onclick=()=>{if(api.take(eyed)){api.tone(880,.12);api.tone(1175,.2,.1)}stock()};$('#r3y').onclick=()=>{buying=false;ui.classList.remove('r3shop');$('#r3z').hidden=true};
function nearby(dt){josh=Math.max(0,josh-dt);const low=hero.y<3;ui.classList.toggle('r3low',low);here=null;let m=9;if(!flying&&!dressing&&!buying)for(const a of acts){const d=Math.hypot(a.x-hero.x,a.z-hero.z);if(d<a.r&&d<m&&Math.abs(a.y-hero.y)<1){m=d;here=a}}
 const b=$('#r3e');b.hidden=!here;if(here)txt(b,(here.to?(here.y>3?'Neeche gali me jao':'Upar chhat par jao'):here.shop===0?'Patang dekho':here.shop===1?'Chai piyo (5 coins)':'Baat karo')+(fine?' (F)':''))}
$('#r3x').onclick=()=>close();
$('#r3d').onclick=()=>{if(buying||passing)return;if(flying)setFly(false);letGo();dressing=true;{const q=[[0,-1],[1,0],[0,1],[-1,0]].find(([x,z])=>[.9,1.7,2.4,2.9].every(t=>free(hero.x+x*t,hero.z+z*t,hero.y)))||[0,-1];face=q;faceT=0}$('#r3c').hidden=false;$('#r3k').hidden=true;ui.classList.add('r3dress');resize()};$('#r3o').onclick=()=>{dressing=false;$('#r3c').hidden=true;$('#r3k').hidden=false;ui.classList.remove('r3dress');keep();resize()};
{const c=$('#r3c'),rows=[['Kapde','dress',DRESS],['Rang','dye',DYES],['Doosra rang (jacket, dupatta, pagdi)','dye2',DYES],['Baal','hair',HAIR],['Twacha','skin',SKINS]];
 for(const[t,k,l]of rows){const h=document.createElement('h3'),r=document.createElement('div');h.textContent=t;r.className='row';r.setAttribute('role','group');r.setAttribute('aria-label',t);l.forEach((v,i)=>{const b=document.createElement('button');if(v[0]==='#'){b.className='dab';b.style.background=v;b.setAttribute('aria-label',t+' '+(i+1))}else b.textContent=v;b.setAttribute('aria-pressed',me[k]===i);b.onclick=()=>{me[k]=i;[...r.children].forEach((e,j)=>e.setAttribute('aria-pressed',j===i));const o=hero;hero=person({...me},o.x,o.y,o.z,o.ry);hero.now.set(o.now);sc.remove(o.root);o.mesh.geometry.dispose()};r.append(b)});c.append(h,r)}}
/* a cut kite drifts down onto a roof you can walk to */
function landing(x0,z0){if(Math.random()<.3)for(let i=0;i<30;i++){const v=Math.random()<.5,x=v?LX[Math.random()*LX.length|0]:x0+(Math.random()-.5)*40,z=v?z0+(Math.random()-.5)*40:LZ[Math.random()*LZ.length|0];if(Math.hypot(x-x0,z-z0)<24&&free(x,z,0))return[x,0,z]}
 const near=roofs.filter(f=>Math.hypot(f.x-x0,f.z-z0)<34),f=near[Math.random()*near.length|0]||home;for(let i=0;i<40;i++){const x=f.x+(Math.random()*2-1)*(f.hx-1),z=f.z+(Math.random()*2-1)*(f.hz-1);if(free(x,z,f.y))return[x,f.y,z]}return[f.x,f.y,f.z]}
function falls(k,at){if(loot)lootOver();if(!k.mesh){const p=k.pos.clone();launch(k,k.i,k.dye);k.pos.copy(p);k.size=1}const o=mkKite(k.i);Object.assign(o,{mesh:k.mesh,line:k.line,tail:k.tail,dye:k.dye,on:true,fall:1,size:k.size||1,L:k.L,T:.2,pos:k.pos.clone()});loot={k:o,from:o.pos.clone(),x:at[0],y:at[1],z:at[2],t:0,left:at[1]<3?80:50};ring.position.set(at[0],at[1]+3.5,at[2]);const n=mkKite(k.i);n.az=k.az;return n}
function caught(){const i=loot?loot.k.i:0;api.credit({loot:1},10);big('Loot li!',KITES[i][0]+' tumhare haath aayi',2.4);api.tone(880,.12);api.tone(1175,.2,.1);lootOver();if(hint<5)hint=5}
function cutDown(p,byMe,at){const k=p.kite;for(const q of folk)q.joy=3.5+Math.random();burst(k.pos.x,k.pos.y,k.pos.z,24);api.crowd();
 if(byMe){big('Bo Kaate!',p.name+' ki patang kat gayi!',4.2);api.announce(p.name);try{navigator.vibrate?.(180)}catch{}api.credit({cut:1},15);if(loot)lootOver();
  p.kite=falls(k,at||landing(hero.x,hero.z))}
 p.wait=14;if(dare===p)dare=null;if(foe===p)foe=null;dareIn=5}
function lostMine(at){for(const q of folk)q.joy=2.5;burst(mine.pos.x,mine.pos.y,mine.pos.z,20);big('Kat gayi!',(foe?foe.name:'Padosi')+' ne tumhari patang kaat di',3.6);api.crowd();foe=dare=null;over=3.6;if(at){mine=falls(mine,at);over=2;limp=true;api.announce(api.me())}else{mine.fall=1;mine.size=mine.size||1}}

/* ---------- each frame ---------- */
const cp=V(),ct=V(),want=V(),aim=V();let first=true,boot=0;
function handOf(p,out){p.B[7].getWorldPosition(out);return out}
function mindOf(p,dt){const k=p.kite;k.keen=p===dare?2:1;p.mind-=dt;if(!k.on){p.wait-=dt;p.act='';if(p.wait<0)launch(k,Math.random()*KITES.length|0,Math.random()<.3?api.dyeAny():null);return}
 if(p===dare&&mine.on&&!mine.fall){/* aim the string through the player's string */
  aim.lerpVectors(mine.hand,mine.pos,.72).sub(k.hand);const l=aim.length(),az=Math.atan2(aim.x,-aim.z),el=Math.asin(clamp(aim.y/l,-1,1)),wob=foe===p?.02:.05;p.goal=[az+Math.sin(clock*1.7)*wob,el+Math.cos(clock*1.3)*wob];const need=l*1.3;k.slack=k.L<need?1:0;k.pull=!k.slack&&foe===p&&k.st>30&&Math.sin(clock*1.1+p.ph)>-.1?1:k.L>need+14?1:0;if(foe===p&&k.L>need&&!k.pull)k.slack=Math.sin(clock*.9)>.4?1:0}
 else if(p.mind<0){p.mind=1.5+Math.random()*2.5;p.goal=[wind.a+(Math.random()-.5)*1.5,.4+Math.random()*.6];k.slack=k.L<26||(Math.random()<.3&&k.L<62)?1:0;k.pull=!k.slack&&k.L>38&&Math.random()<.35?1:0}
 k.x=clamp(turn(k.az,p.goal[0])*5,-1,1)*.85;k.y=clamp((k.el-p.goal[1])*5,-1,1)*.85;if(Math.abs(k.y)<.1)k.y=.001}
function tick(dt){clock+=dt;blow();const i=input();
 /* player */
 if(!flying){let v=0;if(!dressing&&!buying&&!passing&&(i.x||i.y)){const m=Math.min(1,Math.hypot(i.x,i.y)),sp=(i.run?4.3:1.7)*(josh>0?1.35:1)*Math.max(.45,m),a=Math.atan2(i.x,-i.y),d=yaw-a;const dx=-Math.sin(d),dz=-Math.cos(d);hero.ry+=turn(hero.ry,Math.atan2(dx,dz))*ease(12,dt);const ox=hero.x,oz=hero.z;step(hero,dx*sp*dt,dz*sp*dt);v=Math.min(sp,Math.hypot(hero.x-ox,hero.z-oz)/Math.max(dt,.001));walked+=v*dt;if((foot+=v*dt)>(v>2.4?1.45:.78)){foot=0;api.thud(v>2.4?.07:.04)}}hero.v+=(v-hero.v)*ease(14,dt);hero.act=dressing?'':''}
 else{hero.v=0;hero.act='kite';hero.ry+=turn(hero.ry,Math.PI-mine.az)*ease(5,dt);mine.x=i.x;mine.y=i.y;const k=c=>keys.has(c)?1:0;mine.pull=held.pull||k('Space');mine.slack=held.slack||k('ShiftLeft')||k('ShiftRight')}
 hero.root.position.set(hero.x,lerp(hero.root.position.y,hero.y,ease(16,dt)),hero.z);hero.root.rotation.y=hero.ry;hero.pull=mine.p;hero.slack=mine.s;hero.el=mine.el;
 if(dressing){faceT+=dt;hero.ry+=turn(hero.ry,Math.atan2(face[0],face[1])+Math.sin(faceT*.7)*.9)*ease(8,dt)}
 animate(hero,dt,{v:hero.v,t:clock,act:hero.act,pull:mine.p,slack:mine.s,el:mine.el});if(hero.reel.visible)hero.reel.rotation.x+=dt*(mine.s?22:mine.p?-18:0);
 for(const p of folk){p.joy=Math.max(0,(p.joy||0)-dt);const k=p.kite,d2=(p.x-cam.position.x)**2+(p.z-cam.position.z)**2;let act=p.joy>0&&!(k&&k.on)?'cheer':p.rest||'';if(k&&k.on){act='kite';p.ry+=turn(p.ry,Math.PI-k.az)*ease(3,dt);p.root.rotation.y=p.ry}p.t=(p.t||0)+dt;p.root.visible=!(hero.y<3&&d2>160);if(p.root.visible&&(d2<2500||(p.skip=!p.skip)))animate(p,d2<2500?dt:dt*2,{v:0,t:clock+p.ph,act,pull:k?.p,slack:k?.s,el:k?.el||.5})}
 street(dt);
 /* kites */
 for(const p of flyers){mindOf(p,dt);const k=p.kite;if(k.on){handOf(p,k.hand);fly(k,dt);show(k,dt)}}
 if(mine.on){if(mine.fall){mine.pos.x+=Math.sin(wind.a)*wind.v*7*dt+Math.sin(clock*3)*2*dt;mine.pos.z-=wind.v*7*dt;mine.pos.y-=3.4*dt;show(mine,dt)}else{handOf(hero,mine.hand);fly(mine,dt);show(mine,dt)}}
 if(over>0&&(over-=dt)<=0){drop(mine);if(flying)setFly(!limp);limp=false}
 /* pech */
 if(duo){apart+=dt;if(pal){palMove(dt);if(apart>2.5)foe=null;else if(boss)judge(dt);if(foe&&Math.random()<dt*26){const b=gap(mine,pal.kite);burst(b.x,b.y,b.z,2)}}if((sendT+=dt)>.033){sendT=0;duo.send(parcel())}}
 else if(mine.on&&!mine.fall&&mine.age>2.5){let best=null,b=null;for(const p of flyers)if(p.kite.on&&p.kite.age>2.5){const q=gap(mine,p.kite),h=foe===p,m=h?.02:.08;if(q.s>m&&q.t>m&&q.d<(h?5:1.2)&&(!best||q.d<b.d)){best=p;b=q}}
  if(best!==foe){foe=best;if(foe){api.tone(520,.1);if(hint<3)hint=3}}
  if(foe){const k=foe.kite,m=mine;k.hp-=11*bite(m)*soak(k)*dt;m.hp-=11*bite(k)*soak(m)*dt*foe.skill;if(Math.random()<dt*26)burst(b.x,b.y,b.z,2);if(k.hp<=0)cutDown(foe,true);else if(m.hp<=0)lostMine()}
  else{mine.hp=Math.min(100,mine.hp+5*dt);dareIn-=dt;if(!dare&&dareIn<0){dareIn=1.5;const ok=flyers.filter(p=>{if(!p.kite.on||p.kite.age<3)return false;aim.lerpVectors(mine.hand,mine.pos,.72).sub(p.kite.hand);const el=Math.asin(aim.y/aim.length());return Math.abs(turn(wind.a,Math.atan2(aim.x,-aim.z)))<1.15&&el>.2&&el<1.15&&aim.length()<LMAX*.7});if(ok.length){dare=ok[Math.random()*ok.length|0];dare.kite.hp=100;api.tone(330,.2);say=dare.name+' pech ladane aa raha hai!';sayT=3.5}}}
  for(const p of flyers)if(p!==foe)p.kite.hp=Math.min(100,p.kite.hp+4*dt)}
 api.scrape(!!foe,mine.p);
 /* a cut kite coming down, and catching it */
 if(loot){const l=loot;l.t+=dt;const u=Math.min(1,l.t/8),k=l.k;if(u<1){k.pos.set(lerp(l.from.x,l.x,u*u*(3-2*u))+Math.sin(l.t*2.2)*2.4*(1-u),lerp(l.from.y,l.y+.4,u),lerp(l.from.z,l.z,u*u*(3-2*u))+Math.cos(l.t*1.7)*2*(1-u));show(k,dt)}else{k.pos.set(l.x,l.y+.45+Math.sin(clock*3)*.06,l.z);k.size=.62;k.line.m.visible=false;k.mesh.position.copy(k.pos);k.mesh.rotation.set(-.9,clock*.8,0);k.mesh.scale.setScalar(.5);if(k.tail){k.tail.gone();k.tail=null}l.left-=dt}
  ring.visible=true;ring.material.opacity=.55+.25*Math.sin(clock*4);const near=(o,up)=>!up&&u>.8&&Math.hypot(o.x-l.x,o.z-l.z)<1.25&&Math.abs(o.y-l.y)<1;if(duo){if(boss&&pal){const by=near(hero,flying)?0:near(pal,pal.kite.on)?1:-1;if(by>=0){got=[got[0]+1,by];took(!by)}}}else if(near(hero,flying))caught();if(loot&&l.left<0)lootOver()}
 for(const f of flock){f.m.position.set(Math.sin(f.a+Math.sin(clock*.06+f.p)*.12)*f.r,f.h+Math.sin(clock*.5+f.p)*2.5,-Math.cos(f.a)*f.r);f.m.rotation.set(-.3,-f.a,Math.sin(clock*.9+f.p)*.35);f.m.scale.setScalar(1.7)}
 for(let j=0;j<sparkN;j++){const s=sparkV[j];if(s[3]>0){s[3]-=dt;s[1]-=12*dt;for(let c=0;c<3;c++)sparkP[j*3+c]+=s[c]*dt;if(s[3]<=0)sparkP[j*3+1]=-999}}sparkG.attributes.position.needsUpdate=true;
 nearby(dt);lookAfter(dt);tell(dt)}
let face=[0,-1],faceT=0,walked=0,foot=0,say='',sayT=0;
function lookAfter(dt){const tall=cam.aspect<1,hy=hero.root.position.y;
 if(dressing){want.set(hero.x+face[0]*2.9,hy+1.2,hero.z+face[1]*2.9);ct.lerp(aim.set(hero.x,hy+(tall?.55:.92),hero.z),ease(8,dt))}
 else if(flying){const a=mine.az,e=mine.on?mine.el:.5,b=tall?3.6:3.1;want.set(hero.x-Math.sin(a)*b+Math.cos(a)*.55,hy+(tall?1.35:1.05),hero.z+Math.cos(a)*b+Math.sin(a)*.55);const p=e*(tall?.7:.7);aim.set(want.x+Math.sin(a)*Math.cos(p)*10,want.y+Math.sin(p)*10,want.z-Math.cos(a)*Math.cos(p)*10);ct.lerp(aim,ease(6,dt))}
 else{const r=tall?4.4:3.7;aim.set(hero.x,hy+1.45,hero.z);want.set(aim.x+Math.sin(yaw)*Math.cos(pitch)*r,aim.y+Math.sin(pitch)*r+.2,aim.z+Math.cos(yaw)*Math.cos(pitch)*r);ct.lerp(aim,first?1:ease(14,dt))}
 /* keep the camera out of walls */
 let k=1;for(let j=3;j<=14;j++){const t=j/14,x=lerp(hero.x,want.x,t),y=lerp(hy+1.4,want.y,t),z=lerp(hero.z,want.z,t);if(solids.some(s=>s.y1-s.y0>1.3&&x>s.x0-.18&&x<s.x1+.18&&z>s.z0-.18&&z<s.z1+.18&&y>s.y0&&y<s.y1+.15)||bushes.some(b=>(x-b[0])**2+(y-b[1])**2+(z-b[2])**2<b[3]**2)){k=Math.max(.2,(j-1.4)/14);break}}
 if(k<1)want.set(lerp(hero.x,want.x,k),lerp(hy+1.55,want.y,k),lerp(hero.z,want.z,k));
 cp.lerp(want,first?1:ease(flying||dressing?6:k<1?16:11,dt));first=false;cam.position.copy(cp);cam.lookAt(ct);hero.root.visible=dressing||flying||Math.hypot(cp.x-hero.x,cp.y-hy-1.4,cp.z-hero.z)>1.2;sky.position.copy(cp);
 const near=lamps.map(l=>[l,(l[0]-hero.x)**2+(l[2]-hero.z)**2+4*(l[1]-hero.y-2)**2]).sort((a,b)=>a[1]-b[1]);glow.forEach((l,i)=>l.position.set(...near[i][0]))}
const HINTS=[()=>fine?'WASD ya arrow keys se chalo, Shift se daudo. Mouse dabakar ghumao to idhar-udhar dekho.':'Screen ke baayin taraf ungli rakh kar ghaseeto: chalo, poora kheencho to daudo. Daayin taraf ghaseet kar dekho.',()=>'Ab "Patang udao" dabao.',()=>flying?(fine?'Arrow keys se patang ghumao. ':'Ungli ghaseet kar patang ghumao. ')+'Apni dor padosi ki dor se takrao, pech lag jayega.':'',()=>flying&&foe?'Pech laga hai! Kheench se kaato, nuksaan ho to Dheel do.':'',()=>'' ,()=>''];
function tell(dt){if(hint===0&&walked>5)hint=1;if(hint<2&&flying)hint=2;if(!tip&&walked>14&&hero.y>3&&!flying&&sayT<0&&!loot){tip=1;say='Chhat ke kamre me darwaza hai, wahan se neeche bazaar me ja sakte ho.';sayT=7}if((sayT-=dt)<0)say='';if((bigT-=dt)<=0)txt($('#r3b'),'');
 let t=say||(HINTS[hint]||(()=>''))();if(loot&&!say){const d=Math.round(Math.hypot(loot.x-hero.x,loot.z-hero.z)),a=turn(yaw,Math.atan2(-(loot.x-hero.x),-(loot.z-hero.z))),w=Math.abs(a)<.5?'saamne':Math.abs(a)>2.4?'peeche':a>0?'baayin taraf':'daayin taraf';t=flying?'Kati patang gir rahi hai! Patang samet kar use looto.':'Kati patang looto! '+w+' '+d+' m'+(loot.t>8?', '+Math.ceil(loot.left)+' second bache':'');if(!flying&&loot.y<3!==hero.y<3)t='Kati patang '+(loot.y<3?'neeche gali me giri! Chhat ke kamre ke darwaze se utro, ':'upar chhat par hai! Kisi darwaze se upar jao, ')+d+' m door'}
 if(duo){const q=$('#r3q');q.hidden=false;if(!pal)t='Dost ka intezaar hai...';else{const d=Math.hypot(pal.x-hero.x,pal.z-hero.z),a=turn(flying?-mine.az:yaw,Math.atan2(-(pal.x-hero.x),-(pal.z-hero.z)));txt(q,'Kaat: tum '+kaat[boss?0:1]+', '+pal.name+' '+kaat[boss?1:0]+(d>4?' | '+(Math.abs(a)<.5?'\u2191':Math.abs(a)>2.6?'\u2193':a>0?'\u2190':'\u2192')+' '+Math.round(d)+' m':''));
   if(apart>2.5)t=pal.name+' ka connection aa raha hai...';else if(!say&&!loot&&hint>1&&!foe&&flying)t=!pal.kite.on?pal.name+' ne abhi patang nahi udayi.':mine.age>4?'Apni dor '+pal.name+' ki dor se takrao.':''}}
 if(dressing)t='';txt($('#r3h'),t);
 const w=turn(flying?mine.az:-yaw,wind.a);txt($('#r3w'),'Hawa '+(Math.abs(w)<.5?'\u2191':Math.abs(w)>2.6?'\u2193':w>0?'\u2192':'\u2190')+' '+Math.round(wind.v*14)+' km/h'+(mine.on&&!mine.fall?', dor '+label(mine.L)+' m':''));
 const f=$('#r3f');f.hidden=!foe;if(foe){txt(f.children[1].children[0],foe.name);const b=f.querySelectorAll('i');b[0].style.width=mine.hp+'%';b[1].style.width=foe.kite.hp+'%';b[0].style.background=mine.hp<30?'#ff5a4f':''}}
/* drop resolution when the device cannot keep up, never the frame rate */
let ratio=Math.min(devicePixelRatio||1,phone?1.6:1.5),slow=0,quick=0;
function resize(){const w=innerWidth,h=innerHeight,p=dressing&&w<h&&w<=900;R.setPixelRatio(ratio);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=p?81:w<h?68:58;if(dressing){if(p)cam.setViewOffset(w,h,0,h*.18,w,h);else cam.setViewOffset(w,h,-Math.min(430,w*.56)/2,0,w,h)}else cam.clearViewOffset();cam.updateProjectionMatrix()}
on(window,'resize',resize);
let then=0,raf=0;function loop(now){raf=requestAnimationFrame(loop);const ms=now-then;then=now;const dt=Math.min(.05,Math.max(.001,ms/1000));tick(dt);R.render(sc,cam);api.toasts(now);
 if(++boot>150&&ms<400){slow=ms>24?slow+1:Math.max(0,slow-.5);if(slow>25&&ratio>.7){ratio=Math.max(.7,ratio*.82);slow=0;resize()}}}
function close(){if(!live)return;live=false;keep();store.set('bk-3d',JSON.stringify({...me,look,hint,tip}));cancelAnimationFrame(raf);stop.abort();api.scrape(false,0);ui.remove();css.remove();cv.remove();document.body.classList.remove('in3d');
 sc.traverse(o=>{o.geometry?.dispose?.();const m=o.material;if(m){m.map?.dispose?.();m.emissiveMap?.dispose?.();m.dispose()}});skyRT.dispose();sun.shadow.map?.dispose();R.dispose();R.forceContextLoss();window.ROOF=null;api.closed()}
on(cv,'webglcontextlost',e=>{e.preventDefault();if(live)close()});
document.head.append(css);document.body.append(cv,ui);document.body.classList.add('in3d');resize();light(LOOKS[saved.look]?saved.look:api.look());txt($('#r3l'),'Samay: '+LOOKS[look].n);setFly(false);yaw=0;
if(duo){ui.classList.add('r3duo');if(!boss){const q=[[1.6,0],[-1.6,0],[0,1.6],[0,-1.6],[1.2,1.2],[-1.2,-1.2],[2.2,0],[-2.2,0]].find(q=>free(home.x+q[0],home.z+q[1],home.y));if(q){hero.x+=q[0];hero.z+=q[1];first=true}}}
mine.pos.set(0,0,0);api.meUi();then=performance.now();raf=requestAnimationFrame(loop);
/* for the automatic checks */
window.ROOF={acts,crowd,todo,LX,LZ,along,stalls,arrive,here:()=>here,josh:()=>josh,heard,lonely,again:()=>{palSeq=-1},pal:()=>pal,parcel,wind,boss,duo:()=>({kaat,apart,ev,got,look,name:pal?.name,palKite:pal?.kite.on,palHp:pal?.kite.hp}),dared:()=>dare&&{L:dare.kite.L,az:dare.kite.az,goal:dare.goal,el:dare.kite.el,g:gap(mine,dare.kite)},tick,free,step,floorAt,roofs,floors,solids,flyers,hero:()=>hero,mine:()=>mine,setFly,light,cutDown,gap,close,R,cam,keys,set:o=>{if('yaw'in o)yaw=o.yaw;if('pitch'in o)pitch=o.pitch},state:()=>({flying,foe:foe?.name,dare:dare?.name,hp:[mine.hp,foe?.kite.hp],loot:loot&&[loot.x,loot.y,loot.z,loot.t],hint,ratio,calls:R.info.render.calls,tris:R.info.render.triangles})};
return window.ROOF};
