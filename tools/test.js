/* Automatic checks of the game rules. Runs inside the game's own scope: see tools/make.py. */
{const out=[],ok=(n,v,i='')=>out.push((v?'ok   ':'FAIL ')+n+(i===''?'':' ['+i+']')),near=(a,b,e)=>Math.abs(a-b)<=e;
const fakeInput=(i,x,y,pull,slack)=>Object.assign(inp[i],{x,y,pull,slack});
const setup=(wx,z=1,mt=0,L=120)=>{begin('bot');gear=[{z,mt},{z:1,mt:0}];K=[kite(0),kite(1)];M.wx=wx;M.ph='play';M.t=60;K[0].L=L;clock=100};
const run=(sec,wd,f=()=>{})=>{for(let t=0;t<sec;t+=1/60){clock+=1/60;wind=wd;fly(0,1/60);f()}};
try{
 /* wind */
 mode='bot';for(let w=0;w<WX.length;w++){M.wx=w;let hi=0,both=[0,0],bad=0;for(let i=0;i<9000;i++){clock=i/30;const v=blow();if(!(Math.abs(v)<=2))bad++;hi=Math.max(hi,Math.abs(v));both[v>0?1:0]++}ok('hawa '+WX[w][0],!bad&&both[0]&&both[1],(hi*18).toFixed()+' km/h')}
 setup(0);run(1,1.2);const mid=K[0].x;setup(0,2);run(1,1.2);ok('badi patang ko hawa zyada le jati hai',K[0].x>mid&&mid>SP[0][0],(mid-290).toFixed()+' vs '+(K[0].x-290).toFixed());
 setup(4);K[0].x=600;run(3,2,()=>fakeInput(0,-1,0,0,0));ok('toofan me bhi hawa ke khilaf ud sakte hain',K[0].x<600,K[0].x.toFixed());
 /* tension */
 setup(0);run(1.2,.8,()=>fakeInput(0,0,0,0,1));const lo=K[0].T;setup(0);run(1.2,.8,()=>fakeInput(0,1,0,1,0));const hi=K[0].T;ok('dheel me dor dheeli, kheench me tight',lo<.25&&hi>.7,lo.toFixed(2)+' / '+hi.toFixed(2));ok('halki hawa me kheench surakshit',hi<FRAY);
 setup(4,2);run(1.2,1.9,()=>fakeInput(0,1,0,1,0));ok('toofan me kheench se dor tight',K[0].T>FRAY,K[0].T.toFixed(2));
 cross=null;const h0=M.hp[0];for(let i=0;i<60;i++)ref(1/60);ok('tight dor ghisti hai, par dheere',M.hp[0]<h0&&M.hp[0]>h0-6,(h0-M.hp[0]).toFixed(1));
 /* rain */
 const y=(wx,mt)=>{setup(wx,1,mt);run(2,.8,()=>fakeInput(0,0,0,0,0));return K[0].y};ok('baarish me kagaz bhaari, plastic nahi',y(2,0)>y(0,0)+20&&near(y(2,1),y(0,1),6),(y(2,0)-y(0,0)).toFixed());
 /* string length */
 setup(0);run(8,.7,()=>{K[0].st=100;fakeInput(0,0,0,0,1)});ok('dheel 400 m tak',K[0].L===LMAX);run(8,.7,()=>{K[0].st=100;fakeInput(0,0,0,1,0)});ok('kheench 30 m tak',K[0].L===LMIN);
 /* fair cuts */
 const pw=z=>{setup(0,z);K[0].T=.5;return force(0)};ok('size ka asar chhota hai',pw(2)/pw(0)<1.3,(pw(2)/pw(0)).toFixed(2));
 /* where the strings cross, and catching a cut kite */
 {setup(0);const f=(u,p,q)=>{cross=[500,500,u,u];K[0].pull=p;K[0].slack=q;return force(0)};ok('pech haath ke paas ho to pull, patang ke paas ho to release tez',f(.1,1,0)>f(.9,1,0)*1.2&&f(.9,0,1)>f(.1,0,1)*1.5,[f(.1,1,0),f(.9,1,0),f(.1,0,1),f(.9,0,1)].map(v=>v.toFixed(2)).join(' '));cross=null;
  begin('bot');lastKey='';react();M.ph='play';react();lose(1);react();const was=skins[1];let n=0;for(;n<60*4.5&&!K[1].got;n++){M.t-=1/60;clock+=1/60;fall(1,1/60);const d=Math.hypot(K[1].x-K[0].x,K[1].y-K[0].y)||1;Object.assign(inp[0],{x:(K[1].x-K[0].x)/d,y:(K[1].y-K[0].y)/d,pull:0,slack:0});fly(0,1/60)}ok('kati patang chhoo kar pakdi, wahi udti hai',K[1].got===1&&skins[0]===was&&looted===was,(n/60).toFixed(1)+' s');M.rd=2;M.ph='ready';react();ok('agle round me bhi wahi patang',skins[0]===was&&!K[1].got);begin('host');ok('naye match me apni patang',looted===-1&&skins[0]===skin);looted=skins[0]=9;ok('dost ko looti patang jaati hai',pack().s===9&&pack().lt===1);begin('guest');skins[1]=9;heard({q:1,n:'Ravi',s:9,lt:1});ok('dono ek jaisi looti patang uda sakte hain',skins[0]===9)}
 /* referee */
 setup(6);M.hp=[50,0];ref(.016);ok('cut par point milta hai',M.ph==='cut'&&M.cut===1&&M.sc[0]===1);const w0=M.wx;M.t=0;ref(.016);ok('naye round me naya mausam',M.ph==='ready'&&M.rd===2&&M.wx===(w0+1)%7);
 M.ph='cut';M.t=0;M.sc=[3,1];ref(.016);ok('3 round par match khatam',M.ph==='over'&&M.win===0);
 /* network: old and broken messages */
 begin('guest');const base={q:1,n:'Ravi',s:3,k:[300,400,0,0,0,0,90,150]};heard({...base,m:{mn:1,rd:1,ph:'play',t:50,hp:[90,80],sc:[0,0],cut:-1,win:-1,pw:[0,0],pk:null,w:.5}});ok('purane version ka message chalta hai',M.wx===0&&gear[0].z===1&&gear[0].mt===0&&names[0]==='Ravi'&&M.hp[1]===80);
 heard({...base,q:2,z:99,mt:'x',m:{wx:1e9,mn:1,rd:1,ph:'play',t:50,hp:[NaN,'a'],w:'z'}});ok('kharab message se game nahi tootta',M.wx===6&&gear[0].z===2&&gear[0].mt===0&&wind===0&&M.hp.every(isFinite));draw();
 begin('host');gear[0]={z:2,mt:1};M.wx=4;wind=1.23;const p=JSON.parse(JSON.stringify(pack()));ok('naye fields jaate hain',p.z===2&&p.mt===1&&p.m.wx===4&&p.m.w===1.23,JSON.stringify(p).length+' bytes');
 /* every kite and weather draws */
 begin('bot');for(let i=0;i<NK;i++){skins=[i,(i+1)%NK];M.wx=i%7;draw()}ok('50 patangein aur 7 mausam draw hote hain',NK===FREE+PRICE.length&&NK===50);
 begin('local');ok('2 player me dono barabar',gear[0].z===gear[1].z&&gear[0].mt===gear[1].mt);
 begin('bot');M.wx=0;lesson(1);ok('controls lesson khulta hai',coach===1&&!$('coach').hidden);lesson(0);
 /* whole computer matches, fast: they end, and no size or paper is far stronger */
 const play=(a,b)=>{begin('bot');gear=[a,b];K=[kite(0),kite(1)];let n=0;while(M.ph!=='over'&&n++<60*60*12){clock+=1/60;wind=blow();bot(0,1/60);bot(1,1/60);for(const i of[0,1])M.cut===i?fall(i,1/60):fly(i,1/60);cross=M.ph==='play'?meet():null;const r0=key();ref(1/60);if(key()!==r0)K=[kite(0),kite(1)]}return[M.ph==='over',M.sc[0],M.sc[1],n/60]};
 const cup=(a,b,n=24)=>{let w=0,t=0,sec=0,end=0;for(let i=0;i<n;i++){const s=i&1,q=s?play(b,a):play(a,b);end+=q[0];w+=q[1+s];t+=q[1]+q[2];sec+=q[3]}return{w:w/t,sec:sec/n,end:end===n}};
 const G=(z,mt=0)=>({z,mt}),c0=cup(G(1),G(1));ok('computer ke match khatam hote hain',c0.end,c0.sec.toFixed()+' s, barabar '+(c0.w*100).toFixed()+'%');
 for(const[n,a]of[['chhoti',G(0)],['badi',G(2)],['plastic',G(1,1)]]){const c=cup(a,G(1));ok(n+' patang ka balance',c.w>.3&&c.w<.7,(c.w*100).toFixed()+'% round jeete')}
 /* coins and missions */
 const wipe=()=>{localStorage.removeItem('bk-p');P=null;load();says.length=0;won=0};
 wipe();ok('naya khiladi',P.c===0&&levelOf(P.x)===1);ok('level ki hadein',levelOf(99)===1&&levelOf(100)===2&&levelOf(299)===2&&levelOf(300)===3&&levelOf(floorOf(20))===20);
 const js=jobs();ok('3 alag mission, din bhar wahi',new Set(js.map(j=>j[0])).size===3&&jobs()+''===js+'');const seen=new Set();for(let i=0;i<60;i++)jobs('2027-01-'+i).forEach(j=>seen.add(j[0]));ok('saare mission kabhi na kabhi aate hain',seen.size===JOBS.length);
 ok('roz ka inaam ek hi baar',gift()===20&&gift()===0&&P.c===20);P.got=dayOf(-1);P.run=6;store.set('bk-p',JSON.stringify(P));ok('7ve din bada inaam aur medal',gift()===150&&P.ach.includes('r7'));P.got=dayOf(-3);store.set('bk-p',JSON.stringify(P));ok('din chhoota to phir se shuru',gift()===20&&P.run===1);
 wipe();for(const[k,n]of js)credit({[k]:n});const paid=js.reduce((a,j)=>a+j[3],50)+MEDALS.filter(m=>P.ach.includes(m[0])).reduce((a,m)=>a+m[5],0);ok('mission ka paisa sahi',P.c===paid&&P.day.ok.length===4,P.c);const c1=P.c;for(const[k,n]of js)credit({[k]:n});ok('mission dobara paisa nahi deta',P.c-c1===MEDALS.filter(m=>P.ach.includes(m[0])).reduce((a,m)=>a+m[5],0)-(paid-js.reduce((a,j)=>a+j[3],50)));
 P.day.d='2020-01-01';store.set('bk-p',JSON.stringify(P));load();ok('naye din naye mission',P.day.ok.length===0);
 wipe();ok('bina coins kharid nahi',!buy('kite',40)&&!has(40));credit({},150);ok('kharid sahi',buy('kite',40)&&P.c===0&&has(40)&&!buy('kite',40)&&P.x===150);credit({},100);ok('manjha kharid kar lag jata hai',buy('dye',1)&&P.m===1);
 store.set('bk-p','{"c":"abc","own":[3,999,41,"x"],"m":4,"s":{"cut":null},"day":7,"ach":{},"nayi":5}');load();ok('kharab data se game nahi tootta',P.c===0&&P.own+''==='41'&&P.m===0&&P.nayi===5);store.set('bk-p','{{');load();ok('toota hua data bhi chalta hai',P.v===1);
 wipe();begin('bot');lastKey='';react();M.ph='play';react();K[0].L=321;haul={pech:12.4,far:321,pick:2};M.wx=4;M.hp=[80,0];M.sc=[1,0];M.cut=1;M.ph='cut';react();react();ok('round jeetne par ek hi baar gina',P.s.cut===1&&P.s.storm===1&&P.s.clean===1&&P.s.pick===2&&P.s.pech===12&&P.s.far===321);
 const a0=P.s.play||0;M.sc=[3,0];M.win=0;M.ph='over';react();react();ok('match gina gaya, 3-0 medal',P.s.play===a0+1&&P.s.win===1&&P.ach.includes('s1')&&!$('endC').hidden,won+' coins');
 begin('local');const z0=P.c;M.ph='play';react();M.cut=1;M.ph='cut';react();ok('2 player me coins nahi',P.c===z0);
 begin('bot');M.wx=0;lesson(1);M.ph='play';react();M.cut=1;M.ph='cut';react();ok('lesson me coins nahi',P.c===z0);lesson(0);
 begin('guest');heard({q:1,n:'Ravi',s:49,mj:5,m:{mn:1,rd:1,ph:'play'}});draw();heard({q:2,n:'Ravi',s:3,mj:'x'});ok('dost ki nayi patang aur manjha',manj[0]===0&&skins[0]===3);
 wipe();
}catch(e){out.push('FAIL error '+e.stack)}
toMenu();window.RESULT=out}
{window.SCENE=(w,m='bot')=>{begin(m);M.wx=w;M.ph='play';M.t=48;M.hp=[72,45]};window.CUT=()=>{M.hp[1]=0};window.STATE=()=>({w:wind,wx:M.wx,look:stage?.look,ph:M.ph,rd:M.rd,T:K.map(k=>k.T)})}
{window.OVER=()=>{begin('bot');lastKey='';react();M.ph='play';react();M.sc=[3,0];M.win=0;M.ph='over'}}
/* checks of the 3D mode: open it, then await ROOFTEST() */
{window.ROOFTEST=()=>{const G=ROOF,out=[],ok=(n,v,i='')=>out.push((v?'ok   ':'FAIL ')+n+(i===''?'':' ['+i+']'));const h=G.hero(),home={x:h.x,y:h.y,z:h.z};
 /* walk everywhere with the real movement rules */
 const S=.25,seen=new Map(),q=[[h.x,h.z,h.y]],id=(x,z,y)=>Math.round(x/S)+','+Math.round(z/S)+','+Math.round(y);seen.set(id(h.x,h.z,h.y),1);const got=new Set();let low=99,bad=0;
 while(q.length&&seen.size<400000){const[x,z,y]=q.pop();low=Math.min(low,y);const f=G.roofs.find(f=>Math.abs(x-f.x)<f.hx-1&&Math.abs(z-f.z)<f.hz-1&&Math.abs(y-f.y)<.01);if(f)got.add(f);if(y<-1)bad++;
  for(const[a,b]of[[S,0],[-S,0],[0,S],[0,-S]]){const o={x,y,z};if(!G.step(o,a,b))continue;const k=id(o.x,o.z,o.y);if(!seen.has(k)){seen.set(k,1);q.push([o.x,o.z,o.y])}}}
 ok('sab chhaton tak paidal raasta',got.size===G.roofs.length,got.size);ok('kahin se neeche nahi girte',!bad&&low>7,low.toFixed(1)+' m');
 /* flying */
 G.setFly(true);for(let i=0;i<240;i++)G.tick(1/60);const m=G.mine();ok('patang udti hai',m.on&&m.pos.y>h.y+4,(m.pos.y-h.y).toFixed()+' m');
 let l0=m.L;G.keys.add('ShiftLeft');for(let i=0;i<1100;i++){m.hp=100;G.tick(1/60)}ok('dheel door bhejti hai',m.L>l0+100,m.L.toFixed());G.keys.clear();G.keys.add('Space');l0=m.L;for(let i=0;i<120;i++){m.hp=100;G.tick(1/60)}ok('kheench paas laati hai',m.L<l0-40);G.keys.clear();
 const a0=m.az;G.keys.add('KeyD');for(let i=0;i<60;i++){m.hp=100;G.tick(1/60)}G.keys.clear();ok('daayein jaati hai',m.az>a0);
 ok('patang had me rehti hai',m.el>=.14&&m.el<=1.28&&[m.pos.x,m.pos.y,m.pos.z].every(isFinite));
 /* pech with the neighbours, played by holding pull and slack in turn */
 let f=0,n=0,c0=(P.s.cut||0),coins=P.c;for(;n<60*150&&!(P.s.cut>c0);n++){m.st=100;G.mine().hp=Math.max(G.mine().hp,60);const foe=G.state().foe,far=G.mine().L;if(foe)f++;G.keys.clear();if(far<26)G.keys.add('ShiftLeft');else if(foe){G.keys.add(n%180<96?'Space':'ShiftLeft');G.keys.add(n%72<36?'KeyA':'KeyD')}G.tick(1/60)}G.keys.clear();ok('padosi pech ladne aata hai aur kat-ta hai',P.s.cut===c0+1&&P.c>=coins+15,(n/60).toFixed()+' s, pech '+(f/60).toFixed(1)+' s');
 const lt=G.state().loot;ok('kati patang girti hai',!!lt);if(lt){if(lt[1]<1){const g=G.acts.find(a=>a.to&&a.y<3),q=[[g.x,g.z,0]];while(q.length){const[x,z]=q.pop();for(const[a,b]of[[S,0],[-S,0],[0,S],[0,-S]]){const o={x,y:0,z};if(!G.step(o,a,b))continue;const k=id(o.x,o.z,0);if(!seen.has(k)){seen.set(k,1);q.push([o.x,o.z])}}}}ok('loot tak pahunch sakte hain',[...seen.keys()].some(k=>{const[a,b,c]=k.split(',');return Math.hypot(a*S-lt[0],b*S-lt[2])<1&&Math.abs(c-lt[1])<1}));ok('kati patang der tak hawa me',G.sail()>=7,G.sail().toFixed()+' s');G.setFly(false);for(let i=0;i<60*62&&G.state().loot[3]<G.sail()+.5;i++)G.tick(1/60);const w=G.hero();w.x=lt[0];w.y=lt[1];w.z=lt[2];const l1=P.s.loot||0;G.tick(1/60);ok('loot par coins',P.s.loot===l1+1&&!G.state().loot);const hk=G.haath();ok('looti patang haath me aur wahi udti hai',hk!==null&&(Object.assign(w,home),G.tick(1/60),G.setFly(true),G.mine().i===hk),hk);G.setFly(false);Object.assign(w,home)}
 return out}}
/* two players in one page, joined by a pretend network that is late (7 frames) and loses every fifth message */
{window.DUOTEST=async()=>{await roofFiles();const out=[],ok=(n,v,i='')=>out.push((v?'ok   ':'FAIL ')+n+(i===''?'':' ['+i+']'));
 const said=[[],[]],coins=[0,0],line=[[],[]];let G=[],n=0,drop=0;const api=i=>({...chhat,me:()=>['Host','Mehman'][i],announce:x=>said[i].push(x),credit:(a,c)=>{coins[i]+=c},closed(){},toasts(){},meUi(){}});
 const send=i=>s=>{if(++drop%5)line[1-i].push([n+7,JSON.stringify(s)])};G=[CHHAT(api(0),{host:true,send:send(0)}),CHHAT(api(1),{host:false,send:send(1)})];
 const run=f=>{for(let k=0;k<f;k++){n++;for(const i of[0,1]){while(line[i].length&&line[i][0][0]<=n)G[i].heard(JSON.parse(line[i].shift()[1]));G[i].tick(1/60)}}};
 const flat=g=>JSON.stringify([g.roofs.map(f=>[f.x,f.y,f.z,f.hx]),g.floors.length,g.solids.length]);ok('dono ka mohalla bilkul ek jaisa',flat(G[0])===flat(G[1]));
 run(60);ok('dono ek doosre ko dekhte hain',G[0].duo().name==='Mehman'&&G[1].duo().name==='Host');
 const h=G[0].hero(),p=()=>G[1].pal();G[0].set({yaw:1.57});G[0].keys.add('KeyW');run(70);G[0].keys.clear();run(60);ok('dost ka chalna sahi jagah dikhta hai',Math.hypot(h.x-p().x,h.z-p().z)<.1,Math.hypot(h.x-p().x,h.z-p().z).toFixed(3)+' m');
 G[0].light('raat');ok('hawa dono taraf ek',Math.abs(G[0].wind.a-G[1].wind.a)<.02,(G[0].wind.a-G[1].wind.a).toFixed(3));
 for(const g of G)g.setFly(true);run(200);ok('dost ki patang dikhti hai',G[0].duo().palKite&&G[1].duo().palKite);const e=G[0].mine().pos.distanceTo(p().kite.pos);ok('patang ki jagah dono taraf ek',e<2,e.toFixed(2)+' m');
 /* each side steers its string into the other's */
 let steer=0;const fight=(style,max=60*60)=>{const e0=G[0].duo().ev[0];let f=0,seen=0;for(;f<max&&G[0].duo().ev[0]===e0;f++){for(const i of[0,1]){const g=G[i],m=g.mine(),q=g.pal().kite,k=g.keys;k.clear();if(!m.on)continue;if(g.state().foe){if(i===1)seen++;if(style[i]==='move')k.add(f%60<30?'KeyA':'KeyD');if(style[i]==='smart'){const u=g.meet()?.s??.5;k.add(m.st>12&&u<.5+(f%90<25?.25:-.1)?'Space':'ShiftLeft')}else if(style[i]!=='idle')k.add(m.st>20&&f%180<100?'Space':'ShiftLeft')}else if(i===steer&&q.on){const d=Math.atan2(q.pos.x-m.hand.x,-(q.pos.z-m.hand.z))-m.az;k.add(d>0?'KeyD':'KeyA');if(m.L<30)k.add('ShiftLeft')}}run(1)}for(const g of G)g.keys.clear();run(30);return[f,seen]};
 const r1=fight(['move','idle']);const a=G[0].duo(),b=G[1].duo();ok('pech lagta hai aur ek patang kat-ti hai',a.ev[0]===1&&r1[1]>0,(r1[0]/60).toFixed()+' s');ok('dono taraf ek hi nateeja',a.kaat.join()===b.kaat.join()&&a.kaat[0]+a.kaat[1]===1,a.kaat.join(':'));
 const w=a.kaat[0]?0:1;ok('hilane wala jeeta',w===0);ok('Bo Kaate dono taraf, haarne wale ka naam',said[0].join()===said[1].join()&&said[0].join()===['Host','Mehman'][1-w],said.join(' / '));ok('kaat ke coins sirf jeetne wale ko',coins[w]===15&&!coins[1-w],coins.join());
 const l0=G[0].state().loot,l1=G[1].state().loot;ok('kati patang dono ko ek hi jagah',l0&&l1&&Math.hypot(l0[0]-l1[0],l0[2]-l1[2])<.01);
 if(!l0){out.push('info '+JSON.stringify([a,b,r1,G[0].mine().az,G[0].mine().L,G[1].mine().az,G[1].mine().L,G[0].wind]));return out}run(60*62);ok('haarne wala daud sakta hai',!G[1-w].state().flying);ok('kati patang ab bhi padi hai',!!G[0].state().loot&&!!G[1].state().loot);G[0].setFly(false);G[1].setFly(false);const g1=G[1].hero(),old=[g1.x,g1.y,g1.z];[g1.x,g1.y,g1.z]=l0;run(60);ok('mehman loot sakta hai, coins sirf usi ko',coins[1]===(w===1?25:10)&&coins[0]===(w===0?15:0)&&!G[0].state().loot&&!G[1].state().loot,coins.join());[g1.x,g1.y,g1.z]=old;run(30);
 const tally=[0,0];let secs=0;for(let k=0;k<6;k++){steer=k%2;for(const g of G)g.setFly(true);run(170);const c=G[0].duo().kaat.slice(),r=fight(['smart','smart'],60*40);secs+=r[1]/60;const d=G[0].duo().kaat;tally[0]+=d[0]-c[0];tally[1]+=d[1]-c[1];tally.push(steer+'>'+(d[1]-c[1]));run(150);for(const g of G)g.setFly(false)}steer=0;out.push('info barabar khel: '+tally.join(' ')+', pech '+(secs/6).toFixed(1)+' s');
 run(200);for(const g of G)g.arrive(g.acts.find(a=>a.to&&a.y>3&&a.to.y===0));run(5);for(const u of document.querySelectorAll('#r3e'))u.click();await new Promise(r=>setTimeout(r,300));run(60);ok('dono darwaze se gali me',G[0].hero().y===0&&G[1].hero().y===0&&Math.abs(p().y)<.05,[G[0].hero().y,G[1].hero().y,p().y].join());
 const gap2=Math.max(...G[0].crowd.filter(c=>c.walk).map(c=>{const d=G[1].crowd.find(e=>e.walk&&e.walk.ph===c.walk.ph&&e.walk.sp===c.walk.sp);return Math.hypot(c.x-d.x,c.z-d.z)-Math.abs(c.side-d.side)}));ok('gali ki bheed dono ko ek jaisi',gap2<1,gap2.toFixed(2)+' m');
 {const[A,B]=G,a=A.hero(),b=B.hero(),sp=A.stalls[6];/* in the street together */const k=A.bikes.find(q=>Math.abs(q.x-A.MX)<4&&Math.abs(q.z-A.MZ)>12);A.arrive({x:A.MX,y:0,z:k.z});B.arrive({x:A.MX+.9,y:0,z:k.z});run(40);a.ry=Math.PI/2;const d0=B.body().dum;A.punch();const w=t=>new Promise(r=>setTimeout(r,t));await w(260);run(40);ok('mukka dost ko lagta hai',B.body().dum<d0-10,d0.toFixed()+' se '+B.body().dum.toFixed());run(60);const x1=b.x;A.arrive({x:b.x-1.2,y:0,z:b.z});run(30);A.set({yaw:-Math.PI/2});A.keys.add('KeyW');run(50);A.keys.clear();run(20);ok('dost ke aar-paar nahi jaate',Math.hypot(a.x-b.x,a.z-b.z)>.38,Math.hypot(a.x-b.x,a.z-b.z).toFixed(2)+' m');
  A.getOn(k);run(20);A.keys.add('KeyW');run(70);A.keys.clear();run(30);const kb=B.bikes[k.id];ok('dost ki scooty dono taraf ek jagah',Math.hypot(k.x-kb.x,k.z-kb.z)<.6&&kb.by===B.pal(),Math.hypot(k.x-kb.x,k.z-kb.z).toFixed(2)+' m');B.getOn(kb);ok('ek scooty par do log nahi',B.riding()!==kb);A.getOff();run(40);B.getOn(kb);run(40);ok('utarne par dost chala sakta hai',B.riding()===kb&&k.by===A.pal());B.getOff();run(30);
  A.setHaath(5);run(20);ok('looti patang dost ko dikhti hai',B.pack()===5);A.arrive({x:0,y:9,z:20});run(10);A.setFly(true);run(60);ok('dost wahi looti patang udti dekhta hai',B.pal().kite.i===5);A.setFly(false);run(20)}
 /* rubbish from a stranger must not break anything */
 const x0=n;for(const bad of[null,5,{},{r:5,q:1e9,p:[NaN,'a',null],w:[99,-1],k:[1e9,'<b>','x'],l:['__proto__',1e12],h:7},{r:5,q:1e9+1,p:[],w:[],k:{},n:{}},{r:5,q:1e9+2,p:[1,9,1,0,0],w:[0,0,0],k:0,l:1,h:100,s:['x',{},1e99,1e9],b:[1e9,'a'],x:[NaN,'a',{}],e:['q',7,null]}])G[0].heard(bad);run(5);const pp=G[0].pal();ok('kharab data se kuch nahi toot-ta',[pp.x,pp.y,pp.z].every(isFinite));G[0].again();
 G[1].close();run2();function run2(){for(let k=0;k<200;k++)G[0].tick(1/60)}ok('connection rukne par pech ruk jata hai',G[0].duo().apart>2.5&&!G[0].state().foe);G[0].lonely('Dost game se chala gaya.');for(let k=0;k<60;k++)G[0].tick(1/60);ok('dost jaane par bhi game chalta hai',!G[0].pal());G[0].close();document.body.classList.remove('in3d');return out}}
/* opens 3D as a guest whose friend is only a stream of made-up messages, to measure speed with one renderer */
window.DUOOPEN=()=>{roof=true;CHHAT(chhat,{host:false,send(){}})};
/* checks of the streets, with the 3D mode open */
window.GALITEST=()=>{const G=ROOF,out=[],ok=(n,v,i='')=>out.push((v?'ok   ':'FAIL ')+n+(i===''?'':' ['+i+']')),h=G.hero(),doors=G.acts.filter(a=>a.to),up=doors.filter(a=>a.y>3),down=doors.filter(a=>a.y<3),tick=n=>{for(let i=0;i<n;i++)G.tick(1/60)};G.keys.clear();G.setFly(false);
 ok('har chhat ka darwaza',up.length>=40,up.length+' of '+G.roofs.length);ok('darwaze ke dono taraf khade ho sakte hain',doors.every(a=>G.free(a.to.x,a.to.z,a.to.y)&&G.free(a.x,a.z,a.y)));
 const S=.25,d0=down[0],seen=new Set(),q=[[d0.x,d0.z]],id=(x,z)=>Math.round(x/S)+','+Math.round(z/S);seen.add(id(...q[0]));let out0=0;while(q.length){const[x,z]=q.pop();if(x<G.TOWN.x0||x>G.TOWN.x1||z>G.TOWN.z1||z<G.TOWN.z0)out0++;for(const[a,b]of[[S,0],[-S,0],[0,S],[0,-S]]){const o={x,y:0,z};if(!G.step(o,a,b))continue;const k=id(o.x,o.z);if(!seen.has(k)&&o.y===0){seen.add(k);q.push([o.x,o.z])}}}
 const reach=(x,z,m)=>{for(let a=-m;a<=m;a+=S)for(let b=-m;b<=m;b+=S)if(Math.hypot(a,b)<=m&&seen.has(id(x+a,z+b)))return true;return false};
 ok('sab darwaze galiyon se jude',down.every(a=>reach(a.x,a.z,a.r)),down.length);const sh=G.acts.filter(a=>'shop'in a);ok('sab dukaanon tak pahunch',sh.every(a=>reach(a.x,a.z,a.r)),sh.length+' dukaan');ok('mohalle se bahar nahi nikalte',!out0,seen.size+' jagah');
 let bad=0,tot=0;while(G.todo.length)tick(1);tick(60);for(let c=0;c<1500;c++){tick(1);if(c%9===0)for(const w of G.crowd)if(w.walk){tot++;if(!G.free(w.x,w.z,0))bad++}}ok('log deewar ya dukaan me nahi ghuste',bad/tot<.01,bad+' of '+tot);
 G.arrive(up[0]);tick(2);ok('chhat par "neeche jao" button',G.here()?.to?.y===0);$('r3k').hidden=false;G.arrive(up[0].to);tick(2);ok('gali me "upar jao" button',G.here()?.to?.y>3);$('r3k').click();ok('gali me patang nahi udti',!G.state().flying);
 const at=k=>{const a=G.acts.find(a=>a.shop===k);G.arrive({x:a.x,y:0,z:a.z});tick(2);return G.here()};load();P.c=7;store.set('bk-p',JSON.stringify(P));at(1);$('r3e').click();ok('chai 5 coins ki, josh milta hai',P.c===2&&G.josh()>50);tick(3700);const c1=P.c;$('r3e').click();ok('coins kam to chai nahi',P.c===c1&&G.josh()===0);
 const free0=KITES.findIndex((k,i)=>i>=FREE&&!P.own.includes(i));P.c=PRICE[free0-FREE];store.set('bk-p',JSON.stringify(P));at(0);$('r3e').click();const cards=document.querySelectorAll('.r3g button');cards[3].click();const s3=skin;cards[free0].click();const before=skin;$('r3u').click();ok('Patang Bhandar: chunna aur khareedna',s3===3&&before===3&&skin===free0&&P.own.includes(free0)&&P.c<PRICE[free0-FREE],cards.length+' patang');$('r3y').click();
 at(4);$('r3e').click();tick(2);ok('dukaandaar baat karta hai',/Vegetable|full|coins/.test($('r3h').textContent));let n=0;for(const c of G.crowd)if(c.root.visible)n++;ok('aas paas log dikhte hain',n>3,n);G.arrive({x:0,y:9,z:20});return out};
/* jumping, punching, scooters, solid things, distance in a pech; 3D mode open */
window.NAYATEST=()=>{const G=ROOF,out=[],ok=(n,v,i='')=>out.push((v?'ok   ':'FAIL ')+n+(i===''?'':' ['+i+']')),h=G.hero(),tick=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.tick(1/60)}};G.keys.clear();G.setFly(false);if(G.riding())G.getOff();
 G.arrive({x:0,y:9,z:20});tick(5);G.jump();let top=0;tick(70,()=>top=Math.max(top,h.y));ok('koodna',top>9.9&&Math.abs(h.y-9)<.01,(top-9).toFixed(2)+' m');
 /* over the edge of the roof into the street */
 {const f=G.roofs.find(f=>Math.abs(f.x)<1&&Math.abs(f.z-20)<1);let fell=null;for(const o of[-3,-2,2,3,-4,4]){G.arrive({x:f.x+o,y:9,z:f.z+f.hz-1.2});G.set({yaw:Math.PI});tick(4);G.keys.add('KeyW');G.keys.add('ShiftLeft');tick(8);G.jump();tick(45);G.jump();tick(60);G.keys.clear();tick(20);if(h.y<1){fell=G.body();break}}ok('chhat se koodo to neeche girte ho, chot lagti hai',!!fell&&G.free(h.x,h.z,0),fell?'girne ke baad '+fell.downT.toFixed(1)+' s':'');tick(150)}
 /* people */
 {let w=null;for(const c of G.crowd)if(!c.walk&&!c.ride&&!w)for(const[a,b]of[[.9,0],[-.9,0],[0,.9],[0,-.9]])if(!w&&G.free(c.x+a,c.z+b,0)){w=c;G.arrive({x:c.x+a,y:0,z:c.z+b})}tick(30);h.ry=Math.atan2(w.x-h.x,w.z-h.z);const d0=Math.hypot(w.x-h.x,w.z-h.z);G.set({yaw:h.ry+Math.PI});G.keys.add('KeyW');tick(60);G.keys.clear();const d1=Math.hypot(w.x-h.x,w.z-h.z);ok('log ke aar-paar nahi jaate',d1>.4,d1.toFixed(2)+' m');window.PUNCHED=w;w.hp=3;h.ry=Math.atan2(w.x-h.x,w.z-h.z)}
 /* scooter */
 {const b=G.bikes.find(b=>Math.abs(b.x-G.MX)<4&&Math.abs(b.z-G.MZ)>9);h.x=b.x;G.arrive({x:b.x+(b.x<G.MX?1:-1)*.9,y:0,z:b.z});tick(3);G.getOn(b);let sp=0,bad=0,far=0;const x0=b.x,z0=b.z;G.keys.add('KeyW');for(let i=0;i<60*40;i++){const k=Math.floor(i/90)%4;G.keys.delete('KeyA');G.keys.delete('KeyD');if(k===1)G.keys.add('KeyA');if(k===3)G.keys.add('KeyD');if(i%240>200){G.keys.delete('KeyW');G.keys.add('KeyS')}else{G.keys.add('KeyW');G.keys.delete('KeyS')}G.tick(1/60);if(!G.riding()){if(G.body().downT<=0){b.v=0;G.arrive({x:b.x,y:0,z:b.z});G.getOn(b)}continue}sp=Math.max(sp,b.v);if(!G.clear(b.x,b.z,0,.1))bad++;far=Math.max(far,Math.hypot(b.x-x0,b.z-z0))}G.keys.clear();ok('scooty chalti hai',sp>5&&far>8,(sp*3.6).toFixed()+' km/h, '+far.toFixed()+' m door');ok('scooty deewar me nahi ghusti',!bad,bad);if(G.riding())G.getOff();ok('utar kar khule me khade',G.free(h.x,h.z,0));tick(200)
  const c=G.bikes.find(q=>q!==b&&G.free(q.x+Math.cos(q.ry)*1.3,q.z-Math.sin(q.ry)*1.3,0));G.arrive({x:c.x+Math.cos(c.ry)*1.3,y:0,z:c.z-Math.sin(c.ry)*1.3});G.set({yaw:Math.atan2(h.x-c.x,h.z-c.z)});G.keys.add('KeyW');tick(50);G.keys.clear();ok('scooty ke aar-paar nahi jaate',Math.hypot(h.x-c.x,h.z-c.z)>.35,Math.hypot(h.x-c.x,h.z-c.z).toFixed(2)+' m')}
 /* a pull is strong near the hand, slack near the kite, and a very long string is weak */
 {const k=(L,p,s)=>({L,p,s,speed:6}),B=G.bite;ok('pech ki jagah asar karti hai',B(k(80,1,0),.2)>B(k(80,1,0),.9)*1.3&&B(k(80,0,1),.9)>B(k(80,0,1),.2)*1.3);ok('bahut lambi dor kamzor',B(k(60,1,0),.4)>B(k(300,1,0),.4)*1.2,(B(k(60,1,0),.4)/B(k(300,1,0),.4)).toFixed(2)+' guna')}
 {let n=0,lo=99,hi=0;for(let i=0;i<60;i++){const p={x:-40+i*1.4,y:12+i*2,z:-50+i},q=G.landing(p);lo=Math.min(lo,q[3]);hi=Math.max(hi,q[3]);if(!G.free(q[0],q[2],q[1]))n++}ok('kati patang khule me girti hai, oonchi ho to der tak udti hai',!n&&lo>=7&&hi>30,lo.toFixed()+' se '+hi.toFixed()+' s')}
 G.arrive({x:0,y:9,z:20});tick(5);return out};
window.MUKKATEST=async()=>{const G=ROOF,h=G.hero(),w=PUNCHED;G.arrive({x:w.x+Math.sin(w.ry)*.9,y:0,z:w.z+Math.cos(w.ry)*.9});w.hp=3;let r=[];for(let i=0;i<3;i++){h.ry=Math.atan2(w.x-h.x,w.z-h.z);G.punch();await new Promise(r=>setTimeout(r,260));for(let j=0;j<40&&!(w.fall>0);j++)G.tick(1/60);r.push(w.hp)}return(w.fall>0?'ok   ':'FAIL ')+'teen mukke me gir jaata hai ['+r+' fall '+w.fall.toFixed(1)+']'};
window.TWOD={W,H,CAM,PX,POSE,MANY,VIEWS};
