/* ศึกสติ๊กแมน · ai: สมองของนักดาบ หลบด้วยการพุ่ง (DODGE) ตั้งการ์ด กระโดด เลือกท่าฟัน และตัดสินใจใช้สกิลกับท่าไม้ตาย */
/* ---------- AI ---------- */
/* ---------- dodging by dashing: fighters whose kit can dash or vanish use it to get out of the way of anything flying at them ---------- */
const unseen=(f,o)=>hooks('unseen').some(h=>h.fn(f,o)); // can f not make out what o is doing?
function incoming(f){let best=null,eta=1e9; // the soonest projectile heading this way
  const see=(x,y,vx,ref)=>{if(Math.abs(vx)<3||Math.sign(f.x-x)!==Math.sign(vx)||Math.abs(f.x-x)>300||Math.abs(y-(f.y-90))>95)return;const e=(Math.abs(f.x-x)-50)/Math.abs(vx);if(e<eta){eta=e;best=ref}};
  projs.forEach(p=>{if(p.o!==f)see(p.x,p.y,p.vx,p)});ufx.forEach(u=>{if(typeof u._vx==='number'&&u.summonOf!==f)see(u.x,u.y,u._vx,u)});return best?{p:best,eta}:null}
function tryDodge(f,o){const D=DODGE[f.ult];if(!D||f.silence>0||f.y<GY||f.tslow)return false;const th=incoming(f);if(!th||th.p._dodge===f.id)return false;
  if(th.eta<D.wind-1){th.p._dodge=f.id;return false} // too late to dash: guard or jump as usual
  if(th.eta>D.wind+10)return false; // not yet, wait for the right moment
  th.p._dodge=f.id;if(Math.random()>.75)return false;
  if(D.form){set(f,D.form);f.mh=-1;f.aid++;f.cd=RI(4,10);pop(f.x,f.y-172,'หลบ!',f.col);return true}
  if(f.en<MANA)return false;castSkill(f,o);if(D.skip)f.t=D.skip;pop(f.x,f.y-172,'หลบ!',f.col);return true}
function brain(f,o){
  if(f.hexT>0)return; // hexed into a chicken (an item of เส้นทางนักดาบ): no attacking, blocking, dodging or casting until it wears off
  if(f.st==='block'&&tryDodge(f,o))return; // a raised guard can still turn into a dash out of the way
  if(!['idle','walk','air'].includes(f.st))return;
  const dx=o.x-f.x,d=Math.abs(dx);let dir=Math.sign(dx)||1;
  if(f.confuse>0&&Math.random()<.5)dir=-dir; // confused: wanders the wrong way
  if(f.st==='air'){
    if(!f.used&&d<150&&f.vy>-7&&Math.sign(f.vx)===dir){set(f,'airslash');f.used=true;f.aid++}
    return;
  }
  const KF=KITS[f.ult],magic=KF.magic!==false,ai=KF.ai||{}; // a kit without magic has no skills and no ultimate
  if(magic&&f.en>=100&&f.hp<40&&f.ultCd<=0&&!(f.silence>0)&&o.st!=='ko'&&!(o.banished>0)&&!o.clone&&f.y>=GY){startUlt(f,o);return}
  if(f.y>=GY&&tryDodge(f,o))return;
  const A=ATK[o.st]||formA(o),melee=(A&&A.rg>0&&d<210&&o.t<A.w)||(o.st==='skill'&&o.t<10&&(o.big?SKILL2:SKILL)[kitOf(o)].lead<90);
  const pr=projs.find(p=>p.o!==f&&Math.sign(f.x-p.x)===Math.sign(p.vx)&&Math.abs(f.x-p.x)<260);
  if(f.tslow)f.blockAt=0; // caught in slowed time: far too slow to see anything coming
  if((melee||pr)&&f.seen!==o.aid&&!f.tslow){
    f.seen=o.aid;const r=Math.random();
    if(unseen(f,o))return; // the foe's kit can hide the cut coming (fog)
    if(r<f.pb*(f.confuse>0?.45:1)){
      const lead=melee?(A?A.w-o.t:(o.big?SKILL2:SKILL)[kitOf(o)].lead-o.t):Math.max(1,Math.round((Math.abs(f.x-pr.x)-30)/8));
      f.blockAt=G.f+Math.max(0,RI(-6,lead-1));f.blockDur=30;
    }else if(r<f.pb+f.agi){jump(f,pr?dir:-dir);return}
  }
  if(f.blockAt&&G.f>=f.blockAt){f.blockAt=0;set(f,'block');f.dur=f.blockDur;return}
  if(f.blockAt)return;
  const atk=st=>{set(f,st);f.mh=-1;if(FORMS[st]&&FORMS[st].name&&Math.random()<.6)pop(f.x,f.y-172,FORMS[st].name,f.col);if(f.confuse>0&&Math.random()<.45)f.s=-f.s;f.aid++;f.blockAt=0;f.cd=Math.round(RI(4,18)*(1.3-f.agg))};
  if(o.rooted>0&&d<150&&f.cd<=0){atk(d<125?'men':'kesa');return}
  if(o.rooted>0&&d>=150){f.st='walk';f.wd=dir;f.cd=0;return}
  if(f.counter){f.counter=false;if(d<150){atk(Math.random()<.5?'flick':'kesa');return}}
  if(f.cd>0){const dg=drag(f);if(!(dg&&G.f%(dg>1?2:4)===0))f.cd--;if(f.st==='walk'&&f.wd===dir&&d<125)idle(f);return}
  const r=Math.random();
  const spend=(f.hp>=50||f.ultCd>240)&&!(f.silence>0)&&magic; // sealed by the fog: no skills at all
  {const S1=SKILL[skillKit(f,0)];if(S1&&S1.eager&&f.en>=MANA&&spend&&r<S1.want(d,f)*.35){castSkill(f,o);return}} // eager kits reach for skill 1 even with mana for skill 2
  if(f.en>=2*MANA&&spend&&Math.random()<SKILL2[skillKit(f,1)].want(d,f)*.8){castSkill(f,o,1);return}
  if(f.en>=MANA&&f.en<2*MANA&&spend&&r<SKILL[skillKit(f,0)].want(d,f)*.35){castSkill(f,o);return}
  if(ai.mid&&ai.mid(f,o,d,r,atk))return; // a kit's own way to close the gap
  if(d>135){
    if(ai.far&&ai.far(f,o,d,r))return; // a kit's own thing to do from afar
    if(d<290&&r<f.jumpy){jump(f,dir);return}
    f.st='walk';f.wd=dir;f.cd=RI(10,30);return;
  }
  if(d<65&&r<.5){f.st='walk';f.wd=-dir;f.cd=RI(8,16);return}
  if(r<f.agg&&ai.attack&&ai.attack(f,o,d,r,atk))return; // a kit's own attack forms in place of the four plain cuts
  if(r<f.agg){
    const wt=f.pow>=1.1?[.15,.3,.25,.3]:f.spd>=3?[.5,.25,.15,.1]:[.35,.3,.2,.15],names=['flick','kesa','kiriage','men'];
    let q=Math.random(),i=0;while(i<3&&q>wt[i]){q-=wt[i];i++}atk(names[i]);return}
  if(r<f.agg+.15){f.st='walk';f.wd=-dir;f.cd=RI(10,22);return}
  f.st='idle';f.cd=RI(6,18);
}
