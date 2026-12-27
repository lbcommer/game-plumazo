{
const $=id=>document.getElementById(id),RAD=Math.PI/180,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.random()*a.length|0];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
// az: grados en horario desde el norte; el: grados sobre el horizonte
const dir=(az,el)=>[Math.sin(az*RAD)*Math.cos(el*RAD),Math.cos(az*RAD)*Math.cos(el*RAD),Math.sin(el*RAD)];

/* ---------- pájaros ---------- */
const KINDS=[
 {n:'Gorrión',c:'#ff5a2e',d:'#c22f10',b:'#ffe3b8',w:'#8f1f0d',k:'#ffb62e',neck:0,tail:.35,span:1.5,v:4,pts:50,odds:5},
 {n:'Pato',c:'#1f9e8f',d:'#0f6a63',b:'#f3f7ee',w:'#0b4b52',k:'#ffb62e',neck:.28,tail:.22,span:2.2,v:3.2,pts:30,odds:4},
 {n:'Arrendajo',c:'#3f6df2',d:'#2342b0',b:'#e8efff',w:'#152a7a',k:'#26313a',neck:.04,tail:.6,span:1.7,v:4.6,pts:70,odds:3},
 {n:'Faisán dorado',c:'#ffc21f',d:'#d98a00',b:'#e23c1e',w:'#8f1f0d',k:'#fff3d6',neck:.12,tail:1.5,span:2,v:5.4,pts:200,odds:1}];
const BAG=KINDS.flatMap(k=>Array(k.odds).fill(k));
function wing(c,t,far,col,edge){ // t: -1 abajo … 1 arriba
 const y=-.98*t,x0=far?.16:.05;
 c.beginPath();c.moveTo(x0+.27,-.06);
 c.quadraticCurveTo(x0+.2,y*.62-.05,x0-.22,y);
 c.quadraticCurveTo(x0-.24,y*.78,x0-.34,y*.74);c.quadraticCurveTo(x0-.28,y*.55,x0-.42,y*.46);
 c.quadraticCurveTo(x0-.3,y*.3,x0-.4,y*.16+.02);c.quadraticCurveTo(x0-.1,.12,x0+.27,-.06);
 c.fillStyle=col;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=.045;c.beginPath();c.moveTo(x0+.27,-.06);c.quadraticCurveTo(x0+.2,y*.62-.05,x0-.22,y);c.stroke()}
}
function drawBird(c,k,x,y,s,face,rot,flap){ // s: píxeles por unidad (cuerpo ≈ 1,6 u)
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s*face,s);
 const hx=.56+k.neck,hy=-.17-k.neck*.55,t=k.tail;
 const outline=()=>{c.beginPath();c.ellipse(0,.04,.6,.3,-.1,0,TAU);c.moveTo(hx+.24,hy);c.arc(hx,hy,.22,0,TAU);};
 c.lineJoin=c.lineCap='round';
 if(s>7){c.strokeStyle='#ffffffd9';c.lineWidth=.14;outline();c.stroke()}
 wing(c,flap*.92,true,k.w);
 c.fillStyle=k.d;c.beginPath();c.moveTo(-.42,-.06);c.quadraticCurveTo(-.6-t*.5,-.16-t*.12,-.62-t,-.02+t*.1);c.lineTo(-.55-t*.8,.1+t*.08);c.lineTo(-.6-t*.72,.2+t*.1);c.quadraticCurveTo(-.5,.2,-.36,.16);c.fill();
 if(k.neck){c.strokeStyle=k.c;c.lineWidth=.3;c.beginPath();c.moveTo(.34,-.02);c.quadraticCurveTo(.5+k.neck*.3,-.04,hx,hy);c.stroke()}
 c.fillStyle=k.c;outline();c.fill();
 c.save();outline();c.clip();c.fillStyle=k.b;c.beginPath();c.ellipse(.12,.32,.56,.24,-.12,0,TAU);c.fill();
 c.fillStyle='#ffffff40';c.beginPath();c.ellipse(-.02,-.24,.5,.1,-.1,0,TAU);c.fill();c.restore();
 c.fillStyle=k.k;c.beginPath();c.moveTo(hx+.17,hy-.1);c.quadraticCurveTo(hx+.42,hy-.02,hx+.5,hy+.07);c.quadraticCurveTo(hx+.3,hy+.13,hx+.16,hy+.1);c.fill();
 c.fillStyle='#fff';c.beginPath();c.arc(hx+.06,hy-.05,.085,0,TAU);c.fill();
 c.fillStyle='#10262e';c.beginPath();c.arc(hx+.085,hy-.045,.05,0,TAU);c.fill();
 wing(c,flap,false,k.d,'#ffffff66');
 c.restore();
}
function drawFeather(c,x,y,s,rot,col){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.fillStyle=col;
 c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-.2,-.62,.95,-.12);c.quadraticCurveTo(.1,.55,-1,0);c.fill();
 c.strokeStyle='#ffffffb0';c.lineWidth=.08;c.beginPath();c.moveTo(-1.25,.03);c.quadraticCurveTo(0,-.12,.8,-.1);c.stroke();c.restore();
}

/* ---------- cartel ---------- */
const HILL=['#a9dcd3','#6fbcb6','#37918f','#176068'];
const hillY=(i,a)=>[7,4.5,2,-1.5][i]+(3.2-i*.4)*Math.sin(a*(.045+i*.021)+i*2.1)+(1.2)*Math.sin(a*(.13+i*.05)+i);
function poster(cv=$('poster'),W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,2)){
 const c=cv.getContext('2d');
 cv.width=W*q;cv.height=H*q;c.scale(q,q);
 const port=H>W,cx=port?W*.54:W*.74,cy=port?H*.3:H*.48,R=port?Math.min(W*.38,H*.24):Math.min(H*.42,W*.23);
 const paint=z=>{
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#58c3cf');g.addColorStop(1,'#e6f6ef');c.fillStyle=g;c.fillRect(-W,-H,W*3,H*3);
  c.fillStyle='#fff3d6';c.beginPath();c.arc(cx+R*.75,cy-R*.62,R*.42,0,TAU);c.fill();
  c.fillStyle='#ffffffb8';for(const[a,b,s]of[[.12,.14,1],[.5,.09,.7],[.9,.34,.8]]){c.beginPath();c.ellipse(W*a,H*b,H*.13*s,H*.02*s,0,0,TAU);c.ellipse(W*a+H*.05*s,H*b-H*.016*s,H*.07*s,H*.026*s,0,0,TAU);c.fill()}
  const base=port?H*.56:H*.86;
  HILL.forEach((h,i)=>{if(port&&i==3)return;c.fillStyle=h;c.beginPath();c.moveTo(-9,H*2);for(let x=-9;x<=W+9;x+=8)c.lineTo(x,base-hillY(i,x/W*(port?55:110)+20)*H*.013+(port?0:i*H*.02));c.lineTo(W+9,H*2);c.fill()});
  if(port){c.fillStyle='#e6f6ef';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.585);c.quadraticCurveTo(W*.5,H*.535,W,H*.58);c.lineTo(W,H);c.fill()}
 };
 paint();
 const B=KINDS[0];
 drawBird(c,KINDS[1],port?W*.13:W*.5,port?H*.1:H*.62,R*.13,1,-.1,.7);drawBird(c,KINDS[2],port?W*.88:W*.95,port?H*.5:H*.8,R*.15,-1,.1,-.5);
 c.save();c.beginPath();c.arc(cx,cy,R,0,TAU);c.clip();c.translate(cx,cy);c.scale(1.5,1.5);c.translate(-cx,-cy);paint();c.restore();
 drawBird(c,B,cx-R*.12,cy+R*.16,R*.72,1,-.16,.95);
 c.save();c.globalAlpha=.8;c.strokeStyle='#10262e';c.lineWidth=2;c.beginPath();c.moveTo(cx-R,cy);c.lineTo(cx+R,cy);c.moveTo(cx,cy-R);c.lineTo(cx,cy+R);c.stroke();c.restore();
 c.lineWidth=R*.13;c.strokeStyle='#10262e';c.beginPath();c.arc(cx,cy,R*1.05,0,TAU);c.stroke();
 c.lineWidth=R*.03;c.strokeStyle='#4d6670';c.beginPath();c.arc(cx,cy,R*1.07,Math.PI*.95,Math.PI*1.75);c.stroke();
 [[-1.15,-.62,.17,.5],[-1.3,.42,.13,2.2],[-.86,1.02,.2,-.5],[.35,1.22,.14,.9],[1.2,.5,.12,-1]].forEach(([a,b,s,r],i)=>drawFeather(c,cx+a*R,cy+b*R,s*R,r,i%2?B.d:B.c));
}
poster();

/* ---------- reto por enlace ---------- */
// ?de=Ana&reto=1240. Lo escribe cualquiera en la dirección: se limpia y solo se pinta con textContent
const URL_JUEGO='https://lbcommer.github.io/game-plumazo/';
const num=n=>n.toLocaleString('es-ES');
const limpiar=s=>[...(s||'').replace(/\p{C}/gu,'').replace(/\s+/g,' ').trim()].slice(0,16).join('').trim();
const RETO=(()=>{const q=new URLSearchParams(location.search),n=q.get('reto')||'';return/^\d{1,6}$/.test(n)&&+n>0?{pts:+n,de:limpiar(q.get('de'))}:null})();
// los puntos van al final para que ninguna app corte el enlace en un signo del nombre
const urlReto=(pts,de)=>URL_JUEGO+'?'+(de?'de='+encodeURIComponent(de)+'&':'')+'reto='+pts;
if(RETO){
 $('reto').textContent=RETO.de?`${RETO.de} te reta a superar sus ${num(RETO.pts)} puntos.`:`Te retan a superar ${num(RETO.pts)} puntos.`;
 $('reto').hidden=false;$('go').textContent='Aceptar el reto';$('start').classList.add('retado');
}

/* ---------- estado ---------- */
const S={on:false,paused:false,mode:'drag',cam:false,z:1,t:90,score:0,hits:0,shots:0,far:0,ammo:5,ready:0,reload:0,birds:[],bits:[],tags:[],kick:0,flash:0,now:0,yaw:0,pitch:12,F:[0,1,0],U:[0,0,1],R:[1,0,0]};
let D=300,fbase=420,ctx=$('view').getContext('2d'),stream=null,raf=0,last=0,ori=null,flip=1,chirpAt=1;
const HFOV=65; // campo de visión típico del lado largo de una cámara trasera

/* ---------- sonido ---------- */
let ac=null,noise=null;
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch(e){ac=null}}
function hiss(f0,f1,dur,vol,type='lowpass'){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(ac.destination);s.start(t,Math.random()*.4,dur)}
function tone(f0,f1,dur,vol,at=0,pan=0,type='sine'){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);let e=o.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);e=e.connect(p)}e.connect(ac.destination);o.start(t);o.stop(t+dur+.02)}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- giroscopio ---------- */
function onOri(e){
 if(e.alpha==null||e.beta==null||e.gamma==null)return;
 const a=e.alpha*RAD,b=e.beta*RAD,g=e.gamma*RAD,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
 // ejes del móvil en coordenadas del mundo (matriz Z-X'-Y'')
 const X=[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg],Z=[ca*sg+sa*sb*cg,sa*sg-ca*sb*cg,cb*cg];
 if(Math.abs(X[2])>.45)flip=Math.sign(X[2]); // de qué lado se ha girado: lo dice la gravedad
 const first=!ori;ori={F:[-Z[0],-Z[1],-Z[2]],U:[X[0]*flip,X[1]*flip,X[2]*flip]};
 if(first){S.F=ori.F;S.U=ori.U;if(S.on&&S.mode!='gyro')useGyro()}
}
function useGyro(){S.mode='gyro';S.birds=[];fillBirds(true)}
function look(dt){
 if(S.mode=='gyro'&&ori){
  const err=Math.acos(clamp(dot(S.F,ori.F),-1,1))/RAD; // quieto: suaviza el temblor; en giro: sigue al instante
  const k=1-Math.pow(1-clamp(.1+err*.22*Math.sqrt(S.z),.1,.85),dt*60);
  S.F=norm(add(S.F,ori.F.map((v,i)=>v-S.F[i]),k));S.U=norm(add(S.U,ori.U.map((v,i)=>v-S.U[i]),k));
 }else{S.F=dir(S.yaw,S.pitch);S.U=[0,0,1]}
 S.R=norm(cross(S.F,S.U));S.U=cross(S.R,S.F);
 // pulso: unas décimas de grado, que el zoom convierte en balanceo
 const t=S.now,q=S.mode=='gyro'?.07:.2,sx=q*(Math.sin(t*1.3)+.5*Math.sin(t*2.9+1))*RAD,sy=q*(Math.sin(t*1.7+2)+.4*Math.sin(t*3.7))*RAD;
 const f=norm(add(add(S.F,S.R,sx),S.U,sy)),r=norm(cross(f,S.U)),u=cross(r,f);
 return{f,r,u,sx,sy,k:fbase*S.z};
}
let V={f:[0,1,0],r:[1,0,0],u:[0,0,1],sx:0,sy:0,k:400};
const proj=d=>{const x=dot(d,V.r),y=dot(d,V.u),z=dot(d,V.f);return{x:D/2+V.k*x/Math.max(z,.02),y:D/2-V.k*y/Math.max(z,.02),z,ax:x,ay:y}};
const azOf=f=>Math.atan2(f[0],f[1])/RAD;

/* ---------- juego ---------- */
function spawn(easy){
 const k=pick(BAG),a=azOf(S.F),side=pick([-1,1]);
 const dist=easy?rnd(14,20):rnd(16,68);
 S.birds.push({k:easy?KINDS[0]:k,az:a+(easy?rnd(-7,7):side*rnd(28,115)),el:easy?rnd(9,15):rnd(4,32),dist,h:side>0?Math.PI:0,turn:0,st:easy?'hover':'fly',t:easy?4:rnd(3,6),ph:rnd(0,9),face:-side,scare:0,id:Math.random()});
}
function fillBirds(first){if(first)spawn(true);while(S.birds.length<6)spawn()}
function stepBird(b,dt){
 b.t-=dt;b.scare=Math.max(0,b.scare-dt);
 if(b.t<=0){if(b.st=='fly'){b.st='hover';b.t=rnd(1.6,2.8)}else{b.st='fly';b.t=rnd(3.5,7);if(Math.random()<.4)b.h=Math.PI-b.h}b.turn=rnd(-.5,.5)}
 let v=b.st=='fly'?b.k.v*(b.scare?2:1):.15;
 b.vv=(b.vv??v)+(v-(b.vv??v))*Math.min(1,dt*4);
 b.h+=b.turn*dt;
 if(b.el>34&&Math.sin(b.h)>0||b.el<3&&Math.sin(b.h)<0)b.h=-b.h;
 const w=b.vv/b.dist/RAD;b.az+=Math.cos(b.h)*w*dt;b.el+=Math.sin(b.h)*w*.5*dt;
 const c=Math.cos(b.h);if(Math.abs(c)>.15)b.face=Math.sign(c);
 b.ph+=dt*(b.st=='hover'?17:b.scare?22:12);
 b.d=dir(b.az,b.el+Math.sin(b.ph*.17)*12/b.dist);
}
const unit=b=>b.k.span/b.dist*V.k/1.7; // píxeles por unidad de dibujo
function shoot(){
 if(!S.on||S.paused||S.now<S.ready||S.reload>0)return;
 S.ready=S.now+.45;S.shots++;S.ammo--;S.kick=1;S.flash=1;buzz(40);
 hiss(5200,180,.42,.9);tone(150,42,.22,.7,0,0,'triangle');
 let hit=null,bd=1e9;
 for(const b of S.birds){const p=proj(b.d);if(p.z<=0)continue;const e=Math.hypot(p.x-D/2,p.y-D/2),r=Math.max(unit(b)*.72,D*.022);if(e<r&&e<bd){bd=e;hit=b}}
 if(hit){
  const m=Math.round(hit.dist),pts=hit.k.pts+Math.round(m/10)*10;
  if(RETO&&S.score<=RETO.pts&&S.score+pts>RETO.pts){toast('¡Reto superado! Sigue sumando.',3000);[660,880,1320].forEach((f,i)=>tone(f,f,.16,.2,.3+i*.12))}
  S.score+=pts;S.hits++;S.far=Math.max(S.far,m);S.birds.splice(S.birds.indexOf(hit),1);
  for(let i=0;i<24;i++)S.bits.push({az:hit.az,el:hit.el,dist:hit.dist,va:rnd(-3.4,3.4),ve:rnd(-1.4,4),r:rnd(0,6),vr:rnd(-5,5),s:rnd(.1,.26),t:rnd(1,2),c:pick([hit.k.c,hit.k.d,hit.k.b,'#fff'])});
  S.tags.push({d:hit.d,t:1.6,s:'+'+pts,m:hit.k.n+', '+m+' m'});
  setTimeout(()=>{hiss(900,2600,.18,.35,'bandpass');tone(620,1240,.16,.22);tone(930,1860,.2,.16,.07)},70);buzz([40,50,60]);
  setTimeout(()=>S.on&&S.birds.length<6&&spawn(),900);
 }
 for(const b of S.birds)if(dot(b.d,V.f)>.93){b.scare=2.5;b.st='fly';b.t=rnd(2.5,5)}
 if(S.ammo<=0){S.reload=1.4;tone(300,220,.05,.3,.5,0,'square');tone(500,380,.05,.3,1.15,0,'square')}
 hud();
}
function hud(){$('sc').textContent=S.score;if(RETO){const si=S.score>RETO.pts;$('meta').textContent=si?'Reto superado':'Reto '+num(RETO.pts);$('meta').classList.toggle('si',si)}$('tm').textContent=Math.ceil(S.t);$('ammo').innerHTML=[0,1,2,3,4].map(i=>`<i class="${i<S.ammo?'':'no'}"></i>`).join('');$('fire').classList.toggle('off',S.reload>0);$('fire').textContent=S.reload>0?'Recarga':'Disparar'}

/* ---------- dibujo ---------- */
function land(){ // paisaje de práctica cuando no hay cámara
 const h=proj(dir(azOf(V.f),0)),g=ctx.createLinearGradient(0,h.y-V.k*.75,0,h.y);g.addColorStop(0,'#58c3cf');g.addColorStop(1,'#e6f6ef');ctx.fillStyle=g;ctx.fillRect(0,0,D,D);
 const a=azOf(V.f),w=Math.min(70,Math.atan(D/V.k)/RAD*1.2+3),n=26;
 for(const c of[-150,-95,-40,18,70,130]){const p=proj(dir(c,20+c%7));if(p.z<.2)continue;const s=V.k*.07;ctx.fillStyle='#ffffffb8';ctx.beginPath();ctx.ellipse(p.x,p.y,s,s*.16,0,0,TAU);ctx.ellipse(p.x+s*.3,p.y-s*.13,s*.5,s*.2,0,0,TAU);ctx.fill()}
 HILL.forEach((col,i)=>{ctx.fillStyle=col;ctx.beginPath();for(let j=0;j<=n;j++){const z=a-w+2*w*j/n,p=proj(dir(z,hillY(i,z)));ctx.lineTo(p.x,p.y)}
  const e=proj(dir(a+w,-55)),s=proj(dir(a-w,-55));ctx.lineTo(e.x,Math.max(e.y,D*2));ctx.lineTo(s.x,Math.max(s.y,D*2));ctx.fill()});
}
function reticle(){
 const m=D/2;ctx.lineCap='butt';
 for(const[col,w]of[['#ffffff80',2.6],['#0a1114',1.3]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(0,m);ctx.lineTo(m-9,m);ctx.moveTo(m+9,m);ctx.lineTo(D,m);ctx.moveTo(m,0);ctx.lineTo(m,m-9);ctx.moveTo(m,m+9);ctx.lineTo(m,D);
  for(let i=1;i<5;i++){const o=i*D*.055,l=i%2?4:7;for(const s of[-1,1]){ctx.moveTo(m+s*o,m-l);ctx.lineTo(m+s*o,m+l);ctx.moveTo(m-l,m+s*o);ctx.lineTo(m+l,m+s*o)}}ctx.stroke()}
 ctx.strokeStyle='#0a1114';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,m);ctx.lineTo(D*.2,m);ctx.moveTo(D*.8,m);ctx.lineTo(D,m);ctx.moveTo(m,D*.8);ctx.lineTo(m,D);ctx.stroke();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(m,m,3.6,0,TAU);ctx.fill();ctx.fillStyle='#ff2e10';ctx.beginPath();ctx.arc(m,m,2.5,0,TAU);ctx.fill();
}
function draw(){
 const q=ctx.canvas.width/D;ctx.setTransform(q,0,0,q,0,0);ctx.clearRect(0,0,D,D);
 if(S.cam){const v=$('cam');v.style.transform=`translate(-50%,-50%) translate(${-V.sx*V.k}px,${V.sy*V.k}px) scale(${S.z*1.03})`}else land();
 const m=D/2,off=[];
 for(const b of[...S.birds].sort((a,b)=>b.dist-a.dist)){
  const p=proj(b.d),s=unit(b);
  if(p.z>0&&Math.hypot(p.x-m,p.y-m)<m+s*.6){const e=proj(add(b.d,[0,0,1],.02)),up=Math.atan2(e.x-p.x,p.y-e.y);
   drawBird(ctx,b.k,p.x,p.y,s,b.face,up+(b.st=='fly'?-Math.sin(b.h)*.3*b.face:-.25*b.face),b.st=='hover'?.15+.8*Math.sin(b.ph):Math.sin(b.ph))}
  else off.push({b,p,g:Math.acos(clamp(p.z,-1,1))});
 }
 for(const f of S.bits){const p=proj(dir(f.az,f.el));if(p.z>0){ctx.globalAlpha=Math.min(1,f.t*2);drawFeather(ctx,p.x,p.y,Math.max(2,f.s/f.dist*V.k*1.5),f.r,f.c)}}
 ctx.globalAlpha=1;reticle();
 off.sort((a,b)=>a.g-b.g).slice(0,3).forEach(({b,p},i)=>{const a=Math.atan2(-p.ay,p.ax);ctx.save();ctx.translate(m,m);ctx.rotate(a);ctx.translate(m-D*.055,0);const s=[1,.75,.6][i]*D*.032;ctx.beginPath();ctx.moveTo(s,0);ctx.lineTo(-s*.7,-s);ctx.lineTo(-s*.25,0);ctx.lineTo(-s*.7,s);ctx.closePath();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.stroke();ctx.fillStyle=b.k.c;ctx.fill();ctx.restore()});
 ctx.textAlign='center';ctx.lineJoin='round';
 for(const t of S.tags){const p=proj(t.d);if(p.z<=0)continue;const y=clamp(p.y-34-(1.6-t.t)*26,D*.16,D*.8),x=clamp(p.x,D*.25,D*.75);ctx.globalAlpha=Math.min(1,t.t*2);ctx.strokeStyle='#10262e';ctx.fillStyle='#fff';
  ctx.font='400 30px "Bowlby One",Impact,sans-serif';ctx.lineWidth=6;ctx.strokeText(t.s,x,y);ctx.fillText(t.s,x,y);ctx.font='700 16px "Barlow Semi Condensed",sans-serif';ctx.lineWidth=4;ctx.strokeText(t.m,x,y+20);ctx.fillText(t.m,x,y+20)}
 ctx.globalAlpha=1;
 if(S.flash>0){ctx.fillStyle=`rgba(255,240,205,${S.flash*.55})`;ctx.fillRect(0,0,D,D)}
 $('scope').style.transform=`translate(-50%,-50%) translateY(${-S.kick*10}px) scale(${1+S.kick*.045})`;
}
function frame(ms){
 raf=requestAnimationFrame(frame);
 const dt=Math.min(.05,(ms-last)/1000||0);last=ms;if(S.paused)return;
 const sec=Math.ceil(S.t);S.now+=dt;S.t-=dt;S.kick*=Math.pow(.0008,dt);S.flash=Math.max(0,S.flash-dt*7);
 if(S.reload>0&&(S.reload-=dt)<=0){S.reload=0;S.ammo=5;hud()}
 V=look(dt);
 S.birds.forEach(b=>stepBird(b,dt));
 // los que quedan muy lejos de la mirada vuelven a entrar por un lado
 S.birds.forEach(b=>{const d=((b.az-azOf(V.f)+540)%360+360)%360-180;if(Math.abs(d)>150){b.az=azOf(V.f)+Math.sign(d)*140;b.h=d>0?Math.PI:0}});
 S.bits=S.bits.filter(f=>{f.t-=dt;f.r+=f.vr*dt;const w=dt/f.dist/RAD;f.az+=f.va*w;f.el+=f.ve*w;f.va*=1-dt*1.6;f.ve-=dt*4;f.ve=Math.max(f.ve,-1.6);return f.t>0});
 S.tags=S.tags.filter(t=>(t.t-=dt)>0);
 if((chirpAt-=dt)<0){chirpAt=rnd(.9,2.2);const b=pick(S.birds);if(b&&b.d){const pan=dot(b.d,V.r),v=clamp(3/b.dist,.03,.16),f=5200-b.k.span*1500;for(let i=0;i<3;i++)tone(f*rnd(.9,1.1),f*1.35,.07,v,i*.11,pan)}}
 draw();
 if(Math.ceil(S.t)!=sec){$('tm').textContent=Math.max(0,Math.ceil(S.t));if(S.t<5&&S.t>0)tone(880,880,.06,.2)}
 if(S.t<=0)finish();
}

/* ---------- zoom ---------- */
const OCT=70;$('tape').innerHTML=Array.from({length:13},(_,i)=>`<i class="${i%4?'':'big'}" style="top:${-i*OCT/4-1}px"></i>`+(i%4?'':`<b style="top:${-i*OCT/4}px">×${2**(i/4)}</b>`)).join('');
function setZoom(z){const a=Math.floor(Math.log2(S.z)*4+.5);S.z=clamp(z,1,8);const b=Math.floor(Math.log2(S.z)*4+.5);if(a!=b&&S.on){buzz(6);tone(2100,1500,.018,.06,0,0,'square')}
 $('tape').style.transform=`translateY(${Math.log2(S.z)*OCT}px)`;$('zoom').setAttribute('aria-valuenow',S.z.toFixed(1))}
{let y0=null,z0;const el=$('zoom');
el.addEventListener('pointerdown',e=>{e.preventDefault();y0=e.clientY;z0=S.z;try{el.setPointerCapture(e.pointerId)}catch(_){}});
el.addEventListener('pointermove',e=>{if(y0!=null)setZoom(z0*2**((y0-e.clientY)/OCT))});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{y0=null;const l=Math.log2(S.z),r=Math.round(l);if(Math.abs(l-r)<.09)setZoom(2**r)});
el.addEventListener('keydown',e=>{const d={ArrowUp:1,ArrowDown:-1}[e.key];if(d){e.preventDefault();setZoom(S.z*2**(d/4))}})}
setZoom(1);
/* arrastrar la mira cuando no hay giroscopio */
{let p=null;const el=$('scope');
el.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY];try{el.setPointerCapture(e.pointerId)}catch(_){}});
el.addEventListener('pointermove',e=>{if(!p||S.mode!='drag')return;S.yaw-=(e.clientX-p[0])/V.k/RAD*1.4;S.pitch=clamp(S.pitch+(e.clientY-p[1])/V.k/RAD*1.4,-15,60);p=[e.clientX,e.clientY]});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>p=null)}
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});
$('fire').addEventListener('keydown',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();if(!e.repeat)shoot()}});
for(const n of['contextmenu','dblclick','gesturestart'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(S.on)e.preventDefault()},{passive:false});

/* ---------- tamaño, giro y pausa ---------- */
function layout(){
 const W=innerWidth,H=innerHeight;D=Math.round(Math.max(180,Math.min(H-34,W-280,W*.66)));if(W<460)D=Math.round(W*.52);
 const q=Math.min(devicePixelRatio||1,2),cv=$('view');$('scope').style.width=$('scope').style.height=D+'px';cv.width=cv.height=Math.round(D*q);
 $('zoom').style.width=Math.max(72,(W-D)/2-14)+'px';
 const v=$('cam'),vw=v.videoWidth||16,vh=v.videoHeight||9,r=Math.max(vw,vh)/Math.min(vw,vh),k=D/Math.min(vw,vh);
 v.style.width=vw*k+'px';v.style.height=vh*k+'px';
 fbase=(S.cam?D*r*1.03:D*16/9)/2/Math.tan(HFOV/2*RAD);
 const turn=S.on&&H>W&&matchMedia('(pointer:coarse)').matches;$('turn').hidden=!turn;
 if(S.on)setPaused(turn||!$('pause').hidden);
}
function setPaused(p){S.paused=p;last=performance.now()}
let rz=0;addEventListener('resize',()=>{layout();clearTimeout(rz);rz=setTimeout(()=>{poster();layout()},120)});
$('cam').addEventListener('resize',layout);$('cam').addEventListener('loadedmetadata',layout);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.on){$('pause').hidden=false;setPaused(true)}});
$('resume').addEventListener('click',()=>{audio();$('pause').hidden=true;$('cam').play?.().catch(()=>{});layout()});
let tt=0;function toast(s,ms=5000){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,ms)}

/* ---------- permisos y arranque ---------- */
let perms,ps={};
const permsReady=(async()=>{try{perms=window.claude?.use?await claude.use('permissions'):null;if(perms)ps=await perms.state()}catch(e){perms=null}})();
const mem={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
if(mem.get('plumazo-ask')){mem.set('plumazo-ask','');$('msg').textContent='Permisos listos. Toca el botón y a cazar.'}
let busy=false;
async function start(real){
 if(busy)return;busy=true;audio();$('msg').textContent='';
 const why=[];
 try{
  if(real){
   if(perms===undefined){$('msg').textContent='Preparando…';await Promise.race([permsReady,new Promise(r=>setTimeout(r,4000))])}
   const ask=['camera','motion'].filter(n=>ps[n]=='prompt');
   if(perms&&ask.length){
    $('msg').textContent='Acepta la cámara y el movimiento para jugar.';mem.set('plumazo-ask','1');
    Object.assign(ps,await perms.request(ask));mem.set('plumazo-ask','');
    $('msg').textContent=ask.every(n=>ps[n]=='granted')?'Permisos listos. Toca otra vez y a cazar.':'Sin algún permiso. Toca otra vez para jugar con lo que haya.';return;
   }
   // iPhone: hay que pedirlo dentro del propio toque
   const motion=[window.DeviceOrientationEvent,window.DeviceMotionEvent].filter(E=>E&&typeof E.requestPermission=='function').map(E=>E.requestPermission().catch(()=>'denied'));
   full();
   if((await Promise.all(motion)).some(r=>r!='granted'))why.push('movimiento');
   ori=null;addEventListener('deviceorientation',onOri);
   if(!await camera())why.push('cámara');
  }else{full();removeEventListener('deviceorientation',onOri);ori=null;stopCam()}
  begin();
  if(real)setTimeout(()=>{
   if(!S.on)return;const g=S.mode=='gyro',app=ps.camera=='unavailable'||(window.claude&&perms&&!ps.camera);
   if(app&&!S.cam)toast('Aquí no hay acceso a la cámara. Abre esta página en Safari o Chrome.'+(g?'':' Mientras, arrastra la mira con el dedo.'),8000);
   else if(!g)toast((S.cam?'':'Sin cámara ni giroscopio. ')+'Arrastra la mira con el dedo para apuntar.',6000);
   else if(!S.cam)toast('Sin cámara: cazas en el paisaje de práctica.',6000);
   else toast('Gírate para buscar. Las flechas del borde marcan los pájaros más cercanos.',5000)},1300);
  else toast('Arrastra la mira con el dedo para apuntar.',5000);
 }finally{busy=false}
}
function full(){try{const p=document.documentElement.requestFullscreen?.({navigationUI:'hide'});p?.then(()=>screen.orientation?.lock?.('landscape')?.catch(()=>{})).catch(()=>{})}catch(e){}}
async function camera(){
 if(stream?.active)return true;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});
  const v=$('cam');v.srcObject=stream;v.hidden=false;await v.play().catch(()=>{});S.cam=true;
  stream.getVideoTracks()[0].addEventListener('ended',()=>{S.cam=false;v.hidden=true;layout()});return true;
 }catch(e){S.cam=false;$('cam').hidden=true;return false}
}
function stopCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;S.cam=false;$('cam').hidden=true}
function begin(){
 Object.assign(S,{on:true,paused:false,mode:ori?'gyro':'drag',t:90,score:0,hits:0,shots:0,far:0,ammo:5,ready:0,reload:0,birds:[],bits:[],tags:[],kick:0,flash:0,now:0});
 if(S.mode=='drag'){S.F=dir(S.yaw,S.pitch)}
 $('start').hidden=$('end').hidden=true;$('game').hidden=false;$('pause').hidden=true;$('toast').hidden=true;$('msg').textContent='';
 setZoom(1);fillBirds(true);hud();layout();
 try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}
 cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame);
}
function finish(){
 S.on=false;cancelAnimationFrame(raf);const best=+(mem.get('plumazo-best')||0);
 $('pts').textContent=num(S.score)+' puntos';$('e1').textContent=S.hits;$('e2').textContent=(S.shots?Math.round(S.hits/S.shots*100):0)+' %';$('e3').textContent=S.far?S.far+' m':'–';
 $('rec').textContent=duelo()+(S.score>best?'Récord nuevo en este móvil.':'Tu récord: '+num(best)+' puntos.');if(S.score>best)mem.set('plumazo-best',S.score);
 $('msg2').textContent='';$('firma').hidden=!S.hits;$('shareScore').textContent=S.hits?'Retar a un amigo':'Compartir';prepararResultado();
 $('game').hidden=true;$('end').hidden=false;poster();tone(660,660,.12,.25);tone(880,880,.25,.25,.14);
}
function duelo(){
 if(!RETO)return'';const d=S.score-RETO.pts,n=Math.abs(d),p=num(n)+(n==1?' punto':' puntos');
 return d>0?`¡Has superado ${RETO.de?'a '+RETO.de:'el reto'} por ${p}! `:d?`Te ${n==1?'ha':'han'} faltado ${p} para alcanzar ${RETO.de?'a '+RETO.de:'el reto'}. `:`Empate${RETO.de?' con '+RETO.de:''}: te falta un punto para superar el reto. `;
}
/* ---------- compartir ---------- */
function tarjeta(r){ // imagen de 1200 × 630; sin resultado, la de la portada
 const cv=document.createElement('canvas');poster(cv,1200,630,1);const c=cv.getContext('2d'),X=56;
 const txt=(s,y,px,f='"Bowlby One",Impact',w=400)=>{do c.font=`${w} ${px}px ${f},sans-serif`;while(c.measureText(s).width>530&&--px>20);c.fillText(s,X,y)};
 const ui='"Barlow Semi Condensed","Arial Narrow"';c.fillStyle='#10262e';
 if(r){txt('Plumazo',118,60);txt(num(r.score),288,170);txt('puntos',362,60);
  [[r.hits,r.hits==1?'pájaro':'pájaros'],[r.acc+' %','puntería'],[r.far?r.far+' m':'–','tiro más lejano']].forEach(([a,b],i)=>{c.font=`700 50px ${ui},sans-serif`;c.fillText(a,X+i*170,448);c.font=`600 28px ${ui},sans-serif`;c.fillText(b,X+i*170,482)});
 }else{txt('Plumazo',250,116);txt('Caza pájaros con la cámara',318,42,ui,600);txt('de tu móvil',366,42,ui,600)}
 c.fillStyle='#fff';txt('lbcommer.github.io/game-plumazo',592,34,ui,700);return cv;
}
let ultimo=null;
function prepararResultado(){ // se dibuja al acabar: el menú de compartir solo se abre dentro del propio toque
 const r=ultimo={score:S.score,hits:S.hits,acc:S.shots?Math.round(S.hits/S.shots*100):0,far:S.far,file:null};
 try{tarjeta(r).toBlob(b=>{if(b)r.file=new File([b],'plumazo.jpg',{type:'image/jpeg'})},'image/jpeg',.9)}catch(e){}
}
const frase=r=>RETO&&r.score>RETO.pts?`He superado el reto${RETO.de?' de '+RETO.de:''} en Plumazo: ${num(r.score)} puntos contra ${num(RETO.pts)}. ¿Me superas?`
 :r.hits?`He hecho ${num(r.score)} puntos en Plumazo: ${r.hits} ${r.hits==1?'pájaro':'pájaros'}, ${r.acc} % de puntería y un tiro a ${r.far} m. ¿Me superas?`:'En Plumazo se me han escapado todos los pájaros. ¿Lo haces mejor?';
async function compartir(texto,file,aviso,url=URL_JUEGO){
 aviso.textContent='';
 if(navigator.share)try{
  const conImagen=file&&navigator.canShare?.({files:[file]});
  // con imagen, muchas apps ignoran el campo url: el enlace va también en el texto
  await navigator.share(conImagen?{files:[file],text:texto+' '+url}:{title:'Plumazo',text:texto,url});return;
 }catch(e){if(e.name=='AbortError')return}
 try{await navigator.clipboard.writeText(texto+' '+url);aviso.textContent='Copiado. Pégalo donde quieras.'}
 catch(e){aviso.textContent=url}
 aviso.scrollIntoView({block:'nearest'}); // en horizontal queda por debajo del borde
}
$('shareGame').addEventListener('click',()=>compartir('Plumazo: caza pájaros con la cámara de tu móvil.',null,$('msg')));
$('nombre').value=mem.get('plumazo-nombre')||'';
$('nombre').addEventListener('change',()=>mem.set('plumazo-nombre',limpiar($('nombre').value)));
$('nombre').addEventListener('keydown',e=>{if(e.key=='Enter')e.target.blur()});
// la portada comparte el juego sin más; el reto sale de la ronda recién jugada
$('shareScore').addEventListener('click',()=>compartir(frase(ultimo),ultimo.file,$('msg2'),ultimo.hits?urlReto(ultimo.score,limpiar($('nombre').value)):URL_JUEGO));
$('go').addEventListener('click',()=>start(true));$('alt').addEventListener('click',()=>start(false));
$('again').addEventListener('click',()=>{audio();begin()});
$('home').addEventListener('click',()=>{stopCam();$('end').hidden=true;$('start').hidden=false});
window.plumazo={S,tarjeta,shoot,setZoom,get V(){return V},proj}; // para probar desde la consola
}
