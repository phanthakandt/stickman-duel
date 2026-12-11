/* ศึกสติ๊กแมน · ภูผาสะท้าน (quake) — สายธรณี: ปักดาบปลุกหินจากผืนดิน ห่อกายด้วยศิลา และทำให้แผ่นดินแยก */
/* ---------- quake (ภูผาสะท้าน): rock spikes from the ground, a shell of stone, and the earth split open ---------- */
const STONE_T=360,STONE_ARMOR=.6,SPIKE_D=12,BURST_D=14,BURST_R=170;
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
function quakeSpike(f,o,x,delay,line,big,dmg=SPIKE_D){const v=shardV(),w=big?34:25,H=big?170:112,lean=R(-.25,.25);
  return{t:0,upd(){this.t++;const e=this.t-delay;
      if(e===0){sfx('rock');rubble(x,GY,big?18:9,f.col);stoneDust(x,GY,big?6:3);G.shake=Math.max(G.shake,big?10:4);
        if(!big&&!line.hit&&!hiddenFx(o)&&Math.abs(o.x-x)<w+18){const r=skillHit(f,o,dmg,o.x,o.y-60,2,x);
          if(r==='hit'){line.hit=1;o.vy=-11;o.vx=Math.sign(o.x-f.x||f.s)*3;pop(o.x,o.y-178,'ลอยกระเด็น!',f.col,1);rubble(o.x,o.y-40,10,f.col,8)}else if(r==='block'||r==='deflect')line.hit=1}}
      if(e>(big?40:34))this.dead=1},
    draw(){const e=this.t-delay;if(e<0)return;const end=big?40:34,h=H*(e<5?e/5:e<end-10?1:Math.max(0,(end-e)/10));drawShard(x,GY+3,w,h,lean,v,f.col,1,Math.max(0,1-e/end))}}}
function quakeTick(f){
  if(f.stone>0){f.stone--;
    if(G.f%9===0&&!hiddenFx(f))monoRun(isMirror(f),()=>parts.push({x:f.x+R(-16,16),y:f.y-R(30,120),vx:R(-.3,.3),vy:R(.2,.8),life:RI(16,26),col:Math.random()<.5?'#8a7a64':ROCK.lit,r:R(1.5,2.6)}));
    if(f.stone===0&&f.st!=='ko'){sfx('rock');monoRun(isMirror(f),()=>{rubble(f.x,f.y-80,16,f.col,5);pop(f.x,f.y-180,'เกราะศิลาแตก','#d8c8a8',1)})}}
}
// the ultimate's great boulder: an uneven ring of points, turning as it falls
function boulder(f,o,tx,ty){const N=13,rr=Array.from({length:N},()=>R(.84,1.1)),y0=-140,T=26,cr=Array.from({length:4},()=>[R(0,TAU),R(.35,.85)]);let rot=0;
  return{t:0,x:tx,y:y0,upd(){this.t++;const u=Math.min(1,this.t/T);this.y=y0+(ty-y0)*u*u;rot+=.05;
      if(this.t<T&&this.t%2===0)parts.push({x:this.x+R(-40,40),y:this.y-R(20,60),vx:R(-.5,.5),vy:-R(.5,1.5),life:RI(12,20),col:'#8a7a64',r:R(2,4)});
      if(this.t===T){sfx('quake',1);sfx('rock');ultHit(f,o,22,1,tx,ty);G.shake=32;G.white=.25;fxs.push({ty:'ring',x:tx,y:GY,col:f.col,t:0,life:44,big:1});
        rubble(tx,GY,70,f.col,13);stoneDust(tx,GY,24);ufx.push(groundCrack(f,tx-260,tx+260,70))}
      if(this.t>T+26)this.dead=1},
    draw(){const u=Math.min(1,this.t/T),r=64,a=this.t<=T?1:Math.max(0,1-(this.t-T)/12),y=this.t<=T?this.y:ty+(this.t-T)*1.5;
      ctx.save();ctx.globalAlpha=.45*u*a;ctx.fillStyle='#0a0604';ctx.beginPath();ctx.ellipse(tx,GY+3,r*(.4+.7*u),10,0,0,TAU);ctx.fill();ctx.restore(); // its shadow grows under the foe
      if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.translate(this.x,y);ctx.rotate(rot);ctx.lineJoin='round';
      const P=rr.map((k,i)=>[Math.cos(i/N*TAU)*r*k,Math.sin(i/N*TAU)*r*k]);
      ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fillStyle=ROCK.face;ctx.fill();
      ctx.save();ctx.clip();ctx.rotate(-rot);ctx.fillStyle=ROCK.lit;ctx.beginPath();ctx.arc(-r*.35,-r*.4,r*.85,0,TAU);ctx.fill();ctx.fillStyle=ROCK.dark;ctx.globalAlpha=a*.6;ctx.beginPath();ctx.arc(r*.55,r*.6,r*.8,0,TAU);ctx.fill();ctx.restore();
      ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.strokeStyle=ROCK.rim;ctx.lineWidth=3;ctx.stroke();
      ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.col;ctx.lineWidth=2.4;ctx.globalAlpha=a*(.7+.3*Math.sin(this.t*.5)); // cracks glowing with his colour
      for(const [an,l] of cr){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(an)*r*l*.5,Math.sin(an)*r*l*.5+6);ctx.lineTo(Math.cos(an)*r*l,Math.sin(an)*r*l);ctx.stroke()}
      ctx.restore()}}}
defineFighter({id:22,key:'quake',
  name:'ภูผาสะท้าน',stance:'iwa',alt:['#a8c8e8','#2e4a6a'],col:'#d9c39a',dark:'#6b5233',acc:'crag',style:'สายธรณี',desc:'ปักดาบปลุกหินจากผืนดิน ห่อกายด้วยศิลา และทำให้แผ่นดินแยก',agg:.64,pb:.36,agi:.08,jumpy:.06,spd:2.4,pow:1.17,
  pose:[.14,16,14,2.35,.62,.14,-.5,-.72], // a wide, low stance, the blade held low and forward as if about to be driven into the ground
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D; // a crown of jagged stone, a glowing crack in the tallest shard
    shape([[hx-s*13,hy-5],[hx-s*11,hy-19],[hx-s*6,hy-13],[hx-s*1,hy-30],[hx+s*4,hy-14],[hx+s*9,hy-23],[hx+s*13,hy-6]],flash?'#fff':ROCK.face);
    ctx.save();ctx.fillStyle=ROCK.lit;ctx.beginPath();ctx.moveTo(hx-s*11,hy-17);ctx.lineTo(hx-s*7,hy-11);ctx.lineTo(hx-s*2,hy-26);ctx.lineTo(hx-s*1,hy-12);ctx.lineTo(hx-s*11,hy-7);ctx.closePath();ctx.fill();
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.col;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(hx-s*1,hy-10);ctx.lineTo(hx-s*2.5,hy-18);ctx.lineTo(hx-s*.5,hy-24);ctx.stroke();ctx.restore()}},
  icon:'<path d="M2 21h20M4 21l4-11 3 5 3-10 3 8 2-3 3 11M12 5v-3M9 8 7 6M15 8l2-2"/>',
  sktxt:[['หินผุดผา','ปักดาบลงดิน หินแหลมผุดขึ้นเรียงกันเป็นแนวไล่ไปหาศัตรูทีละแท่ง แท่งแรกที่โดนทำให้ศัตรูกระเด็นลอยขึ้น'],['กายาศิลา','หินห่อหุ้มทั้งตัว 6 วินาที รับดาเมจน้อยลง 40% ตอนหินปิดรอบตัว หินแหลมระเบิดออกทั้งสองข้าง ศัตรูที่อยู่ใกล้โดนกระเด็นลอยขึ้น หมดเวลาแล้วเกราะแตกกระจาย'],['ธรณีพิโรธ','ปักดาบจนแผ่นดินแยกไปถึงตัวศัตรู เสาหินพุ่งขึ้นใต้เท้าศัตรู 3 ครั้ง แล้วหินยักษ์ร่วงจากฟ้าทับปิดท้าย']],
  skill:{name:'หินผุดผา',lead:14,want:d=>d>90&&d<420?.35:.08,run(f,o,t){ // drive the blade into the ground: a line of rock spikes runs at the foe
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===10){f.upose=[.45,30,40,.2,...LL];f.uk=.8;sfx('quake');G.shake=Math.max(G.shake,8);flashFx(f.x+f.s*40,GY-10,70);rubble(f.x+f.s*40,GY,12,f.col);
      const line={hit:0},x0=f.x+f.s*40;ufx.push(groundCrack(f,x0,clampX(f.x+f.s*390),46));
      for(let k=0;k<6;k++){const x=f.x+f.s*(78+k*58);if(x<20||x>W-20)break;ufx.push(quakeSpike(f,o,x,k*4,line))}}
    if(t===30){f.upose=ST.iwa;f.uk=.3}
    return t>=36}},
  skill2:{name:'กายาศิลา',lead:99,want:(d,f)=>f.stone>0?0:d<170?.6:d<260?.3:.1,run(f,o,t){ // a shell of stone closes round him: every wound is lighter for six seconds
    if(t===1){f.upose=[-.1,4,-36,Math.PI,...LB];f.uk=.4;for(let i=0;i<24;i++){const an=R(0,TAU),d=R(70,120);parts.push({x:f.x+Math.cos(an)*d,y:f.y-80+Math.sin(an)*d*.7,vx:-Math.cos(an)*d/14,vy:-Math.sin(an)*d*.7/14,life:14,col:Math.random()<.5?ROCK.lit:ROCK.face,r:R(2.5,4.5)})}}
    if(t===14){f.stone=STONE_T;sfx('stonearmor');sfx('rock');const ring={hit:0}; // the stone bursts out round him as it closes: spikes on both sides
      [[-1,60],[1,60],[-1,118],[1,118]].forEach(([d,dx],k)=>{const x=f.x+d*dx;if(x>20&&x<W-20)ufx.push(quakeSpike(f,o,x,k<2?0:4,ring,0,BURST_D))});G.shake=Math.max(G.shake,7);fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:34,big:1});flashFx(f.x,f.y-80,90);stoneDust(f.x,GY,8);pop(f.x,f.y-205,'ห่อกายด้วยศิลา',f.col,1)}
    if(t===22){f.upose=ST.iwa;f.uk=.3}
    return t>=30}},
  ult(f,o,e){ // ภูผาสะท้าน: ธรณีพิโรธ. The blade driven deep, the ground split to the foe, three pillars under their feet, then a boulder from the sky
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3;sfx('stonearmor')}
    if(e>0&&e<24&&e%3===0){stoneDust(f.x,GY,2);parts.push({x:f.x+R(-60,60),y:GY-R(0,4),vx:0,vy:-R(1,3),life:RI(14,22),col:Math.random()<.4?f.col:ROCK.lit,r:R(1.5,3),fl:1})}
    if(e===24){f.upose=[.5,30,44,.15,...LL];f.uk=.9;sfx('quake',1);G.shake=24;flashFx(f.x+f.s*40,GY-10,150);rubble(f.x+f.s*40,GY,30,f.col,9);stoneDust(f.x,GY,12);
      fxs.push({ty:'ring',x:f.x+f.s*40,y:GY,col:f.col,t:0,life:40,big:1});ufx.push(groundCrack(f,f.x+f.s*40,o.x+f.s*60,94))}
    if(e===34||e===46||e===58){const x=o.x+R(-8,8),k=(e-34)/12;ufx.push(quakeSpike(f,o,x,0,{hit:1},1));ultHit(f,o,5,0,x,o.y-70-k*14);rubble(x,o.y-40,12,f.col,8);if(k===0)pop(o.x,o.y-200,'ธรณีพิโรธ!',f.col,3)}
    if(e===60){ufx.push(boulder(f,o,o.x,Math.min(o.y,GY)-62))}
    if(e===80){f.upose=ST.iwa;f.uk=.3}
    return e>=116;
  },
  sfx:{
    rock(){const t=AC.currentTime;thump(t,72,.3,.7);nz(t,{type:'lowpass',f:[[0,2200],[.25,320]],q:.7,a:.004,d:.28,peak:.5}); // stone cracking and bursting up
      for(let k=0;k<5;k++)nz(t+.015+k*.028,{type:'bandpass',f:[[0,R(1400,3200)]],q:5,a:.001,d:.035,peak:.22})},
    quake(big){const t=AC.currentTime,d=big?1.6:.75;thump(t,big?40:52,d,big?1:.8);thump(t+.05,90,d*.5,.4); // a deep rumble of the ground
      nz(t,{type:'lowpass',f:[[0,big?520:380],[d,55]],q:.5,a:.02,d,peak:big?.85:.55,rev:1});for(let k=0;k<(big?10:5);k++)nz(t+R(.05,d*.7),{type:'bandpass',f:[[0,R(500,1600)]],q:3,a:.002,d:.06,peak:.18})},
    stonearmor(){const t=AC.currentTime;for(let k=0;k<7;k++)nz(t+k*.045,{type:'bandpass',f:[[0,R(700,1800)]],q:4,a:.002,d:.07,peak:.26}); // stones grinding shut round him
      thump(t+.32,110,.35,.6);tone(t+.3,'sine',150,110,.6,.1,SFXG,1,.01)},
  },
  state:{stone:0},
  ghost:{stone:0},
  hooks:{
    tick:[1400,quakeTick],
    hurt:[350,(o,d)=>o.stone>0?d*STONE_ARMOR:d], // a shell of stone takes 40% less
    dmgText:(o,dd,crit)=>o.stone>0?(crit?Math.round(dd*STONE_ARMOR)+'!':'-'+Math.max(1,Math.round(dd*STONE_ARMOR))+' ศิลา'):null,
    drawOver:[300,D=>{const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
      if(!(f.stone>0))return;const a=Math.min(1,f.stone/20,(STONE_T-f.stone+1)/8),lerp=(u,o)=>[hip[0]+(neck[0]-hip[0])*u+o*s,hip[1]+(neck[1]-hip[1])*u];
      ctx.save();ctx.globalAlpha=a;ctx.lineJoin='round';const plate=(pts,fill)=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fillStyle=flash?'#fff':fill;ctx.fill();ctx.strokeStyle=ROCK.rim;ctx.lineWidth=2;ctx.stroke()};
      plate([lerp(.05,-11),lerp(.02,10),lerp(.45,13),lerp(.5,-12)],ROCK.face); // stone plates over the body
      plate([lerp(.5,-12),lerp(.45,13),lerp(.98,12),lerp(1.02,-10)],ROCK.lit);
      plate([lerp(.9,-17),lerp(1.08,-6),lerp(.98,6),lerp(.78,-14)],ROCK.face);plate([lerp(.9,17),lerp(1.08,6),lerp(.98,-6),lerp(.78,14)],ROCK.dark);
      ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.col;ctx.lineWidth=1.6;ctx.globalAlpha=a*(.6+.3*Math.sin(G.f*.15));
      ctx.beginPath();const p1=lerp(.15,-3),p2=lerp(.4,4),p3=lerp(.65,-2),p4=lerp(.9,3);ctx.moveTo(...p1);ctx.lineTo(...p2);ctx.lineTo(...p3);ctx.lineTo(...p4);ctx.stroke();
      ctx.globalAlpha=a*.35;ctx.strokeStyle=ROCK.lit;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(hip[0],hip[1]-38,42,84,0,0,TAU);ctx.stroke();ctx.restore()}],
    buffed:f=>f.stone>0,
  },
});
