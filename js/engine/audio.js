/* ศึกสติ๊กแมน · audio: เสียงสังเคราะห์ด้วย Web Audio ทั้งหมด (ไม่มีไฟล์เสียง) เสียงกลางที่หลายตัวใช้ร่วมกันอยู่ใน SFX ที่นี่
   เสียงเฉพาะตัวของนักดาบแต่ละคนอยู่ในไฟล์ของตัวนั้น (defineFighter({sfx})) และถูกรวมเข้า SFX ตอนโหลด */
/* ---------- sound: synthesized with Web Audio, no files ---------- */
const SND={on:true,music:true};try{const v=JSON.parse(localStorage.getItem('sd-snd')||'{}');Object.assign(SND,v)}catch(e){}
// volume levels 0..100 (หน้าตั้งค่า); a save from before the sliders only had on/off, which becomes 100 or 0
if(typeof SND.sv!=='number')SND.sv=SND.on?100:0;if(typeof SND.mv!=='number')SND.mv=SND.music?100:0;
const sfxGain=()=>SND.on?SND.sv/100:0,musGain=()=>SND.music?.32*SND.mv/100:0;
let AC=null,OUT,SFXG,MUSG,REV,NOISE,musIv=0,audHid=false;const lastPlay={};
function initAudio(){
  if(AC){if(AC.state!=='running')wakeAudio();return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  OUT=AC.createDynamicsCompressor();OUT.connect(AC.destination);
  const master=AC.createGain();master.gain.value=.8;master.connect(OUT);
  SFXG=AC.createGain();SFXG.gain.value=sfxGain();SFXG.connect(master);
  MUSG=AC.createGain();MUSG.gain.value=musGain();MUSG.connect(master);
  NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  REV=AC.createConvolver();const L=AC.sampleRate*1.8,ir=AC.createBuffer(2,L,AC.sampleRate);
  for(let c=0;c<2;c++){const ch=ir.getChannelData(c);for(let i=0;i<L;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}
  REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.35;REV.connect(rg);rg.connect(master);
  musIv=setInterval(musicTick,40);
}
/* iPhone: after switching apps the sound engine can come back 'interrupted', or claim to be running while silent.
   So once the page has been hidden, the first tap after coming back throws the old engine away and builds a new one
   (a new engine is only allowed to play when it is made inside a tap) */
function rebuildAudio(){try{AC.close()}catch(e){}AC=null;clearInterval(musIv);mNext=0;droneOn=0;for(const k in lastPlay)delete lastPlay[k];initAudio()} // the new engine's clock starts again at zero: forget the old one's times
function wakeAudio(){if(AC&&AC.state!=='running'&&AC.state!=='closed'){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}}
const recBusy=()=>typeof REC!=='undefined'&&REC&&REC.mr;
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden){if(!recBusy()){audHid=true;AC.suspend().catch(()=>{})}}else wakeAudio()});
addEventListener('pageshow',e=>{if(e.persisted&&AC)audHid=true;wakeAudio()});addEventListener('focus',wakeAudio);
['touchend','pointerup','click','keydown'].forEach(ev=>addEventListener(ev,()=>{if(audHid&&AC&&!recBusy()&&!document.hidden){audHid=false;rebuildAudio()}},{passive:true,capture:true}));
['pointerdown','keydown','touchstart','touchend','click'].forEach(ev=>addEventListener(ev,initAudio,{passive:true,capture:true}));
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function noise(t,dur,type,f0,f1,peak,q=1,dest=SFXG,rev=0){
  const src=AC.createBufferSource();src.buffer=NOISE;src.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.Q.value=q;
  fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  const g=AC.createGain();env(g,t,.005,peak,dur);src.connect(fl);fl.connect(g);g.connect(dest);if(rev)g.connect(REV);src.start(t,Math.random()*.5);src.stop(t+dur+.05);
}
function tone(t,type,f0,f1,dur,peak,dest=SFXG,rev=0,att=.004){
  const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  const g=AC.createGain();env(g,t,att,peak,dur);o.connect(g);g.connect(dest);if(rev)g.connect(REV);o.start(t);o.stop(t+att+dur+.05);
}
function metal(t,parts,dur,peak,rev){parts.forEach((p,i)=>tone(t,'sine',p,p*.995,dur*(1-i*.12),peak/(1+i*.6),SFXG,rev,.002))}
/* richer building blocks for weightier, less "game-beep" sounds */
function nz(t,o){ // shaped noise: o={f:[[time,freq],...],type,q,a,h,d,peak,rev,dest}
  const src=AC.createBufferSource();src.buffer=NOISE;src.loop=true;const fl=AC.createBiquadFilter();fl.type=o.type||'bandpass';fl.Q.value=o.q||1;
  (o.f||[[0,1000]]).forEach(([dt,fr],k)=>k?fl.frequency.exponentialRampToValueAtTime(fr,t+dt):fl.frequency.setValueAtTime(fr,t+dt));
  const g=AC.createGain(),a=o.a||.004,h=o.h||0,d=o.d||.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.peak||.5,t+a);
  g.gain.setValueAtTime(o.peak||.5,t+a+h);g.gain.exponentialRampToValueAtTime(.0001,t+a+h+d);
  src.connect(fl);fl.connect(g);g.connect(o.dest||SFXG);if(o.rev)g.connect(REV);src.start(t,Math.random()*.6);src.stop(t+a+h+d+.05);
}
function steel(t,base,dur,peak,rev,bright=1){ // inharmonic plate/blade modes, detuned pairs for a shimmering ring
  [[1,1],[1.593,.7],[2.135,.55],[2.83,.45],[3.51,.32],[4.23,.22],[5.4,.14]].forEach(([r,a],i)=>{
    [1,1.004].forEach(dtn=>{const o=AC.createOscillator();o.type='sine';o.frequency.value=base*r*dtn;
      const g=AC.createGain(),dd=dur*(1-i*.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak*a*(i>3?bright:1)*.5,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dd);
      o.connect(g);g.connect(SFXG);if(rev)g.connect(REV);o.start(t);o.stop(t+dd+.05)})});
}
function shing(t,base,dur,peak,o={}){ // bright, sharp katana "tsching": high inharmonic ring with beating, fast click on top
  nz(t,{type:'highpass',f:[[0,o.click||7000]],q:.7,d:.012,peak:peak*1.1});
  nz(t,{f:[[0,1600]],q:2,d:.03,peak:peak*.45});
  [[1,1,1],[1.47,.8,.85],[1.89,.65,.7],[2.37,.5,.55],[3.08,.32,.4],[3.9,.2,.3]].forEach(([r,a,dk])=>{
    [1,1+R(.003,.008)].forEach((dt,k)=>{const os=AC.createOscillator();os.type='sine';os.frequency.setValueAtTime(base*r*dt*1.012,t);os.frequency.exponentialRampToValueAtTime(base*r*dt,t+.05);
      const g=AC.createGain(),dd=dur*dk;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak*a*.42,t+.0015);g.gain.exponentialRampToValueAtTime(.0001,t+dd);
      os.connect(g);g.connect(SFXG);if(o.rev!==0)g.connect(REV);os.start(t);os.stop(t+dd+.05)})});
  if(o.sparkle)tone(t,'sine',base*3.3,base*3.25,dur*.5,peak*.12,SFXG,1,.001);
  if(o.slide)nz(t+.005,{f:[[0,4800],[o.slide,9500]],q:14,a:.008,h:o.slide*.4,d:o.slide,peak:peak*.32,rev:1});
}
let SHAPER=null;
function clang(t,base,dur,peak,o={}){ // steel on steel: gritty impact, noise-excited ringing modes, ring-modulated shimmer, two-stage decay
  if(!SHAPER){SHAPER=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;SHAPER[i]=Math.tanh(x*6)}}
  const out=AC.createGain();out.gain.value=1;out.connect(SFXG);if(o.rev!==0){const rs=AC.createGain();rs.gain.value=.7;out.connect(rs);rs.connect(REV)}
  // 1) crunchy contact: short noise through a waveshaper
  {const src=AC.createBufferSource();src.buffer=NOISE;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=o.crunch||3200;bp.Q.value=.8;
   const ws=AC.createWaveShaper();ws.curve=SHAPER;const g=AC.createGain();g.gain.setValueAtTime(peak*.55,t);g.gain.exponentialRampToValueAtTime(.0001,t+.035);
   src.connect(bp);bp.connect(ws);ws.connect(g);g.connect(out);src.start(t,Math.random()*.5);src.stop(t+.05)}
  // 2) decaying noise into a bank of narrow resonators: metallic ring with grain, not a clean glassy tone
  {const src=AC.createBufferSource();src.buffer=NOISE;src.loop=true;const ex=AC.createGain();
   ex.gain.setValueAtTime(.0001,t);ex.gain.exponentialRampToValueAtTime(1,t+.002);ex.gain.exponentialRampToValueAtTime(.28,t+.045);ex.gain.exponentialRampToValueAtTime(.0001,t+dur);
   src.connect(ex);
   [1,1.38,1.79,2.21,2.67,3.19,3.74,4.41,5.2].forEach((r,i)=>{const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=base*r*R(.985,1.015);bp.Q.value=o.q||45;
     const g=AC.createGain();g.gain.value=peak*(o.q?Math.sqrt(o.q):6.7)*1.35/(1+i*.28);ex.connect(bp);bp.connect(g);g.connect(out)});
   src.start(t,Math.random()*.5);src.stop(t+dur+.05)}
  // 3) ring modulation: inharmonic sidebands that read as "metal"
  {const c=AC.createOscillator(),m=AC.createOscillator(),rm=AC.createGain(),g=AC.createGain();c.type='sine';m.type='sine';
   c.frequency.setValueAtTime(base*1.62,t);c.frequency.exponentialRampToValueAtTime(base*1.58,t+dur);m.frequency.value=base*.737;rm.gain.value=0;m.connect(rm.gain);c.connect(rm);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak*.35,t+.002);g.gain.exponentialRampToValueAtTime(peak*.08,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+dur*.7);
   rm.connect(g);g.connect(out);c.start(t);m.start(t);c.stop(t+dur);m.stop(t+dur)}
  if(o.slide)nz(t+.01,{f:[[0,3800],[o.slide,8000]],q:6,a:.01,h:o.slide*.5,d:o.slide,peak:peak*.35,rev:1});
}
function steelHit(t,o){ // modelled on reference parry recordings: broadband crash + dense narrow modes 2.3-9 kHz
  const out=AC.createGain();out.connect(SFXG);if(o.rev){const rs=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4500;rs.gain.value=o.rev;out.connect(lp);lp.connect(rs);rs.connect(REV)}
  // crash: broadband bright noise burst, the "tch" of the contact
  nz(t,{type:'bandpass',f:[[0,3000]],q:.6,a:.001,d:o.crash||.09,peak:o.peak*1.1,dest:out});
  nz(t,{type:'highpass',f:[[0,7000]],q:.5,a:.001,d:(o.crash||.09)*.5,peak:o.peak*.16,dest:out});
  nz(t,{type:'bandpass',f:[[0,1800]],q:.8,a:.001,d:(o.crash||.09)*1.4,peak:o.peak*.5,dest:out});
  // ring: many narrow resonators fed by a decaying noise excitation
  const src=AC.createBufferSource();src.buffer=NOISE;src.loop=true;const ex=AC.createGain();
  ex.gain.setValueAtTime(.0001,t);ex.gain.exponentialRampToValueAtTime(1,t+.002);ex.gain.exponentialRampToValueAtTime(.45,t+.05);ex.gain.exponentialRampToValueAtTime(.18,t+o.ring*.45);ex.gain.exponentialRampToValueAtTime(.0001,t+o.ring);
  src.connect(ex);
  const sh=o.shift||1,modes=[[2650,1],[3540,.8],[4770,.6],[2980,.6],[3940,.5],[5750,.18],[2300,.6],[5090,.22],[6600,.08],[7400,.05],[3200,.45],[4300,.35],[2120,.45],[1290,.35],[1860,.3]];
  modes.forEach(([fr,a])=>{const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fr*sh*R(.985,1.015);bp.Q.value=R(120,220);
    const g=AC.createGain();g.gain.value=o.peak*a*o.ringAmt;ex.connect(bp);bp.connect(g);g.connect(out)});
  src.start(t,Math.random()*.5);src.stop(t+o.ring+.05);
  if(o.body)nz(t,{type:'lowpass',f:[[0,900],[.1,200]],d:.1,peak:o.body,dest:out});
}
function thump(t,f,dur,peak){const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+dur);
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f*3;const g=AC.createGain();env(g,t,.003,peak,dur);o.connect(lp);lp.connect(g);g.connect(SFXG);o.start(t);o.stop(t+dur+.05)}
const SFX={
  slash(w=1){ // katana swing: air rushing past the blade, rises then falls
    const t=AC.currentTime,L=.16+.1*w;
    nz(t,{f:[[0,700],[L*.45,2600+600*w],[L,900]],q:2.2,a:L*.4,d:L*.75,peak:.38+.14*w});
    nz(t,{type:'highpass',f:[[0,5000],[L,3000]],q:.7,a:L*.35,d:L*.6,peak:.09+.05*w});
    if(w>1.1)nz(t,{f:[[0,180],[L*.5,420],[L,160]],q:1.5,a:L*.4,d:L*.8,peak:.35});
  },
  hit(h){ // blade biting in: sharp slice + dull body impact
    const t=AC.currentTime;
    nz(t,{type:'highpass',f:[[0,3800],[.08,2200]],q:.8,d:.08,peak:.45});
    nz(t,{type:'lowpass',f:[[0,1400],[.12,250]],q:.9,d:h?.22:.14,peak:h?.9:.65});
    thump(t,h?95:120,h?.24:.15,h?.75:.5);
  },
  crit(){const t=AC.currentTime;this.hit(1);nz(t,{type:'lowpass',f:[[0,700],[.6,80]],q:.7,d:.6,peak:.7,rev:1});thump(t,70,.5,.9);nz(t+.01,{f:[[0,2500],[.2,6000]],q:6,d:.22,peak:.2,rev:1})},
  clash(){const t=AC.currentTime,sh=R(.92,1);steelHit(t,{peak:.75,ring:1.5,ringAmt:8,crash:.14,shift:sh,rev:.3,body:.45});steelHit(t+R(.012,.022),{peak:.5,ring:1.1,ringAmt:6,crash:.1,shift:sh*R(1.08,1.15),rev:.25})},
  block(){steelHit(AC.currentTime,{peak:.75,ring:.55,ringAmt:6,crash:.11,shift:R(.94,1.06),body:.3})},
  deflect(){steelHit(AC.currentTime,{peak:.8,ring:1.4,ringAmt:9,crash:.14,shift:R(.96,1.05),rev:.25})},
  cast(big){const t=AC.currentTime;nz(t,{f:[[0,400],[big?.6:.35,2400]],q:3,a:big?.4:.22,d:.3,peak:big?.4:.38,rev:1});
    nz(t,{type:'lowpass',f:[[0,200],[.5,500]],q:1,a:.2,d:.4,peak:big?.45:.35});if(big)steel(t+.25,R(420,460),1.6,.18,1,.6)},
  dash(){const t=AC.currentTime;nz(t,{f:[[0,400],[.12,3200],[.32,700]],q:1.6,a:.1,d:.25,peak:.5});nz(t,{type:'highpass',f:[[0,6000]],a:.08,d:.2,peak:.12})},
  thunder(){const t=AC.currentTime;nz(t,{type:'highpass',f:[[0,2500]],d:.07,peak:.9});
    for(let k=0;k<4;k++)nz(t+k*.035,{type:'bandpass',f:[[0,R(1500,4000)]],q:2,d:.05,peak:.5});
    nz(t+.03,{type:'lowpass',f:[[0,1600],[1.6,70]],q:.6,a:.02,d:1.6,peak:.9,rev:1});thump(t,60,1,.8)},
  boom(){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,1200],[1.6,50]],q:.7,d:1.6,peak:1,rev:1});thump(t,72,1.1,1);nz(t,{type:'highpass',f:[[0,3000]],d:.08,peak:.4})},
  ult(){const t=AC.currentTime;tone(t,'sawtooth',55,55,2.2,.18,SFXG,1,.6);tone(t,'sine',110,110,2.2,.18,SFXG,1,.8);
    nz(t,{f:[[0,250],[2,2600]],q:4,a:1.2,d:.9,peak:.2,rev:1});steel(t+1.2,330,2.4,.22,1,.5)},
  ko(){const t=AC.currentTime;this.boom();steel(t+.04,196,3,.4,1,.5)},
  beep(){const t=AC.currentTime;thump(t,85,.45,1);nz(t,{type:'lowpass',f:[[0,700],[.3,120]],d:.3,peak:.45,rev:1})},
  gong(){const t=AC.currentTime;steel(t,147,3.2,.6,1,.6);thump(t,70,1.2,.6)},
  heal(){const t=AC.currentTime;tone(t,'sine',784,1046,.35,.12,SFXG,1,.01);tone(t+.06,'sine',1175,1568,.3,.07,SFXG,1,.01)},
  wood(){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,700],[.35,90]],q:.8,d:.35,peak:.85});thump(t,85,.4,.8);
    for(let k=0;k<4;k++)nz(t+.01+k*.03,{type:'bandpass',f:[[0,R(700,1600)]],q:3,d:.04,peak:.45})},
  shatter(){const t=AC.currentTime;for(let k=0;k<6;k++)nz(t+k*.025,{type:'bandpass',f:[[0,R(2500,6000)]],q:4,d:.12,peak:.4});nz(t,{type:'lowpass',f:[[0,1500],[.3,200]],d:.3,peak:.4})},
  sting(){const t=AC.currentTime;nz(t,{type:'highpass',f:[[0,4000]],a:.001,d:.05,peak:.5});tone(t,'square',1400,500,.12,.08);thump(t,140,.12,.4)},
  poof(){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,1800],[.25,300]],q:.7,a:.01,d:.25,peak:.45});nz(t,{type:'bandpass',f:[[0,600],[.2,2400]],q:1.2,a:.02,d:.18,peak:.18})},
  smack(h){const t=AC.currentTime;thump(t,120,.2,.95);nz(t,{type:'lowpass',f:[[0,1800],[.12,300]],q:.8,d:.14,peak:.55});nz(t,{f:[[0,3000],[.05,1500]],q:1,d:.05,peak:.25});if(h)thump(t,60,.35,.7)},
  whiff(){const t=AC.currentTime;nz(t,{f:[[0,900],[.18,2200]],q:1.2,a:.04,d:.16,peak:.22})},
  rustle(){const t=AC.currentTime;for(let k=0;k<5;k++)nz(t+k*.05,{type:'bandpass',f:[[0,R(2500,5000)]],q:1.5,a:.02,d:.12,peak:.22})}
};
function sfx(n,...a){if(!AC||!SND.on||document.hidden)return;const now=AC.currentTime;if(lastPlay[n]&&now>=lastPlay[n]&&now-lastPlay[n]<.035)return;lastPlay[n]=now;try{SFX[n](...a)}catch(e){}}
/* music: taiko + plucked "in" scale over a drone */
const SCALE=[293.66,311.13,392,440,466.16,587.33,622.25,783.99];let mNext=0,mStep=0,mNote=3,droneOn=0;
function pluck(t,f){const o=AC.createOscillator(),o2=AC.createOscillator();o.type='sawtooth';o2.type='triangle';o.frequency.value=f;o2.frequency.value=f*1.002;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.Q.value=2;lp.frequency.setValueAtTime(3200,t);lp.frequency.exponentialRampToValueAtTime(500,t+.25);
  const g=AC.createGain();env(g,t,.002,.1,.9);o.connect(lp);o2.connect(lp);lp.connect(g);g.connect(MUSG);g.connect(REV);o.start(t);o2.start(t);o.stop(t+1);o2.stop(t+1)}
function musicTick(){
  if(!AC||!SND.music)return;const spb=60/92/2;if(mNext<AC.currentTime)mNext=AC.currentTime+.05;
  const ultDuck=G.ult?.25:1,pick=document.body.classList.contains('picking')?.55:1;
  MUSG.gain.setTargetAtTime(musGain()*ultDuck*pick,AC.currentTime,.3);
  while(mNext<AC.currentTime+.15){
    const t=mNext,st=mStep%32,bar=Math.floor(mStep/16)%4;
    if([0,3,6,8,11,14].includes(st%16)){tone(t,'sine',st%16===0?90:70,38,st%16===0?.5:.3,st%16===0?.9:.55,MUSG)}
    if(st%4===2)noise(t,.05,'bandpass',3500,2500,.12,4,MUSG);
    if(st%16===12&&bar===3)for(let k=0;k<3;k++)tone(t+k*spb/3,'sine',110,40,.18,.4,MUSG);
    if(st%2===0&&Math.random()<(st%8===0?.9:.45)){mNote=Math.max(0,Math.min(SCALE.length-1,mNote+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]));
      const f=SCALE[mNote]*(bar===2?1:1);pluck(t,f)}
    if(st===0&&bar===0){tone(t,'sine',73.42,73.42,spb*30,.12,MUSG,1,1.2);tone(t,'sine',110,110,spb*30,.06,MUSG,1,1.4)}
    mNext+=spb;mStep++;
  }
}
