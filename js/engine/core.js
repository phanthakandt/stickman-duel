/* ศึกสติ๊กแมน · core: ค่าคงที่ ผืนผ้าใบ ฉากหลัง ระบบลงทะเบียนตัวละคร สถานะนักดาบ ท่าทาง และท่าฟันพื้นฐาน
   ทุกไฟล์เป็น classic script ที่แชร์ตัวแปรระดับบนกัน ลำดับโหลดอยู่ใน index.html */
const W=960,H=540,GY=468,FPS=1000/60;
const cv=document.getElementById('cv'),mainCtx=cv.getContext('2d');let ctx=mainCtx;
const dpr=Math.min(2,window.devicePixelRatio||1);
/* render scale: canvas pixels per game unit. The game is laid out in W×H units; the canvas itself follows the size it is
   shown at (× devicePixelRatio, capped at 2) so a fullscreen arena is drawn at full resolution instead of being stretched.
   Capped at RS_MAX_W pixels wide (2560 = 1440p) so a 4K screen does not draw 16× the pixels. Only the drawing changes:
   game logic stays in W×H units and never reads RS. */
const RS_MAX_W=2560;let RS=dpr,fitWant=true;
cv.width=W*dpr;cv.height=H*dpr;ctx.scale(dpr,dpr);
function fitCanvas(){
  fitWant=false;const cw=cv.clientWidth;if(!(cw>0))return false;
  const pr=Math.min(2,window.devicePixelRatio||1),s=Math.max(1,Math.min(RS_MAX_W,cw*pr)/W);
  if(Math.abs(s-RS)/RS<.02)return false;
  RS=s;cv.width=Math.round(W*s);cv.height=Math.round(H*s);bg.width=cv.width;bg.height=cv.height;drawBg();return true;
}
function wantFit(){fitWant=true}
if(typeof ResizeObserver==='function')new ResizeObserver(wantFit).observe(cv);
window.addEventListener('resize',wantFit);document.addEventListener('fullscreenchange',wantFit);document.addEventListener('webkitfullscreenchange',wantFit);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1));
const FONT='Bungee, Kanit, sans-serif';

/* ---------- background ---------- */
const bg=document.createElement('canvas');bg.width=W*dpr;bg.height=H*dpr;
const STARS=[]; // star field, rolled once (same Math.random calls as before) and reused when the background is redrawn at a new size
function drawBg(){
  const b=bg.getContext('2d');b.setTransform(RS,0,0,RS,0,0);
  let g=b.createLinearGradient(0,0,0,400);
  g.addColorStop(0,'#1b2142');g.addColorStop(.5,'#8a3b3e');g.addColorStop(.85,'#e8823f');g.addColorStop(1,'#ffbf5a');
  b.fillStyle=g;b.fillRect(0,0,W,H);
  if(!STARS.length)for(let i=0;i<60;i++){const a=R(.2,.7),x=R(0,W),y=R(0,150);STARS.push([a,x,y])}
  for(const [a,x,y] of STARS){b.fillStyle=`rgba(255,240,220,${a})`;b.fillRect(x,y,1.5,1.5)}
  const sg=b.createRadialGradient(W/2,330,10,W/2,330,220);sg.addColorStop(0,'#fff0b8');sg.addColorStop(.3,'#ffd27a99');sg.addColorStop(1,'#ffd27a00');
  b.fillStyle=sg;b.fillRect(0,100,W,300);b.fillStyle='#ffe7a3';b.beginPath();b.arc(W/2,340,62,0,7);b.fill();
  [[300,'#7a3536',.012,48],[345,'#4f2026',.02,34],[385,'#2e1418',.035,20]].forEach(([y,c,f,a])=>{
    b.fillStyle=c;b.beginPath();b.moveTo(0,H);
    for(let x=0;x<=W;x+=8)b.lineTo(x,y-Math.abs(Math.sin(x*f+y))*a-Math.sin(x*f*2.7)*a*.4);
    b.lineTo(W,H);b.fill();
  });
  // pagoda silhouettes
  b.fillStyle='#24100f';
  [[150,1],[820,.8]].forEach(([x,s])=>{let y=392;for(let i=0;i<4;i++){const w=(70-i*14)*s,h=22*s;b.beginPath();b.moveTo(x-w,y);b.quadraticCurveTo(x,y-h*.2,x+w,y);b.lineTo(x+w*.6,y-h*.6);b.lineTo(x-w*.6,y-h*.6);b.fill();b.fillRect(x-w*.45,y-h,w*.9,h*.5);y-=h}b.fillRect(x-2,y-24*s,4,24*s)});
  // floor
  g=b.createLinearGradient(0,400,0,H);g.addColorStop(0,'#8a5432');g.addColorStop(1,'#3a2014');
  b.fillStyle=g;b.fillRect(0,400,W,H-400);
  b.strokeStyle='#2a160d88';b.lineWidth=1.5;
  for(let i=-14;i<=14;i++){b.beginPath();b.moveTo(W/2+i*40,400);b.lineTo(W/2+i*150,H);b.stroke()}
  for(let k=0;k<8;k++){const y=400+Math.pow(k/8,1.7)*(H-400);b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke()}
  b.fillStyle='#ffcf8a22';b.fillRect(0,400,W,3);
  // lanterns
  [[60,'#ff6a3a'],[W-60,'#ff6a3a']].forEach(([x,c])=>{
    b.fillStyle='#1a0d09';b.fillRect(x-3,250,6,220);
    const lg=b.createRadialGradient(x,240,4,x,240,70);lg.addColorStop(0,'#ffcf7acc');lg.addColorStop(1,'#ff6a3a00');b.fillStyle=lg;b.fillRect(x-70,170,140,140);
    b.fillStyle=c;b.beginPath();b.ellipse(x,240,18,24,0,0,7);b.fill();b.fillStyle='#ffd98a';b.fillRect(x-12,236,24,3);
  });
}

/* ---------- registry: every fighter is one file in js/fighters/ that calls defineFighter({...}) ----------
   defineFighter fills these tables; the engine reads them and never names a fighter itself (see CLAUDE.md) */
const ROSTER=[],KITS={},HOOK={},ACC={},SKILL={},SKILL2={},ULT={},DODGE={},ICON={},SKTXT={},FORMS={},STATE0={};
const ROSTER_KEYS=['name','ult','stance','alt','col','dark','acc','style','desc','agg','pb','agi','jumpy','spd','pow']; // a roster entry is exactly these, in this order
const NONE=[],hooks=n=>HOOK[n]||NONE;
// spec: fn (order 0) | [order,fn] | [[order,fn],...]; a hook list always runs from the lowest order up
function addHook(name,spec,key){const list=typeof spec==='function'?[[0,spec]]:typeof spec[0]==='number'?[spec]:spec;
  for(const [at,fn] of list){if(typeof fn!=='function')throw new Error('hook '+name+' ของ '+key+' ไม่ใช่ฟังก์ชัน');(HOOK[name]||(HOOK[name]=[])).push({at,fn,key});HOOK[name].sort((a,b)=>a.at-b.at)}}
// per-fighter status fields: resetF and spawnClone give every fighter a fresh copy of all of them
function defineState(o){for(const k in o){if(k in STATE0)throw new Error('ฟิลด์สถานะซ้ำ: '+k);STATE0[k]=o[k]}}
const freshState=()=>{const o={};for(const k in STATE0){const v=STATE0[k];o[k]=Array.isArray(v)?[]:v}return o};
function defineFighter(d){
  const k=d.key;if(!k||KITS[k])throw new Error('defineFighter: key ว่างหรือซ้ำ: '+k);
  if(!(d.id>=0)||ROSTER[d.id])throw new Error('defineFighter: id ว่างหรือซ้ำ: '+d.id+' ('+k+')');
  for(const n of ROSTER_KEYS)if(n!=='ult'&&d[n]===undefined)throw new Error('defineFighter '+k+': ไม่มี '+n);
  KITS[k]=d;ROSTER[d.id]=Object.fromEntries(ROSTER_KEYS.map(n=>[n,n==='ult'?k:d[n]]));
  if(d.pose)ST[d.stance]=d.pose;
  if(d.skill)SKILL[k]=d.skill;if(d.skill2)SKILL2[k]=d.skill2;if(d.ult)ULT[k]=d.ult;if(d.dodge)DODGE[k]=d.dodge;
  if(d.sfx)Object.assign(SFX,d.sfx);if(d.forms)Object.assign(FORMS,d.forms);if(d.drawAcc)ACC[d.acc]=d.drawAcc;
  ICON[k]=d.icon;SKTXT[k]=d.sktxt;
  if(d.state)defineState(d.state);
  for(const n in d.hooks||{})addHook(n,d.hooks[n],k);
}
const isMirror=f=>!!KITS[f.ult].mirror; // a mirror kit borrows other swords' moves, and whatever it borrows is drawn in black and white

/* ---------- fighters ---------- */
let fxsDummy=0,F=[],projs=[],parts=[],pops=[],G={f:0},logItems=[],picks=[0,1],slot=0,selecting=true;
function mk(i,r){const o=Object.assign({id:i,wins:0,ultCd:0},ROSTER[r]);if(i===1&&picks[0]===picks[1]){o.col=o.alt[0];o.dark=o.alt[1];o.name+=' II'}return o}
function resetF(f){Object.assign(f,freshState(),{ultUsed:false,fl:0,upose:null,blockAt:0,counter:false,trail:[],x:f.id?660:300,y:GY,vx:0,vy:0,s:f.id?-1:1,hp:100,gh:100,en:0,st:'idle',t:0,cd:RI(20,40),hit:false,p:null,ph:0,wd:1,aid:0,seen:-1,used:false,dur:0});if(f.mods&&f.mods.mana0)f.en=f.mods.mana0} // เส้นทางนักดาบ: a pick can start each round with mana
const set=(f,st)=>{f.st=st;f.t=0;f.hit=false;f.hd=0};
const idle=f=>set(f,'idle');

/* ---------- poses ---------- */
// pose = lean, grip offset from shoulder (gx forward, gy down), blade angle sw (0 down, PI/2 forward, PI up), legs
const K=['lean','gx','gy','sw','t1','s1','t2','s2','rot'];
const P=(lean,gx,gy,sw,t1,s1,t2,s2,rot=0)=>({lean,gx,gy,sw,t1,s1,t2,s2,rot});
const LB=[.5,.1,-.35,-.55],LL=[.95,.35,-.6,-.8];
const ST={}; // stances: each fighter adds its own through defineFighter({stance, pose})
const ATK={
  // four normal cuts, light to heavy
  flick:{w:6,sf:2,hold:4,end:18,rg:120,dmg:[4,6],kb:3,hv:0,lunge:2,aw:.55,A:[.05,16,2,2.75,...LB],B:[.25,34,18,1.05,.75,.25,-.5,-.7]},
  kesa:{w:10,sf:3,hold:7,end:30,rg:130,dmg:[7,9],kb:5,hv:0,lunge:4,aw:.9,A:[-.05,4,-26,3.7,...LB],B:[.35,32,22,.55,...LL]},
  kiriage:{w:12,sf:3,hold:8,end:33,rg:128,dmg:[9,11],kb:6,hv:1,lunge:3,aw:1.15,A:[.2,-4,30,-.9,.6,.15,-.45,-.65],B:[.1,28,-24,2.8,.9,.3,-.55,-.75]},
  men:{w:18,sf:4,hold:10,end:44,rg:142,dmg:[13,16],kb:9,hv:1,lunge:7,aw:1.5,A:[-.2,0,-42,4.1,.45,.1,-.3,-.5],B:[.5,36,8,1.25,1.05,.4,-.7,-.9]},
  airslash:{w:5,sf:4,hold:999,end:9999,rg:120,dmg:[9,11],kb:6,hv:1,lunge:0,A:[0,2,-36,3.9,1.15,-.15,.35,-.7],B:[.4,32,16,.5,1,-.2,.5,-.6]},
};
const TAU=Math.PI*2;
/* ---------- forms: attacks made of key poses, so a blade can spin whole turns, go behind the back or cut several times in one breath.
   A fighter registers them through defineFighter({forms}); keys: [frame, pose]; hits: [from, to, damage, reach, knockback, heavy, weight, extra];
   threat: [frames, reach] how far ahead the AI sees it coming; dk: damage factor; keepDash(t): frames during which the fighter stays dashing ---------- */
const formA=f=>{const M=FORMS[f.st];if(M&&M.threat&&f.t<=M.threat[0])return{rg:M.threat[1],w:M.threat[0]};if(!M||!M.hits.length)return null;const h=M.hits.find(h=>h[0]>=f.t)||M.hits[0];return{rg:Math.max(...M.hits.map(h=>h[3])),w:h[0]}};
function formPose(f,M){const K=M.keys,t=f.t;let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;
  const [ta,a]=K[i],[tb,b]=K[Math.min(i+1,K.length-1)],u=tb>ta?Math.min(1,(t-ta)/(tb-ta)):1;return P(...a.map((v,j)=>v+(b[j]-v)*u))}
function formUpdate(f,o,M,held){
  if(!held){(M.lunge||[]).forEach(([t,v])=>{if(f.t===t)f.vx=f.s*v});(M.flip||[]).forEach(t=>{if(f.t===t)f.s=-f.s});if(M.fx)M.fx(f,f.t);
    M.hits.forEach((h,i)=>{if(f.t===h[0]){f.hit=false;f.mh=i;if(h[7]&&h[7].blunt){sfx('whiff');return}sfx('slash',h[6]);const a=formPose({t:h[0]},M),b=formPose({t:h[1]},M);
      fxs.push({ty:'arc',x:f.x+f.s*((a.gx+b.gx)/2+20),y:f.y-56+(a.gy+b.gy)/2,s:f.s,a0:a.sw,a1:b.sw,r:BLADE+12,col:f.col,sf:h[1]-h[0],aw:h[6],t:0,life:h[1]-h[0]+12})}})}
  const h=M.hits[f.mh];if(h&&f.t>=h[0]&&f.t<=h[1]&&!f.hit)strike(f,o,{rg:h[3],dmg:[h[2][0]*(M.dk??1),h[2][1]*(M.dk??1)],kb:h[4],hv:h[5],aw:h[6],B:[0,0,0,h[5]?.5:2.5],...(h[7]||{})});
  if(f.t>=M.end){if(f.p){const q=ST[f.stance||'chudan'][3];while(f.p.sw-q>Math.PI)f.p.sw-=TAU;while(q-f.p.sw>Math.PI)f.p.sw+=TAU}if(f.y>=GY)f.s=o.x>f.x?1:-1;idle(f)}}
const ease=x=>1-Math.pow(1-Math.min(1,x),3);
const active=f=>{const M=FORMS[f.st];if(M)return M.hits.some(h=>f.t>=h[0]&&f.t<=h[1]+1);const A=ATK[f.st];return !!A&&A.rg>0&&f.t>=A.w&&f.t<A.w+A.sf+2};
function target(f){
  const t=f.t,b=Math.sin(G.f*.09+f.id*2)*.04,A=ATK[f.st],q=ST[f.stance||'chudan'];
  if(FORMS[f.st])return [formPose(f,FORMS[f.st]),FORMS[f.st].k];
  if(A){
    if(t<A.w)return [P(...A.A),.3];
    if(t<A.w+A.sf){const e=ease((t-A.w+1)/A.sf);return [P(...A.A.map((v,i)=>v+(A.B[i]-v)*e)),1]}
    if(t<A.w+A.sf+A.hold)return [P(...A.B),1];
    return [P(...q),.16];
  }
  switch(f.st){
    case 'walk':{const a=Math.sin(f.ph)*.55,c=Math.cos(f.ph);return [P(q[0]+.05,q[1],q[2],q[3],a,a-.2-.4*Math.max(0,c),-a,-a-.2-.4*Math.max(0,-c)),.25]}
    case 'air':return [P(.1,4,-30,3.6,1.15,-.15,.35,-.7),.3];
    case 'block':return [P(-.1,18,-4,2.75,...LB),.55];
    case 'parry':return [P(-.2,12,-16,3.5,.4,.05,-.45,-.7),.6];
    case 'recoil':return [P(-.45,6,-22,3.9,.3,.05,-.5,-.6),.5];
    case 'hurt':return [P(-.5,12,24,1.1,.3,.05,-.45,-.5),.45];
    case 'ko':return [P(-.3,8,30,.9,.3,.25,.05,0,-1.5),.2];
    case 'ultpose':return [P(0,14,36,.9,.2,.05,-.2,-.3),.1];
    case 'ult':case 'skill':return [P(...f.upose),f.uk||.35];
    case 'win':return [P(0,2,-52,Math.PI,.25,.1,-.25,-.25),.15];
    default:return [P(q[0]+b,q[1],q[2]+b*20,q[3]+b,q[4],q[5],q[6],q[7]+b),.22];
  }
}

/* ---------- shared helpers ---------- */
const clampX=x=>Math.max(40,Math.min(W-40,x));
const RAISE=[0,2,-52,Math.PI,.3,.1,-.3,-.4],IAI=[.35,0,32,-1.65,.9,.15,-.7,-1.1];
const foeOf=f=>F[0]===f?F[1]:F[0];
const hiddenFx=o=>o.vanish>0||o.banished>0||o.gone||o.st==='ko';
