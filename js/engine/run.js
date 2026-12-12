/* ศึกสติ๊กแมน · run: เส้นทางนักดาบ (โหมดหลัก, docs/design.md section 2)
   เลือกนักดาบหนึ่งตัว ไล่สู้ 12 ด่าน ศัตรูสุ่มไม่ซ้ำในรอบ บอสทุก 4 ด่าน (4, 8, 12) แพ้แล้วจบรอบ ผู้เล่นดูอย่างเดียว
   ชนะแล้วเลือก 1 จาก 3 (ได้อย่างหนึ่ง แลกอีกอย่าง) สะสมทั้งรอบ ศัตรูได้ตัวเลือกเท่าผู้เล่น (รวมการ์ดเริ่มต้น) บอสได้มากกว่า 1 อันและเลือด +30%
   ค่าที่เลือกไปอยู่ใน f.mods ซึ่งเอนจินอ่าน (combat/core/physics) ตัวในโหมดอื่นไม่มี f.mods ผลจึงเหมือนเดิมทุกแมตช์
   ยังไม่มี: เงิน ปลดล็อก เซฟระหว่างรอบ */
let RUN=null;
const RUN_N=12,RUN_BOSS=4;
// the stage 1 foe is a little weaker so the player nearly always gets past it (ผู้ใช้ 9 ธ.ค.): its damage × hit, damage it takes × taken
const RUN_EASY={hit:.7,taken:1.4}; // measured: stage 1 won 99.2% of 1000 runs with the foe holding 1 card (55% without it)
// every later foe a little weaker too (bosses included), so a run can be finished (ขั้น 3, 11 ธ.ค.): without it 0 of 1100 runs cleared all 12
// (each stage a coin toss, the stage 4 boss won 21%); with it, picking cards at random, 8.5% of 1100 runs clear, stages 86–91%, bosses 56–69%
const RUN_FOE={hit:.85,taken:1.2};
const runAdj=i=>i===0?RUN_EASY:RUN_FOE; // the handicap on the foe of stage i (from 0)
const runBoss=i=>(i+1)%RUN_BOSS===0; // i = stage index from 0: stages 4, 8 and 12 are bosses
function runRecords(){try{return JSON.parse(localStorage.getItem('sd-run')||'{}')}catch(e){return{}}}
function runSave(n,clear){const r=runRecords(),k=ROSTER[RUN.hero].name,o=r[k]||{best:0,clears:0};o.best=Math.max(o.best,n);if(clear)o.clears++;r[k]=o;try{localStorage.setItem('sd-run',JSON.stringify(r))}catch(e){}return o}
function runStart(hero){RUN={hero,queue:shuffle(ROSTER.map((_,i)=>i).filter(i=>i!==hero)).slice(0,RUN_N),idx:0,picks:[],offer:null,sel:null}} // stage 1 starts after the starting card (renderRoute, runPicked)
/* ---------- ตัวเลือก: [ชื่อ, หายาก, ใช้เวท, ได้, เสีย, ผลต่อค่า] (docs/design.md: ชุดเริ่มต้น 23 แบบ ไม่ใช้ความเร็วเดิน) ---------- */
const RUN_OPTS=[
  ['คมดาบเหี้ยม',0,0,'พลังโจมตี +10%','HP สูงสุด −5',m=>{m.cut*=1.1;m.hpB-=5}],
  ['กายเหล็ก',0,0,'HP สูงสุด +10','พลังโจมตี −4%',m=>{m.hpB+=10;m.cut*=.96}],
  ['มือไว',0,0,'ความเร็วโจมตี +8%','อัตราปัดป้อง −3%',m=>{m.rate*=1.08;m.parry-=.03}],
  ['ตาเหยี่ยว',0,0,'อัตราคริติคอล +4%','พลังโจมตี −3%',m=>{m.critP+=.04;m.cut*=.97}],
  ['ฟันลึก',0,0,'ดาเมจคริติคอล +15%','อัตราคริติคอล −2%',m=>{m.critD*=1.15;m.critP-=.02}],
  ['ใจนิ่ง',0,0,'อัตราปัดป้อง +5%','อัตราคริติคอล −2%',m=>{m.parry+=.05;m.critP-=.02}],
  ['ตัวเบา',0,0,'อัตราหลบหลีก +5%','HP สูงสุด −4',m=>{m.dodge+=.05;m.hpB-=4}],
  ['หนังหนา',0,0,'ต้านทานดาเมจ 6%','ความเร็วโจมตี −4%',m=>{m.taken*=.94;m.rate*=.96}],
  ['ดาบกระหายเลือด',0,0,'ดูดเลือด 3% จากการโจมตี','HP สูงสุด −5',m=>{m.steal+=.03;m.hpB-=5}],
  ['ลมหายใจเวท',0,1,'ฟื้นฟูมานา +10%','พลังโจมตี −4%',m=>{m.mana*=1.1;m.cut*=.96}],
  ['คาถาแหลม',0,1,'ดาเมจสกิลและอัลติ +10%','ฟื้นฟูมานา −5%',m=>{m.skill*=1.1;m.ult*=1.1;m.mana*=.95}], // the ultimate counts as a skill (ผู้ใช้ 9 ธ.ค.)
  ['สมาธิเร็ว',0,1,'ลดคูลดาวน์อัลติ 8%','HP สูงสุด −4',m=>{m.ultCd*=.92;m.hpB-=4}],
  ['ปลดปล่อยเต็มแรง',0,1,'ดาเมจอัลติ +10%','คูลดาวน์อัลติ +5%',m=>{m.ult*=1.1;m.ultCd*=1.05}],
  ['เวทสมดุล',0,1,'ดาเมจสกิลและอัลติ +6%','พลังโจมตี −4%',m=>{m.skill*=1.06;m.ult*=1.06;m.cut*=.96}],
  ['พร้อมรบ',0,1,'มานาเริ่มต้น +15','HP สูงสุด −5',m=>{m.mana0+=15;m.hpB-=5}],
  ['ดาบโลหิต',1,0,'พลังโจมตี +25%','HP สูงสุด −12',m=>{m.cut*=1.25;m.hpB-=12}],
  ['ป้อมปราการ',1,0,'HP สูงสุด +25','ความเร็วโจมตี −10%',m=>{m.hpB+=25;m.rate*=.9}],
  ['นักฆ่า',1,0,'อัตราคริติคอล +10%','อัตราปัดป้อง −6%',m=>{m.critP+=.1;m.parry-=.06}],
  ['พายุดาบ',1,0,'ความเร็วโจมตี +18%','HP สูงสุด −10',m=>{m.rate*=1.18;m.hpB-=10}],
  ['เกราะศิลา',1,0,'ต้านทานดาเมจ 15%','พลังโจมตี −8%',m=>{m.taken*=.85;m.cut*=.92}],
  ['เดิมพันชีวิต',1,0,'ดาเมจทั้งหมด +20%','รับดาเมจเพิ่ม 10%',m=>{m.all*=1.2;m.taken*=1.1}],
  ['ไม้ตายต่อเนื่อง',1,1,'ลดคูลดาวน์อัลติ 20%','ดาเมจสกิล −10%',m=>{m.ultCd*=.8;m.skill*=.9}],
  ['ธารมานา',1,1,'ฟื้นฟูมานา +25%','ดาเมจอัลติ −12%',m=>{m.mana*=1.25;m.ult*=.88}],
];
// one icon per option, same order as RUN_OPTS (SVG path in a 24×24 box, lines only)
const RUN_ICON=[
  'M19 4 9 14M7 12l5 5M8 16l-4 4M19 4v4M19 4h-4', // คมดาบเหี้ยม
  'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM12 10v5M9.5 12.5h5', // กายเหล็ก
  'M13 3 6 13h5l-1 8 7-10h-5z', // มือไว
  'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0', // ตาเหยี่ยว
  'M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M6 18l3-3', // ฟันลึก
  'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', // ใจนิ่ง
  'M20 4C11 4 6 10 6 18l-2 2M6 18c7 0 12-5 14-14M9 14h6', // ตัวเบา
  'M7 4h10l3 5-3 2v9H7v-9L4 9zM10 4c0 2 4 2 4 0', // หนังหนา
  'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z', // ดาบกระหายเลือด
  'M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3', // ลมหายใจเวท
  'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z', // คาถาแหลม
  'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7v5l3 2', // สมาธิเร็ว
  'M12 2l2 6 6-2-3 5 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-5 6 2z', // ปลดปล่อยเต็มแรง
  'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 3a4.5 4.5 0 0 1 0 9 4.5 4.5 0 0 0 0 9', // เวทสมดุล
  'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9', // พร้อมรบ
  'M4 4l11 11M20 4 9 15M13 17l4-4M11 17l-4-4M17 15l3 3M7 15l-3 3', // ดาบโลหิต
  'M4 21V8h3v3h3V8h4v3h3V8h3v13zM10 21v-4a2 2 0 0 1 4 0v4', // ป้อมปราการ
  'M5 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M12 2v6M12 16v6M2 12h6M16 12h6', // นักฆ่า
  'M3 4h18M5 8h14M7 12h11M9 16h7M11 20h3', // พายุดาบ
  'M7 3h10l5 6-10 12L2 9zM2 9h20M9 3l3 6 3-6M12 9v12', // เกราะศิลา
  'M12 3a8 8 0 0 0-5 14v4h10v-4a8 8 0 0 0-5-14zM10 21v-3M14 21v-3M7.4 11a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M13.4 11a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0', // เดิมพันชีวิต
  'M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5M12 8v4l2.5 1.5', // ไม้ตายต่อเนื่อง
  'M3 7c3-3 6 3 9 0s6 3 9 0M3 12c3-3 6 3 9 0s6 3 9 0M3 17c3-3 6 3 9 0s6 3 9 0', // ธารมานา
];
const runIcon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${RUN_ICON[i]}"/></svg>`;
// the net effect of one card held c times, as lines [text, good?]: multipliers compound (+10% twice = +21%), flat values add
// [field, label, kind ('x' multiplier / '%' added fraction / 'n' added number), lower is better?, suffix]
// a field lower-is-better gets two labels (kind 'inv'): when it went down, the gain ('ต้านทานดาเมจ 6%'); when it went up, the cost ('รับดาเมจเพิ่ม 10%')
const RUN_NET=[['all','ดาเมจทั้งหมด','x'],['cut','พลังโจมตี','x'],['skill','ดาเมจสกิล','x'],['ult','ดาเมจอัลติ','x'],['critP','อัตราคริติคอล','%'],['critD','ดาเมจคริติคอล','x'],
  ['rate','ความเร็วโจมตี','x'],['parry','อัตราปัดป้อง','%'],['dodge','อัตราหลบหลีก','%'],['hpB','HP สูงสุด','n'],['taken',['ต้านทานดาเมจ','รับดาเมจเพิ่ม'],'inv'],['steal','ดูดเลือด','%',0,' จากการโจมตี'],
  ['mana','ฟื้นฟูมานา','x'],['mana0','มานาเริ่มต้น','n'],['ultCd',['ลดคูลดาวน์อัลติ','คูลดาวน์อัลตินานขึ้น'],'inv']];
function runNet(i,c){const m={cut:1,hpB:0,rate:1,critP:0,critD:1,parry:0,dodge:0,taken:1,steal:0,mana:1,skill:1,ult:1,ultCd:1,mana0:0,all:1};
  for(let k=0;k<c;k++)RUN_OPTS[i][5](m);
  const num=v=>{const s=(Math.round(v*10)/10).toFixed(1).replace(/\.0$/,'');return (v>0?'+':'−')+s.replace('-','')};
  const abs=v=>(Math.round(Math.abs(v)*10)/10).toFixed(1).replace(/\.0$/,'');
  return RUN_NET.map(([k,lb,kind,low,suf])=>{const v=kind==='x'||kind==='inv'?(m[k]-1)*100:kind==='%'?m[k]*100:m[k];if(Math.abs(v)<.05)return null;
    if(kind==='inv')return [(v<0?lb[0]:lb[1])+' '+abs(v)+'%',v<0];
    return [lb+' '+num(v)+(kind==='n'?'':'%')+(suf||''),low?v<0:v>0]}).filter(Boolean)}
// a fighter's basic stats: the base from ROSTER, and the total after the cards (same caps as runMods; max HP shown as HP,
// not folded into damage taken). Rows [label, base, total, unit, lower is better?]; boss life and the stage 1 handicap as notes.
function runStats(id,list,boss,adj){const R=ROSTER[id],mg=runMagic(id),m={cut:1,hpB:0,rate:1,critP:0,critD:1,parry:0,dodge:0,taken:1,steal:0,mana:1,skill:1,ult:1,ultCd:1,mana0:0,all:1};
  list.forEach(i=>RUN_OPTS[i][5](m));
  const P=v=>v*100,cd=ULT_CD/60,rows=[
    ['HP',100,Math.max(50,100+m.hpB),''],
    ['พลังโจมตี',P(R.pow),P(R.pow*m.cut*m.all),'%'],
    ['ความเร็วโจมตี',P(R.agg),P(Math.min(.95,R.agg*m.rate)),'%'],
    ['อัตราปัดป้อง',P(R.pb),P(Math.max(0,Math.min(.9,R.pb+Math.min(m.parry,.3)))),'%'],
    ['อัตราหลบหลีก',P(R.agi),P(Math.max(0,Math.min(.6,R.agi+Math.min(m.dodge,.3)))),'%'],
    ['อัตราคริติคอล',12,P(Math.max(0,Math.min(.5,.12+m.critP))),'%'],
    ['ดาเมจคริติคอล',250,250*m.critD,'%'],
    ['ต้านทานดาเมจ',0,100-P(Math.max(m.taken,.5)),'%'],
    ['ดูดเลือด',0,P(m.steal),'%']];
  if(mg)rows.push(['ดาเมจสกิล',100,P(m.skill*m.all),'%'],['ดาเมจอัลติ',100,P(m.ult*m.all),'%'],['คูลดาวน์อัลติ',cd,cd*Math.max(m.ultCd,.4),' วิ',1],['ฟื้นฟูมานา',100,P(m.mana),'%'],['มานาเริ่มต้น',0,Math.min(m.mana0,60),'']);
  const notes=[];if(boss)notes.push('บอส: HP +30%');if(adj)notes.push(`${adj===RUN_EASY?'ด่านแรก':'ศัตรู'}: ดาเมจ −${Math.round((1-adj.hit)*100)}% · รับดาเมจเพิ่ม ${Math.round((adj.taken-1)*100)}%`);
  return {rows,notes}}
const RUN_RARE=.2; // a card comes up rare about 1 time in 5
const runMagic=id=>KITS[ROSTER[id].ult].magic!==false;
function runDraw(id,n){ // n different options for this fighter (no magic ones for a fighter without magic)
  const ok=RUN_OPTS.map((_,i)=>i).filter(i=>runMagic(id)||!RUN_OPTS[i][2]),out=[];
  while(out.length<n){const rare=Math.random()<RUN_RARE,pool=ok.filter(i=>!!RUN_OPTS[i][1]===rare&&!out.includes(i)),p=pool.length?pool:ok.filter(i=>!out.includes(i));if(!p.length)break;out.push(p[RI(0,p.length-1)])}
  return out}
// every pick folded into one set of numbers, with the caps from the design: crit ≤ 50%, parry and dodge +30% at most each,
// damage taken cut by half at most, ultimate cooldown no shorter than 40%. Max HP works as how much of each wound is felt.
function runMods(list,boss,adj){
  const m={cut:1,hpB:0,rate:1,critP:0,critD:1,parry:0,dodge:0,taken:1,steal:0,mana:1,skill:1,ult:1,ultCd:1,mana0:0,all:1};
  list.forEach(i=>RUN_OPTS[i][5](m));
  m.parry=Math.min(m.parry,.3);m.dodge=Math.min(m.dodge,.3);m.taken=Math.max(m.taken,.5);m.ultCd=Math.max(m.ultCd,.4);
  m.critP=Math.max(0,Math.min(.5,.12+m.critP));m.cut*=m.all;m.skill*=m.all;m.ult*=m.all;
  m.taken*=100/Math.max(50,100+m.hpB)/(boss?1.3:1);if(adj){m.cut*=adj.hit;m.skill*=adj.hit;m.ult*=adj.hit;m.taken*=adj.taken}m.mana0=Math.min(m.mana0,60);return m}
function runArm(f,list,boss,adj){const m=runMods(list,boss,adj);f.mods=m;f.agg=Math.min(.95,f.agg*m.rate);f.pb=Math.max(0,Math.min(.9,f.pb+m.parry));f.agi=Math.max(0,Math.min(.6,f.agi+m.dodge));if(m.mana0)f.en=m.mana0}
// a stage: the hero with every pick so far; the foe with as many (it gets a starting card too, ผู้ใช้ 9 ธ.ค.), a boss with one more and +30% life
function runStage(){const i=RUN.idx,boss=runBoss(i),foe=RUN.queue[i],np=RUN.picks.length;
  if(!RUN.foe||RUN.foe.i!==i)RUN.foe={i,picks:runDraw(foe,boss?np+1:np)};
  picks=[RUN.hero,foe];newMatch();runArm(F[0],RUN.picks,false);runArm(F[1],RUN.foe.picks,boss,runAdj(i));RUN.offer=null;RUN.sel=null}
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
    return `<button class="rwCard${rare?' rare':''}${on?' on':''}" data-opt="${k}" aria-pressed="${on}"><span class="rr">${rare?'หายาก':'ธรรมดา'}</span><b><i class="ci">${runIcon(i)}</i>${t}</b><span class="g">▲ ${gain}</span><span class="c">▼ ${cost}</span></button>`}).join('');
  byId('rwNext').innerHTML=`ด่าน ${RUN.idx+1}${boss?' · <span class="bossTag">บอส</span>':''} · <b style="color:${n.col}">${n.name}</b> <span>${n.style}</span>`;
  byId('rwHero').innerHTML=`<b style="color:${h.col}">${h.name}</b> สะสมแล้ว ${RUN.picks.length} อย่าง`;
  const go=byId('rwGo');go.disabled=RUN.sel==null;go.textContent=RUN.sel==null?'เลือก 1 อย่างก่อน':`ยืนยัน · ไปด่าน ${RUN.idx+1}`;
}
function runPicked(){if(!RUN||RUN.sel==null)return false;RUN.picks.push(RUN.offer[RUN.sel]);runStage();return true}
