/* Real people for the 3D mode: skinned models (Microsoft Rocketbox, MIT) and recorded movement.
   Each body shares one skeleton whose joints all point straight in the rest pose, so a turn about x is always a nod forward. */
window.LOG=function(T,base,o={}){
const B={hips:0,sp:1,sp1:2,sp2:3,neck:4,head:5,lc:6,la:7,le:8,lh:9,rc:10,ra:11,re:12,rh:13,lt:14,lk:15,lf:16,ltoe:17,rt:18,rk:19,rf:20,rtoe:21},N=22,PAR=[-1,0,1,2,3,4,4,6,7,8,4,10,11,12,1,14,15,16,1,18,19,20];
const get=async(n,k)=>{const r=await fetch(base+n+(o.v?'?v='+o.v:''));if(!r.ok)throw Error(n+' '+r.status);return k==='bin'?r.arrayBuffer():r.blob()};
const open=b=>{const n=new Uint32Array(b,0,1)[0];return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]};
/* pictures: half size on phones */
const pic=async(n,srgb,flip=false,wrap=false)=>{const b=await get(n),k=o.small?.5:1;let i;const url=URL.createObjectURL(b),e=new Image;e.src=url;await e.decode();URL.revokeObjectURL(url);if(k<1){const c=document.createElement('canvas');c.width=e.naturalWidth*k;c.height=e.naturalHeight*k;c.getContext('2d').drawImage(e,0,0,c.width,c.height);i=new T.CanvasTexture(c)}else{i=new T.Texture(e);i.needsUpdate=true}i.flipY=flip;if(wrap)i.wrapS=i.wrapT=T.RepeatWrapping;i.anisotropy=o.aniso||4;if(srgb)i.encoding=T.sRGBEncoding;i.src0=e;return i};
let clips=null;const men=new Map();
const loadClips=async()=>{if(clips)return clips;const b=await get('clips.bin','bin'),[h,at]=open(b),d=new Int16Array(b,at);clips={};for(const c of h)clips[c.k]={...c,a:d.subarray(c.o,c.o+(c.n+1)*92)};return clips};
const load=id=>{if(!men.has(id))men.set(id,(async()=>{const[b,map,nor]=await Promise.all([get(id+'.bin','bin'),pic(id+'.webp',true),pic(id+'-n.webp'),loadClips()]),[h,at]=open(b),v=h.v,g=new T.BufferGeometry();let p=at;const take=(C,n)=>{const a=new C(b,p,n);p+=a.byteLength;return a};
 g.setAttribute('position',new T.BufferAttribute(take(Int16Array,v*4),4,true));g.setAttribute('normal',new T.BufferAttribute(take(Int8Array,v*4),4,true));g.setAttribute('uv',new T.BufferAttribute(take(Uint16Array,v*2),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(take(Uint8Array,v*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(take(Uint8Array,v*4),4,true));g.setIndex(new T.BufferAttribute(take(Uint16Array,h.i),1));g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.35);
 return{id,h,g,far:thin(g),map,nor}})().catch(e=>{men.delete(id);throw e}));return men.get(id)};
/* the same body for a distance: corners that fall in one small cell become one, so a fifth of the triangles stay */
const thin=g=>{const p=g.attributes.position.array,t=g.attributes.uv.array,x=g.index.array,m=new Map(),to=new Uint16Array(p.length/4),out=[];for(let i=0;i<to.length;i++){const y=p[i*4+1]*2.4/32767,c=(y>1.42?.034:.055)/2.4*32767,k=[p[i*4]/c,p[i*4+1]/c,p[i*4+2]/c].map(Math.round).join()+','+(t[i*2]>>13)+','+(t[i*2+1]>>13);if(!m.has(k))m.set(k,i);to[i]=m.get(k)}for(let i=0;i<x.length;i+=3){const a=to[x[i]],b=to[x[i+1]],c=to[x[i+2]];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}const f=new T.BufferGeometry();for(const k in g.attributes)f.setAttribute(k,g.attributes[k]);f.setIndex(new T.BufferAttribute(new Uint16Array(out),1));f.boundingSphere=g.boundingSphere;return f};
/* skin and cloth are told apart by the blue of the normal picture: 0 skin, 1 cloth that takes dye */
const paint=(m,u)=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);q.fragmentShader='uniform vec3 dye,tone;uniform float mean,wet;\n'+q.fragmentShader.replace('#include <map_fragment>',`vec4 tx=mapTexelToLinear(texture2D(map,vUv));float mk=texture2D(normalMap,vUv).b;float cl=smoothstep(.62,.9,mk)*wet,sk=1.-smoothstep(.12,.36,mk);float lu=dot(tx.rgb,vec3(.3,.59,.11));tx.rgb=mix(tx.rgb,dye*clamp(lu/mean,0.,1.6)*.72+vec3(.02)*lu,cl);tx.rgb*=mix(vec3(1.),tone,sk);diffuseColor*=tx;`).replace('#include <normal_fragment_maps>',`vec3 mapN;mapN.xy=texture2D(normalMap,vUv).xy*2.-1.;mapN.xy*=normalScale;mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);`)};m.customProgramCacheKey=()=>'log'};
const TONES=['#ffffff','#e6c5a8','#c99c78','#9c6e50'];
/* o: {dye: colour or null, tone: 0-3} */
function make(M,o={}){const u={dye:{value:new T.Color(o.dye||'#fff').convertSRGBToLinear()},tone:{value:new T.Color(TONES[o.tone||0]).convertSRGBToLinear()},mean:{value:Math.pow(M.h.mean,2.2)},wet:{value:o.dye?1:0}};
 const m=new T.MeshStandardMaterial({map:M.map,normalMap:M.nor,skinning:true,roughness:.72,metalness:0,alphaTest:M.h.two?.45:0,side:M.h.two?T.DoubleSide:T.FrontSide,envMapIntensity:.8});m.normalScale.set(.9,-.9);paint(m,u);
 const bones=PAR.map(()=>new T.Bone());PAR.forEach((p,i)=>{bones[i].position.set(M.h.j[i*3],M.h.j[i*3+1],M.h.j[i*3+2]);if(p>=0)bones[p].add(bones[i])});const mesh=new T.SkinnedMesh(M.g,m),root=new T.Group();mesh.add(bones[0]);mesh.updateMatrixWorld(true);
 /* vertices are kept as a share of 2.4 m */
 const inv=bones.map(b=>new T.Matrix4().copy(b.matrixWorld).invert().multiply(new T.Matrix4().makeScale(2.4,2.4,2.4)));mesh.bind(new T.Skeleton(bones,inv),new T.Matrix4());mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=true;const tilt=new T.Group();tilt.add(mesh);root.add(tilt);
 return{root,tilt,mesh,B:bones,M,m,u,hip:M.h.j[1],w:{},ph:Math.random(),q:new Float32Array(N*4),p:new Float32Array(3),old:null,turn:0,bodyUniforms:u}}
const Q=new T.Quaternion,Q2=new T.Quaternion,A=new T.Vector3,C=new T.Vector3,D=new T.Vector3,E=new T.Vector3,S=new T.Vector3,X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
/* add a clip at time t (seconds, loops) with weight w into the pose being built; bones: from, to */
const acc=new Float32Array(N*4);let tw=0;const pp=[0,0,0];
function begin(){acc.fill(0);tw=0;pp[0]=pp[1]=pp[2]=0}
function add(name,t,w,only=null){const c=clips[name];if(!c||w<=.001)return;const f=((t/c.d)%1+1)%1*c.n,i=f|0,k=f-i,a=c.a,o=i*92,o2=o+92;for(let b=0;b<N;b++){if(only&&!only(b))continue;const j=b*4;let s=0;for(let e=0;e<4;e++)s+=a[o+j+e]*acc[j+e];let s2=0;for(let e=0;e<4;e++)s2+=a[o+j+e]*a[o2+j+e];const g=(s<0?-w:w)/32767,h=s2<0?-1:1;for(let e=0;e<4;e++)acc[j+e]+=(a[o+j+e]*(1-k)+a[o2+j+e]*k*h)*g}
 if(!only||only(0)){for(let e=0;e<3;e++)pp[e]+=(a[o+88+e]*(1-k)+a[o2+88+e]*k)/10000*w;tw+=w}}
/* put the built pose on the bones, easing from what was there */
function end(h,k,rest=.9){for(let b=0;b<N;b++){const j=b*4,n=Math.hypot(acc[j],acc[j+1],acc[j+2],acc[j+3])||1;Q.set(acc[j]/n,acc[j+1]/n,acc[j+2]/n,acc[j+3]/n);if(!acc[j]&&!acc[j+3]&&!acc[j+1])Q.set(0,0,0,1);h.B[b].quaternion.slerp(Q,k)}
 const r=h.hip/rest;h.p[0]+=(pp[0]/tw*r-h.p[0])*k;h.p[1]+=(pp[1]/tw*r-h.p[1])*k;h.p[2]+=(pp[2]/tw*r-h.p[2])*k;h.B[0].position.set(h.p[0]*.5,h.p[1],h.p[2]*.5)}
/* extra turn of a bone about axes of the body */
function bend(h,b,x,y=0,z=0){Q.setFromEuler(new T.Euler(x,y,z,'YXZ'));h.B[b].quaternion.premultiply(Q)}
/* reach: two-bone arm or leg, target and elbow hint in the root's space */
function reach(h,side,tx,ty,tz,ex,ey,ez,w=1,leg=false){if(w<=0)return;const a=leg?(side<0?B.rt:B.lt):(side<0?B.ra:B.la),b=h.B[a],c=h.B[a+1],d=h.B[a+2];const p=b.parent;let q=p,m=new T.Matrix4;h.B[0].updateMatrixWorld(true);m.copy(h.root.matrixWorld).invert();
 A.setFromMatrixPosition(b.matrixWorld).applyMatrix4(m);D.set(tx,ty,tz).sub(A);const l1=c.position.length(),l2=d.position.length(),L=Math.min(D.length(),(l1+l2)*.998);D.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x));E.set(ex,ey,ez).sub(A);E.addScaledVector(D,-E.dot(D)).normalize();C.copy(D).multiplyScalar(x).addScaledVector(E,y);/* elbow from shoulder */
 const P=new T.Quaternion;Q2.setFromRotationMatrix(new T.Matrix4().extractRotation(new T.Matrix4().multiplyMatrices(m,p.matrixWorld)));P.copy(Q2).invert();S.copy(C).normalize().applyQuaternion(P);const r1=new T.Quaternion().setFromUnitVectors(new T.Vector3().copy(c.position).normalize(),S);b.quaternion.slerp(r1,w);
 S.copy(D).multiplyScalar(L).sub(C).normalize().applyQuaternion(P).applyQuaternion(new T.Quaternion().copy(b.quaternion).invert());const r2=new T.Quaternion().setFromUnitVectors(new T.Vector3().copy(d.position).normalize(),S);c.quaternion.slerp(r2,w)}

/* one person's movement for this frame. s: v speed, act what they do, t clock, plus kite details */
const mix=(h,k,to,dt,r=7)=>h.w[k]=(h.w[k]||0)+(to-(h.w[k]||0))*(1-Math.exp(-r*dt)),FULL=['cheer','wave','talk','laugh','angry','sit','look'],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function move(h,dt,s){const f=h.M.id[0]==='f'?'f':'',v=s.v||0,w=h.w;h.root.updateMatrixWorld(true);
 const run=cl((v-2)/1.6,0,1),go=mix(h,'go',cl(v/.7,0,1),dt,12),rn=mix(h,'run',run,dt,9);h.ph=(h.ph+dt*(v/(1.35+rn*1.45)))%1;
 const act=s.act==='ride'?'sit':s.act;let full=0;for(const k of FULL)full+=mix(h,k,act===k?1:0,dt,s.act==='ride'?20:6);const g=full>1?1/full:1,left=1-Math.min(1,full);
 begin();if(left>.001){add(f+'idle',s.t,left*(1-go));add(f+'walk',h.ph*clips[f+'walk'].d,left*go*(1-rn));add(f+'run',h.ph*clips[f+'run'].d,left*go*rn)}for(const k of FULL)if(w[k]>.002)add(k,s.t+(k==='wave'?0:3),w[k]*g);end(h,1,.9);
 const kite=mix(h,'kite',s.act==='kite'?1:0,dt,8),ride=mix(h,'ride',s.act==='ride'?1:0,dt,20),air=mix(h,'air',s.air?1:0,dt,14),down=mix(h,'down',s.down?1:0,dt,s.down?9:5);
 if(!s.act||s.act==='kite'){h.turn+=((s.look||0)-h.turn)*(1-Math.exp(-5*dt));if(h.turn){bend(h,B.neck,0,h.turn*.4);bend(h,B.head,0,h.turn*.5)}}
 if(go>.05&&s.lean){bend(h,B.sp,0,0,-s.lean*.5)}
 if(kite>.01){const e=cl(s.el||.5,0,1.3),pull=mix(h,'pull',s.pull?1:0,dt,9),slack=mix(h,'slack',s.slack?1:0,dt,9),y=(s.t*(s.pull?1.5:.5))%1,q=y<.62?y/.62:1-(y-.62)/.38,u=q*q*(3-2*q),sh=1.32+(h.hip-.9);
  bend(h,B.sp1,(-.1*pull-.05)*kite,.12*kite*(pull*(u-.5)*1.2+.4));bend(h,B.neck,-e*.3*kite);bend(h,B.head,-e*.35*kite);
  const r=.52-pull*u*.34-(1-pull)*(1-slack)*.12+.02*Math.sin(s.t*2.3),up=Math.sin(e*.8);reach(h,-1,-.1+.04*pull*u,sh+up*r-pull*u*.2,.12+Math.cos(e*.8)*r,-.55,sh-.35,-.1,kite);reach(h,1,.2,sh-.26+.012*Math.sin(s.t*3),.33,.6,sh-.45,-.12,kite)}
 if(ride>.01){for(const d of[-1,1]){reach(h,d,d*.29,1.07,.33,d*.65,.8,-.2,ride);reach(h,d,d*.13,.47,.2,d*.22,1,.9,ride,true)}bend(h,B.sp1,.1*ride)}
 if(h.hit>0){h.hit-=dt;const u=1-Math.max(0,h.hit)/.42,sh=1.36+(h.hip-.9),o=u<.32?-.35*(u/.32):u<.55?-.35+1.35*(u-.32)/.23:1-(u-.55)/.45,k=Math.min(1,u*6,(1-u)*5);bend(h,B.sp1,.12*o*k,.55*o*k);bend(h,B.sp2,0,.25*o*k);const x=Math.max(0,o);reach(h,-1,-.16+x*.17,sh+.02+x*.05,.26+x*.42+Math.min(0,o)*.2,-.6,sh-.4,-.1,k);reach(h,1,.14,sh-.02,.26,.5,sh-.4,-.1,k)}
 if(h.hurt>0){h.hurt-=dt;const k=Math.sin(Math.min(1,h.hurt/.5)*Math.PI);bend(h,B.sp1,-.45*k,.25*k);bend(h,B.head,-.35*k)}
 if(air>.01){for(const d of[-1,1])reach(h,d,d*.5,1.35+.1*air,.18,d*.8,1.1,-.3,air*.75);bend(h,B.sp,.12*air)}
 h.tilt.rotation.x=-1.48*down;h.tilt.position.y=.13*down+(s.lift||0);h.tilt.position.z=(s.back||0)}
return{B,load,loadClips,make,begin,add,end,bend,reach,move,pic,get,open,TONES,men,clips:()=>clips}};

/* everything the 3D mode needs before it can open; the rest of the people arrive later */
window.KITLOAD=async(T,first,v,tick=()=>{})=>{if(window.KIT){await KIT.L.load(first);return KIT}
 const phone=matchMedia('(pointer:coarse)').matches,L=LOG(T,'m3/',{small:phone,aniso:phone?4:8,v}),t={},sky={},jobs=[];let n=0;const go=p=>jobs.push(p.then(()=>tick(++n/jobs.length)));
 for(const k of['diwar1','diwar3','sadak','footpath','chhat','laal','eent','lakdi','shutter','darwaza','patthar'])go(Promise.all([L.pic(k+'.webp',true,true,true),L.pic(k+'-n.webp',false,true,true)]).then(([map,nor])=>t[k]={map,nor}));
 for(const k of['din','shaam','subah'])go(L.pic('sky-'+k+'.webp',true,true).then(i=>{const c=document.createElement('canvas');c.width=8;c.height=1;const x=c.getContext('2d'),e=i.src0;x.drawImage(e,0,e.naturalHeight*.86,e.naturalWidth,e.naturalHeight*.06,0,0,8,1);const d=x.getImageData(0,0,8,1).data,a=[0,0,0];for(let j=0;j<8;j++)for(let q=0;q<3;q++)a[q]+=d[j*4+q]/8;i.hor=a;i.wrapS=T.RepeatWrapping;if(phone){i.minFilter=T.LinearFilter;i.generateMipmaps=false}sky[k]=i}));
 let gaay=null;go(Promise.all([L.get('gaay.bin','bin'),L.pic('gaay.webp',true)]).then(([b,map])=>{const[h,at]=L.open(b),g=new T.BufferGeometry();let p=at;const f=(C,n)=>{const a=new C(b,p,n);p+=a.byteLength;return a};g.setAttribute('position',new T.BufferAttribute(f(Float32Array,h.v*3),3));g.setAttribute('normal',new T.BufferAttribute(f(Float32Array,h.v*3),3));g.setAttribute('uv',new T.BufferAttribute(f(Float32Array,h.v*2),2));g.setIndex(new T.BufferAttribute(f(Uint16Array,h.i),1));gaay={g,map}}));
 go(L.load(first));await Promise.all(jobs);return window.KIT={L,t,sky,gaay}};
