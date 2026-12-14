/* ศึกสติ๊กแมน · combat: การฟัน ปัด คริ เคโอ เลือด ท่าไม้ตาย สกิล การยืมท่า และร่างแยก
   จุดที่แต่ละตัวมีผลพิเศษ (เกราะ ต้านเวท คริแน่นอน ไฟติดดาบ ฯลฯ) เรียกผ่าน hook ทั่วไป ไม่มีชื่อตัวละครในไฟล์นี้ */
/* ---------- combat ---------- */
function deflect(o,cx,cy){sfx('deflect');
  healHp(o,5);o.gh=Math.max(o.gh,o.hp);o.en=Math.min(100,o.en+30);
  set(o,'parry');o.dur=14;o.counter=true;
  sparks(cx,cy,70,11);flashFx(cx,cy,90);
  pop(cx,cy-26,'Deflect!',o.col,1);pop(o.x,o.y-185,'+5 เลือด  +มานา','#8dffb0');
  G.hitstop=13;G.shake=8;
}
// hooks that let kits change a sword cut: see CLAUDE.md
const evade=(f,o,kind)=>{for(const h of hooks('evade'))if(h.fn(f,o,kind))return true;return false};
const hardHit=f=>hooks('heavy').some(h=>h.fn(f));
const sureCrit=f=>{let c=false;for(const h of hooks('sureCrit'))if(h.fn(f))c=true;return c};
const dmgText=(o,dd,crit)=>{for(const h of hooks('dmgText')){const s=h.fn(o,dd,crit);if(s!=null)return s}return crit?dd+'!':'-'+dd};
function strike(f,o,A){
  if(o.st==='ko'||o.banished>0||o.vanish>0||o.ifr>0)return;
  const dx=(o.x-f.x)*f.s;
  if(dx<-10||dx>A.rg||Math.abs(o.y-f.y)>80)return;
  if(evade(f,o,'strike'))return; // the foe's own kit can make the swing find nothing (fog)
  f.hit=true;let raw=R(A.dmg[0],A.dmg[1])*f.pow*weak(f);for(const h of hooks('cutMul'))raw*=h.fn(f);if(f.mods)raw*=f.mods.cut;const dmg=Math.round(raw); // f.mods: เส้นทางนักดาบ's picks (run.js); fighters elsewhere have none
  // blades meet mid-swing
  const OA=ATK[o.st];if(OA&&OA.rg>0&&o.t>=OA.w-4&&o.t<OA.w+OA.sf+2&&!o.hit&&o.s===-f.s){
    o.hit=true;const cx=(f.x+o.x)/2,cy=Math.min(f.y,o.y)-100;
    sfx('clash');sparks(cx,cy,45,9);flashFx(cx,cy,70);pop(cx,cy-24,'เคร้ง!','#ffe9a0',1);
    set(f,'recoil');set(o,'recoil');f.dur=o.dur=16;f.vx=-f.s*7;o.vx=f.s*7;G.hitstop=10;G.shake=7;return;
  }
  if((o.st==='block'||o.st==='parry')&&o.s===-f.s){
    const cx=o.x+o.s*34,cy=o.y-104;
    const heavy=hardHit(f)||!!A.blunt; // cuts that kits make heavy (rage), a foot or a head driven into the guard, cannot be deflected and crush through it
    if(o.st==='block'&&o.t<=7&&!heavy){
      deflect(o,cx,cy);set(f,'recoil');f.dur=28;f.vx=-f.s*6;return;
    }
    const d=Math.max(1,Math.round(dmg*(heavy?.4:.15)));hurtHp(o,d,1);o.vx=f.s*A.kb*(heavy?1.8:.9);
    if(heavy){sfx(A.blunt?'smack':'clash');sparks(cx,cy,40,9);flashFx(cx,cy,80);pop(cx,cy-22,A.blunt?'ทลายการ์ด!':'ทะลวง!',f.col,1);set(o,'recoil');o.dur=20;G.shake=8}
    else{sfx('block');sparks(cx,cy,24,6);pop(cx,cy-18,'ปัด','#fff3c2')}
    f.en=Math.min(100,f.en+dmg*2);o.en=Math.min(100,o.en+dmg*2);G.hitstop=5;G.shake=3;
    if(o.hp<=0)ko(f,o);return;
  }
  const hx=o.x-f.s*10,hy=o.y-(A.hy||88);
  const crit=sureCrit(f)||Math.random()<(f.mods?f.mods.critP:.12),dd=crit?Math.round(dmg*R(2,3)*(f.mods?f.mods.critD:1)):dmg;
  sfx(A.blunt?'smack':crit?'crit':'hit',A.hv);if(A.blunt&&crit)sfx('crit');hurtHp(o,dd,1);if(f.mods&&f.mods.steal)healHp(f,dd*f.mods.steal);set(o,'hurt');o.vx=f.s*A.kb*(crit?1.6:1);if(A.hv||crit||o.y<GY)o.vy=crit?-7:-5;
  burst(hx,hy,'#fff',10,5);burst(hx,hy,f.col,14,4);
  if(crit){const hl=Math.max(3,Math.round(dd*.3));healHp(f,hl);f.gh=Math.max(f.gh,f.hp);pop(f.x,f.y-150,'+'+hl,'#7dffa0',1);pop(hx,hy-30,dmgText(o,dd,1),'#ff2a2a',2);flashFx(hx,hy,110);burst(hx,hy,'#ff2a2a',26,7);G.hitstop=16;G.shake=16}
  else pop(hx,hy-14,dmgText(o,dd,0),'#fff');
  if(A.blunt){flashFx(hx,hy,58);burst(hx,hy,'#fff',8,6);sparks(hx,hy,14,6); // a bone-deep thud, no cut
    if(A.daze&&o.st!=='ko'&&o.hp>0){set(o,'recoil');o.dur=A.daze;o.vx=f.s*A.kb*.6;pop(o.x,o.y-178,'มึน!','#ffe9a0',1);for(let i=0;i<5;i++)parts.push({x:o.x+R(-16,16),y:o.y-150,vx:R(-1.5,1.5),vy:-R(.5,1.5),life:RI(20,30),col:'#ffe9a0',r:R(2,3),fl:1})}}
  else slashFx(hx,hy,(A.B[3]>2?-.9:A.B[3]<.8?-1:.7)*f.s,f.col);
  for(const h of hooks('onCut'))h.fn(f,o); // a cut has landed: blade buffs take hold (fire, ice, echoes of the past)
  if(!crit){G.hitstop=Math.round(4+4*(A.aw||1));G.shake=3+6*(A.aw||1)}
  f.en=Math.min(100,f.en+dd*3);o.en=Math.min(100,o.en+dd*2);
  if(o.hp<=0)ko(f,o);
}
function ko(f,o){
  if(o.clone){killClone(o);return}if(f.clone)f=f.owner; // a clone's kill counts for its owner
  if(G.winner)return; // already decided this round
  sfx('ko');o.hp=0;set(o,'ko');o.vx=f.s*9;o.vy=-9;f.wins++;projs=[];
  G.phase='ko';G.pt=0;G.slowT=50;G.hitstop=14;G.shake=14;G.winner=f;
  msg('K.O.!',150);burst(o.x,o.y-70,'#fff',30,7);burst(o.x,o.y-70,f.col,24,6);
  addLog(`ยกที่ ${G.round} — <b style="color:${f.col}">${f.name}</b> ชนะด้วย K.O. (เลือดเหลือ ${Math.ceil(f.hp*HPM)})`);
}
function fire(f){projs.push({x:f.x+f.s*50,y:f.y-80,vx:f.s*8,o:f,t:0});G.shake=5}
function jump(f,dir){set(f,'air');f.vy=-13;f.vx=dir*4.6*[1,.75,.6][drag(f)];f.used=false;f.y-=1;f.aid++;f.blockAt=0}

/* ---------- ultimates ---------- */
let ufx=[];
let HPM=2;try{HPM=+localStorage.getItem('sd-hpm2')||2}catch(e){}
// every 'hurt' hook takes (o, damage, fromMagic) and returns the damage left, or null when the wound is taken away entirely; 'heal' hooks the same for healing
const hurtHp=(o,d,m)=>{if(o.clone){if(d>0)killClone(o);return}if(o.mods)d*=o.mods.taken;for(const h of hooks('hurt')){d=h.fn(o,d,m);if(d===null)return}o.hp=Math.max(0,o.hp-d/HPM)},healHp=(o,h)=>{for(const k of hooks('heal')){h=k.fn(o,h);if(h===null)return}o.hp=Math.min(100,o.hp+h/HPM)};
// skill damage that lands by itself (burns, poison, frost, fog, swarms...): hurt like hurtHp, and the caster's spell lifesteal (เส้นทางนักดาบ) heals from it too
const dotHurt=(src,o,d)=>{hurtHp(o,d);if(src&&src!==o&&src.mods&&src.mods.sSteal)healHp(src,d*src.mods.sSteal)};
const ULT_CD=2400; // 40 s between ultimates, carried across rounds
function startUlt(f,o){sfx('ult');const KF=KITS[f.ult];if(KF.ultBegin)KF.ultBegin(f,o);
  f.ultUsed=true;f.ultCd=f.mods?Math.round(ULT_CD*f.mods.ultCd):ULT_CD;f.en=0;f.blockAt=0;f.s=o.x>f.x?1:-1;
  set(f,'ultpose');set(o,'stun');f.vx=o.vx=0;projs=[];ufx=ufx.filter(u=>u.summonOf===f); // summons (a swarm's bugs) stay through their owner's ultimate
  G.ult={f,o,t:0};G.msg=null;G.camT={x:f.x+f.s*105,y:f.y-62,z:2.1};G.darkT=1;
  addLog(`ยกที่ ${G.round} — <b style="color:${f.col}">${f.name}</b> ปลดปล่อยดาบ!`);
}
function endUlt(){
  const U=G.ult;G.ult=null;G.camT=null;G.darkT=0;
  if(G.phase==='ult')G.phase='fight';
  if(U.f.st!=='ko'&&U.f.st!=='win'){idle(U.f);U.f.cd=24}
  if(U.o.st==='stun')idle(U.o);
}
function runUlt(){
  const U=G.ult,f=U.f,o=U.o,t=++U.t;
  if(t<110){
    if(t%14===0&&f.tipW)fxs.push({ty:'ring',x:f.tipW[0],y:Math.min(GY,f.tipW[1]),col:f.col,t:0,life:42});
    if(t%2===0)parts.push({x:f.x+R(-45,45),y:f.y-R(0,30),vx:R(-.3,.3),vy:-R(1.2,3.5),life:RI(30,55),col:Math.random()<.3?'#fff':f.col,r:R(1.5,3),fl:1});
    if(t===100){G.camT={x:(f.x+o.x)/2,y:H/2+10,z:1.12};G.darkT=.84}
    return;
  }
  const e=t-110;
  if(monoRun(isMirror(f),()=>ULT[kitOf(f)](f,o,e))&&!ufx.length)endUlt();
}
function resist(o,d,x,y){ // magic damage meets the target's own wards: the first 'resist' hook that answers decides
  for(const h of hooks('resist')){const r=h.fn(o,d,x,y);if(r!==undefined)return r}return d}
function ultHit(f,o,d,fin,x,y){sfx(fin?'boom':'hit',0);
  x=x??o.x;y=y??o.y-90;d=Math.max(1,Math.round(d*1.6*weak(f)*(f.mods?f.mods.ult:1)));d=resist(o,d,x,y);hurtHp(o,d,1);if(f.mods&&f.mods.sSteal)healHp(f,d*f.mods.sSteal);o.fl=5; // เส้นทางนักดาบ: ดูดเลือดจากสกิล (อัลตินับเป็นสกิล)
  sparks(x,y,fin?60:14,fin?12:6);burst(x,y,f.col,fin?34:10,fin?8:4);
  pop(x+R(-22,22),y-24+R(-16,16),''+d,f.col,fin?2:1);
  G.shake=Math.max(G.shake,fin?20:6);G.hitstop=fin?16:2;
  if(fin){flashFx(x,y,170);G.slowT=Math.max(G.slowT,36);set(o,'hurt');o.vx=Math.sign(o.x-f.x||f.s)*11;o.vy=-8;if(o.hp<=0)ko(f,o)}
}
function cut(f,o,a,d,fin){slashFx(o.x+R(-10,10),o.y-90+R(-20,20),a,f.col);slashFx(o.x,o.y-90,a+R(-.2,.2),'#fff');ultHit(f,o,d,fin)}
let HITBY=null; // who is landing the blow right now (set around strike, skillHit and ultHit), so a blood shell knows whom to hurt back
let props=[]; // summoned things that stand on the field (trees, fog, flowers...), drawn behind the fighters

/* ---------- skills ---------- */
const MANA=100/3;
const KIT=()=>ROSTER.map(r=>r.ult).filter(k=>!KITS[k].mirror&&KITS[k].magic!==false); // every kit whose moves can be borrowed
const kitOf=f=>{const KF=KITS[f.ult];return KF.kitOf?KF.kitOf(f):f.ult}; // whose moves this fighter is using right now
const nameOfKit=k=>(ROSTER.find(r=>r.ult===k)||{}).name||'';
const skillKit=(f,big)=>{const KF=KITS[f.ult];return KF.pickSkill?KF.pickSkill(f,big):f.ult}; // the move the AI judges the moment by
const skillPow=f=>{const KF=KITS[f.ult];return KF.skillPow?KF.skillPow(f):f.pow};
function castSkill(f,o,big){sfx('cast',big);const KF=KITS[f.ult];if(KF.castBegin)KF.castBegin(f,o,big);
  f.en-=big?2*MANA:MANA;f.big=!!big;f.aid++;f.blockAt=0;f.s=o.x>f.x?1:-1;set(f,'skill');f.vx=0;f.upose=ST[f.stance||'chudan'];f.uk=.35;
  const S=(big?SKILL2:SKILL)[kitOf(f)];pop(Math.max(170,Math.min(W-170,f.x)),f.y-165,S.name,f.col,big?3:1);
  if(KF.castEnd)KF.castEnd(f,o,big);
  if(big){fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:36});sparks(f.x,f.y-90,26,6);G.shake=Math.max(G.shake,5)}
}
function skillHit(f,o,d,x,y,kb,from){
  if(o.st==='ko'||G.ult||o.banished>0||o.vanish>0||o.ifr>0)return 'miss'; // ifr: mid-dash, too fast to be touched
  if(evade(f,o,'skill'))return 'miss';
  if(f.mods)d*=f.mods.skill;x=x??o.x;y=y??o.y-90;const dir=Math.sign(o.x-(from??f.x))||f.s;
  const facing=from==null||o.s===Math.sign(from-o.x);
  if((o.st==='block'||o.st==='parry')&&facing){
    if(o.st==='block'&&o.t<=7){deflect(o,x,y);return 'deflect'}
    const c=Math.max(1,Math.round(d*.15));hurtHp(o,c);o.vx=dir*3;
    sfx('block');sparks(x,y,24,6);pop(x,y-18,'ปัด','#fff3c2');G.hitstop=5;if(o.hp<=0)ko(f,o);return 'block';
  }
  d=Math.max(1,Math.round(d*skillPow(f)*weak(f)));d=resist(o,d,x,y);hurtHp(o,d,1);if(f.mods&&f.mods.sSteal)healHp(f,d*f.mods.sSteal);set(o,'hurt');o.vx=dir*(kb||6);o.vy=-4;
  burst(x,y,'#fff',10,5);burst(x,y,f.col,14,4);pop(x+R(-10,10),y-16,'-'+d,'#fff');
  sfx('hit',0);G.hitstop=6;G.shake=6;o.en=Math.min(100,o.en+d*2);
  if(o.hp<=0)ko(f,o);return 'hit';
}

/* ---------- clones: shadow copies that hit softly and pop at the first touch (spawned by a kit, run by the engine) ---------- */
let CL=[];
const CLONE_POW=.4,CLONE_LIFE=480;
function spawnClone(f,x){const c=Object.assign({},f,freshState(),{clone:1,owner:f,x:clampX(x),y:GY,vx:0,vy:0,st:'idle',t:0,cd:RI(4,14),p:f.p?{...f.p}:null,trail:[],en:0,ultCd:1e9,pow:f.pow*CLONE_POW,hp:100,gh:100,life:CLONE_LIFE,
    aid:0,seen:-1,blockAt:0,counter:false,hit:false,fl:0,wins:0});
  CL.push(c);poof(c.x,GY-80,f.col);return c}
function killClone(c,quiet){if(c.gone)return;c.gone=1;c.st='ko';c.hp=0;poof(c.x,c.y-80,c.col);if(!quiet)pop(c.x,c.y-150,'ร่างแยกสลาย','#cfcfd8')}
const myClones=f=>CL.filter(c=>c.owner===f&&!c.gone);
function pickTarget(me,foe){const c=[foe,...myClones(foe)].filter(k=>!(k.vanish>0));return c.length?c.reduce((p,k)=>Math.abs(k.x-me.x)<Math.abs(p.x-me.x)?k:p):foe} // the foe goes for whichever body is nearest
