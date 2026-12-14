/* ศึกสติ๊กแมน · status: สถานะกลางที่หลายตัวใส่ให้กันได้และเอนจินรู้จักเอง
   พิษ/ช้า (poison, slow, fogSlow), สับสน (confuse), ผนึกสกิล (silence), ตรึง (rooted), หายจากสนาม (banished), ล่องหน (vanish),
   เวลาช้า (tslow: เอนจินตั้งให้เองจาก hook timeWarp), ifr (ช่วงพุ่งที่โดนตัวไม่ได้) และ dashing
   ตัวเลขใน tick คือลำดับการทำงานเทียบกับ tick ของตัวละคร (ดูตารางใน CLAUDE.md) */
const POISON='#a6e34a';
// poison weakens: the victim moves and swings slower than a plain slow, and every hit they land does less
const drag=f=>f.poison>0||f.fogSlow>0?2:f.slow>0?1:0,weak=f=>f.poison>0?.7:1;
function afflict(f,o,slow,poison){if(o.st==='ko')return;const ns=!(o.slow>0),np=!(o.poison>0);
  o.slow=Math.max(o.slow||0,slow);o.poison=Math.max(o.poison||0,poison);o.poisonSrc=f;
  if(ns&&slow)pop(o.x,o.y-178,'เชื่องช้า!','#e9b8ff',1);if(np&&poison)pop(o.x,o.y-150,'ติดพิษ! อ่อนแรง',POISON,1)}
defineState({tslow:false,slow:0,banished:0,vanish:0,poison:0,poisonSrc:null,rooted:0,confuse:0,silence:0,fogSlow:0});
addHook('tick',[200,(f,o)=>{ // poison and slowness
  if(f.poison>0){f.poison--;const src=f.poisonSrc||f;
    if(G.f%4===0)monoRun(isMirror(src),()=>parts.push({x:f.x+R(-14,14),y:f.y-R(20,120),vx:R(-.3,.3),vy:-R(.6,1.4),life:RI(18,30),col:Math.random()<.5?POISON:'#6fbf2a',r:R(2,3.5),fl:1}));
    if(f.poison%45===0&&!G.ult&&G.phase==='fight'&&f.st!=='ko'){dotHurt(src,f,1);pop(f.x+R(-12,12),f.y-130,'1',POISON);if(f.hp<=0)ko(src,f)}}
  if(f.slow>0){f.slow--;if(G.f%6===0)monoRun(isMirror((f.poisonSrc||f)),()=>parts.push({x:f.x+R(-24,24),y:f.y-R(10,140),vx:0,vy:R(.2,.6),life:RI(24,36),col:'#e9b8ff',r:R(1.5,2.5),fl:1}))}
}],'status');
addHook('tick',[400,f=>{
  if(f.banished>0){f.banished--;f.vx=f.vy=0;if(f.st!=='stun'&&f.st!=='ko')set(f,'stun');if(f.banished===0&&f.st==='stun')idle(f)} // gone into another dimension
}],'status');
addHook('tick',[500,f=>{if(f.vanish>0)f.vanish--}],'status');
addHook('tick',[800,f=>{if(f.ifr>0)f.ifr--}],'status');
addHook('tick',[1000,f=>{if(f.confuse>0)f.confuse--;if(f.silence>0)f.silence--;if(f.fogSlow>0)f.fogSlow--}],'status');
addHook('tick',[1100,f=>{if(f.dashing&&f.st!=='skill'&&!(FORMS[f.st]&&FORMS[f.st].keepDash&&FORMS[f.st].keepDash(f.t)))f.dashing=0}],'status'); // a dash ends with its move
addHook('tick',[1200,f=>{if(f.rooted>0){f.rooted--;f.vx=0}}],'status');

// HP regen (ผู้ใช้ 14 ธ.ค.): every fighter heals a little of their max HP each second; หัวใจยักษ์ adds to it in เส้นทางนักดาบ
const HP_REGEN=.001; // 0.1% of max HP a second
addHook('tick',[1060,f=>{if(G.phase!=='fight'||f.st==='ko'||f.clone||f.hp>=100)return;healHp(f,(HP_REGEN+(f.mods&&f.mods.regen||0))*100*HPM/60)}],'status');
