/* ศึกสติ๊กแมน · เพลิงกัลป์ (breath) — สายเผาผลาญ: จุดไฟดาบและกาย เผาศัตรูทีละน้อย */
/* ---------- fire: flames, burning, buffs ---------- */
const AURA=175,ARMOR=.75;
function flame(f,x,y,vx,vy,r,life){const p={x,y,vx,vy,r,life,max:life,fire:1,fl:1,pal:['#fff4c8',f.col,f.dark],col:f.col};if(isMirror(f))monoPart(p);parts.push(p)}
const BLINK_D=6,BLINK_BURN=150; // เพลิงวาบ: the cut, and how long the foe burns after it
function ignite(f,o,dur){if(o.st==='ko')return;sfx('fire');if(!(o.burn>0))pop(o.x,o.y-150,'ติดไฟ!',f.col,1);o.burn=Math.max(o.burn||0,dur);o.burnSrc=f}
// burning blade, burning body and the burn they leave (poison and slowness tick right after, in status.js)
function fireTick(f,o){
  if(f.fireBlade>0){f.fireBlade--;if(f.gripW&&f.tipW&&G.f%2===0){const u=R(.15,1);flame(f,f.gripW[0]+(f.tipW[0]-f.gripW[0])*u,f.gripW[1]+(f.tipW[1]-f.gripW[1])*u,R(-.4,.4),-R(.6,1.8),R(2,4),RI(14,24))}}
  if(f.fireBody>0){f.fireBody--;
    if(G.f%2===0)flame(f,f.x+R(-22,22),f.y-R(10,120),R(-.5,.5),-R(.8,2.2),R(3,6),RI(18,30));
    for(let i=0;i<2;i++){const dx=R(-AURA,AURA);flame(f,f.x+dx,GY-R(0,6),R(-.3,.3),-R(.6,1.8)*(1-Math.abs(dx)/AURA*.6),R(3,6),RI(16,30))}
    if(G.f%15===0&&!G.ult&&G.phase==='fight'&&o.st!=='ko'&&Math.abs(o.x-f.x)<AURA){dotHurt(f,o,1);o.auraAcc=(o.auraAcc||0)+1;
      for(let i=0;i<3;i++)flame(f,o.x+R(-16,16),o.y-R(20,110),R(-1,1),-R(1,2.5),R(3,5),RI(14,22));
      if(o.auraAcc>=4){pop(o.x+R(-10,10),o.y-120,''+o.auraAcc,f.col);o.auraAcc=0}if(o.hp<=0)ko(f,o)}}
  if(f.burn>0){f.burn--;const src=f.burnSrc||f;if(G.f%3===0)flame(src,f.x+R(-16,16),f.y-R(20,125),R(-.5,.5),-R(1,2.4),R(2.5,5),RI(14,24));
    if(f.burn%30===0&&!G.ult&&G.phase==='fight'&&f.st!=='ko'){dotHurt(src,f,2);pop(f.x+R(-12,12),f.y-130,'2',src.col);if(f.hp<=0)ko(src,f)}}
}
// the fire shell round the body and the three sparks on the flame crown as pictures drawn once (IMG, stamped with
// drawImage in their own layer): both redrew a shadowBlur glow every frame, the sparks all match long.
function breathTex(kind,col){const sh=kind==='shell',g=(sh?14:8)*.7,m=g*2.2;
  return IMG.get('breath|'+kind+'|'+col,sh?92+2*m:3.6+2*m,sh?172+2*m:3.6+2*m,(c,S)=>{c.globalCompositeOperation='lighter';c.shadowColor=col;c.shadowBlur=g*S;
    if(sh){c.globalAlpha=.8;c.strokeStyle='#ffe2a8';c.lineWidth=2.5;c.beginPath();c.ellipse(0,0,46,86,0,0,7);c.stroke()}else{c.fillStyle=col;c.beginPath();c.arc(0,0,1.8,0,7);c.fill()}});
}
defineFighter({id:7,key:'breath',
  name:'เพลิงกัลป์',stance:'katsugi',alt:['#8fd4ff','#245a8a'],col:'#ff7a1a',dark:'#a8380a',acc:'flame',style:'สายเผาผลาญ',desc:'จุดไฟดาบและกาย เผาศัตรูทีละน้อย',agg:0.68,pb:0.26,agi:0.12,jumpy:.1,spd:2.6,pow:1.22,
  pose:[.08,6,-4,4.3,.6,.12,-.5,-.7],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {const fw=k=>Math.sin(G.f*.35+k*1.7)*3;shape([[hx+s*11,hy-4],[hx+s*8+fw(0),hy-26],[hx+s*2,hy-13],[hx-s*2+fw(1),hy-31],[hx-s*6,hy-13],[hx-s*13+fw(2),hy-27],[hx-s*12,hy-6]],body);
    if(IMG_ON){const t=breathTex('spark',f.col);[[8,-26,0],[-2,-31,1],[-13,-27,2]].forEach(([dx,dy,k])=>IMG.put(t,hx+s*dx+fw(k),hy+dy,0,1,true));return}
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=f.col;ctx.shadowColor=f.col;ctx.shadowBlur=8;[[8,-26,0],[-2,-31,1],[-13,-27,2]].forEach(([dx,dy,k])=>{ctx.beginPath();ctx.arc(hx+s*dx+fw(k),hy+dy,1.8,0,7);ctx.fill()});ctx.restore()}}},
  icon:'<path d="M12 22c-4 0-7-3-7-7c0-4 4-6 4-11c3 2 4 4 4 6c1-1 2-2 2-4c2 2 4 5 4 9c0 4-3 7-7 7z"/>',
  sktxt:[['เพลิงวาบ','แวบหายไปในเปลวไฟ โผล่ข้างตัวศัตรูแล้วฟันด้วยดาบที่ลุกเป็นไฟ ศัตรูติดไฟ รับดาเมจต่อเนื่อง จากนั้นแวบกลับมายืนที่เดิม'],['กายเพลิง','ลุกเป็นไฟทั้งตัว 7 วินาที ต้านทานดาเมจ 25% และเผาคู่ต่อสู้ที่เข้ามาใกล้'],['ลมหายใจกัลป์','พ่นไฟเป็นสายยาวใส่คู่ต่อสู้ แล้วทิ้งให้ติดไฟอีก 5 วินาที']],
  skill:{name:'เพลิงวาบ',lead:12,want:d=>d>120?.3:.15,run(f,o,t){ // ผู้ใช้ 12 ธ.ค. (แทนดาบเพลิง): gone in a burst of flame, a burning cut from beside the foe, and back where he stood
    const burst=(x,n)=>{for(let i=0;i<n;i++)flame(f,x+R(-22,22),f.y-R(10,150),R(-2.5,2.5),-R(1,4),R(3,7),RI(16,28));fxs.push({ty:'ring',x,y:f.y-80,col:f.col,t:0,life:18})};
    if(t===1){f.fx0=f.x;f.upose=[.3,-10,20,-2.6,.8,.2,-.5,-.8];f.uk=.6}
    if(t===4){burst(f.x,22);sfx('fire',1);f.vanish=7;f.blockAt=0}                                        // gone
    if(t===10){const side=o.x>f.fx0?1:-1;f.vanish=0;f.x=clampX(o.x+side*62);f.s=-side;f.aid++;burst(f.x,16);f.fireBlade=Math.max(f.fireBlade,24); // there, on the far side of the foe, the blade alight
      f.upose=[-.1,-6,-34,-2.4,.6,.1,-.4,-.6];f.uk=.9}
    if(t===13){f.upose=[.45,50,4,.9,1,.25,-.75,-1.1];f.uk=1;sfx('slash',1); // the burning cut
      const cx=f.x+f.s*40,cy=f.y-100;slashFx(cx,cy,-.7,f.col);slashFx(cx,cy,-.55,'#ffe2a8');for(let i=0;i<14;i++)flame(f,cx+R(-20,20),cy+R(-30,30),R(-2,2),-R(.5,2.5),R(3,6),RI(14,24));
      if(!hiddenFx(o)&&Math.abs(o.x-f.x)<120){const r=skillHit(f,o,BLINK_D,o.x,o.y-90,5,f.x);if(r==='hit')ignite(f,o,BLINK_BURN)}}
    if(t===22){burst(f.x,18);sfx('fire');f.vanish=6}                                                     // gone again
    if(t===27){f.vanish=0;f.x=clampX(f.fx0);f.s=o.x>f.x?1:-1;burst(f.x,14);f.upose=ST.katsugi;f.uk=.4}  // and back where he stood
    return t>=34}},
  skill2:{name:'กายเพลิง',lead:99,want:(d,f)=>f.fireBody>0?0:d<220?.45:.2,run(f,o,t){ // wreathe the body in fire that scalds anyone close
    if(t===1){f.upose=[-.15,6,30,-1.3,.65,.15,-.55,-.75];f.uk=.4}
    if(t===14){sfx('fire',1);f.fireBody=420;fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:36,big:1});flashFx(f.x,f.y-80,120);G.shake=8;
      for(let i=0;i<50;i++)flame(f,f.x+R(-30,30),f.y-R(0,130),R(-3,3),-R(1,4),R(4,8),RI(20,36))}
    return t>=30}},
  ult(f,o,e){ // เพลิงกัลป์: breathes a long river of fire, leaving the foe ablaze
    if(e===0){set(f,'ult');f.upose=[.3,8,28,-1.1,.75,.22,-.55,-.75];f.uk=.4}
    if(e>=12&&e<84){const mx=f.x+f.s*30,my=f.y-120;if(e%8===0)sfx('fire',1);
      for(let i=0;i<7;i++)flame(f,mx,my+R(-4,4),f.s*R(9,17),R(-2.4,2.4)+R(0,1),R(4,9),RI(26,42));
      G.shake=Math.max(G.shake,3);
      if(e%5===0&&(o.x-mx)*f.s>-10&&Math.abs(o.x-mx)<460){ultHit(f,o,2,0,o.x+R(-10,10),o.y-90+R(-30,30));for(let i=0;i<4;i++)flame(f,o.x+R(-20,20),o.y-R(30,120),R(-1,1),-R(1,3),R(4,7),RI(18,28))}}
    if(e===88){ultHit(f,o,10,1);ignite(f,o,300);for(let i=0;i<40;i++)flame(f,o.x+R(-30,30),o.y-R(10,130),R(-4,4),-R(1,5),R(5,10),RI(24,40))}
    if(e===90){f.upose=ATK.men.B;f.uk=.4}
    return e>=118;
  },
  sfx:{
    fire(big){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,big?1600:1000],[big?.7:.35,250]],q:.6,a:.04,d:big?.65:.32,peak:big?.55:.32});nz(t,{type:'highpass',f:[[0,3500]],a:.02,d:.15,peak:.08})},
  },
  state:{fireBlade:0,fireBody:0,burn:0,burnSrc:null},
  ghost:{fireBody:0,fireBlade:0},
  hooks:{
    tick:[100,fireTick],
    hurt:[300,(o,d)=>o.fireBody>0?d*ARMOR:d], // a body of fire takes a quarter less
    dmgText:(o,dd,crit)=>o.fireBody>0?(crit?Math.round(dd*ARMOR)+'!':'-'+Math.max(1,Math.round(dd*ARMOR))+' เกราะ'):null,
    onCut:[100,(f,o)=>{if(f.fireBlade>0)ignite(f,o,180)}],
    drawAura:D=>{const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
  if(f.fireBody>0){const fl=.75+Math.random()*.25,fa=Math.min(1,f.fireBody/30);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fl*fa;
    {ctx.save();const m=ctx.getTransform();ctx.rotate(-Math.atan2(m.b,m.a));ctx.translate(0,Math.max(0,GY-f.y)); // the ring lies flat on the ground under him: not turned with the body when he falls (ผู้ใช้ 12 ธ.ค.), and on the ground when he jumps
    const gg=ctx.createRadialGradient(0,0,10,0,0,AURA);gg.addColorStop(0,f.col+'77');gg.addColorStop(1,f.col+'00');ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(0,0,AURA,AURA*.2,0,0,7);ctx.fill();
    ctx.globalAlpha=fa*(.5+.3*Math.sin(G.f*.3));ctx.strokeStyle=f.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,AURA,AURA*.2,0,0,7);ctx.stroke();ctx.restore();ctx.globalAlpha=fl*fa}
    const ag=ctx.createRadialGradient(hip[0],hip[1]-30,6,hip[0],hip[1]-30,110);ag.addColorStop(0,f.col+'88');ag.addColorStop(1,f.col+'00');ctx.globalAlpha=fl*fa;ctx.fillStyle=ag;ctx.beginPath();ctx.arc(hip[0],hip[1]-30,110,0,7);ctx.fill();
    if(IMG_ON){ctx.restore();IMG.put(breathTex('shell',f.col),hip[0],hip[1]-38,0,fa*(.55+.25*Math.sin(G.f*.5))/.8,true);return}
    ctx.globalAlpha=fa*(.55+.25*Math.sin(G.f*.5));ctx.strokeStyle='#ffe2a8';ctx.lineWidth=2.5;ctx.shadowColor=f.col;ctx.shadowBlur=14;ctx.beginPath();ctx.ellipse(hip[0],hip[1]-38,46,86,0,0,7);ctx.stroke();ctx.restore()}},
    buffed:f=>f.fireBody>0||f.fireBlade>0,
  },
});
