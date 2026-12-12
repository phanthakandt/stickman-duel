/* ศึกสติ๊กแมน · ui: หน้าจอทั้งหมดรอบสนาม ตาม docs/mockup/ (หน้าแรก เลือกนักดาบ/เตรียมแข่ง ต่อสู้ เมนูหยุด ตั้งค่า ตารางทัวร์นาเมนต์)
   ไอคอนและคำอธิบายสกิล ระดับเสียง เต็มจอ การอัดคลิป และ game loop — ไม่มีตรรกะการต่อสู้ในไฟล์นี้ */
const byId=id=>document.getElementById(id);
/* ---------- screens: exactly one is shown at a time ---------- */
const SCRS=['home','sel','fight','set','bk','rw'];
let SCR='home',setFrom='home';
function showScr(k){
  closeSk();SCR=k;SCRS.forEach(s=>{byId(s).hidden=s!==k});
  selecting=k==='home'||k==='sel'||k==='rw'||k==='set'&&setFrom==='home'; // while true the loop only animates the portraits (the arena holds still behind the route screen)
  document.body.classList.toggle('picking',selecting); // the music plays softer away from the arena
  syncAct();
}
const focusIn=el=>{if(el)try{el.focus({preventScroll:true})}catch(e){}};
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>goBack(b.closest('.scr').id)));
function goBack(k){
  if(k==='sel')openHome();
  else if(k==='set'){if(setFrom==='fight'){showScr('fight');focusIn(byId('pmGo'))}else{openHome();focusIn(byId('toSet'))}}
  else if(k==='bk'){showScr('fight');focusIn(byId('tnView'))}
}
/* the winner-guess cards were removed from the game; the engine still calls these when a match starts and ends */
function renderCards(){}
function betLine(){}

/* ---------- หน้าแรก ---------- */
const MODE_NAME={path:'เส้นทางนักดาบ',duel:'ดวลอิสระ',gauntlet:'ไล่ล้มทุกตัว',tourney:'ทัวร์นาเมนต์'};
let MODE='duel';try{const m=localStorage.getItem('sd-mode');if(m==='path'||m==='gauntlet'||m==='tourney')MODE=m}catch(e){}
const modeBtns=[...document.querySelectorAll('[data-mode]')];
modeBtns.forEach(b=>b.addEventListener('click',()=>{MODE=b.dataset.mode;try{localStorage.setItem('sd-mode',MODE)}catch(e){}openSelect()}));
function openHome(){
  recStop();closePause(true);showScr('home');
  focusIn(modeBtns.find(b=>b.dataset.mode===MODE)); // the mode played last time is the one already in hand
}
byId('toSet').addEventListener('click',()=>openSettings('home'));
if(calm)try{document.querySelector('.hero').pauseAnimations()}catch(e){} // the swaying hat and fluttering headband hold still for reduced motion

/* ---------- เลือกนักดาบ / เตรียมแข่ง (ตามโหมด) ---------- */
const LABELS=[['agg','ความดุดัน','บุก',.4,.85],['pb','การป้องกัน','กัน',.15,.55],['agi','การหลบหลีก','หลบ',.05,.3],['spd','ความเร็ว','เร็ว',2.1,3.2],['pow','พลังโจมตี','แรง',.9,1.2]];
const pct=(f,k,a,b)=>Math.min(100,Math.round(15+80*(f[k]-a)/(b-a)));
const sel=byId('sel'),rosterEl=byId('roster'),infoCv=byId('infoCv');
infoCv.width=104*dpr;infoCv.height=130*dpr;
const pfs=ROSTER.map((r,i)=>Object.assign({},r,{id:i,x:0,y:GY,s:1,st:'idle',t:0,p:null}));
let pcs=[],infoI=0,tnHint='';
const oneHero=()=>MODE==='gauntlet'||MODE==='path'; // modes with a single hero: a tap swaps the hero, there is no second slot
const picked=i=>MODE==='tourney'?TNP.includes(i):oneHero()?picks[0]===i:picks.includes(i);
/* skill descriptions: a popup next to the skill's row */
const MANA_TXT=['สกิล 1 · ใช้มานา 1 ช่อง','สกิล 2 · ใช้มานา 2 ช่อง','ท่าไม้ตาย · มานาเต็มและ HP ต่ำกว่า 40% · คูลดาวน์ 40 วิ'];
const skpop=document.createElement('div');skpop.id='skpop';skpop.hidden=true;skpop.setAttribute('role','dialog');skpop.setAttribute('aria-live','polite');
let skOpen=null;
function closeSk(){skpop.hidden=true;if(skOpen){skOpen.classList.remove('open');skOpen.setAttribute('aria-expanded','false')}skOpen=null}
function openSk(el){
  if(skOpen===el){closeSk();return}closeSk();if(!skpop.parentNode)document.body.appendChild(skpop);
  const [kit,k]=el.dataset.sk.split(':'),r=ROSTER.find(x=>x.ult===kit),[nm,tx]=SKTXT[kit][+k];
  skpop.style.setProperty('--c',r.col);skpop.innerHTML=`<b>${nm}</b><small>${r.name} · ${KITS[r.ult].skNote||MANA_TXT[+k]}</small><p>${tx}</p>`;
  skpop.hidden=false;skOpen=el;el.classList.add('open');el.setAttribute('aria-expanded','true');
  const eb=el.getBoundingClientRect(),pw=skpop.offsetWidth,ph=skpop.offsetHeight,vw=innerWidth,vh=innerHeight;
  let left=eb.left-pw-12,top=Math.max(8,Math.min(vh-ph-8,eb.top+eb.height/2-ph/2)); // beside the side panel, over the roster
  if(left<8){left=Math.max(8,Math.min(vw-pw-8,eb.left+eb.width/2-pw/2));top=eb.bottom+8;if(top+ph>vh-8)top=Math.max(8,eb.top-ph-8)}
  skpop.style.left=left+'px';skpop.style.top=top+'px';
}
function renderInfo(){
  const r=ROSTER[infoI],kit=KITS[r.ult];
  byId('infoN').textContent=r.name;byId('infoN').style.color=r.col;byId('infoS').textContent=`${r.style} · ${r.desc}`;
  byId('infoSk').innerHTML=[0,1,2].map(k=>`<button class="skr" data-sk="${r.ult}:${k}" style="--c:${r.col}" aria-expanded="false"><span>${kit.skLabels?kit.skLabels[k]:k===2?'ท่าไม้ตาย':'สกิล '+(k+1)}</span>${SKTXT[r.ult][k][0]}</button>`).join('');
  byId('infoMs').innerHTML=LABELS.map(([k,full,s,a,b])=>`<span title="${full}">${s}</span><span class="meter" role="img" aria-label="${full} ${pct(r,k,a,b)}%"><i style="width:${pct(r,k,a,b)}%;background:${r.col}"></i></span>`).join('');
}
function renderRoster(){
  closeSk();const pth=MODE==='path',gt=MODE==='gauntlet'||pth,tn=MODE==='tourney',st=byId('start'); // gt: one hero (gauntlet or เส้นทางนักดาบ)
  const fc=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.ch:null; // keep keyboard focus on the card just pressed
  sel.dataset.mode=MODE;byId('selSub').textContent=MODE_NAME[MODE];
  if(tn&&!TNP.length)tnFill();
  rosterEl.innerHTML=ROSTER.map((r,i)=>{let tag='';
    if(tn){const k=TNP.indexOf(i);if(k>=0)tag=`คู่ ${(k>>1)+1}`}
    else if(gt){if(picks[0]===i)tag='ตัวเอก'}
    else{const a=picks[0]===i,b=picks[1]===i;if(a||b)tag=a&&b?'ซ้าย+ขวา':a?'ซ้าย':'ขวา'}
    return `<button class="ch${tag?' pk':''}${!tn&&infoI===i?' cur':''}" data-ch="${i}" style="--c:${r.col}" aria-pressed="${!!tag}"><canvas width="${104*dpr}" height="${130*dpr}" aria-hidden="true"></canvas><span class="n" style="color:${r.col}">${r.name}</span>${tag?`<span class="tag">${tag}</span>`:''}</button>`}).join('');
  pcs=[...rosterEl.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
  if(fc!=null)focusIn(rosterEl.querySelector(`[data-ch="${fc}"]`));
  if(tn){
    document.querySelectorAll('[data-tns]').forEach(b=>b.classList.toggle('on',+b.dataset.tns===TNS));
    st.textContent='เริ่มทัวร์นาเมนต์';st.disabled=TNP.length!==TNS;byId('rnd').textContent='สุ่มจับคู่';
    const order=TNP.slice();while(order.length<TNS)order.push(null);
    byId('tnPrev').innerHTML=bracketSVG(tnRounds(order),null);
    byId('hint').textContent=tnHint||`เลือกผู้เข้าแข่งแล้ว ${TNP.length}/${TNS} คน · แตะนักดาบเพื่อเพิ่มหรือเอาออก · กด "สุ่มจับคู่" เพื่อสุ่มว่าใครเจอใคร`;tnHint='';
    return;
  }
  st.disabled=false;st.textContent='ขึ้นสังเวียน';byId('rnd').textContent=gt?'สุ่มตัวเอก':'สุ่มคู่ชก';
  byId('s0l').textContent=gt?'ตัวเอก':'ฝั่งซ้าย';
  [0,1].forEach(i=>{const r=mk(i,picks[i]),el=byId('s'+i),b=document.querySelector(`[data-slot="${i}"]`);
    el.textContent=r.name;el.style.color=r.col;
    if(gt&&i===1){el.textContent=pth?`สุ่ม ${RUN_N} ด่าน`:`สุ่มทั้ง ${ROSTER.length-1} ตัว`;el.style.color='var(--mute)'}
    b.disabled=gt&&i===1;b.classList.toggle('act',gt?i===0:slot===i);b.setAttribute('aria-pressed',String(gt?i===0:slot===i))});
  renderInfo();
  if(pth){const rec=runRecords()[ROSTER[picks[0]].name];byId('hint').textContent=`แตะเลือกนักดาบ 1 ตัว แล้วไล่สู้ ${RUN_N} ด่าน ศัตรูสุ่มไม่ซ้ำ บอสทุก ${RUN_BOSS} ด่าน ชนะ 2 ใน 3 ยก แพ้เมื่อไหร่จบรอบ`+(rec?` · สถิติดีสุด ${rec.best}/${RUN_N}${rec.clears?` · พิชิต ${rec.clears} ครั้ง`:''}`:'')}
  else if(gt){const rec=gtRecords()[ROSTER[picks[0]].name];byId('hint').textContent=`แตะเลือกตัวเอก 1 ตัว แล้วสู้กับทุกตัวที่เหลือแบบสุ่มลำดับ ชนะ 2 ใน 3 ยก แพ้เมื่อไรจบ ล้มครบคือเคลียร์`+(rec?` · สถิติ ${ROSTER[picks[0]].name}: ดีสุด ${rec.best} ตัว, เคลียร์ ${rec.clears} ครั้ง`:'')}
  else byId('hint').textContent=`แตะนักดาบเพื่อวางไว้ฝั่ง${slot?'ขวา':'ซ้าย'} · เลือกตัวเดียวกันทั้งสองฝั่งก็ได้ (ร่างแฝดจะเปลี่ยนสี)`;
}
function drawPortrait(c,f){
  ctx=c;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);
  const sc=c.canvas.height/285;c.setTransform(sc,0,0,sc,0,0);const cw=c.canvas.width/sc;
  const g=c.createRadialGradient(cw/2,175,10,cw/2,175,140);g.addColorStop(0,f.col+'44');g.addColorStop(1,f.col+'00');c.fillStyle=g;c.fillRect(0,0,cw,285);
  c.setTransform(sc,0,0,sc,0,(272-GY)*sc);f.x=cw/2;
  drawFighter(f);
}
const infoCtx=infoCv.getContext('2d');
function drawPortraits(){
  pcs.forEach((c,i)=>{const f=pfs[i];f.st=picked(i)?'win':'idle';drawPortrait(c,f)});
  if(MODE!=='tourney')drawPortrait(infoCtx,pfs[infoI]);
  ctx=mainCtx;
}
function openSelect(){
  recStop();closePause(true);slot=0;infoI=picks[0];showScr('sel');renderRoster();
}
function startMatch(){
  if(MODE==='tourney'&&TNP.length!==TNS)return;
  GT=null;TN=null;RUN=null;document.body.classList.remove('gt','tn');showScr('fight');
  if(MODE==='path'){runBegin(picks[0]);return}if(MODE==='gauntlet')gtStart(picks[0]);else if(MODE==='tourney')tnStart();else newMatch();
  syncAct();focusIn(byId('go'));
}
rosterEl.addEventListener('click',e=>{
  const b=e.target.closest('[data-ch]');if(!b)return;const i=+b.dataset.ch;
  if(MODE==='tourney'){const k=TNP.indexOf(i);if(k>=0)TNP.splice(k,1);else if(TNP.length<TNS)TNP.push(i);else tnHint=`ครบ ${TNS} คนแล้ว แตะคนที่เลือกไว้เพื่อเอาออกก่อน`;renderRoster();return}
  infoI=i;
  if(oneHero()){picks[0]=i;renderRoster();return}
  picks[slot]=i;slot=1-slot;renderRoster();
});
byId('info').addEventListener('click',e=>{const sk=e.target.closest('[data-sk]');if(sk)openSk(sk)});
addEventListener('resize',()=>{if(skOpen)closeSk()});
document.addEventListener('pointerdown',e=>{if(skOpen&&!e.target.closest('#skpop')&&!e.target.closest('[data-sk]'))closeSk()});
document.querySelectorAll('[data-slot]').forEach(b=>b.addEventListener('click',()=>{slot=+b.dataset.slot;infoI=picks[slot];renderRoster()}));
byId('tnRnd').addEventListener('click',()=>{TNP=[];tnFill();renderRoster()});
document.querySelectorAll('[data-tns]').forEach(b=>b.addEventListener('click',()=>{TNS=+b.dataset.tns;try{localStorage.setItem('sd-tns',TNS)}catch(e){}tnFill();renderRoster()}));
byId('rnd').addEventListener('click',()=>{if(MODE==='tourney'){shuffle(TNP);renderRoster();return}
  const a=RI(0,ROSTER.length-1);let b=RI(0,ROSTER.length-2);if(b>=a)b++;picks=oneHero()?[a,picks[1]]:[a,b];infoI=a;renderRoster();
});
byId('start').addEventListener('click',startMatch);
const hpBtns=[...document.querySelectorAll('[data-hpm]')];
const showHpm=()=>hpBtns.forEach(b=>{const on=+b.dataset.hpm===HPM;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});showHpm();
hpBtns.forEach(b=>b.addEventListener('click',()=>{HPM=+b.dataset.hpm;try{localStorage.setItem('sd-hpm2',HPM)}catch(e){}showHpm()}));

/* ---------- ต่อสู้: ปุ่มเริ่มสู้ / จบแมตช์ บนสนาม ไอคอนอัดคลิปและหยุดมุมขวาล่าง ---------- */
const actEl=byId('act'),readyMsg=byId('readyMsg'),goBtn=byId('go'),newBtn=byId('new'),tnViewBtn=byId('tnView');
const END=['over','gtend','gtnext','tnnext','tnend','runnext','runend'];
function setReady(t,b){readyMsg.textContent=t;goBtn.textContent=b;byId('bkGo').textContent=b}
function syncAct(){ // the start / next-match buttons show only while the arena waits for the player
  const ph=G.phase,end=END.includes(ph),show=SCR==='fight'&&(ph==='ready'||end)&&byId('pm').hidden;
  if(actEl.hidden===show){actEl.hidden=!show;if(show&&(document.activeElement===document.body||document.activeElement===byId('pause')))focusIn(goBtn)}
  if(show){actEl.classList.toggle('ready',!end);newBtn.hidden=!end;tnViewBtn.hidden=!(end&&G.tn&&TN)}
  syncMods();
}
function goPress(){if(G.phase==='gtend'&&GT){gtStart(GT.hero);return}
  if(G.phase==='runend'&&RUN){runBegin(RUN.hero);return}
  if(G.phase==='runnext'&&RUN){renderRoute();showScr('rw');focusIn(byId('rwGo'));return} // between stages: the route screen, then the next stage
  if(G.phase==='tnend'){openSelect();return} // จัดทัวร์ใหม่: back to the draw
  if(G.phase==='tnnext'&&TN){const M=tnCur();picks=[M.a,M.b];newMatch();renderBracket();return}
  if(G.phase==='over'){newMatch();return} // สู้ต่อ: set up the next match, then wait for เริ่มสู้
  if(G.phase==='gtnext'&&GT){picks=[GT.hero,GT.queue[GT.idx]];newMatch();return}
  if(G.phase!=='ready')return;if(REC&&REC.armed)recStart();G.phase='intro';G.pt=0;G.locked=true;if(paused)closePause()}
goBtn.addEventListener('click',goPress);
/* ---------- การ์ดที่เลือก (เส้นทางนักดาบ): the hero's picks, the same card twice shown once with ×2; the fight waits while it is open ---------- */
let mdKey='',tipAt=null,tipT=0; // the card tooltip shows only on a tap/click (ผู้ใช้ 9 ธ.ค.), never on hover
const runPicksOf=k=>!(G.run&&RUN)?[]:k?(RUN.foe?RUN.foe.picks:[]):RUN.picks; // k 0 = the player, 1 = this stage's foe
const countPicks=l=>{const n=new Map();l.forEach(i=>n.set(i,(n.get(i)||0)+1));return n}; // same card twice → one icon with ×2
const runItemsOf=k=>!(G.run&&RUN)?[]:k?(RUN.foe&&RUN.foe.items||[]):RUN.items; // k 1 = this stage's foe
function syncMods(){const L=[runPicksOf(0),runPicksOf(1)],key=L.map(l=>l.join(',')).join('|')+(G.run&&RUN?'':'-')+picks.join()+'|'+runItemsOf(0).join()+'|'+runItemsOf(1).join();if(key===mdKey)return;mdKey=key;hideTip();
  F.forEach((f,k)=>{const b=byId('hb'+k);b.style.setProperty('--c',f.col);b.style.setProperty('--d',f.dark)});
  L.forEach((l,k)=>{const el=byId('md'+k),ib=byId('it'+k),it=runItemsOf(k);el.hidden=!l.length;ib.hidden=!it.length;
    el.innerHTML=[...countPicks(l)].map(([i,c])=>{const [t,rare]=RUN_OPTS[i];
      return `<button class="${rare?'rare':''}" data-k="${k}" data-i="${i}" data-c="${c}" aria-label="${t}${c>1?` ×${c}`:''}" title="${t}">${runIcon(i)}${c>1?`<b>${c}</b>`:''}</button>`}).join('');
    ib.innerHTML=it.map(key=>{const [,nm]=runItem(key);return `<button class="item" data-k="${k}" data-item="${key}" aria-label="ไอเทม ${nm}" title="${nm}">${runItemIcon(key)}</button>`}).join('')})}
const mtip=byId('mtip');let mdOp=1;
function fadeMods(){const op=G.ult?0:Math.max(0,1-Math.min(1,(G.dark||0)*1.5)),q=Math.round(op*50)/50; // same fade as the HUD drawn in the canvas
  if(q===mdOp)return;mdOp=q;for(const el of [byId('md0'),byId('md1'),byId('it0'),byId('it1'),byId('hb0'),byId('hb1')]){el.style.opacity=q;el.style.visibility=q<.05?'hidden':''}if(q<.9&&tipAt)hideTip()}
function hideTip(){if(tipAt)tipAt.classList.remove('on','hon');tipAt=null;mtip.hidden=true;clearTimeout(tipT)}
function showTip(b){if(b.dataset.item){const [,nm,pr,ds]=runItem(b.dataset.item);hideTip();tipAt=b;b.classList.add('on');mtip.className='item';
    mtip.innerHTML=`<b>${nm}<small>ไอเทม · ขายได้ ${runSellPrice(b.dataset.item)} ทอง</small></b><span class="g">▲ ${ds}</span>`;placeTip(b,5000);return}
  const i=+b.dataset.i,c=+b.dataset.c,[t,rare,,gain,cost]=RUN_OPTS[i];hideTip();tipAt=b;b.classList.add('on');
  const lines=c>1?runNet(i,c).sort((a,b)=>b[1]-a[1]).map(([s,good])=>`<span class="${good?'g':'c'}">${good?'▲':'▼'} ${s}</span>`).join(''):`<span class="g">▲ ${gain}</span>${cost?`<span class="c">▼ ${cost}</span>`:''}`;
  mtip.className=rare?'rare':'';
  mtip.innerHTML=`<b>${t}<small>${rare?'หายาก':'ธรรมดา'}${c>1?` · ${c} ใบ`:''}</small></b>${lines}${c>1?'<span class="n">รวมผลของทั้ง '+c+' ใบแล้ว</span>':''}`;
  placeTip(b,5000)}
function placeTip(b,ms){mtip.hidden=false;const A=b.closest('.arena').getBoundingClientRect(),B=b.getBoundingClientRect(),w=mtip.offsetWidth,h=mtip.offsetHeight;
  if(b.closest('.items')){const r=b.closest('#it1'),x=r?B.left-A.left-w-8:B.right-A.left+8; // the item columns at the screen's edges: the tip beside the item
    mtip.style.left=Math.max(6,Math.min(A.width-w-6,x))+'px';mtip.style.top=Math.max(6,Math.min(A.height-h-6,B.top-A.top+B.height/2-h/2))+'px';tipT=setTimeout(hideTip,ms);return}
  const x=Math.max(6,Math.min(A.width-w-6,B.left-A.left+B.width/2-w/2));mtip.style.left=x+'px';mtip.style.top=(B.bottom-A.top+8)+'px';
  tipT=setTimeout(hideTip,ms)}
// the hilt: a fighter's basic stats, base and with the cards (เส้นทางนักดาบ; elsewhere the base only)
function showStats(k,b){hideTip();tipAt=b;b.classList.add('hon');const f=F[k],run=G.run&&RUN,l=runPicksOf(k),fi=run&&k&&RUN.foe?RUN.foe.i:-1;
  const {rows,notes}=runStats(picks[k],l,fi>=0&&runBoss(fi),fi>=0?runAdj(fi):null,runItemsOf(k)),fmt=(v,u)=>(Math.round(v*10)/10).toFixed(u===' วิ'&&v%1?1:0)+u;
  const body=rows.map(([lb,a,t,u,low])=>{const d=Math.round((t-a)*10)/10,cls=!d?'z':(low?d<0:d>0)?'up':'dn';
    return `<tr><td>${lb}</td><td>${fmt(a,u)}</td>${run?`<td class="${cls}">${d?(d>0?'+':'−')+fmt(Math.abs(d),u):'—'}</td><td class="t">${fmt(t,u)}</td>`:''}</tr>`}).join('');
  mtip.className='st';mtip.innerHTML=`<b style="color:${f.col}">${f.name}<small>${k?'ศัตรู':'ผู้เล่น'}${run?` · การ์ด ${l.length} ใบ${runItemsOf(k).length?` · ไอเทม ${runItemsOf(k).length}`:''}`:''}</small></b><table><tr><th>ค่าพลัง</th><th>พื้นฐาน</th>${run?'<th>อัปเกรด</th><th>รวม</th>':''}</tr>${body}</table>${notes.map(n=>`<span class="n">${n}</span>`).join('')}`;
  placeTip(b,8000)}
[0,1].forEach(k=>byId('hb'+k).addEventListener('click',e=>{e.stopPropagation();const b=e.currentTarget;if(tipAt===b)hideTip();else showStats(k,b)}));
['md0','md1','it0','it1'].forEach(id=>{const el=byId(id);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-i],[data-item]');if(!b)return;e.stopPropagation();if(tipAt===b)hideTip();else showTip(b)});});
document.addEventListener('click',()=>{if(tipAt)hideTip()});
/* ---------- เส้นทางนักดาบ: หน้าระหว่างด่าน ---------- */
byId('rwGo').addEventListener('click',()=>{if(!runPicked())return;showScr('fight');focusIn(goBtn)});
byId('rwShop').addEventListener('click',e=>{if(!RUN)return;if(e.target.closest('.rwPop')&&!e.target.closest('[data-sellok],[data-close]'))return; // a tap on the item's details keeps them open
  const b=e.target.closest('[data-shop],[data-sell],[data-sellok],[data-close]');if(!b){RUN.sellArm=null;renderRoute();return}
  if(b.dataset.shop!=null){RUN.sellArm=null;RUN.shopOpen=true;renderRoute();byId('shop').querySelector('.shIt.on')?.focus();return}
  else if(b.dataset.sellok!=null){RUN.sellArm=null;if(runSell(+b.dataset.sellok))sfx('coin')}
  else if(b.dataset.close!=null)RUN.sellArm=null;
  else{const n=+b.dataset.sell;RUN.sellArm=RUN.sellArm===n?null:n}
  renderRoute()});
const closeShop=()=>{if(!RUN||!RUN.shopOpen)return;RUN.shopOpen=false;renderRoute();byId('rwShop').querySelector('[data-shop]')?.focus()};
byId('shop').addEventListener('click',e=>{if(!RUN)return;const b=e.target.closest('[data-pick],[data-buyk],[data-sellk],[data-closeshop]');if(!b)return;
  if(b.dataset.closeshop!=null){closeShop();return}
  if(b.dataset.pick){RUN.shopSel=b.dataset.pick}
  else if(b.dataset.buyk){if(runBuy(b.dataset.buyk))sfx('coin')}
  else if(b.dataset.sellk){const n=RUN.items.indexOf(b.dataset.sellk);if(n>=0&&runSell(n))sfx('coin')}
  const keep=b.dataset.pick||b.dataset.buyk||b.dataset.sellk;renderRoute();(byId('shop').querySelector(`.shIt[data-pick="${keep}"]`)||byId('shop').querySelector('.shBuy'))?.focus()});
byId('rwCards').addEventListener('click',e=>{const b=e.target.closest('[data-opt]');if(!b||!RUN)return;RUN.sel=+b.dataset.opt;renderRoute();focusIn(byId('rwCards').querySelector(`[data-opt="${RUN.sel}"]`))});
byId('rwHome').addEventListener('click',()=>{RUN=null;openHome()});
function runBegin(hero){runStart(hero);renderRoute();showScr('rw');focusIn(byId('rwCards').querySelector('[data-opt]'))} // a run opens on the route screen: a starting card before stage 1
newBtn.addEventListener('click',openSelect);
tnViewBtn.addEventListener('click',()=>{renderBracket();showScr('bk');focusIn(byId('bkGo'))});
/* ---------- ตารางทัวร์นาเมนต์ (between matches): the one place to save the bracket as a picture ---------- */
byId('bkGo').addEventListener('click',()=>{const ph=G.phase;goPress();if(ph!=='tnend'){showScr('fight');focusIn(goBtn)}});
byId('bkSave').addEventListener('click',e=>{if(!TN)return;const done=TN.r>=TN.rounds.length;
  saveBracket(TN.rounds,`ทัวร์นาเมนต์ ${TN.size} คน`,done?`แชมป์: ${ROSTER[TN.champ].name}`:`คู่ต่อไป: ${tnLabel()}`,e.currentTarget,done?null:{r:TN.r,m:TN.m})});

/* ---------- เมนูหยุด ---------- */
let paused=false,speed=2,last=performance.now(),acc=0;
try{const v=+localStorage.getItem('sd-speed');if(v===.5||v===1||v===2)speed=v}catch(e){}
const pmEl=byId('pm'),spBtns=[...document.querySelectorAll('[data-sp]')];
const showSpeed=()=>spBtns.forEach(b=>{const on=+b.dataset.sp===speed;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});showSpeed();
spBtns.forEach(b=>b.addEventListener('click',()=>{speed=+b.dataset.sp;showSpeed()}));
function pmLine(){
  const rd=G.round?` · ยก ${G.round}`:'';
  if(G.run&&RUN)return `เส้นทางนักดาบ · ${runLabel()}${rd}`;
  if(G.gt&&GT)return `ไล่ล้มทุกตัว · ด่าน ${Math.min(GT.idx+1,GT.queue.length)} / ${GT.queue.length}${rd}`;
  if(G.tn&&TN)return `ทัวร์นาเมนต์ ${TN.size} คน`+(TN.r<TN.rounds.length?` · ${tnLabel()}`:'')+rd;
  return 'ดวลอิสระ'+rd;
}
function openPause(){
  if(SCR!=='fight'||!G.phase)return;hideTip();closeClipPause();paused=true;byId('pmSub').textContent=pmLine();showSpeed();pmEl.hidden=false;syncAct();focusIn(byId('pmGo'));
}
function closePause(quiet){if(pmEl.hidden&&!paused)return;paused=false;pmEl.hidden=true;if(!quiet){syncAct();focusIn(byId('pause'))}}
function togglePause(){pmEl.hidden?openPause():closePause()}
byId('pause').addEventListener('click',openPause);
byId('pmGo').addEventListener('click',()=>closePause());
byId('pmSet').addEventListener('click',()=>openSettings('fight'));
byId('pmSel').addEventListener('click',openSelect);
byId('pmHome').addEventListener('click',openHome);
addEventListener('keydown',e=>{
  if(e.code==='Space'&&e.target===document.body&&SCR==='fight'){e.preventDefault();togglePause();return} // the old shortcut: Space pauses
  if(e.key!=='Escape')return;
  if(skOpen){closeSk();return}
  if(!byId('clip').hidden){dropClip();return}
  if(tipAt){hideTip();return}
  if(SCR==='rw'&&RUN&&RUN.shopOpen){closeShop();return}
  if(SCR==='fight'&&!pmEl.hidden){closePause();return}
  if(SCR==='sel'||SCR==='set'||SCR==='bk')goBack(SCR);
});

/* ---------- ตั้งค่า (บันทึกอัตโนมัติ) ---------- */
function openSettings(from){setFrom=from;showScr('set');showSnd();showFs();byId('spDef').value=String(defSpeed());focusIn(document.querySelector('#set .back'))}
const defSpeed=()=>{try{const v=+localStorage.getItem('sd-speed');if(v===.5||v===1||v===2)return v}catch(e){}return 2};
byId('spDef').addEventListener('change',e=>{speed=+e.target.value;try{localStorage.setItem('sd-speed',speed)}catch(e2){}showSpeed()});
const sfxR=byId('sfxVol'),musR=byId('musVol');
function showSnd(){
  SND.on=SND.sv>0;SND.music=SND.mv>0; // on/off stay in the save, so the sound code and an older page still read it right
  sfxR.value=SND.sv;musR.value=SND.mv;byId('sfxV').textContent=SND.sv+'%';byId('musV').textContent=SND.mv+'%';
  try{localStorage.setItem('sd-snd',JSON.stringify(SND))}catch(e){}
  if(AC){SFXG.gain.value=sfxGain();MUSG.gain.value=musGain()}
}
sfxR.addEventListener('input',()=>{initAudio();SND.sv=+sfxR.value;showSnd()});
musR.addEventListener('input',()=>{initAudio();SND.mv=+musR.value;showSnd()});
showSnd();
/* เต็มจอ: the whole page; iPhone Safari has no fullscreen for pages, so the switch says so */
const fsChk=byId('fsChk'),docEl=document.documentElement,fsOK=!!(docEl.requestFullscreen||docEl.webkitRequestFullscreen);
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function showFs(){fsChk.checked=fsOn();fsChk.disabled=!fsOK;byId('fsNo').hidden=fsOK}
fsChk.addEventListener('change',()=>{
  try{if(fsChk.checked){const r=(docEl.requestFullscreen||docEl.webkitRequestFullscreen).call(docEl);if(r&&r.catch)r.catch(showFs)}
    else{const r=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(r&&r.catch)r.catch(showFs)}}catch(e){showFs()}
});
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,showFs));

/* ---------- clip recorder: records the arena with its sound until the player stops it ---------- */
const recBtn=byId('rec'),recT=byId('recT'),clipEl=byId('clip'),clipBox=byId('clipBox');
let REC=null,clipURL=null,clipPaused=false;
const recMime=(()=>{if(!window.MediaRecorder||!cv.captureStream)return null;for(const m of ['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])try{if(MediaRecorder.isTypeSupported(m))return m}catch(e){}return ''})();
if(recMime!==null)recBtn.hidden=false;
function recLabel(){
  const arm=!!(REC&&REC.armed),on=!!(REC&&!REC.armed);recBtn.classList.toggle('arm',arm);recBtn.classList.toggle('on',on);
  recBtn.setAttribute('aria-label',on?'หยุดอัดคลิป':arm?'ยกเลิกการอัด':'อัดคลิป');recT.hidden=!REC;
  if(arm)recT.textContent='พร้อมอัด · เริ่มเมื่อกดเริ่มสู้';
  else if(on){const sec=Math.floor((performance.now()-REC.t0)/1000);recT.textContent=`● ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`}
}
function recArm(){REC={armed:true};recLabel()} // armed: recording begins when เริ่มสู้ is pressed
/* the clip is recorded from a canvas of its own: each frame the game canvas, then the parts of the HUD that are HTML on top of it
   (the round sword badges at the ends of the life bars and the card icons under the names) painted in where they sit on screen.
   The record and pause buttons are left out on purpose (ผู้ใช้ 12 ธ.ค.: คลิปไม่ได้อัดทั้งจอ) */
const RECC=document.createElement('canvas'),RCX=RECC.getContext('2d'),SVGIMG=new Map();
RECC.setAttribute('aria-hidden','true');RECC.style.cssText='position:fixed;left:-100000px;top:0;width:1px;height:1px;pointer-events:none';document.body.appendChild(RECC); // in the page (some Safari versions only stream a canvas that is), but out of sight
const rrect=(x,y,w,h,r)=>{RCX.beginPath();if(RCX.roundRect)RCX.roundRect(x,y,w,h,r);else RCX.rect(x,y,w,h)};
function svgImage(svg,col,vars){ // an <svg> as an image, its CSS colours written in; the box grown to take in anything drawn outside the viewBox (the badge's long hilt)
  const vb=svg.viewBox.baseVal;let bb={x:vb.x,y:vb.y,width:vb.width,height:vb.height};try{const g=svg.getBBox();const x0=Math.min(vb.x,g.x-2),y0=Math.min(vb.y,g.y-2),x1=Math.max(vb.x+vb.width,g.x+g.width+2),y1=Math.max(vb.y+vb.height,g.y+g.height+2);bb={x:x0,y:y0,width:x1-x0,height:y1-y0}}catch(e){}
  let src=svg.outerHTML;for(const [k,v] of Object.entries(vars))src=src.split(`var(${k})`).join(v);src=src.split('currentColor').join(col);
  const key=src+bb.x+','+bb.y;let e=SVGIMG.get(key);if(e)return e;
  src=src.replace(/<svg[^>]*?viewBox="[^"]*"/,m=>m.replace(/viewBox="[^"]*"/,`viewBox="${bb.x} ${bb.y} ${bb.width} ${bb.height}"`)).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(bb.width*8)+'" height="'+Math.round(bb.height*8)+'"');
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);e={im,bb,vb:{x:vb.x,y:vb.y,width:vb.width,height:vb.height}};if(SVGIMG.size>200)SVGIMG.clear();SVGIMG.set(key,e);return e}
function recPaint(){
  if(!REC||REC.armed||!REC.mr)return;
  if(RECC.width!==cv.width||RECC.height!==cv.height){RECC.width=cv.width;RECC.height=cv.height}
  RCX.setTransform(1,0,0,1,0,0);RCX.globalAlpha=1;RCX.drawImage(cv,0,0);
  const cr=cv.getBoundingClientRect(),k=cv.width/cr.width,at=r=>[(r.left-cr.left)*k,(r.top-cr.top)*k,r.width*k,r.height*k];
  const seen=el=>el&&!el.hidden&&el.offsetParent!==null&&getComputedStyle(el).visibility!=='hidden';
  for(const id of ['hb0','hb1']){const el=byId(id);if(!seen(el))continue;const svg=el.querySelector('svg');if(!svg)continue;const cs=getComputedStyle(el);
    const e=svgImage(svg,cs.color,{'--c':cs.getPropertyValue('--c').trim()||'#fff','--d':cs.getPropertyValue('--d').trim()||'#000'});if(!e.im.complete||!e.im.naturalWidth)continue;
    const [x,y,w,h]=at(svg.getBoundingClientRect()),sx=w/e.vb.width,sy=h/e.vb.height;
    RCX.globalAlpha=+(el.style.opacity||1);RCX.drawImage(e.im,x+(e.bb.x-e.vb.x)*sx,y+(e.bb.y-e.vb.y)*sy,e.bb.width*sx,e.bb.height*sy)}
  for(const id of ['md0','md1','it0','it1']){const box=byId(id);if(!seen(box))continue;RCX.globalAlpha=+(box.style.opacity||1);
    for(const b of box.querySelectorAll('button')){const [x,y,w,h]=at(b.getBoundingClientRect()),cs=getComputedStyle(b),rr=w*.22,ring=b.classList.contains('on')?'#ffc94a':b.classList.contains('rare')?'#3fbcff':b.classList.contains('item')?'#c99a2e':'#5a4434';
      rrect(x,y,w,h,rr);RCX.fillStyle='#120a07cc';RCX.fill();RCX.lineWidth=1.5*k;RCX.strokeStyle=ring;RCX.stroke();
      const svg=b.querySelector('svg');if(svg){const e=svgImage(svg,cs.color,{});if(e.im.complete&&e.im.naturalWidth){const [ix,iy,iw,ih]=at(svg.getBoundingClientRect());RCX.drawImage(e.im,ix,iy,iw,ih)}}
      const n=b.querySelector('b');if(n&&n.textContent){const [bx,by,bw,bh]=at(n.getBoundingClientRect());rrect(bx,by,bw,bh,bh/2);RCX.fillStyle='#ffc94a';RCX.fill();
        RCX.fillStyle='#1a120c';RCX.font=`bold ${Math.round(bh*.68)}px sans-serif`;RCX.textAlign='center';RCX.textBaseline='middle';RCX.fillText(n.textContent,bx+bw/2,by+bh/2+bh*.04)}}}
  RCX.globalAlpha=1}
function recStart(){
  initAudio();RECC.width=cv.width;RECC.height=cv.height;RCX.drawImage(cv,0,0);const st=RECC.captureStream(60);let dest=null;
  if(AC&&OUT){try{dest=AC.createMediaStreamDestination();OUT.connect(dest);dest.stream.getAudioTracks().forEach(t=>st.addTrack(t))}catch(e){dest=null}}
  let mr=null;try{mr=recMime?new MediaRecorder(st,{mimeType:recMime,videoBitsPerSecond:6e6}):new MediaRecorder(st)}catch(e){try{mr=new MediaRecorder(st)}catch(e2){}}
  if(!mr){st.getTracks().forEach(t=>t.stop());REC=null;recBtn.hidden=true;recLabel();return}
  const chunks=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  mr.onstop=()=>{if(dest)try{OUT.disconnect(dest)}catch(e){}st.getTracks().forEach(t=>t.stop());const type=(mr.mimeType||recMime||'video/webm').split(';')[0];if(chunks.length)showClip(new Blob(chunks,{type}),type)};
  mr.start(500);REC={mr,t0:performance.now(),stopAt:0,iv:setInterval(recLabel,250)};recLabel();
}
function recStop(){if(!REC)return;const r=REC;REC=null;clearInterval(r.iv);clearTimeout(r.to);if(r.mr)try{r.mr.stop()}catch(e){}recLabel()}
// before a match (or between matches) the icon arms the recorder; during a fight it records straight away
recBtn.addEventListener('click',()=>REC?recStop():(G.phase==='ready'||END.includes(G.phase)?recArm():recStart()));
function closeClipPause(){if(clipPaused){clipPaused=false;if(pmEl.hidden)paused=false}}
function dropClip(){ // frees the clip from memory
  const back=clipEl.contains(document.activeElement);clipEl.hidden=true;const v=clipBox.querySelector('video');if(v){v.removeAttribute('src');v.load()}clipBox.innerHTML='';
  if(clipURL){URL.revokeObjectURL(clipURL);clipURL=null}closeClipPause();if(back)focusIn(SCR==='fight'?recBtn:null);
}
function showClip(blob,type){
  if(clipURL)URL.revokeObjectURL(clipURL);clipURL=URL.createObjectURL(blob);
  const ext=type.includes('mp4')?'mp4':'webm',d=new Date(),p=n=>String(n).padStart(2,'0'),name=`stickman-duel-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.${ext}`;
  let file=null,canShare=false;try{file=new File([blob],name,{type});canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  clipBox.innerHTML=`<h2 id="clipT">คลิปพร้อมแล้ว</h2><video src="${clipURL}" controls playsinline></video><div class="acts">${canShare?'<button id="clipShare" class="gold">แชร์ / บันทึกลงรูปภาพ</button>':''}<a class="btn" href="${clipURL}" download="${name}">ดาวน์โหลดไฟล์</a><button id="clipX">ลบคลิป</button></div>`;
  clipEl.hidden=false;if(SCR==='fight'&&!paused){paused=true;clipPaused=true} // the match waits while the clip is open
  if(canShare)byId('clipShare').onclick=()=>navigator.share({files:[file]}).catch(()=>{});
  byId('clipX').onclick=dropClip;focusIn(byId('clipShare')||clipBox.querySelector('a'));
}

/* ---------- game loop ---------- */
function loop(now){
  const dt=Math.min(64,now-last);last=now;
  syncAct();
  if(selecting){G.f++;if(SCR==='sel')drawPortraits();requestAnimationFrame(loop);return}
  if(!paused){acc+=dt*speed*(G.slowT>0?.3:1);let n=0;while(acc>=FPS&&n<10){step();acc-=FPS;n++}if(n>=10)acc=0}
  render();fadeMods();recPaint();requestAnimationFrame(loop);
  if(SCR==='fight'&&G.phase==='runnext'&&RUN&&!paused)goPress(); // เส้นทางนักดาบ: a win goes straight to the card pick (ผู้ใช้ 9 ธ.ค.)
}
