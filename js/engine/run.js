/* ศึกสติ๊กแมน · run: เส้นทางนักดาบ (โหมดหลัก, docs/design.md section 2)
   เลือกนักดาบหนึ่งตัว ไล่สู้ 12 ด่าน ศัตรูสุ่มไม่ซ้ำในรอบ บอสทุก 4 ด่าน (4, 8, 12) แพ้แล้วจบรอบ ผู้เล่นดูอย่างเดียว
   ขั้นนี้: โครงรอบ หน้าระหว่างด่าน (แถบความคืบหน้า ศัตรูถัดไป) และสถิติต่อตัว
   ยังไม่มี: ตัวเลือก 1 จาก 3 ค่าพลังของบอส เงิน ปลดล็อก (ขั้นถัดไป) */
let RUN=null;
const RUN_N=12,RUN_BOSS=4;
const runBoss=i=>(i+1)%RUN_BOSS===0; // i = stage index from 0: stages 4, 8 and 12 are bosses
function runRecords(){try{return JSON.parse(localStorage.getItem('sd-run')||'{}')}catch(e){return{}}}
function runSave(n,clear){const r=runRecords(),k=ROSTER[RUN.hero].name,o=r[k]||{best:0,clears:0};o.best=Math.max(o.best,n);if(clear)o.clears++;r[k]=o;try{localStorage.setItem('sd-run',JSON.stringify(r))}catch(e){}return o}
function runStart(hero){RUN={hero,queue:shuffle(ROSTER.map((_,i)=>i).filter(i=>i!==hero)).slice(0,RUN_N),idx:0};picks=[hero,RUN.queue[0]];newMatch()}
const runLabel=()=>`ด่าน ${Math.min(RUN.idx+1,RUN_N)}/${RUN_N}${RUN.idx<RUN_N&&runBoss(RUN.idx)?' · บอส':''}`;
function runResult(w){
  const h=F[0],o=F[1];G.pt=0;G.msg=null;sfx('gong');
  if(w===h){RUN.idx++;
    if(RUN.idx>=RUN_N){G.phase='runend';RUN.clear=true;const rec=runSave(RUN.idx,true);
      G.win={f:h,title:'พิชิตเส้นทาง!',sub:`ล้มครบ ${RUN_N} ด่าน · พิชิตมาแล้ว ${rec.clears} ครั้ง`};
      addLog(`🏆 <b style="color:${h.col}">${h.name}</b> พิชิตเส้นทางนักดาบ! (พิชิตมาแล้ว ${rec.clears} ครั้ง)`);setReady('','เล่นอีกรอบ')}
    else{G.phase='runnext';const n=RUN.queue[RUN.idx];
      G.win={f:h,title:`ผ่านด่าน ${RUN.idx}/${RUN_N}`,sub:`ด่านต่อไป: ${ROSTER[n].name}${runBoss(RUN.idx)?' · บอส':''}`};setReady('','ไปต่อ');
      addLog(`ด่าน ${RUN.idx}/${RUN_N} — <b style="color:${h.col}">${h.name}</b> ล้ม <b style="color:${o.col}">${o.name}</b> ได้`)}
  }else{G.phase='runend';const rec=runSave(RUN.idx,false);
    G.win={f:o,title:'ผู้ชนะ',sub:`${h.name} ไปได้ ${RUN.idx} จาก ${RUN_N} ด่าน · สถิติดีสุด ${rec.best}`};
    addLog(`<b style="color:${h.col}">${h.name}</b> แพ้ให้ <b style="color:${o.col}">${o.name}</b> ที่ด่าน ${RUN.idx+1} · ไปได้ ${RUN.idx} ด่าน (สถิติดีสุด ${rec.best})`);setReady('','ลองใหม่')}
}
/* หน้าระหว่างด่าน: VICTORY, แถบ 12 ด่าน (ผ่านแล้วสีทอง ด่านถัดไปมีวง บอสใหญ่กว่าและสีแดง), ศัตรูด่านถัดไป */
function renderRoute(){
  if(!RUN)return;const h=ROSTER[RUN.hero],n=ROSTER[RUN.queue[RUN.idx]],boss=runBoss(RUN.idx);
  byId('rwSub').textContent=`ชนะด่าน ${RUN.idx} จาก ${RUN_N}`;
  const dots=byId('rwDots');dots.setAttribute('aria-label',`ความคืบหน้า ผ่านแล้ว ${RUN.idx} จาก ${RUN_N} ด่าน`);
  dots.innerHTML=Array.from({length:RUN_N},(_,i)=>`<span class="${[i<RUN.idx?'done':'',i===RUN.idx?'next':'',runBoss(i)?'boss':''].join(' ').trim()}"></span>`).join('');
  byId('rwNext').innerHTML=`<small>ด่าน ${RUN.idx+1}${boss?' · <span class="bossTag">บอส</span>':''}</small><b style="color:${n.col}">${n.name}</b><span>${n.style}</span>`;
  byId('rwHero').innerHTML=`<b style="color:${h.col}">${h.name}</b> ชนะมาแล้ว ${RUN.idx} ด่าน`;
  byId('rwGo').textContent=`ไปด่าน ${RUN.idx+1}`;
}
