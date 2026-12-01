/* ศึกสติ๊กแมน · ui: หน้าเว็บรอบสนาม ปุ่มต่างๆ หน้าเลือกตัวละคร ไอคอนและคำอธิบายสกิล เสียงเปิด/ปิด และการอัดคลิป */
/* ---------- page UI ---------- */
const LABELS=[['agg','ความดุดัน','บุก',.4,.85],['pb','การป้องกัน','กัน',.15,.55],['agi','การหลบหลีก','หลบ',.05,.3],['spd','ความเร็ว','เร็ว',2.1,3.2],['pow','พลังโจมตี','แรง',.9,1.2]];
const pct=(f,k,a,b)=>Math.min(100,Math.round(15+80*(f[k]-a)/(b-a)));
function renderCards(){
  document.getElementById('cards').innerHTML=F.map((f,i)=>`<button data-bet="${i}" class="${G.bet===i?'on':''}" ${G.locked?'disabled':''}>ทายว่า <span style="color:${G.bet===i?'inherit':f.col}">${f.name}</span> ชนะ</button>`).join('');
}
function betLine(w){
  const el=document.getElementById('bet');
  if(w)el.textContent=G.bet===null?`${w.name} คว้าชัยแมตช์นี้`:(F[G.bet]===w?`ทายถูก! ${w.name} ชนะจริง`:`ทายผิด ${w.name} เป็นฝ่ายชนะ`);
  else el.textContent=G.bet===null?(G.locked?'แมตช์นี้ไม่ได้ทายผู้ชนะ':'ทายผู้ชนะก่อนกดเริ่มสู้!'):`คุณทายว่า ${F[G.bet].name} จะชนะ`;
}
document.getElementById('cards').addEventListener('click',e=>{
  const b=e.target.closest('[data-bet]');if(!b||G.locked)return;G.bet=+b.dataset.bet;renderCards();betLine();
});
let paused=false,speed=2,last=performance.now(),acc=0;
const pb=document.getElementById('pause');
function togglePause(){paused=!paused;pb.textContent=paused?'เล่นต่อ':'หยุดชั่วคราว';pb.classList.toggle('on',paused)}
pb.addEventListener('click',togglePause);
document.querySelectorAll('[data-sp]').forEach(b=>b.addEventListener('click',()=>{
  speed=+b.dataset.sp;document.querySelectorAll('[data-sp]').forEach(x=>x.classList.toggle('on',x===b));
}));
/* ---------- character select ---------- */
const sel=document.getElementById('sel'),rosterEl=document.getElementById('roster');
let MODE='duel';try{const m=localStorage.getItem('sd-mode');if(m==='gauntlet'||m==='tourney')MODE=m}catch(e){}
const modeBtns=[...document.querySelectorAll('[data-mode]')];
modeBtns.forEach(b=>b.addEventListener('click',()=>{MODE=b.dataset.mode;try{localStorage.setItem('sd-mode',MODE)}catch(e){}slot=0;renderRoster()}));
const readyMsg=document.getElementById('readyMsg'),goBtn=document.getElementById('go');
const goBar=document.getElementById('goBar'),goMsg=document.getElementById('goMsg');
function setReady(t,b){readyMsg.textContent=t;goBtn.textContent=b;goBar.textContent=b;goMsg.textContent=t}
/* ---------- skill icons and descriptions on the select screen ---------- */
const MANA_TXT=['สกิล 1 · ใช้มานา 1 ช่อง','สกิล 2 · ใช้มานา 2 ช่อง','ท่าไม้ตาย · มานาเต็มและเลือดต่ำกว่า 40% · คูลดาวน์ 40 วิ'];
const skIcons=r=>`<span class="sks">${[0,1,2].map(k=>`<span class="sk${k===2?' u':''}" role="button" tabindex="0" data-sk="${r.ult}:${k}" style="--c:${r.col}" aria-label="${SKTXT[r.ult][k][0]}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[r.ult]}</svg></i>${KITS[r.ult].skLabels?KITS[r.ult].skLabels[k]:k===2?'ไม้ตาย':'สกิล '+(k+1)}</span>`).join('')}</span>`;
const skpop=document.createElement('div');skpop.id='skpop';skpop.hidden=true;skpop.setAttribute('role','dialog');
let skOpen=null;
function closeSk(){skpop.hidden=true;if(skOpen)skOpen.classList.remove('open');skOpen=null}
function openSk(el){
  if(skOpen===el){closeSk();return}closeSk();if(!skpop.parentNode)document.body.appendChild(skpop); // on the page itself, so the arena's rounded edge can't clip it
  const [kit,k]=el.dataset.sk.split(':'),r=ROSTER.find(x=>x.ult===kit),[nm,tx]=SKTXT[kit][+k];
  skpop.style.setProperty('--c',r.col);skpop.innerHTML=`<b>${nm}</b><small>${r.name} · ${KITS[r.ult].skNote||MANA_TXT[+k]}</small><p>${tx}</p>`;
  skpop.hidden=false;skOpen=el;el.classList.add('open');
  const eb=el.getBoundingClientRect(),pw=skpop.offsetWidth,ph=skpop.offsetHeight,vw=innerWidth,vh=innerHeight;
  let top=eb.bottom+8;if(top+ph>vh-8)top=Math.max(8,eb.top-ph-8); // no room below: open above the icon
  skpop.style.left=Math.max(8,Math.min(vw-pw-8,eb.left+eb.width/2-pw/2))+'px';skpop.style.top=top+'px';
}
const pfs=ROSTER.map((r,i)=>Object.assign({},r,{id:i,x:0,y:GY,s:1,st:'idle',t:0,p:null}));
let pcs=[];
let tnHint='';
function renderTourneySel(){ // pick who enters, draw who meets whom, and preview the bracket
  if(!TNP.length)tnFill();sel.classList.remove('gt');sel.classList.add('tn');modeBtns.forEach(b=>b.classList.toggle('on',b.dataset.mode===MODE));
  document.querySelectorAll('[data-tns]').forEach(b=>b.classList.toggle('on',+b.dataset.tns===TNS));
  const st=document.getElementById('start');st.textContent='เริ่มทัวร์นาเมนต์';st.disabled=TNP.length!==TNS;document.getElementById('rnd').textContent='สุ่มจับคู่';
  rosterEl.innerHTML=ROSTER.map((r,i)=>{const k=TNP.indexOf(i);
    return `<button class="ch ${k>=0?'p0':''}" data-ch="${i}" style="color:${k>=0?r.col:'inherit'}" aria-pressed="${k>=0}">
      ${k>=0?`<span class="tag">คู่ ${(k>>1)+1}</span>`:''}
      <canvas width="${104*dpr}" height="${130*dpr}"></canvas>
      <span style="color:var(--ink)"><span class="n" style="color:${r.col}">${r.name}</span><br><span class="d">${r.style} · ${r.desc}</span>
      <span class="ms">${LABELS.map(([kk,,s,a,b])=>`<span>${s}</span><span class="meter"><i style="width:${pct(r,kk,a,b)}%;background:${r.col}"></i></span>`).join('')}</span>${skIcons(r)}</span>
    </button>`}).join('');
  pcs=[...rosterEl.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
  const order=TNP.slice();while(order.length<TNS)order.push(null);
  document.getElementById('tnPrev').innerHTML=bracketSVG(tnRounds(order),null);
  document.getElementById('hint').textContent=(tnHint||`เลือกผู้เข้าแข่งแล้ว ${TNP.length}/${TNS} คน · แตะตัวละครเพื่อเพิ่มหรือเอาออก · กด "สุ่มจับคู่" เพื่อสุ่มว่าใครเจอใคร`);tnHint='';
}
function syncFab(){const st=document.getElementById('start'),fb=document.getElementById('startFab');if(fb){fb.textContent=st.textContent;fb.disabled=st.disabled}} // the floating copy of the start button
function renderRoster(){
  closeSk();
  if(MODE==='tourney'){renderTourneySel();return}sel.classList.remove('tn');
  const gt=MODE==='gauntlet';sel.classList.toggle('gt',gt);modeBtns.forEach(b=>b.classList.toggle('on',b.dataset.mode===MODE));
  document.getElementById('start').textContent=gt?'เริ่มสู้':'ขึ้นสังเวียน';document.getElementById('start').disabled=false;document.getElementById('rnd').textContent=gt?'สุ่มตัวเอก':'สุ่มคู่ชก';
  document.getElementById('s0l').textContent=gt?'ตัวเอก':'ฝั่งซ้าย';
  rosterEl.innerHTML=ROSTER.map((r,i)=>{
    const at=gt?(picks[0]===i?0:-1):picks.indexOf(i),both=!gt&&picks[0]===i&&picks[1]===i;
    return `<button class="ch ${at>=0?'p'+at:''}" data-ch="${i}" style="color:${at>=0?r.col:'inherit'}" aria-pressed="${at>=0}">
      ${at>=0?`<span class="tag">${gt?'ตัวเอก':both?'ซ้าย+ขวา':at?'ขวา':'ซ้าย'}</span>`:''}
      <canvas width="${104*dpr}" height="${130*dpr}"></canvas>
      <span style="color:var(--ink)"><span class="n" style="color:${r.col}">${r.name}</span><br><span class="d">${r.style} · ${r.desc}</span>
      <span class="ms">${LABELS.map(([k,,s,a,b])=>`<span>${s}</span><span class="meter"><i style="width:${pct(r,k,a,b)}%;background:${r.col}"></i></span>`).join('')}</span>${skIcons(r)}</span>
    </button>`}).join('');
  pcs=[...rosterEl.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
  [0,1].forEach(i=>{const r=mk(i,picks[i]),el=document.getElementById('s'+i);el.textContent=r.name;el.style.color=r.col;
    if(gt&&i===1){el.textContent=`สุ่มทั้ง ${ROSTER.length-1} ตัว`;el.style.color='var(--mute)'}
    document.querySelector(`[data-slot="${i}"]`).classList.toggle('act',gt?i===0:slot===i)});
  if(gt){const rec=gtRecords()[ROSTER[picks[0]].name];document.getElementById('hint').textContent=`แตะเลือกตัวเอก 1 ตัว แล้วสู้กับทุกตัวที่เหลือแบบสุ่มลำดับ ชนะ 2 ใน 3 ยก แพ้เมื่อไรจบ ล้มครบคือเคลียร์`+(rec?` · สถิติ ${ROSTER[picks[0]].name}: ดีสุด ${rec.best} ตัว, เคลียร์ ${rec.clears} ครั้ง`:'')}
  else document.getElementById('hint').textContent=`แตะตัวละครเพื่อวางไว้ฝั่ง${slot?'ขวา':'ซ้าย'} · เลือกตัวเดียวกันทั้งสองฝั่งก็ได้ (ร่างแฝดจะเปลี่ยนสี)`;
}
function drawPortraits(){
  pcs.forEach((c,i)=>{
    const f=pfs[i];f.st=picks.includes(i)?'win':'idle';
    ctx=c;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);
    const sc=c.canvas.height/285;c.setTransform(sc,0,0,sc,0,0);const cw=c.canvas.width/sc;
    const g=c.createRadialGradient(cw/2,175,10,cw/2,175,140);g.addColorStop(0,f.col+'44');g.addColorStop(1,f.col+'00');c.fillStyle=g;c.fillRect(0,0,cw,285);
    c.setTransform(sc,0,0,sc,0,(272-GY)*sc);f.x=cw/2;
    drawFighter(f);
  });
  ctx=mainCtx;
}
function openSelect(){
  recStop();selecting=true;document.body.classList.add('picking');sel.hidden=false;cv.style.display='none';if(paused)togglePause();slot=0;renderRoster();
}
const stageEl=document.querySelector('.stage'),fsBtn=document.getElementById('fs');
const fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement;
if(stageEl.requestFullscreen||stageEl.webkitRequestFullscreen)fsBtn.hidden=false;
fsBtn.addEventListener('click',()=>{try{const r=(stageEl.requestFullscreen||stageEl.webkitRequestFullscreen).call(stageEl);if(r&&r.catch)r.catch(()=>{fsBtn.hidden=true})}catch(e){fsBtn.hidden=true}});
document.getElementById('fsx').addEventListener('click',()=>{try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}});
function startMatch(){
  setTimeout(()=>{try{stageEl.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}},30);
  selecting=false;document.body.classList.remove('picking');sel.hidden=true;cv.style.display='';
  document.body.classList.remove('gt','tn');GT=null;TN=null;
  if(MODE==='gauntlet')gtStart(picks[0]);else if(MODE==='tourney'){if(TNP.length!==TNS)return;tnStart()}else newMatch()
}
rosterEl.addEventListener('click',e=>{
  const sk=e.target.closest('[data-sk]');if(sk){e.preventDefault();openSk(sk);return}closeSk();
  const b=e.target.closest('[data-ch]');if(!b)return;const i=+b.dataset.ch,o=1-slot;
  if(MODE==='gauntlet'){picks[0]=i;renderRoster();return}
  if(MODE==='tourney'){const k=TNP.indexOf(i);if(k>=0)TNP.splice(k,1);else if(TNP.length<TNS)TNP.push(i);else{tnHint=`ครบ ${TNS} คนแล้ว แตะคนที่เลือกไว้เพื่อเอาออกก่อน`}renderRoster();return}
  picks[slot]=i;slot=o;renderRoster();
});
rosterEl.addEventListener('keydown',e=>{const sk=e.target.closest('[data-sk]');if(sk&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();openSk(sk)}if(e.key==='Escape')closeSk()});
addEventListener('scroll',()=>{if(skOpen)closeSk()},{passive:true});addEventListener('resize',()=>{if(skOpen)closeSk()});
document.addEventListener('pointerdown',e=>{if(skOpen&&!e.target.closest('#skpop')&&!e.target.closest('[data-sk]'))closeSk()});
document.querySelectorAll('[data-slot]').forEach(b=>b.addEventListener('click',()=>{slot=+b.dataset.slot;renderRoster()}));
document.getElementById('tnSave').addEventListener('click',e=>{const o=TNP.slice();while(o.length<TNS)o.push(null);saveBracket(tnRounds(o),`ทัวร์นาเมนต์ ${TNS} คน`,'สายการแข่งขัน รอบแรก',e.currentTarget)});
document.getElementById('bkSave').addEventListener('click',e=>{if(!TN)return;const done=TN.r>=TN.rounds.length;
  saveBracket(TN.rounds,`ทัวร์นาเมนต์ ${TN.size} คน`,done?`แชมป์: ${ROSTER[TN.champ].name}`:`คู่ต่อไป: ${tnLabel()}`,e.currentTarget,done?null:{r:TN.r,m:TN.m})});
document.getElementById('startFab').addEventListener('click',()=>document.getElementById('start').click());
new MutationObserver(syncFab).observe(document.getElementById('start'),{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']});
document.getElementById('tnRnd').addEventListener('click',()=>{TNP=[];tnFill();renderRoster()});
document.querySelectorAll('[data-tns]').forEach(b=>b.addEventListener('click',()=>{TNS=+b.dataset.tns;try{localStorage.setItem('sd-tns',TNS)}catch(e){}tnFill();renderRoster()}));
document.getElementById('rnd').addEventListener('click',()=>{if(MODE==='tourney'){shuffle(TNP);renderRoster();return}
  const a=RI(0,ROSTER.length-1);let b=RI(0,ROSTER.length-2);if(b>=a)b++;picks=MODE==='gauntlet'?[a,picks[1]]:[a,b];renderRoster();
});
document.getElementById('start').addEventListener('click',startMatch);
const hpBtns=[...document.querySelectorAll('[data-hpm]')];
const showHpm=()=>hpBtns.forEach(b=>b.classList.toggle('on',+b.dataset.hpm===HPM));showHpm();
hpBtns.forEach(b=>b.addEventListener('click',()=>{HPM=+b.dataset.hpm;try{localStorage.setItem('sd-hpm2',HPM)}catch(e){}showHpm()}));

document.getElementById('new').addEventListener('click',openSelect);
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body&&!selecting){e.preventDefault();togglePause()}});
const sndBtn=document.getElementById('sndBtn'),musBtn=document.getElementById('musBtn');
function showSnd(){sndBtn.textContent=SND.on?'เสียงเอฟเฟกต์: เปิด':'เสียงเอฟเฟกต์: ปิด';musBtn.textContent=SND.music?'ดนตรี: เปิด':'ดนตรี: ปิด';sndBtn.classList.toggle('on',SND.on);musBtn.classList.toggle('on',SND.music);
  try{localStorage.setItem('sd-snd',JSON.stringify(SND))}catch(e){}if(AC){SFXG.gain.value=SND.on?1:0;MUSG.gain.value=SND.music?.32:0}}
sndBtn.addEventListener('click',()=>{initAudio();SND.on=!SND.on;showSnd()});musBtn.addEventListener('click',()=>{initAudio();SND.music=!SND.music;showSnd()});showSnd();
/* ---------- clip recorder: records the arena with its sound until the player stops it ---------- */
const recBtn=document.getElementById('rec'),clipEl=document.getElementById('clip');
let REC=null,clipURL=null;
const recMime=(()=>{if(!window.MediaRecorder||!cv.captureStream)return null;for(const m of ['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])try{if(MediaRecorder.isTypeSupported(m))return m}catch(e){}return ''})();
if(recMime!==null)recBtn.hidden=false;
function recLabel(){recBtn.classList.toggle('arm',!!(REC&&REC.armed));if(!REC){recBtn.textContent='● อัดคลิป';recBtn.classList.remove('on');return}
  if(REC.armed){recBtn.classList.remove('on');recBtn.textContent='● พร้อมอัด · เริ่มเมื่อกดเริ่มสู้';return}recBtn.classList.add('on');
  const sec=Math.floor((performance.now()-REC.t0)/1000);recBtn.textContent=`■ หยุดอัด ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`}
function recArm(){REC={armed:true};clipEl.hidden=true;recLabel()} // armed: recording begins when เริ่มสู้ is pressed
function recStart(){
  initAudio();const st=cv.captureStream(60);let dest=null;
  if(AC&&OUT){try{dest=AC.createMediaStreamDestination();OUT.connect(dest);dest.stream.getAudioTracks().forEach(t=>st.addTrack(t))}catch(e){dest=null}}
  let mr=null;try{mr=recMime?new MediaRecorder(st,{mimeType:recMime,videoBitsPerSecond:6e6}):new MediaRecorder(st)}catch(e){try{mr=new MediaRecorder(st)}catch(e2){}}
  if(!mr){st.getTracks().forEach(t=>t.stop());recBtn.hidden=true;return}
  const chunks=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  mr.onstop=()=>{if(dest)try{OUT.disconnect(dest)}catch(e){}st.getTracks().forEach(t=>t.stop());const type=(mr.mimeType||recMime||'video/webm').split(';')[0];if(chunks.length)showClip(new Blob(chunks,{type}),type)};
  mr.start(500);REC={mr,t0:performance.now(),stopAt:0,iv:setInterval(recLabel,250)};clipEl.hidden=true;recLabel();
}
function recStop(){if(!REC)return;const r=REC;REC=null;clearInterval(r.iv);clearTimeout(r.to);if(r.mr)try{r.mr.stop()}catch(e){}recLabel()}
recBtn.addEventListener('click',()=>REC?recStop():recArm());
function dropClip(){clipEl.hidden=true;const v=clipEl.querySelector('video');if(v){v.removeAttribute('src');v.load()}clipEl.innerHTML='';if(clipURL){URL.revokeObjectURL(clipURL);clipURL=null}} // frees the clip from memory
function showClip(blob,type){
  if(clipURL)URL.revokeObjectURL(clipURL);clipURL=URL.createObjectURL(blob);
  const ext=type.includes('mp4')?'mp4':'webm',d=new Date(),p=n=>String(n).padStart(2,'0'),name=`stickman-duel-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.${ext}`;
  let file=null,canShare=false;try{file=new File([blob],name,{type});canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  clipEl.innerHTML=`<b>คลิปพร้อมแล้ว</b><video src="${clipURL}" controls playsinline></video><div class="row2">${canShare?'<button id="clipShare" class="big">แชร์ / บันทึกลงรูปภาพ</button>':''}<a class="btn" href="${clipURL}" download="${name}">ดาวน์โหลดไฟล์</a><button id="clipX">ลบคลิป</button></div>`;
  clipEl.hidden=false;
  if(canShare)document.getElementById('clipShare').onclick=()=>navigator.share({files:[file]}).catch(()=>{});
  document.getElementById('clipX').onclick=dropClip;
  try{clipEl.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}
}
const readyEl=document.getElementById('ready');
function goPress(){if(G.phase==='gtend'&&GT){gtStart(GT.hero);return}
  if(G.phase==='tnend'){openSelect();return} // จัดทัวร์ใหม่: back to the draw
  if(G.phase==='tnnext'&&TN){const M=tnCur();picks=[M.a,M.b];newMatch();renderBracket();return}
  if(G.phase==='over'){newMatch();return} // สู้ต่อ: set up the next match, then wait for เริ่มสู้
  if(G.phase==='gtnext'&&GT){picks=[GT.hero,GT.queue[GT.idx]];newMatch();return}
  if(G.phase!=='ready')return;if(REC&&REC.armed)recStart();G.phase='intro';G.pt=0;G.locked=true;renderCards();betLine();if(paused)togglePause()}
goBtn.addEventListener('click',goPress);goBar.addEventListener('click',goPress);
function loop(now){
  const dt=Math.min(64,now-last);last=now;
  {const show=!selecting&&['ready','gtend','over','gtnext','tnnext','tnend'].includes(G.phase);readyEl.hidden=goBar.hidden=goMsg.hidden=!show}
  if(selecting){G.f++;drawPortraits();requestAnimationFrame(loop);return}
  if(!paused){acc+=dt*speed*(G.slowT>0?.3:1);let n=0;while(acc>=FPS&&n<10){step();acc-=FPS;n++}if(n>=10)acc=0}
  render();requestAnimationFrame(loop);
}
