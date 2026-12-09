/* ศึกสติ๊กแมน · run: เส้นทางนักดาบ (โหมดหลัก, docs/design.md section 2)
   เลือกนักดาบหนึ่งตัว ไล่สู้ 12 ด่าน ศัตรูสุ่มไม่ซ้ำในรอบ บอสทุก 4 ด่าน (4, 8, 12) แพ้แล้วจบรอบ ผู้เล่นดูอย่างเดียว
   ชนะแล้วเลือก 1 จาก 3 (ได้อย่างหนึ่ง แลกอีกอย่าง) สะสมทั้งรอบ ศัตรูได้ตัวเลือกน้อยกว่าผู้เล่น 1 อัน บอสได้มากกว่า 1 อันและเลือด +30%
   ค่าที่เลือกไปอยู่ใน f.mods ซึ่งเอนจินอ่าน (combat/core/physics) ตัวในโหมดอื่นไม่มี f.mods ผลจึงเหมือนเดิมทุกแมตช์
   ยังไม่มี: เงิน ปลดล็อก เซฟระหว่างรอบ */
let RUN=null;
const RUN_N=12,RUN_BOSS=4;
// the stage 1 foe is a little weaker so the player nearly always gets past it (ผู้ใช้ 9 ธ.ค.): its damage × hit, damage it takes × taken
const RUN_EASY={hit:.7,taken:1.4}; // measured: stage 1 won 99.3% of 1000 runs (55% without it)
const runBoss=i=>(i+1)%RUN_BOSS===0; // i = stage index from 0: stages 4, 8 and 12 are bosses
function runRecords(){try{return JSON.parse(localStorage.getItem('sd-run')||'{}')}catch(e){return{}}}
function runSave(n,clear){const r=runRecords(),k=ROSTER[RUN.hero].name,o=r[k]||{best:0,clears:0};o.best=Math.max(o.best,n);if(clear)o.clears++;r[k]=o;try{localStorage.setItem('sd-run',JSON.stringify(r))}catch(e){}return o}
function runStart(hero){RUN={hero,queue:shuffle(ROSTER.map((_,i)=>i).filter(i=>i!==hero)).slice(0,RUN_N),idx:0,picks:[],offer:null,sel:null}} // stage 1 starts after the starting card (renderRoute, runPicked)
/* ---------- ตัวเลือก: [ชื่อ, หายาก, ใช้เวท, ได้, เสีย, ผลต่อค่า] (docs/design.md: ชุดเริ่มต้น 23 แบบ ไม่ใช้ความเร็วเดิน) ---------- */
const RUN_OPTS=[
  ['คมดาบเหี้ยม',0,0,'ดาเมจฟัน +10%','เลือดสูงสุด −5',m=>{m.cut*=1.1;m.hpB-=5}],
  ['กายเหล็ก',0,0,'เลือดสูงสุด +10','ดาเมจฟัน −4%',m=>{m.hpB+=10;m.cut*=.96}],
  ['มือไว',0,0,'ความถี่ออกดาบ +8%','โอกาสปัด −3%',m=>{m.rate*=1.08;m.parry-=.03}],
  ['ตาเหยี่ยว',0,0,'โอกาสคริ +4%','ดาเมจฟัน −3%',m=>{m.critP+=.04;m.cut*=.97}],
  ['ฟันลึก',0,0,'ดาเมจคริ +15%','โอกาสคริ −2%',m=>{m.critD*=1.15;m.critP-=.02}],
  ['ใจนิ่ง',0,0,'โอกาสปัด +5%','โอกาสคริ −2%',m=>{m.parry+=.05;m.critP-=.02}],
  ['ตัวเบา',0,0,'โอกาสหลบ +5%','เลือดสูงสุด −4',m=>{m.dodge+=.05;m.hpB-=4}],
  ['หนังหนา',0,0,'ดาเมจที่โดน −6%','ความถี่ออกดาบ −4%',m=>{m.taken*=.94;m.rate*=.96}],
  ['ดาบกระหายเลือด',0,0,'ดูดเลือด 3% ของดาเมจฟัน','เลือดสูงสุด −5',m=>{m.steal+=.03;m.hpB-=5}],
  ['ลมหายใจเวท',0,1,'มานาที่ได้ +10%','ดาเมจฟัน −4%',m=>{m.mana*=1.1;m.cut*=.96}],
  ['คาถาแหลม',0,1,'ดาเมจสกิล +10%','มานาที่ได้ −5%',m=>{m.skill*=1.1;m.mana*=.95}],
  ['สมาธิเร็ว',0,1,'คูลดาวน์อัลติ −8%','เลือดสูงสุด −4',m=>{m.ultCd*=.92;m.hpB-=4}],
  ['ปลดปล่อยเต็มแรง',0,1,'ดาเมจอัลติ +10%','คูลดาวน์อัลติ +5%',m=>{m.ult*=1.1;m.ultCd*=1.05}],
  ['เวทสมดุล',0,1,'ดาเมจสกิลและอัลติ +6%','ดาเมจฟัน −4%',m=>{m.skill*=1.06;m.ult*=1.06;m.cut*=.96}],
  ['พร้อมรบ',0,1,'เริ่มแต่ละยกด้วยมานา +15','เลือดสูงสุด −5',m=>{m.mana0+=15;m.hpB-=5}],
  ['ดาบโลหิต',1,0,'ดาเมจฟัน +25%','เลือดสูงสุด −12',m=>{m.cut*=1.25;m.hpB-=12}],
  ['ป้อมปราการ',1,0,'เลือดสูงสุด +25','ความถี่ออกดาบ −10%',m=>{m.hpB+=25;m.rate*=.9}],
  ['นักฆ่า',1,0,'โอกาสคริ +10%','โอกาสปัด −6%',m=>{m.critP+=.1;m.parry-=.06}],
  ['พายุดาบ',1,0,'ความถี่ออกดาบ +18%','เลือดสูงสุด −10',m=>{m.rate*=1.18;m.hpB-=10}],
  ['เกราะศิลา',1,0,'ดาเมจที่โดน −15%','ดาเมจฟัน −8%',m=>{m.taken*=.85;m.cut*=.92}],
  ['เดิมพันชีวิต',1,0,'ดาเมจทุกแบบ +20%','ดาเมจที่โดน +10%',m=>{m.all*=1.2;m.taken*=1.1}],
  ['ไม้ตายต่อเนื่อง',1,1,'คูลดาวน์อัลติ −20%','ดาเมจสกิล −10%',m=>{m.ultCd*=.8;m.skill*=.9}],
  ['ธารมานา',1,1,'มานาที่ได้ +25%','ดาเมจอัลติ −12%',m=>{m.mana*=1.25;m.ult*=.88}],
];
const RUN_RARE=.2; // a card comes up rare about 1 time in 5
const runMagic=id=>KITS[ROSTER[id].ult].magic!==false;
function runDraw(id,n){ // n different options for this fighter (no magic ones for a fighter without magic)
  const ok=RUN_OPTS.map((_,i)=>i).filter(i=>runMagic(id)||!RUN_OPTS[i][2]),out=[];
  while(out.length<n){const rare=Math.random()<RUN_RARE,pool=ok.filter(i=>!!RUN_OPTS[i][1]===rare&&!out.includes(i)),p=pool.length?pool:ok.filter(i=>!out.includes(i));if(!p.length)break;out.push(p[RI(0,p.length-1)])}
  return out}
// every pick folded into one set of numbers, with the caps from the design: crit ≤ 50%, parry and dodge +30% at most each,
// damage taken cut by half at most, ultimate cooldown no shorter than 40%. Max HP works as how much of each wound is felt.
function runMods(list,boss,easy){
  const m={cut:1,hpB:0,rate:1,critP:0,critD:1,parry:0,dodge:0,taken:1,steal:0,mana:1,skill:1,ult:1,ultCd:1,mana0:0,all:1};
  list.forEach(i=>RUN_OPTS[i][5](m));
  m.parry=Math.min(m.parry,.3);m.dodge=Math.min(m.dodge,.3);m.taken=Math.max(m.taken,.5);m.ultCd=Math.max(m.ultCd,.4);
  m.critP=Math.max(0,Math.min(.5,.12+m.critP));m.cut*=m.all;m.skill*=m.all;m.ult*=m.all;
  m.taken*=100/Math.max(50,100+m.hpB)/(boss?1.3:1);if(easy){m.cut*=RUN_EASY.hit;m.skill*=RUN_EASY.hit;m.ult*=RUN_EASY.hit;m.taken*=RUN_EASY.taken}m.mana0=Math.min(m.mana0,60);return m}
function runArm(f,list,boss,easy){const m=runMods(list,boss,easy);f.mods=m;f.agg=Math.min(.95,f.agg*m.rate);f.pb=Math.max(0,Math.min(.9,f.pb+m.parry));f.agi=Math.max(0,Math.min(.6,f.agi+m.dodge));if(m.mana0)f.en=m.mana0}
// a stage: the hero with every pick so far; the foe with one pick fewer, a boss with one more and +30% life
function runStage(){const i=RUN.idx,boss=runBoss(i),foe=RUN.queue[i],np=RUN.picks.length;
  if(!RUN.foe||RUN.foe.i!==i)RUN.foe={i,picks:runDraw(foe,boss?np+1:Math.max(0,np-1))};
  picks=[RUN.hero,foe];newMatch();runArm(F[0],RUN.picks,false);runArm(F[1],RUN.foe.picks,boss,i===0);RUN.offer=null;RUN.sel=null}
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
/* หน้าระหว่างด่าน: VICTORY, แถบ 12 ด่าน (ผ่านแล้วสีทอง ด่านถัดไปมีวง บอสใหญ่กว่าและสีแดง), เลือก 1 จาก 3, ศัตรูด่านถัดไป */
function renderRoute(){
  if(!RUN)return;const h=ROSTER[RUN.hero],n=ROSTER[RUN.queue[RUN.idx]],boss=runBoss(RUN.idx);
  if(!RUN.offer)RUN.offer=runDraw(RUN.hero,3);
  const pre=RUN.idx===0; // before stage 1: a starting card, so the first fight is not a coin toss (ผู้ใช้ 7 ธ.ค.)
  byId('rwH').textContent=pre?'READY':'VICTORY';byId('rwSub').textContent=pre?'การ์ดเริ่มต้น ก่อนลงสนามด่านแรก':`ชนะด่าน ${RUN.idx} จาก ${RUN_N}`;
  const dots=byId('rwDots');dots.setAttribute('aria-label',`ความคืบหน้า ผ่านแล้ว ${RUN.idx} จาก ${RUN_N} ด่าน`);
  dots.innerHTML=Array.from({length:RUN_N},(_,i)=>`<span class="${[i<RUN.idx?'done':'',i===RUN.idx?'next':'',runBoss(i)?'boss':''].join(' ').trim()}"></span>`).join('');
  byId('rwCards').innerHTML=RUN.offer.map((i,k)=>{const [t,rare,,gain,cost]=RUN_OPTS[i],on=RUN.sel===k;
    return `<button class="rwCard${rare?' rare':''}${on?' on':''}" data-opt="${k}" aria-pressed="${on}"><span class="rr">${rare?'หายาก':'ธรรมดา'}</span><b>${t}</b><span class="g">▲ ${gain}</span><span class="c">▼ ${cost}</span></button>`}).join('');
  byId('rwNext').innerHTML=`ด่าน ${RUN.idx+1}${boss?' · <span class="bossTag">บอส</span>':''} · <b style="color:${n.col}">${n.name}</b> <span>${n.style}</span>`;
  byId('rwHero').innerHTML=`<b style="color:${h.col}">${h.name}</b> สะสมแล้ว ${RUN.picks.length} อย่าง`;
  const go=byId('rwGo');go.disabled=RUN.sel==null;go.textContent=RUN.sel==null?'เลือก 1 อย่างก่อน':`ยืนยัน · ไปด่าน ${RUN.idx+1}`;
}
function runPicked(){if(!RUN||RUN.sel==null)return false;RUN.picks.push(RUN.offer[RUN.sel]);runStage();return true}
