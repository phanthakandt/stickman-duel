/* ศึกสติ๊กแมน · run: เส้นทางนักดาบ (โหมดหลัก, docs/design.md section 2)
   เลือกนักดาบหนึ่งตัว ไล่สู้ 12 ด่าน ศัตรูสุ่มไม่ซ้ำในรอบ บอสทุก 4 ด่าน (4, 8, 12) แพ้แล้วจบรอบ ผู้เล่นดูอย่างเดียว
   ชนะแล้วเลือก 1 จาก 3 (อัปเกรดล้วน ไม่มีข้อเสีย) สะสมทั้งรอบ ศัตรูได้ตัวเลือกเท่าผู้เล่น (รวมการ์ดเริ่มต้น) บอสได้มากกว่า 1 อันและเลือด +30%
   ค่าที่เลือกไปอยู่ใน f.mods ซึ่งเอนจินอ่าน (combat/core/physics) ตัวในโหมดอื่นไม่มี f.mods ผลจึงเหมือนเดิมทุกแมตช์
   ไอเทม (ผู้ใช้ 12 ธ.ค.): ชนะแล้วได้ทอง (2-0 ได้มากกว่า 2-1) ร้านสุ่มไอเทมให้ซื้อ 2 ชิ้นต่อการชนะ ถือได้ 3 ชิ้น ขายคืนได้ครึ่งราคา ศัตรูไม่มีไอเทม
   ยังไม่มี: ปลดล็อก เซฟระหว่างรอบ */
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
function runStart(hero){RUN={hero,queue:shuffle(ROSTER.map((_,i)=>i).filter(i=>i!==hero)).slice(0,RUN_N),idx:0,picks:[],offer:null,sel:null,gold:0,items:[],shop:null,lastGold:null}} // stage 1 starts after the starting card (renderRoute, runPicked)
/* ---------- ตัวเลือก: [ชื่อ, หายาก, ใช้เวท, ได้, เสีย (ว่าง: ผู้ใช้ 12 ธ.ค. ตัดข้อเสียออก การ์ดเป็นอัปเกรดล้วน), ผลต่อค่า] (docs/design.md: ชุดเริ่มต้น 23 แบบ ไม่ใช้ความเร็วเดิน) ---------- */
const RUN_OPTS=[
  ['คมดาบเหี้ยม',0,0,'พลังโจมตี +10%','',m=>{m.cut*=1.1}],
  ['กายเหล็ก',0,0,'HP สูงสุด +10','',m=>{m.hpB+=10}],
  ['มือไว',0,0,'ความเร็วโจมตี +8%','',m=>{m.rate*=1.08}],
  ['ตาเหยี่ยว',0,0,'อัตราคริติคอล +4%','',m=>{m.critP+=.04}],
  ['ฟันลึก',0,0,'ดาเมจคริติคอล +15%','',m=>{m.critD*=1.15}],
  ['ใจนิ่ง',0,0,'อัตราปัดป้อง +5%','',m=>{m.parry+=.05}],
  ['ตัวเบา',0,0,'อัตราหลบหลีก +5%','',m=>{m.dodge+=.05}],
  ['หนังหนา',0,0,'ต้านทานดาเมจ 6%','',m=>{m.taken*=.94}],
  ['ดาบกระหายเลือด',0,0,'ดูดเลือด 3% จากการโจมตี','',m=>{m.steal+=.03}],
  ['ลมหายใจเวท',0,1,'ฟื้นฟูมานา +10%','',m=>{m.mana*=1.1}],
  ['คาถาแหลม',0,1,'ดาเมจสกิล +10%','',m=>{m.skill*=1.1;m.ult*=1.1}], // the ultimate counts as a skill (ผู้ใช้ 9 ธ.ค.)
  ['สมาธิเร็ว',0,1,'ลดคูลดาวน์อัลติ 8%','',m=>{m.ultCd*=.92}],
  ['ปลดปล่อยเต็มแรง',1,1,'ดาเมจสกิล +25%','',m=>{m.skill*=1.25;m.ult*=1.25}], // อัลตินับเป็นสกิล (ผู้ใช้ 14 ธ.ค.: ไม่แยกดาเมจอัลติ) · หายาก คู่กับดาบโลหิต
  ['เวทกระหายเลือด',0,1,'ดูดเลือด 5% จากสกิล','',m=>{m.sSteal+=.05}], // แทนเวทสมดุล (+6% ซ้ำกับคาถาแหลม +10% ผู้ใช้ 14 ธ.ค.)
  ['พร้อมรบ',0,1,'มานาเริ่มต้น +15','',m=>{m.mana0+=15}],
  ['ดาบโลหิต',1,0,'พลังโจมตี +25%','',m=>{m.cut*=1.25}],
  ['ป้อมปราการ',1,0,'HP สูงสุด +25','',m=>{m.hpB+=25}],
  ['นักฆ่า',1,0,'อัตราคริติคอล +10%','',m=>{m.critP+=.1}],
  ['พายุดาบ',1,0,'ความเร็วโจมตี +18%','',m=>{m.rate*=1.18}],
  ['เกราะศิลา',1,0,'ต้านทานดาเมจ 15%','',m=>{m.taken*=.85}],
  ['เดิมพันชีวิต',1,0,'ดาเมจทั้งหมด +20%','',m=>{m.all*=1.2}],
  ['ไม้ตายต่อเนื่อง',1,1,'ลดคูลดาวน์อัลติ 20%','',m=>{m.ultCd*=.8}],
  ['ธารมานา',1,1,'ฟื้นฟูมานา +25%','',m=>{m.mana*=1.25}],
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
  'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11zM12 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1z', // เวทกระหายเลือด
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
const RUN_NET=[['all','ดาเมจทั้งหมด','x'],['cut','พลังโจมตี','x'],['skill','ดาเมจสกิล','x'],['critP','อัตราคริติคอล','%'],['critD','ดาเมจคริติคอล','x'],
  ['rate','ความเร็วโจมตี','x'],['parry','อัตราปัดป้อง','%'],['dodge','อัตราหลบหลีก','%'],['hpB','HP สูงสุด','n'],['taken',['ต้านทานดาเมจ','รับดาเมจเพิ่ม'],'inv'],['steal','ดูดเลือด','%',0,' จากการโจมตี'],['sSteal','ดูดเลือด','%',0,' จากสกิล'],
  ['mana','ฟื้นฟูมานา','x'],['mana0','มานาเริ่มต้น','n'],['ultCd',['ลดคูลดาวน์อัลติ','คูลดาวน์อัลตินานขึ้น'],'inv']];
function runNet(i,c){const m={cut:1,hpB:0,rate:1,critP:0,critD:1,parry:0,dodge:0,taken:1,steal:0,sSteal:0,regen:0,mana:1,skill:1,ult:1,ultCd:1,mana0:0,all:1};
  for(let k=0;k<c;k++)RUN_OPTS[i][5](m);
  const num=v=>{const s=(Math.round(v*10)/10).toFixed(1).replace(/\.0$/,'');return (v>0?'+':'−')+s.replace('-','')};
  const abs=v=>(Math.round(Math.abs(v)*10)/10).toFixed(1).replace(/\.0$/,'');
  return RUN_NET.map(([k,lb,kind,low,suf])=>{const v=kind==='x'||kind==='inv'?(m[k]-1)*100:kind==='%'?m[k]*100:m[k];if(Math.abs(v)<.05)return null;
    if(kind==='inv')return [(v<0?lb[0]:lb[1])+' '+abs(v)+'%',v<0];
    return [lb+' '+num(v)+(kind==='n'?'':'%')+(suf||''),low?v<0:v>0]}).filter(Boolean)}
/* ---------- ไอเทม (ผู้ใช้ 12 ธ.ค.): ซื้อด้วยทองที่ได้จากการชนะ ถือได้ 3 ชิ้น ขายคืนครึ่งราคา เฉพาะผู้เล่น (ศัตรูไม่มี)
   [key, ชื่อ, ราคา, คำอธิบาย, ใช้เวท (ตัวไร้เวทไม่เห็น), ผลต่อค่า, icon path] — ผลตอนฟันโดน (hexP shockP venomP) ทำงานใน runOnHit ---------- */
const RUN_GOLD={sweep:100,win:60,boss:50}; // 2-0 / 2-1 / extra for beating a boss
const RUN_SLOTS=3,HEX_T=120,HEX_CD=480,SHOCK_D=5;
const RUN_ITEMS=[
  ['crescent','ดาบเสี้ยวจันทร์',220,'โอกาสติดคริติคอล +5%',0,m=>{m.critP+=.05},'M5 19C3 12 8 4 17 3c-5 3-7 9-4 16zM14 14l6 6'],
  ['hexstaff','ไม้เท้าต้องสาป',280,'โอกาส 12% สาปศัตรู 2 วินาที (cooldown 8 วินาที)',0,m=>{m.hexP=.12},'M6 21L15 8M13 4a3 3 0 1 0 6 2a3 3 0 1 0-6-2zM17 11l2 2M20 8h2'],
  ['ghoul','ดาบผีดิบ',200,'ดูดเลือด 12% จากการโจมตี',0,m=>{m.steal+=.12},'M12 3c-3 4-6 7-6 11a6 6 0 0 0 12 0c0-4-3-7-6-11zM10 14l2 2l2-2'],
  ['tome','คัมภีร์ขยายเวท',220,'ดาเมจสกิล +8% (Spell Amp)',1,m=>{m.skill*=1.08;m.ult*=1.08},'M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7M20 5v13h-7M15 9l2-2l2 2'],
  ['chalice','จอกโลหิตเวท',200,'ดูดเลือด +8% จากดาเมจสกิล (Spell Lifesteal)',1,m=>{m.sSteal+=.08},'M6 4h12l-1 6a5 5 0 0 1-10 0zM12 15v5M8 20h8M10 7c0 2 4 2 4 0'],
  ['thunder','ค้อนสายฟ้า',150,'มีโอกาส 25% ฟ้าผ่าซ้ำจากการฟัน (5 ดาเมจเวท)',0,m=>{m.shockP=.25},'M13 2L5 13h6l-2 9l9-12h-6z'],
  ['venom','มีดอาบพิษ',120,'มีโอกาส 30% ติดพิษ 1 วินาทีจากการฟัน (ศัตรูช้าลง ดาเมจลดลง 30%)',0,m=>{m.venomP=.3},'M4 20L14 10M14 10l4-6l2 2l-6 4M8 6c0 2-2 2-2 4M18 16c0 2-2 2-2 4'],
  ['giant','หัวใจยักษ์',580,'HP สูงสุด +200% · ฟื้นฟู HP 1% ของ HP สูงสุดต่อวินาที',0,m=>{m.hpB+=200;m.regen+=.01},'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3a4.5 4.5 0 0 1 8 3c0 6-8 11-8 11zM9 10h6M12 7v6'],
  ['boots','รองเท้าเงาลม',160,'อัตราหลบหลีก +10%',0,m=>{m.dodge+=.1},'M5 4v11l-2 3h11l5-3c1-1 0-3-2-3h-5l-1-8zM17 6h4M18 9h3'],
  ['crystal','คริสตัลมานา',180,'ฟื้นฟูมานา +30% และมานาเริ่มต้น +20 หน่วย',1,m=>{m.mana*=1.3;m.mana0+=20},'M12 2l6 7l-6 13l-6-13zM6 9h12M12 2v20'],
];
const runItem=k=>RUN_ITEMS.find(t=>t[0]===k);
// items that do not stack: one of each at most (ผู้ใช้ 14 ธ.ค. ดาบเสี้ยวจันทร์ย้ายเป็นทับซ้อนได้) — the rest stack
const RUN_UNIQUE=['hexstaff','thunder','venom','boots'],runStacks=k=>!RUN_UNIQUE.includes(k);
const runItemIcon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${runItem(k)[6]}"/></svg>`;
const runSellPrice=k=>Math.floor(runItem(k)[2]/2);
// the shop (ผู้ใช้ 14 ธ.ค.: ซื้อซ้ำได้ ไอเทมแพงขึ้น โดยเฉพาะชิ้นที่ซ้อนแล้วแรง · ผู้ใช้ 13 ธ.ค.: ซื้อได้อิสระทุกชิ้น เก็บทองไว้ซื้อทีหลังได้ หน้าตาคล้ายร้านของ Dota 2): three shelves
const RUN_SHELF=[['โจมตี','#ff6a5a',['crescent','ghoul','thunder','venom']],['ป้องกัน','#6fdc8c',['giant','boots']],['เวทมนตร์','#5ab8ff',['tome','chalice','crystal','hexstaff']]];
// why an item cannot be bought now ('' = it can)
function runCantBuy(k){const t=runItem(k);if(!t)return'?';if(t[4]&&!runMagic(RUN.hero))return'ใช้ไม่ได้กับนักดาบไร้เวท';
  if(!runStacks(k)&&RUN.items.includes(k))return'มีแล้ว';if(RUN.items.length>=RUN_SLOTS)return'กระเป๋าเต็ม ขายของก่อน';if(RUN.gold<t[2])return`ทองไม่พอ ขาดอีก ${t[2]-RUN.gold}`;return''}
function runBuy(k){if(!RUN||runCantBuy(k))return false;RUN.gold-=runItem(k)[2];RUN.items.push(k);return true}
function runSell(n){const k=RUN&&RUN.items[n];if(!k)return false;RUN.gold+=runSellPrice(k);RUN.items.splice(n,1);return true}
function runFoeItems(id,budget){const pool=RUN_ITEMS.filter(t=>runMagic(id)||!t[4]).map(t=>t[0]),out=[]; // the foe shops with as much gold as the hero's items cost (ผู้ใช้ 14 ธ.ค.: ราคาต่างกันมาก นับเป็นทองแทนนับชิ้น)
  while(out.length<RUN_SLOTS){const ok=pool.filter(k=>runItem(k)[2]<=budget);if(!ok.length)break;const k=ok[RI(0,ok.length-1)];out.push(k);budget-=runItem(k)[2];pool.splice(pool.indexOf(k),1)}return out}
// what an item does when a cut lands (either side's: the foe has items too)
function runOnHit(f,o){const m=f.mods;if(!m||o.st==='ko')return;
  if(m.hexP&&!(f.hexCd>G.f)&&!(o.hexT>0)&&Math.random()<m.hexP){o.hexT=HEX_T;f.hexCd=G.f+HEX_CD;o.blockAt=0;sfx('cluck');pop(o.x,o.y-150,'กลายเป็นไก่!','#fff3c2',1);
    for(let i=0;i<24;i++){const a=R(0,TAU),v=R(1.5,5);parts.push({x:o.x,y:o.y-70,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,life:RI(20,36),col:i%4?'#ffffff':'#ffd24a',r:R(2,3.5)})}fxs.push({ty:'ring',x:o.x,y:o.y-70,col:'#fff3c2',t:0,life:22})}
  if(m.shockP&&Math.random()<m.shockP){hurtHp(o,SHOCK_D,1);pop(o.x+R(-10,10),o.y-140,''+SHOCK_D,'#9fe0ff');sfx('itemzap');
    fxs.push({ty:'flash',x:o.x,y:o.y-90,r:50,t:0,life:8});for(let i=0;i<10;i++)parts.push({x:o.x+R(-8,8),y:o.y-R(60,140),vx:R(-3,3),vy:R(-3,3),life:RI(8,16),col:'#bfe9ff',r:R(1.5,2.5),fl:1});if(o.hp<=0)ko(f,o)}
  if(m.venomP&&Math.random()<m.venomP)afflict(f,o,60,60)}
addHook('onCut',[400,runOnHit],'run');
// a hexed fighter is a chicken: it cannot attack, block or cast (ai.js), it is drawn as a chicken (draw.js), and it comes back in a puff of feathers
defineState({hexT:0,hexCd:0});
addHook('tick',[1050,f=>{if(f.mods&&f.mods.regen&&G.phase==='fight'&&f.st!=='ko'&&f.hp<100)healHp(f,f.mods.regen*100*HPM/60); // หัวใจยักษ์: HP regen, a share of max HP each second
  if(!(f.hexT>0))return;if(f.st==='ko'){f.hexT=0;return}f.hexT--;if(f.hexT===0){sfx('cluck');for(let i=0;i<14;i++)parts.push({x:f.x+R(-20,20),y:f.y-R(20,90),vx:R(-2,2),vy:-R(.5,2.5),life:RI(16,28),col:'#ffffff',r:R(2,3)})}}],'run');
function drawChicken(f){const s=f.s,x=f.x,y=f.y,b=Math.abs(Math.sin(G.f*.25))*3,hit=f.st==='hurt'?Math.sin(G.f*1.7)*3:0; // a plump white chicken, bobbing and pecking about
  ctx.save();ctx.fillStyle='rgba(10,4,2,.45)';ctx.beginPath();ctx.ellipse(x,GY+3,26,6,0,0,7);ctx.fill();ctx.translate(x+hit,y-b);ctx.scale(1.5,1.5);ctx.lineJoin=ctx.lineCap='round';
  ctx.strokeStyle='#e8952a';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-4,-10);ctx.lineTo(-5,0);ctx.lineTo(-9,0);ctx.moveTo(5,-10);ctx.lineTo(4,0);ctx.lineTo(8,0);ctx.stroke(); // legs
  ctx.fillStyle='#fffaf0';ctx.strokeStyle='#2a2018';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(-s*20,-30);ctx.lineTo(-s*28,-42);ctx.lineTo(-s*22,-28);ctx.lineTo(-s*30,-32);ctx.lineTo(-s*17,-22);ctx.closePath();ctx.fill();ctx.stroke(); // tail
  ctx.beginPath();ctx.ellipse(0,-22,19,14,0,0,7);ctx.fill();ctx.stroke(); // body
  ctx.beginPath();ctx.ellipse(-s*2,-22,9,6,s*-.3,0,7);ctx.strokeStyle='#c9c1b0';ctx.stroke(); // wing
  const peck=Math.sin(G.f*.18)>.85?4:0;ctx.strokeStyle='#2a2018';ctx.fillStyle='#fffaf0';
  ctx.beginPath();ctx.arc(s*14,-40+peck,8,0,7);ctx.fill();ctx.stroke(); // head
  ctx.fillStyle='#e8352a';ctx.beginPath();ctx.moveTo(s*9,-47+peck);ctx.lineTo(s*11,-52+peck);ctx.lineTo(s*14,-48+peck);ctx.lineTo(s*17,-53+peck);ctx.lineTo(s*19,-46+peck);ctx.closePath();ctx.fill(); // comb
  ctx.beginPath();ctx.ellipse(s*20,-34+peck,2,3.5,0,0,7);ctx.fill(); // wattle
  ctx.fillStyle='#f2b51c';ctx.beginPath();ctx.moveTo(s*21,-42+peck);ctx.lineTo(s*28,-39+peck);ctx.lineTo(s*21,-37+peck);ctx.closePath();ctx.fill(); // beak
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(s*16,-42+peck,1.4,0,7);ctx.fill(); // eye
  ctx.restore();
  ctx.save();ctx.globalAlpha=.85;ctx.fillStyle=f.col;ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(f.name,x,y-92);ctx.restore()} // whose chicken it is
Object.assign(SFX,{
  cluck(){const t=AC.currentTime;for(let k=0;k<3;k++){tone(t+k*.09,'square',k===2?620:520,k===2?380:300,.08,.05,SFXG,0,.003);nz(t+k*.09,{type:'bandpass',f:[[0,1800]],q:3,a:.002,d:.05,peak:.08})}}, // buk-buk-BAAK
  coin(){const t=AC.currentTime;tone(t,'triangle',1320,1320,.08,.07,SFXG,0,.002);tone(t+.07,'triangle',1760,1760,.16,.07,SFXG,1,.002)}, // ka-ching
  itemzap(){const t=AC.currentTime;nz(t,{type:'highpass',f:[[0,3000],[.15,1200]],q:1,a:.002,d:.16,peak:.35});tone(t,'sawtooth',900,200,.14,.06,SFXG,0,.002)},
});
// a fighter's basic stats: the base from ROSTER, and the total after the cards (same caps as runMods; max HP shown as HP,
// not folded into damage taken). Rows [label, base, total, unit, lower is better?]; boss life and the stage 1 handicap as notes.
function runStats(id,list,boss,adj,items){const R=ROSTER[id],mg=runMagic(id),m={cut:1,hpB:0,rate:1,critP:0,critD:1,parry:0,dodge:0,taken:1,steal:0,sSteal:0,regen:0,mana:1,skill:1,ult:1,ultCd:1,mana0:0,all:1};
  list.forEach(i=>RUN_OPTS[i][5](m));(items||[]).forEach(k=>runItem(k)[5](m));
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
  if(m.regen)rows.push(['ฟื้นฟู HP ต่อวินาที',0,P(m.regen),'%']);
  if(mg)rows.push(['ดาเมจสกิล',100,P(m.skill*m.all),'%'],['ดูดเลือดจากสกิล',0,P(m.sSteal),'%'],['คูลดาวน์อัลติ',cd,cd*Math.max(m.ultCd,.4),' วิ',1],['ฟื้นฟูมานา',100,P(m.mana),'%'],['มานาเริ่มต้น',0,Math.min(m.mana0,60),'']);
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
function runMods(list,boss,adj,items){
  const m={cut:1,hpB:0,rate:1,critP:0,critD:1,parry:0,dodge:0,taken:1,steal:0,sSteal:0,regen:0,mana:1,skill:1,ult:1,ultCd:1,mana0:0,all:1};
  list.forEach(i=>RUN_OPTS[i][5](m));(items||[]).forEach(k=>runItem(k)[5](m));
  m.parry=Math.min(m.parry,.3);m.dodge=Math.min(m.dodge,.3);m.taken=Math.max(m.taken,.5);m.ultCd=Math.max(m.ultCd,.4);
  m.critP=Math.max(0,Math.min(.5,.12+m.critP));m.cut*=m.all;m.skill*=m.all;m.ult*=m.all;
  m.taken*=100/Math.max(50,100+m.hpB)/(boss?1.3:1);if(adj){m.cut*=adj.hit;m.skill*=adj.hit;m.ult*=adj.hit;m.taken*=adj.taken}m.mana0=Math.min(m.mana0,60);return m}
function runArm(f,list,boss,adj,items){const m=runMods(list,boss,adj,items);f.mods=m;f.agg=Math.min(.95,f.agg*m.rate);f.pb=Math.max(0,Math.min(.9,f.pb+m.parry));f.agi=Math.max(0,Math.min(.6,f.agi+m.dodge));if(m.mana0)f.en=m.mana0}
// a stage: the hero with every pick so far; the foe with as many (it gets a starting card too, ผู้ใช้ 9 ธ.ค.), a boss with one more and +30% life
function runStage(){const i=RUN.idx,boss=runBoss(i),foe=RUN.queue[i],np=RUN.picks.length;
  if(!RUN.foe||RUN.foe.i!==i){RUN.foe={i,picks:runDraw(foe,boss?np+1:np)};RUN.foe.items=runFoeItems(foe,RUN.items.reduce((g,k)=>g+runItem(k)[2],0)*(boss?1.3:1))}
  picks=[RUN.hero,foe];newMatch();runArm(F[0],RUN.picks,false,null,RUN.items);runArm(F[1],RUN.foe.picks,boss,runAdj(i),RUN.foe.items);RUN.offer=null;RUN.sel=null}
const runLabel=()=>`ด่าน ${Math.min(RUN.idx+1,RUN_N)}/${RUN_N}${RUN.idx<RUN_N&&runBoss(RUN.idx)?' · บอส':''}`;
function runResult(w){
  const h=F[0],o=F[1];G.pt=0;G.msg=null;sfx('gong');
  if(w===h){const boss=runBoss(RUN.idx),sweep=!(o.wins>0),g=(sweep?RUN_GOLD.sweep:RUN_GOLD.win)+(boss?RUN_GOLD.boss:0);RUN.gold+=g;RUN.lastGold={g,sweep,boss};RUN.idx++;
    if(RUN.idx>=RUN_N){G.phase='runend';RUN.clear=true;const rec=runSave(RUN.idx,true);
      G.win={f:h,title:'พิชิตเส้นทาง!',sub:`ล้มครบ ${RUN_N} ด่าน · พิชิตมาแล้ว ${rec.clears} ครั้ง`,gold:{...RUN.lastGold,total:RUN.gold}};
      addLog(`🏆 <b style="color:${h.col}">${h.name}</b> พิชิตเส้นทางนักดาบ! (พิชิตมาแล้ว ${rec.clears} ครั้ง)`);setReady('','เล่นอีกรอบ')}
    else{G.phase='runnext';const n=RUN.queue[RUN.idx];
      G.win={f:h,title:`ผ่านด่าน ${RUN.idx}/${RUN_N}`,sub:`ด่านต่อไป: ${ROSTER[n].name}${runBoss(RUN.idx)?' · บอส':''}`,gold:{...RUN.lastGold,total:RUN.gold}};setReady('','ไปต่อ');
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
    return `<button class="rwCard${rare?' rare':''}${on?' on':''}" data-opt="${k}" aria-pressed="${on}"><span class="rr">${rare?'หายาก':'ธรรมดา'}</span><b><i class="ci">${runIcon(i)}</i>${t}</b><span class="g">▲ ${gain}</span>${cost?`<span class="c">▼ ${cost}</span>`:''}</button>`}).join('');
  // gold, the shop's door and the bag (3 slots; tap a held item for its details and to sell it for half)
  const sh=byId('rwShop');sh.hidden=false;
  {const lg=RUN.lastGold&&!pre?`<span class="gain">+${RUN.lastGold.g} ${RUN.lastGold.sweep?'ชนะรวด 2-0':'ชนะ 2-1'}${RUN.lastGold.boss?' · บอส':''}</span>`:'';
    const shop=`<button class="rwDoor" data-shop aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11h11l2-8H6.2M9 20a1 1 0 1 0 0-.1M18 20a1 1 0 1 0 0-.1"/></svg><span><b>ร้านค้า</b><small>ซื้อไอเทม ${RUN_ITEMS.length} ชนิด</small></span></button>`;
    const bag=Array.from({length:RUN_SLOTS},(_,n)=>{const k=RUN.items[n];if(!k)return `<span class="rwSlot" aria-label="ช่องว่าง"></span>`;const [,nm,,ds]=runItem(k),arm=RUN.sellArm===n;
      return `<button class="rwSlot${arm?' arm':''}" data-sell="${n}" aria-expanded="${arm}" aria-label="${nm} · แตะเพื่อดูรายละเอียดและขาย">${runItemIcon(k)}</button>`}).join('');
    const ak=RUN.sellArm!=null&&RUN.items[RUN.sellArm],pop=ak?(()=>{const [,nm,pr,ds]=runItem(ak),sp=runSellPrice(ak); // the tapped item: what it does, and selling it
      return `<div class="rwPop" role="dialog" aria-label="${nm}"><b><span class="ic">${runItemIcon(ak)}</span>${nm}</b><span class="d">▲ ${ds}</span><span class="p">ซื้อมา ${pr} ทอง · ขายได้ <em>${sp} ทอง</em></span><div class="bt"><button data-close>ปิด</button><button class="sell" data-sellok="${RUN.sellArm}">ขาย +${sp} ทอง</button></div></div>`})():'';
    sh.innerHTML=`<div class="rwGold"><small>ทอง</small><b>${RUN.gold}</b>${lg}</div>${shop}<div class="rwBag" role="group" aria-label="ไอเทมที่ถือ ${RUN.items.length} จาก ${RUN_SLOTS}">${bag}${pop}</div>`}
  byId('rwNext').innerHTML=`ด่าน ${RUN.idx+1}${boss?' · <span class="bossTag">บอส</span>':''} · <b style="color:${n.col}">${n.name}</b> <span>${n.style}</span>`;
  byId('rwHero').innerHTML=`<b style="color:${h.col}">${h.name}</b> สะสมแล้ว ${RUN.picks.length} อย่าง`;
  renderShop();
  const go=byId('rwGo');go.disabled=RUN.sel==null;go.textContent=RUN.sel==null?'เลือก 1 อย่างก่อน':`ยืนยัน · ไปด่าน ${RUN.idx+1}`;
}
function runPicked(){if(!RUN||RUN.sel==null)return false;RUN.picks.push(RUN.offer[RUN.sel]);runStage();return true}

// the shop screen: the shelves (left), the chosen item and the bag (right)
const coinSvg='<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#ffc94a" stroke="#8a5a12" stroke-width="1.6"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#b9821c" stroke-width="1.3"/></svg>';
function renderShop(){const el=byId('shop');if(!el)return;el.hidden=!(RUN&&RUN.shopOpen);if(el.hidden)return;
  const sel=RUN.shopSel||RUN_SHELF[0][2][0],own=RUN.items.filter(k=>k===sel).length,t=runItem(sel),why=runCantBuy(sel),cat=RUN_SHELF.find(s=>s[2].includes(sel));
  const shelves=RUN_SHELF.map(([nm,col,ks])=>`<div class="shCol" style="--cc:${col}"><h3>${nm}</h3><div class="shGrid">${ks.map(k=>{const [,n,pr,,mg]=runItem(k),lock=mg&&!runMagic(RUN.hero),has=RUN.items.filter(x=>x===k).length,poor=RUN.gold<pr;
    return `<button class="shIt${k===sel?' on':''}${lock?' lock':''}${poor?' poor':''}" data-pick="${k}" aria-pressed="${k===sel}" aria-label="${n} ${pr} ทอง${has?` (มี ${has} ชิ้น)`:lock?' (ใช้ไม่ได้)':''}"><i>${runItemIcon(k)}</i>${has?`<b class="n">×${has}</b>`:''}<span class="pr">${pr}</span></button>`}).join('')}</div></div>`).join('');
  const bag=Array.from({length:RUN_SLOTS},(_,n)=>{const k=RUN.items[n];return k?`<button class="shSlot${k===sel?' on':''}" data-pick="${k}" aria-label="${runItem(k)[1]} (ในกระเป๋า)">${runItemIcon(k)}</button>`:'<span class="shSlot" aria-label="ช่องว่าง"></span>'}).join('');
  const act=`<button class="shBuy" data-buyk="${sel}" ${why?'disabled':''}>${coinSvg}ซื้อ${own?'เพิ่ม':''} ${t[2]} ทอง</button>`+(own?`<button class="shBuy sell" data-sellk="${sel}">ขาย 1 ชิ้น +${runSellPrice(sel)} ทอง</button>`:'');
  el.innerHTML=`<div class="shTop"><h2 id="shopH">ร้านค้า</h2><span class="shGold">${coinSvg}<b>${RUN.gold}</b></span><button class="shX" data-closeshop aria-label="ปิดร้านค้า">✕</button></div>
<div class="shMain"><div class="shShelves">${shelves}</div>
<div class="shSide"><div class="shCard" style="--cc:${cat[1]}"><div class="shHd"><i>${runItemIcon(sel)}</i><span><b>${t[1]}</b><small>${cat[0]}${t[4]?' · ใช้มานา':''}</small></span></div>
<p class="d">${t[3]}</p><p class="p">ราคา ${coinSvg}<b>${t[2]}</b>${own?` · มีอยู่ ${own} ชิ้น`:''}</p><p class="stk${runStacks(sel)?'':' no'}">${runStacks(sel)?'ทับซ้อนได้':'ทับซ้อนไม่ได้'}</p>${why?`<p class="why">${why}</p>`:''}${act}</div>
<div class="shBag"><small>กระเป๋า ${RUN.items.length}/${RUN_SLOTS}</small><div>${bag}</div></div></div></div>`}
