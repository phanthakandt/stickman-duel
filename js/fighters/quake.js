/* ศึกสติ๊กแมน · ภูผาสะท้าน (quake) — สายธรณี: ปักดาบปลุกหินจากผืนดิน รอจังหวะฟันสวน และทำให้แผ่นดินแยก */
/* ---------- quake (ภูผาสะท้าน): rock spikes from the ground, a counter that brings the earth up behind the blade, and the whole arena split open ---------- */
const QUAKE_PALE='#efe2c2',SPIKE_D=12,QC_T=110,QC_CUT=6,QC_ROCK=6,QC_LATE=5; // QC: the counter stance (skill 2)
const ROCK={face:'#7d6a52',lit:'#b39d7c',dark:'#3e3226',rim:'#231a12'}; // stone colours, the same for every fighter (a borrowed move goes grey anyway)
// a jagged stone shard standing on the ground: base half-width w, height h, a little lean; v = 7 jitters fixed per shard
const shardV=()=>Array.from({length:7},()=>R(-.12,.12));
function shardPts(x,y,w,h,lean,v){return[[x-w,y],[x-w*(.62+v[0]),y-h*(.38+v[1])],[x-w*(.3+v[2]),y-h*(.55+v[3])],[x+lean*w,y-h],[x+w*(.32+v[4]),y-h*(.6+v[5])],[x+w*(.66+v[6]),y-h*.34],[x+w,y]]}
function drawShard(x,y,w,h,lean,v,col,a=1,glow=1){if(h<=1||a<=.01)return;const P=shardPts(x,y,w,h,lean,v);
  ctx.save();ctx.globalAlpha=a;ctx.lineJoin='round';
  ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle=ROCK.face;ctx.fill();
  ctx.beginPath();ctx.moveTo(P[0][0],P[0][1]);for(let i=1;i<=3;i++)ctx.lineTo(P[i][0],P[i][1]);ctx.lineTo(x+lean*w*.3,y);ctx.closePath();ctx.fillStyle=ROCK.lit;ctx.fill(); // the lit face
  ctx.beginPath();ctx.moveTo(P[3][0],P[3][1]);for(let i=4;i<7;i++)ctx.lineTo(P[i][0],P[i][1]);ctx.lineTo(x+w*.25,y);ctx.closePath();ctx.fillStyle=ROCK.dark;ctx.globalAlpha=a*.55;ctx.fill();ctx.globalAlpha=a;
  ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.strokeStyle=ROCK.rim;ctx.lineWidth=2;ctx.stroke();
  if(glow){ctx.globalCompositeOperation='lighter';ctx.strokeStyle=col;ctx.lineWidth=2;ctx.globalAlpha=a*glow*.85; // a crack of the fighter's colour glowing up the shard
    ctx.beginPath();ctx.moveTo(x+w*.1,y);ctx.lineTo(x-w*.12,y-h*.3);ctx.lineTo(x+w*.08,y-h*.52);ctx.lineTo(x+lean*w*.6,y-h*.78);ctx.stroke()}
  ctx.restore()}
function rubble(x,y,n,col,v=6){for(let i=0;i<n;i++){const an=R(Math.PI*1.05,Math.PI*1.95),s=R(2,v);
  parts.push({x:x+R(-14,14),y:y-R(0,8),vx:Math.cos(an)*s,vy:Math.sin(an)*s,life:RI(18,34),col:Math.random()<.18?col:Math.random()<.5?ROCK.lit:ROCK.face,r:R(2,4.5)})}}
function stoneDust(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+R(-30,30),y:y-R(0,10),vx:R(-1.6,1.6),vy:-R(.2,1.2),life:RI(24,40),col:'#8a7a64',r:R(3,6)})}
function groundCrack(f,x0,x1,life){ // a glowing crack running along the ground from x0 to x1
  const n=Math.max(2,Math.round(Math.abs(x1-x0)/24)),pts=Array.from({length:n+1},(_,k)=>[x0+(x1-x0)*k/n,GY+2+(k&&k<n?R(-3,3):0)]),br=pts.slice(1,-1).filter(()=>Math.random()<.5).map(p=>[p,R(-1,1)>0?1:-1,R(10,22)]);
  return{t:0,upd(){if(++this.t>life)this.dead=1},draw(){const run=Math.min(1,this.t/8),a=Math.min(1,(life-this.t)/16),m=Math.max(1,Math.round(n*run));
    ctx.save();ctx.lineJoin='round';ctx.globalAlpha=a;ctx.strokeStyle=ROCK.rim;ctx.lineWidth=5;ctx.beginPath();for(let k=0;k<=m;k++)k?ctx.lineTo(...pts[k]):ctx.moveTo(...pts[k]);ctx.stroke();
      ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.col;ctx.lineWidth=2.2;ctx.globalAlpha=a*(.7+.3*Math.sin(this.t*.4));ctx.stroke();
      ctx.lineWidth=1.4;ctx.beginPath();for(const [p,d,l] of br)if(Math.abs(p[0]-x0)<=Math.abs(x1-x0)*run){ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+d*l*.6,p[1]+4);ctx.lineTo(p[0]+d*l,p[1]+2)}ctx.stroke();ctx.restore()}}}
// skill 1: one spike of a running line; the line stops at the first spike that lands
function quakeSpike(f,o,x,delay,line,big,dmg=SPIKE_D,sc=1){const v=shardV(),w=(big?34:25)*sc,H=(big?170:112)*sc,lean=R(-.25,.25);
  return{t:0,upd(){this.t++;const e=this.t-delay;
      if(e===0){if(sc===1)sfx('rock');rubble(x,GY,big?18:9,f.col);stoneDust(x,GY,big?6:3);G.shake=Math.max(G.shake,big?10:4);
        if(!big&&!line.hit&&!hiddenFx(o)&&Math.abs(o.x-x)<w+18){const r=skillHit(f,o,dmg,o.x,o.y-60,2,x);
          if(r==='hit'){line.hit=1;o.vy=-11;o.vx=Math.sign(o.x-f.x||f.s)*3;pop(o.x,o.y-178,'ลอยกระเด็น!',f.col,1);rubble(o.x,o.y-40,10,f.col,8)}else if(r==='block'||r==='deflect')line.hit=1}}
      if(e>(big?40:34))this.dead=1},
    draw(){const e=this.t-delay;if(e<0)return;const end=big?40:34,h=H*(e<5?e/5:e<end-10?1:Math.max(0,(end-e)/10));drawShard(x,GY+3,w,h,lean,v,f.col,1,Math.max(0,1-e/end))}}}
// a round stone bursting up out of the ground (the counter's rocks): it heaves up, hangs, then crumbles back
function drawRock(x,y,r,rot,rr,col,a){ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(rot);ctx.lineJoin='round';const N=rr.length,P=rr.map((k,i)=>[Math.cos(i/N*TAU)*r*k,Math.sin(i/N*TAU)*r*k]);
  ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fillStyle=ROCK.face;ctx.fill();
  ctx.save();ctx.clip();ctx.rotate(-rot);ctx.fillStyle=ROCK.lit;ctx.beginPath();ctx.arc(-r*.35,-r*.4,r*.8,0,TAU);ctx.fill();ctx.fillStyle=ROCK.dark;ctx.globalAlpha=a*.55;ctx.beginPath();ctx.arc(r*.55,r*.6,r*.75,0,TAU);ctx.fill();ctx.restore();
  ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.strokeStyle=ROCK.rim;ctx.lineWidth=2.5;ctx.stroke();
  ctx.globalCompositeOperation='lighter';ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.globalAlpha=a*.8;ctx.beginPath();ctx.moveTo(-r*.1,-r*.5);ctx.lineTo(r*.15,0);ctx.lineTo(-r*.05,r*.45);ctx.stroke();ctx.restore()}
function quakeRock(f,o,x,delay,line,dmg,r=24){const rr=Array.from({length:11},()=>R(.82,1.12)),rot0=R(0,TAU),END=30;
  return{t:0,upd(){this.t++;const e=this.t-delay;
      if(e===0){sfx('rock');rubble(x,GY,10,f.col,7);stoneDust(x,GY,3);G.shake=Math.max(G.shake,6);
        if(!line.hit&&dmg&&!hiddenFx(o)&&Math.abs(o.x-x)<r+24){const h=skillHit(f,o,dmg,o.x,o.y-60,3,x);
          if(h==='hit'){line.hit=1;o.vy=-9;o.vx=f.s*4;pop(o.x,o.y-178,'หินกระแทก!',f.col,1);rubble(o.x,o.y-50,10,f.col,8)}else if(h)line.hit=1}}
      if(e>END)this.dead=1},
    draw(){const e=this.t-delay;if(e<0)return;const up=e<5?e/5:1,sink=e>END-10?(e-(END-10))/10:0,y=GY+r-(r*1.9)*up+r*1.6*sink;
      drawRock(x,y,r,rot0+e*.02*f.s,rr,f.col,Math.max(0,1-sink*.8))}}}
function quakeTick(f){if(f.qCharge>0&&f.st!=='skill')f.qCharge=0} // knocked out of the stance (or it ended): no more counters
defineFighter({id:22,key:'quake',
  name:'ภูผาสะท้าน',stance:'iwa',alt:['#a8c8e8','#2e4a6a'],col:'#d9c39a',dark:'#6b5233',acc:'crag',style:'สายธรณี',desc:'ปักดาบปลุกหินจากผืนดิน รอจังหวะฟันสวน และทำให้แผ่นดินแยกทั้งสนาม',agg:.64,pb:.36,agi:.08,jumpy:.06,spd:2.4,pow:1.17,
  pose:[.14,16,14,2.35,.62,.14,-.5,-.72], // a wide, low stance, the blade held low and forward as if about to be driven into the ground
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D; // a crown of jagged stone, a glowing crack in the tallest shard
    shape([[hx-s*13,hy-5],[hx-s*11,hy-19],[hx-s*6,hy-13],[hx-s*1,hy-30],[hx+s*4,hy-14],[hx+s*9,hy-23],[hx+s*13,hy-6]],flash?'#fff':ROCK.face);
    ctx.save();ctx.fillStyle=ROCK.lit;ctx.beginPath();ctx.moveTo(hx-s*11,hy-17);ctx.lineTo(hx-s*7,hy-11);ctx.lineTo(hx-s*2,hy-26);ctx.lineTo(hx-s*1,hy-12);ctx.lineTo(hx-s*11,hy-7);ctx.closePath();ctx.fill();
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.col;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(hx-s*1,hy-10);ctx.lineTo(hx-s*2.5,hy-18);ctx.lineTo(hx-s*.5,hy-24);ctx.stroke();ctx.restore()}},
  icon:'<path d="M2 21h20M4 21l4-11 3 5 3-10 3 8 2-3 3 11M12 5v-3M9 8 7 6M15 8l2-2"/>',
  sktxt:[['หินผุดผา','ปักดาบลงดิน หินแหลมผุดขึ้นเรียงกันเป็นแนวไล่ไปหาศัตรูทีละแท่ง แท่งแรกที่โดนทำให้ศัตรูกระเด็นลอยขึ้น'],['ภูผารอสวน','ย่อตัวชาร์จพลังดินรอจังหวะ ถ้าศัตรูโจมตีเข้ามาระหว่างชาร์จ การโจมตีนั้นจะพลาด แล้วฟันสวนกลับทันที พร้อมก้อนหินระเบิดขึ้นจากดินเรียงไปตามทิศดาบ ถ้าไม่มีใครเข้ามา หมดเวลาแล้วปล่อยหินออกไปเองแบบเบากว่า'],['ธรณีพิโรธ','ปักดาบจนแผ่นดินแยกทั่วสนาม หินแหลมผุดขึ้นเต็มสนามประลองเป็นระลอกไล่ไปจนสุดทั้งสองฝั่ง 2 ระลอก กระแทกศัตรูทุกระลอก แล้วเสาหินยักษ์พุ่งขึ้นใต้เท้าศัตรูพร้อมหินร่วงทั่วสนาม']],
  skill:{name:'หินผุดผา',lead:14,want:d=>d>90&&d<420?.35:.08,run(f,o,t){ // drive the blade into the ground: a line of rock spikes runs at the foe
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===10){f.upose=[.45,30,40,.2,...LL];f.uk=.8;sfx('quake');G.shake=Math.max(G.shake,8);flashFx(f.x+f.s*40,GY-10,70);rubble(f.x+f.s*40,GY,12,f.col);
      const line={hit:0},x0=f.x+f.s*40;ufx.push(groundCrack(f,x0,clampX(f.x+f.s*390),46));
      for(let k=0;k<6;k++){const x=f.x+f.s*(78+k*58);if(x<20||x>W-20)break;ufx.push(quakeSpike(f,o,x,k*4,line))}}
    if(t===30){f.upose=ST.iwa;f.uk=.3}
    return t>=36}},
  skill2:{name:'ภูผารอสวน',lead:99,want:(d,f)=>d<230?.6:d<330?.25:.06,run(f,o,t){ // ผู้ใช้ 12 ธ.ค.: he sinks into the ground and waits; whatever comes at him finds nothing, and he cuts back with the earth behind the blade
    const rocks=(n,dmg,gap)=>{const line={hit:0};for(let k=0;k<n;k++){const x=f.x+f.s*(70+k*gap);if(x<20||x>W-20)break;ufx.push(quakeRock(f,o,x,2+k*3,line,dmg,22+k*2))}};
    if(t===1){f.upose=[.38,-34,26,-2.75,1.05,.32,-.72,-1.05];f.uk=.35;f.qCharge=QC_T;f.qTrig=0;f.qDone=0;sfx('stonearmor');fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:30,big:1})}
    if(!f.qDone&&f.qCharge>0){f.qCharge--; // charging: the ground stirs round his feet
      if(t%3===0)parts.push({x:f.x+R(-50,50),y:GY-R(0,6),vx:R(-.4,.4),vy:-R(.6,2),life:RI(14,24),col:Math.random()<.4?f.col:ROCK.lit,r:R(1.4,2.6),fl:Math.random()<.3?1:0});
      if(t%20===10)fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:22});
      if(f.qTrig){f.qDone=t;f.qCharge=0;const foe=o;f.s=foe.x>f.x?1:-1; // something came at him: the counter
        f.upose=[.42,52,0,.55,1,.25,-.75,-1.1];f.uk=1;sfx('clash');sfx('quake');G.hitstop=6;G.shake=12;flashFx(f.x+f.s*40,f.y-100,110);pop(f.x,f.y-210,'สวนกลับ!',f.col,2);
        if(!hiddenFx(foe)&&Math.abs(foe.x-f.x)<150)skillHit(f,foe,QC_CUT,foe.x,foe.y-90,6,f.x);
        rubble(f.x+f.s*40,GY,20,f.col,8);ufx.push(groundCrack(f,f.x+f.s*30,clampX(f.x+f.s*420),40));rocks(6,QC_ROCK,62)}
      else if(f.qCharge===0){f.qDone=t;f.upose=[.42,52,0,.55,1,.25,-.75,-1.1];f.uk=.9;sfx('quake');G.shake=6;rocks(3,QC_LATE,62)}} // nothing came: he lets it go anyway, smaller
    if(f.qDone&&t===f.qDone+16){f.upose=ST.iwa;f.uk=.3}
    return f.qDone&&t>=f.qDone+24}},
  ult(f,o,e){ // ภูผาสะท้าน: ธรณีพิโรธ (ผู้ใช้ 12 ธ.ค.: ให้อลังการ). The blade driven into the ground splits the whole arena; the earth heaves up in
    // two waves running out to both edges, each slamming into the foe, then a pillar of stone tears up under their feet and the sky rains rock
    const wave=(sc,step,off,dmg)=>{const hitAt={};for(let x=(f.x%step)+off;x<W;x+=step){const d=Math.abs(x-f.x),dl=Math.round(d/step*2.2);ufx.push(quakeSpike(f,o,x,dl,{hit:1},1,0,sc*R(.8,1.15)))}
        return e+Math.round(Math.abs(o.x-f.x)/step*2.2)}; // the frame the wave reaches the foe
    if(e===0){f.qW1=f.qW2=-1;set(f,'ult');f.upose=RAISE;f.uk=.3;sfx('stonearmor');sfx('quake')}
    if(e>0&&e<24){G.shake=Math.max(G.shake,3+e/6);if(e%2===0)parts.push({x:R(0,W),y:GY-R(0,4),vx:0,vy:-R(1,3),life:RI(14,22),col:Math.random()<.4?f.col:ROCK.lit,r:R(1.5,3),fl:1})}
    if(e===24){f.upose=[.5,30,44,.15,...LL];f.uk=.9;sfx('quake',1);G.shake=26;flashFx(f.x+f.s*40,GY-10,170);rubble(f.x+f.s*40,GY,34,f.col,10);
      fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:50,big:1});ufx.push(groundCrack(f,f.x,0,150));ufx.push(groundCrack(f,f.x,W,150));pop(W/2,170,'ธรณีพิโรธ!',f.col,3)}
    if(e===30)f.qW1=wave(.85,46,0,0);                                    // the first wave: spikes the length of the arena
    if(e===f.qW1){ultHit(f,o,6,0,o.x,o.y-80);o.vy=0;rubble(o.x,o.y-40,14,f.col,9);G.shake=16}
    if(e===56){sfx('quake',1);f.qW2=wave(1.2,58,29,0)}                   // the second, taller, in the gaps of the first
    if(e===f.qW2){ultHit(f,o,8,0,o.x,o.y-100);rubble(o.x,o.y-60,16,f.col,10);G.shake=20}
    if(e===92){sfx('quake',1);sfx('rock');G.shake=34;G.white=.22;     // the last: a pillar of stone tears up under the foe, and rock falls everywhere
      ufx.push(quakeSpike(f,o,o.x,0,{hit:1},1,0,2.1));ultHit(f,o,22,1,o.x,o.y-120);rubble(o.x,GY,60,f.col,14);stoneDust(o.x,GY,20);
      fxs.push({ty:'ring',x:o.x,y:GY,col:f.col,t:0,life:50,big:1})}
    if(e>92&&e<130&&e%3===0)parts.push({x:R(0,W),y:-10,vx:R(-1,1),vy:R(4,8),life:RI(40,60),col:Math.random()<.5?ROCK.lit:ROCK.face,r:R(2.5,5.5)});
    if(e===112){f.upose=ST.iwa;f.uk=.3}
    return e>=150;
  },
  sfx:{
    rock(){const t=AC.currentTime;thump(t,72,.3,.7);nz(t,{type:'lowpass',f:[[0,2200],[.25,320]],q:.7,a:.004,d:.28,peak:.5}); // stone cracking and bursting up
      for(let k=0;k<5;k++)nz(t+.015+k*.028,{type:'bandpass',f:[[0,R(1400,3200)]],q:5,a:.001,d:.035,peak:.22})},
    quake(big){const t=AC.currentTime,d=big?1.6:.75;thump(t,big?40:52,d,big?1:.8);thump(t+.05,90,d*.5,.4); // a deep rumble of the ground
      nz(t,{type:'lowpass',f:[[0,big?520:380],[d,55]],q:.5,a:.02,d,peak:big?.85:.55,rev:1});for(let k=0;k<(big?10:5);k++)nz(t+R(.05,d*.7),{type:'bandpass',f:[[0,R(500,1600)]],q:3,a:.002,d:.06,peak:.18})},
    stonearmor(){const t=AC.currentTime;for(let k=0;k<7;k++)nz(t+k*.045,{type:'bandpass',f:[[0,R(700,1800)]],q:4,a:.002,d:.07,peak:.26}); // stones grinding shut round him
      thump(t+.32,110,.35,.6);tone(t+.3,'sine',150,110,.6,.1,SFXG,1,.01)},
  },
  state:{qCharge:0,qTrig:0,qDone:0,qW1:-1,qW2:-1},
  hooks:{
    tick:[1400,quakeTick],
    evade:(f,o,kind)=>{if(o.qCharge>0&&!o.qTrig){o.qTrig=1;pop(o.x,o.y-150,'ปัดว่าง',QUAKE_PALE,1);return true}}, // the counter stance: the blow finds nothing
    buffed:f=>f.qCharge>0,
  },
});
