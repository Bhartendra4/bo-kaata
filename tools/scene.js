/* Source of tall.webp, wide.webp and men.webp. Not loaded by the game: needs three.js r128 and the constants and kite art from index.html.
   tall = view(-600,-1400,2300,3050) at 1x, wide = view(-1300,-700,3700,1860) at 1.25x, men = six 480px poses. */
/* ---------- the rooftop city: built in 3D, rendered once per screen size ---------- */
function studio(){const T=THREE,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setPixelRatio(1);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(50,W/H,.1,4000);cam.position.set(0,CAM.y,CAM.z);cam.rotation.x=CAM.t;sc.fog=new T.FogExp2('#dcd3ca',.0042);
 let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,pickOf=a=>a[rnd()*a.length|0];
 const sun=new T.DirectionalLight('#ffd9a6',1.75);sun.position.set(-26,24,20);sun.target.position.set(0,-2,-12);sun.castShadow=true;const sm=matchMedia('(pointer:coarse)').matches?2048:4096;sun.shadow.mapSize.set(sm,sm);const o=sun.shadow.camera;o.left=-46;o.right=46;o.top=42;o.bottom=-34;o.near=1;o.far=130;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
 const hemi=new T.HemisphereLight('#bcd6f2','#a98d74',.72);sc.add(sun,sun.target,hemi);
 const tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
 const grime=(c,w,h,n)=>{c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.32;c.drawImage(noise(),0,0,18,18,0,0,w,h);c.globalAlpha=.3;c.drawImage(noise(),30,30,70,70,0,0,w,h);c.globalAlpha=.25;c.drawImage(noise(),0,0,w,h);c.globalAlpha=1;for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h*.7,l=h*(.08+rnd()*.3),g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'#6b5a4c55');g.addColorStop(1,'#6b5a4c00');c.fillStyle=g;c.fillRect(x,y,2+rnd()*9,l)}c.restore()};
 const wall=col=>tx(512,512,c=>{c.fillStyle=col;c.fillRect(0,0,512,512);
  for(let f=0;f<3;f++){const y=f*171;c.fillStyle='#ffffff30';c.fillRect(0,y,512,9);c.fillStyle='#00000038';c.fillRect(0,y+9,512,6);
   for(let k=0;k<4;k++){const x=k*128+34,wy=y+46,q=rnd();if(q<.1)continue;c.fillStyle='#ffffff40';c.fillRect(x-7,wy-7,74,102);c.fillStyle='#2a2422';c.fillRect(x,wy,60,88);
    if(q<.45){c.fillStyle=pickOf(['#3f6f6a','#5b7c94','#7a4b2c','#8c8268']);c.fillRect(x+2,wy+2,27,84);c.fillRect(x+31,wy+2,27,84);c.fillStyle='#00000040';for(let j=6;j<82;j+=6)c.fillRect(x+4,wy+j,52,2)}
    else{const g=c.createLinearGradient(x,wy,x+60,wy+88);g.addColorStop(0,'#7d92a3');g.addColorStop(.5,'#2f3a42');g.addColorStop(1,'#1c2024');c.fillStyle=g;c.fillRect(x+4,wy+4,52,80);c.fillStyle='#cfc6b5';c.fillRect(x+28,wy,4,88);c.fillRect(x,wy+30,60,4)}
    c.fillStyle='#00000050';c.fillRect(x,wy,60,10);c.fillStyle='#ffffff60';c.fillRect(x-9,wy+90,78,6);c.fillStyle='#00000045';c.fillRect(x-9,wy+96,78,7);
    if(q>.86){c.fillStyle='#d8d6cf';c.fillRect(x+4,wy+58,50,28);c.fillStyle='#8a8a86';c.beginPath();c.arc(x+20,wy+72,10,0,7);c.fill()}}}
  grime(c,512,512,46)});
 const plain=(col,n=26)=>tx(512,512,c=>{c.fillStyle=col;c.fillRect(0,0,512,512);grime(c,512,512,n)});
 const std=(map,x={})=>new T.MeshStandardMaterial({map,roughness:.95,...x}),flat=(color,x={})=>new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness:.85,...x});
 const walls=['#d9b48a','#c98f74','#d8c39c','#b9a5a0','#cf9f5e','#9fb1b4','#d7a89a','#c2b59b','#b8735a','#dfd3bb'].map(c=>std(wall(c)));
 const tops=['#a89a8a','#b3a18c','#978b80'].map(c=>std(plain(c)));
 const add=(geo,m,x,y,z,sh=1)=>{const e=new T.Mesh(geo,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=!!sh;sc.add(e);return e};
 const box=(w,h,d,m,x,y,z,uw=8,uh=9)=>{const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv;for(let i=0;i<24;i++){const f=i>>2,a=f<2?d:w,b=f===2||f===3?d:h;u.setXY(i,u.getX(i)*a/uw,u.getY(i)*b/uh)}return add(g,m,x,y+h/2,z)};
 const cyl=(a,b,h,m,x,y,z,n=20)=>add(new T.CylinderGeometry(a,b,h,n),m,x,y+h/2,z);
 /* sky with soft clouds */
 const seed=new Uint8Array(65536*4);for(let i=0;i<seed.length;i++)seed[i]=rnd()*256;const dice=new T.DataTexture(seed,256,256,T.RGBAFormat);dice.wrapS=dice.wrapT=T.RepeatWrapping;dice.magFilter=dice.minFilter=T.LinearFilter;dice.needsUpdate=true;
 const sky=new T.Mesh(new T.SphereGeometry(3000,48,32),new T.ShaderMaterial({uniforms:{t:{value:dice}},side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;varying vec3 d;
 uniform sampler2D t;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return texture2D(t,(i+f+.5)/256.).r;}
 float b(vec2 p){float s=0.,a=.5;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.93,.85,.76),vec3(.62,.77,.88),smoothstep(0.,.2,y));c=mix(c,vec3(.24,.49,.76),smoothstep(.12,.75,y));c+=vec3(.2,.12,.03)*pow(max(dot(v,normalize(vec3(-.8,.12,-.9))),0.),5.);
 vec2 p=v.xz/(y+.13)*1.15+vec2(3.1,1.7);float q=b(p),m=smoothstep(.5,.78,q)*smoothstep(.02,.2,y);float l=clamp((q-b(p+vec2(-.13,.1)))*3.2+.62,0.,1.);
 c=mix(c,mix(vec3(.72,.76,.83),vec3(1.,.985,.95),l),m*.93);gl_FragColor=vec4(c,1.);}`}));sc.add(sky);
 add(new T.PlaneGeometry(3000,3000),flat('#8c8071'),0,-13,-900,0).rotation.x=-Math.PI/2;
 for(let i=0;i<9;i++){const m=new T.MeshBasicMaterial({color:i%2?'#aab4bf':'#b9bfc6',fog:false});const e=add(new T.SphereGeometry(1,40,20),m,(i-4)*260+rnd()*90,-20,-1300-i%3*160,0);e.scale.set(260+rnd()*120,62+rnd()*60,90)}
 const black=flat('#23262a',{roughness:.5}),steel=flat('#8b9196',{metalness:.5,roughness:.45});
 const tank=(x,y,z,s=1)=>{cyl(.55*s,.58*s,1.05*s,black,x,y+.25*s,z);for(let k=0;k<4;k++)cyl(.6*s,.6*s,.05*s,black,x,y+(.35+k*.25)*s,z);cyl(.22*s,.5*s,.18*s,black,x,y+1.3*s,z);box(1.3*s,.25*s,1.3*s,tops[1],x,y,z)};
 const twig=tx(128,128,c=>{for(let k=0;k<46;k++){const t=rnd()*7,q=rnd()*50;c.save();c.translate(64+Math.cos(t)*q,64+Math.sin(t)*q);c.rotate(rnd()*7);c.fillStyle=pickOf(['#4f7a2e','#6b9440','#86a950','#3c6325','#77963f']);c.beginPath();c.ellipse(0,0,10,4.2,0,0,7);c.fill();c.fillStyle='#ffffff22';c.fillRect(-9,-.6,18,1.1);c.restore()}});
 const leafM=new T.MeshStandardMaterial({map:twig,alphaTest:.5,side:T.DoubleSide,roughness:.9});
 const tree=(x,y,z,s)=>{const n=s>1?420:90,e=new T.InstancedMesh(new T.PlaneGeometry(1,1),leafM,n),o=new T.Object3D();for(let k=0;k<n;k++){const t=rnd()*6.283,u=rnd()*2-1,q=Math.pow(rnd(),.4)*s*(1+.22*Math.sin(t*3+u*4)),w=Math.sqrt(1-u*u);o.position.set(x+Math.cos(t)*w*q*1.15,y+u*q,z+Math.sin(t)*w*q);o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.scale.setScalar(s*(.42+rnd()*.3));o.updateMatrix();e.setMatrixAt(k,o.matrix)}e.castShadow=e.receiveShadow=true;e.frustumCulled=false;sc.add(e)};
 /* city */
 for(let z=-13;z>-330;z-=11+(-z)*.03){const far=z<-110,span=26-z*1.05;for(let x=-span;x<span;){const w=5+rnd()*6,d=7+rnd()*4;if(rnd()<.1&&!far){tree(x+3,-7+rnd()*3,z,3.2);x+=6;continue}
   const top=z>-26?-3.4+rnd()*2.6:-4.5+rnd()*7+(rnd()<.12?5:0),m=pickOf(walls),t=pickOf(tops),cx=x+w/2,h=top+13;box(w,h,d,[m,m,t,t,m,m],cx,-13,z);
   if(!far){for(const q of[-1,1]){box(w+.1,.7,.18,m,cx,top,z+q*d/2,8,40);box(.18,.7,d,m,cx+q*w/2,top,z,8,40)}
    if(rnd()<.55)tank(cx+(rnd()-.5)*w*.6,top,z+(rnd()-.5)*d*.4,1+rnd()*.4);
    if(rnd()<.4)box(2.4,2.3,2.4,[m,m,t,t,m,m],cx+(rnd()-.5)*w*.4,top,z-d*.2);
    if(rnd()<.35){cyl(.03,.03,2.6,steel,cx+w*.3,top,z);for(let k=0;k<4;k++)box(.9-k*.15,.03,.03,steel,cx+w*.3,top+1.8+k*.2,z)}
    if(rnd()<.5&&z>-70)for(let k=0;k<1+rnd()*3;k++){const e=body(0,pickOf(['#b7332f','#e0b13a','#2f5d9b','#e7e1d3','#4f7d4a','#a3487f']));e.position.set(cx+(rnd()-.5)*w*.7,top,z+d*.25+(rnd()-.5));e.rotation.y=rnd()*6;sc.add(e)}}
   x+=w+(rnd()<.2?2.5:.15)}}
 const ivory=flat('#eadfca'),dome=(x,y,z,s)=>{box(9*s,8*s,8*s,ivory,x,y,z);const e=add(new T.SphereGeometry(3.6*s,32,20),ivory,x,y+9.6*s,z);e.scale.y=1.12;cyl(3.2*s,3.4*s,1.6*s,ivory,x,y+7.6*s,z,32);cyl(.06*s,.16*s,2.6*s,flat('#c9983a'),x,y+13.4*s,z);for(const q of[-1,1]){cyl(.7*s,.85*s,15*s,ivory,x+q*6.4*s,y,z);add(new T.SphereGeometry(1*s,20,14),ivory,x+q*6.4*s,y+15.4*s,z)}};
 dome(-46,-6,-150,1.25);const shik=(x,y,z,s)=>{for(let k=0;k<13;k++){const w=(6-.42*k-k*k*.008)*s;box(w,1.25*s,w,ivory,x,y+k*1.2*s,z)}cyl(.1,.1,3*s,steel,x,y+15.6*s,z)};shik(38,-5,-118,1.05);
 /* our two terraces */
 const slab=tx(1024,1024,c=>{c.fillStyle='#b8a48e';c.fillRect(0,0,1024,1024);for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=`rgba(${rnd()<.5?'255,240,220':'90,60,45'},${rnd()*.13})`;c.fillRect(i*128,j*128,128,128);c.strokeStyle='#5e4c3e66';c.lineWidth=3;c.strokeRect(i*128,j*128,128,128)}grime(c,1024,1024,0);c.strokeStyle='#4a3a3055';c.lineWidth=2;for(let i=0;i<9;i++){let x=rnd()*1024,y=rnd()*1024;c.beginPath();c.moveTo(x,y);for(let k=0;k<9;k++)c.lineTo(x+=rnd()*60-30,y+=rnd()*60-15);c.stroke()}});
 const jali=(col)=>tx(512,256,c=>{c.fillStyle=col;c.fillRect(0,0,512,256);for(let i=0;i<8;i++){const x=i*64+12;c.fillStyle='#00000030';c.fillRect(x-3,57,46,140);c.fillStyle='#3a2f2a';c.beginPath();c.moveTo(x,190);c.lineTo(x,96);c.quadraticCurveTo(x+2,68,x+20,60);c.quadraticCurveTo(x+38,68,x+40,96);c.lineTo(x+40,190);c.fill();c.fillStyle='#8c7a69';c.beginPath();c.moveTo(x+5,190);c.lineTo(x+5,100);c.quadraticCurveTo(x+8,78,x+22,70);c.lineTo(x+22,190);c.fill()}grime(c,512,256,30)});
 const cap=std(plain('#d9cdb8'));
 for(const q of[-1,1]){const col=q<0?'#c77f63':'#7fa3a6',pm=std(plain(col)),jm=std(jali(col)),fm=std(slab),sm=walls[q<0?8:5];
  box(17,13,19,[sm,sm,fm,fm,sm,sm],q*9.2,-13,6,4.5,4.5);box(17,.95,.24,[pm,pm,cap,cap,jm,jm],q*9.2,0,-3.3,3.2,.95);box(17.2,.09,.4,cap,q*9.2,.95,-3.3);
  box(.24,.7,19,pm,q*.85,0,6,3,2);box(.4,.09,19.1,cap,q*.85,.7,6);
  for(let k=0;k<5;k++)box(.4,1.2,.4,pm,q*(.9+k*4.1),0,-3.3,2,2),box(.5,.1,.5,cap,q*(.9+k*4.1),1.2,-3.3)}
 const clay=flat('#a9562f');for(const[x,z,s]of[[-4.7,-2.7,.9],[-4.1,-2.75,.7],[4.75,-2.7,1],[1.5,-2.8,.7],[-1.5,-2.8,.6]]){cyl(.24*s,.16*s,.4*s,clay,x,0,z);cyl(.27*s,.27*s,.06*s,clay,x,.36*s,z);tree(x,.75*s,z,.42*s)}
 tank(-7.6,0,-1.6,1.25);{const m=std(plain('#d8b98c'));box(3.4,2.7,3,[m,m,cap,cap,m,m],8.6,0,-1.2,4,4);box(3.8,.14,3.4,cap,8.6,2.7,-1.2);box(1,2,.06,flat('#2f6d79'),7.9,0,.33)}
 cyl(.03,.03,2.2,steel,-9.6,0,1);cyl(.03,.03,2.2,steel,-5.6,0,-1.9);
 /* spare kites resting on the parapet, reels on the floor */
 [[-3.6,18,.2],[-2.2,3,-.15],[3.6,1,-.2],[2.15,10,.16]].forEach(([x,k,a])=>{const t=new T.CanvasTexture(tex(k));t.encoding=T.sRGBEncoding;const e=add(new T.PlaneGeometry(.82,1.066),new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,side:T.DoubleSide,roughness:.8}),x,.5,-2.95);e.rotation.set(-.22,0,a)});
 const wood=flat('#9b6a35'),reelAt=(p,x,y,z,c,s=1,ry=0)=>{const q=new T.Group();const m=(r,h,k,X)=>{const e=new T.Mesh(new T.CylinderGeometry(r,r,h,22),k);e.rotation.z=Math.PI/2;e.position.x=X;e.castShadow=true;q.add(e)};m(.075,.2,flat(c,{roughness:.5}),0);m(.12,.025,wood,-.11);m(.12,.025,wood,.11);m(.018,.5,wood,0);q.position.set(x,y,z);q.scale.setScalar(s);q.rotation.y=ry;p.add(q)};
 reelAt(sc,-3.75,.15,.5,'#d11149',1.25,.5);reelAt(sc,3.9,.15,.3,'#1b6fc0',1.25,-.4);
 /* people */
 function limb(p,a,b,r1,r2,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),e=new T.Mesh(new T.CylinderGeometry(r2,r1,A.distanceTo(B),14),m);e.position.copy(A).add(B).multiplyScalar(.5);e.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());e.castShadow=true;e.receiveShadow=true;p.add(e);for(const[v,r]of[[A,r1],[B,r2]]){const s=new T.Mesh(new T.SphereGeometry(r,14,10),m);s.position.copy(v);s.castShadow=true;p.add(s)}}
 function body(ps,col,reel){const p=new T.Group(),shirt=flat(col,{roughness:.9}),jean=flat('#3d4f74',{roughness:.95}),skn=flat('#a87350',{roughness:.7}),hair=flat('#17110f',{roughness:.6}),shoe=flat('#e4dfd6');
  for(const q of[-1,1]){limb(p,[q*.1,.88,0],[q*.13,.48,-.03+q*.03],.095,.07,jean);limb(p,[q*.13,.48,-.03+q*.03],[q*.15,.08,.03],.07,.052,jean);const s=new T.Mesh(new T.SphereGeometry(.075,14,10),shoe);s.scale.set(.75,.65,1.7);s.position.set(q*.155,.05,-.03);s.castShadow=true;p.add(s)}
  const pts=[[0,.8],[.16,.8],[.175,.9],[.16,1.08],[.185,1.28],[.2,1.4],[.15,1.48],[.06,1.52],[0,1.52]].map(a=>new T.Vector2(...a)),t=new T.Mesh(new T.LatheGeometry(pts,28),shirt);t.scale.z=.66;t.castShadow=t.receiveShadow=true;p.add(t);
  limb(p,[0,1.48,.01],[0,1.58,0],.055,.052,skn);const h=new T.Mesh(new T.SphereGeometry(.108,24,18),skn);h.scale.set(.88,1.14,1);h.position.set(0,1.68,-.02);h.castShadow=true;p.add(h);const r=new T.Mesh(new T.SphereGeometry(.119,24,18),hair);r.scale.set(.93,1.06,1.02);r.position.set(0,1.71,.012);r.castShadow=true;p.add(r);for(const q of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.026,10,8),skn);e.position.set(q*.108,1.67,0);p.add(e)}
  const[el,ha]=POSE[ps];limb(p,[.185,1.4,0],el,.068,.054,shirt);limb(p,el,ha,.045,.034,skn);const f=new T.Mesh(new T.SphereGeometry(.048,12,10),skn);f.position.set(...ha);p.add(f);
  limb(p,[-.185,1.4,0],[-.37,1.14,.02],.068,.054,shirt);limb(p,[-.37,1.14,.02],[-.33,1.02,-.24],.045,.034,skn);if(reel)reelAt(p,-.42,1.02,-.26,reel);return p}
 const people=[0,1].map(i=>POSE.map((_,k)=>{const e=body(k,i?'#2a5f9e':'#b3253f',i?'#1b6fc0':'#d11149');e.position.x=PX[i];e.visible=false;sc.add(e);return e}));
 /* player sprites on a clear ground */
 const rest=sc.children.filter(e=>!e.isLight&&!people.flat().includes(e));
 const shot=(x,y,w,h,q)=>{cam.setViewOffset(W*q,H*q,x*q,y*q,w*q,h*q);cam.updateProjectionMatrix();R.setSize(Math.round(w*q),Math.round(h*q),false);R.render(sc,cam)};
 rest.forEach(e=>e.visible=false);R.setClearColor(0,0);const men=people.map((a,i)=>a.map(e=>{e.visible=true;shot(PX[i]*CAM.f/12+W/2-150,MANY,300,300,1.6);e.visible=false;const c=document.createElement('canvas');c.width=c.height=480;c.getContext('2d').drawImage(R.domElement,0,0);return c}));rest.forEach(e=>e.visible=true);
 /* the players' shadows stay in the background picture */
 const ghostM=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});people.forEach(a=>{a[0].visible=true;a[0].traverse(e=>{if(e.isMesh)e.material=ghostM})});R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
 return{men,bake(c,d){const q=S*d;shot(-OX/S,-OY/S,vw/S,vh/S,q);c.drawImage(R.domElement,0,0,cv.width,cv.height);const v=c.createLinearGradient(0,0,0,cv.height);v.addColorStop(0,'#1a386022');v.addColorStop(.5,'#ffe9c800');v.addColorStop(1,'#2b123833');c.fillStyle=v;c.fillRect(0,0,cv.width,cv.height)}}}
