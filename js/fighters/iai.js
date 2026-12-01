/* ศึกสติ๊กแมน · สุวรรณรัตติกาล (iai) — สายชักดาบ: เร็วที่สุดในสนาม บุกไม่ยั้ง */
function blinkCut(f,o,side,dmg){
  const x0=f.x,x1=clampX(o.x+side*80);G.white=Math.max(G.white||0,.3);ufx.push(streak(x0,x1,f.y-70,f.col));f.x=x1;f.s=o.x>f.x?1:-1;
  f.upose=[.3,34,18,1.3,...LL];f.uk=1;const r=skillHit(f,o,dmg,o.x,o.y-90,5,x1);
  if(r==='hit')slashFx(o.x,o.y-90,R(-1.2,1.2),f.col);if(r==='deflect'){set(f,'recoil');f.dur=26}return r;
}
defineFighter({id:4,key:'iai',
  name:'สุวรรณรัตติกาล',stance:'iai',alt:['#fff6c8','#8f8250'],col:'#ffd94a',dark:'#9a7a12',acc:'band',style:'สายชักดาบ',desc:'เร็วที่สุดในสนาม บุกไม่ยั้ง',agg:.76,pb:0.26,agi:.22,jumpy:.14,spd:3.2,pow:1.04,
  pose:[.35,0,32,-1.65,.9,.15,-.7,-1.1],
  dodge:{wind:10,skip:6,mana:1},
  icon:'<path d="M3 15l14-6M15 6l4 2M5 19h14"/>',
  sktxt:[['พริบทอง','วาร์ปไปด้านหลังคู่ต่อสู้แล้วชักดาบฟันหนึ่งครั้ง'],['ทองสามพริบ','วาร์ปฟันรอบตัวคู่ต่อสู้ 3 ครั้ง สลับซ้ายขวา'],['ชักดาบไร้เงา','ชักดาบครั้งเดียวเร็วจนมองไม่ทัน แล้วรอยฟันนับสิบปรากฏขึ้นพร้อมกัน']],
  skill:{name:'พริบทอง',lead:16,want:d=>.25,run(f,o,t){ // blink behind the foe with one golden draw
    if(t===1){f.upose=IAI;f.uk=.45}
    if(t===16){const x0=f.x,side=o.x>f.x?1:-1,x1=clampX(o.x+side*80);G.white=.45;ufx.push(streak(x0,x1,f.y-70,f.col));f.x=x1;
      f.upose=[.3,34,18,1.3,...LL];f.uk=1;
      const r=skillHit(f,o,9,o.x,o.y-90,6,x1);if(r==='hit')slashFx(o.x,o.y-90,R(-1,1),f.col);if(r==='deflect'){set(f,'recoil');f.dur=26}}
    if(t===26){f.s=o.x>f.x?1:-1;f.upose=IAI;f.uk=.3}
    return t>=36}},
  skill2:{name:'ทองสามพริบ',lead:14,want:d=>.3,run(f,o,t){ // three blinks around the foe, a cut at each
    if(t===1){f.upose=IAI;f.uk=.45}
    if(t===14||t===28||t===42){const side=t===28?(f.x>o.x?-1:1):(o.x>f.x?1:-1);if(blinkCut(f,o,side,7)==='deflect')return false}
    if(t===22||t===36){f.upose=IAI;f.uk=.6}
    if(t===52){f.upose=IAI;f.uk=.25}
    return t>=62}},
  ult(f,o,e){ // สุวรรณรัตติกาล: one invisible draw, then the cuts arrive all at once
    if(e===0){set(f,'ult');f.upose=IAI;f.uk=.4}
    if(e===20){G.white=1;const x0=f.x,x1=clampX(o.x+f.s*110);ufx.push(streak(x0,x1,f.y-70,f.col));f.x=x1;f.upose=[.3,34,18,1.3,...LL];f.uk=1}
    if(e===58){f.upose=IAI;f.uk=.22}
    if(e>=66&&e<80&&e%2===0)cut(f,o,R(-1.5,1.5),4);
    if(e===82)cut(f,o,0,6,1);
    return e>=115;
  },
});
