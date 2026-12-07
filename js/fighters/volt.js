/* ศึกสติ๊กแมน · อัสนีพยัคฆ์ (volt) — สายอัสนีพุ่ง: พุ่งเร็วจนเห็นแค่สายฟ้า ทะลวงผ่านศัตรู กวาดทั้งสนาม */
/* ---------- volt (อัสนีพยัคฆ์): so fast that only the lightning is seen. He vanishes, a bolt crosses the arena, and he is somewhere else ---------- */
const VOLT_D=[18,13,7,18]; // skill 1, each pass of skill 2, each ult crossing, the ult's thunderbolt
function voltLine(f,x0,y0,x1,y1,w){ // a crackling bolt along his path, a white core inside a coloured one, sparks at both ends
  fxs.push({ty:'zap',x0,y0,x1,y1,col:f.col,t:0,life:14,w:w||1.4});fxs.push({ty:'zap',x0,y0:y0+R(-8,8),x1,y1:y1+R(-8,8),col:'#ffffff',t:0,life:9,w:(w||1.4)*.6});
  sparks(x0,y0,10,5);sparks(x1,y1,14,6);G.shake=Math.max(G.shake,4)}
function voltDash(f,x1,y){const x0=f.x;f.vanish=Math.max(f.vanish||0,6);f.x=clampX(x1);f.vx=0;voltLine(f,x0,y,f.x,y);sfx('voltdash');return x0}
const crossed=(o,x0,x1)=>(o.x-x0)*Math.sign(x1-x0)>-12&&(x1-o.x)*Math.sign(x1-x0)>=-12&&!(o.vanish>0)&&!(o.banished>0);
function voltCharge(f){for(let i=0;i<3;i++)parts.push({x:f.x+R(-22,22),y:f.y-R(10,140),vx:R(-1,1),vy:R(-1,1),life:RI(6,12),col:Math.random()<.5?'#ffffff':f.col,r:R(1.5,2.5),fl:1})}
// a crown bolt (pointing right; mirrored when drawn) with its glow, drawn once per colour: it was a shadowBlur every frame
function voltBolt(col,glow){const g=10*.7,m=g*2.2;
  return IMG.get('voltBolt|'+col+'|'+glow,8+3.2+2*m,24+3.2+2*m,(c,S)=>{c.translate(-4,12);c.lineJoin='round';c.lineCap='round';c.shadowColor=glow;c.shadowBlur=g*S;
    c.strokeStyle=col;c.lineWidth=3.2;c.beginPath();c.moveTo(0,0);c.lineTo(5,-9);c.lineTo(1,-11);c.lineTo(8,-24);c.stroke()},4);
}
defineFighter({id:19,key:'volt',
  name:'อัสนีพยัคฆ์',stance:'raiko',alt:['#ffb02e','#6a3f00'],col:'#29e8ff',dark:'#0a4a5a',acc:'spark',style:'สายอัสนีพุ่ง',desc:'พุ่งเร็วจนเห็นแค่สายฟ้า ทะลวงผ่านศัตรู กวาดทั้งสนาม',agg:.7,pb:.25,agi:.3,jumpy:.14,spd:3.2,pow:.95,
  pose:[.32,30,4,1.35,.95,.25,-.6,-.95],
  dodge:{wind:10,mana:1},
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.save();ctx.lineJoin='round';ctx.lineCap='round';const fl=.75+.25*Math.sin(G.f*.9+f.id); // two jagged lightning bolts standing up off his crown, flickering
    for(const k of [-1,1]){const bx=hx+s*k*5-s*2,by=hy-12;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+s*k*5,by-9);ctx.lineTo(bx+s*k*1,by-11);ctx.lineTo(bx+s*k*8,by-24);
      ctx.strokeStyle='#120a07';ctx.lineWidth=6;ctx.stroke();
      if(IMG_ON)IMG.put(voltBolt(flash?'#fff':f.col,f.col),bx+s*k*4,by-12,0,fl,false,s*k,1); // the bolt with its glow, drawn once (IMG)
      else{ctx.strokeStyle=flash?'#fff':f.col;ctx.lineWidth=3.2;ctx.globalAlpha=fl;ctx.shadowColor=f.col;ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1}}
    if(Math.random()<.12)parts.push({x:hx+R(-10,10),y:hy-R(14,30),vx:R(-.6,.6),vy:-R(.3,1),life:RI(5,9),col:'#ffffff',r:R(1,2),fl:1});ctx.restore()}}},
  icon:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  sktxt:[['อัสนีทะลวงฟ้า','ย่อตัวสะสมประจุ แล้วพุ่งเป็นสายฟ้าเส้นเดียวทะลุผ่านตัวศัตรูไปโผล่อีกฝั่ง ตัวหายไประหว่างพุ่ง เห็นแค่สายฟ้า ศัตรูที่อยู่ในแนวโดนฟัน'],['อสนีพันทาง','พุ่งเป็นสายฟ้าทะลุศัตรูไปสุดขอบสนาม แล้วพุ่งย้อนกลับมาทะลุอีกรอบ ไปหยุดเลยตัวศัตรูไปนิดเดียว ศัตรูที่อยู่ข้างหน้าไม่ว่าไกลแค่ไหนก็โดนได้ถึง 2 ครั้ง'],['พันอสนีถล่มปฐพี','กลายเป็นสายฟ้าพุ่งทะลุไปมาผ่านตัวศัตรู 4 ครั้ง แล้วพุ่งขึ้นฟ้า ก่อนฟาดลงมาเป็นอสนีบาตใส่ศัตรูจนพื้นระเบิด']],
  skill:{name:'อัสนีทะลวงฟ้า',lead:11,eager:1,want:d=>d>60&&d<380?.5:0,run(f,o,t){ // crouch, crackle, then a single bolt straight through the foe and out the other side
    if(t===1){f.upose=[.5,30,18,1.4,1.05,.3,-.75,-1.1];f.uk=.5;sfx('vcharge')}
    if(t<10)voltCharge(f);
    if(t===10){const x0=voltDash(f,o.x+f.s*100,f.y-82);if(crossed(o,x0,f.x)&&skillHit(f,o,VOLT_D[0],o.x,o.y-90,6,x0)==='deflect'){f.vanish=0;set(f,'recoil');f.dur=24}}
    if(t===16){f.s=-f.s;f.upose=[.45,40,10,1.0,...LL];f.uk=1}
    return t>=30}},
  skill2:{name:'อสนีพันทาง',lead:15,want:d=>.18+(d>250?.1:0),run(f,o,t){ // there and back across the whole arena: wall to wall, then back again, cutting whatever stands in between
    if(t===1){f.upose=[.5,30,18,1.4,1.05,.3,-.75,-1.1];f.uk=.5;sfx('vcharge')}
    if(t<10)voltCharge(f);
    if(t===10){f.vx0=f.x;const x0=voltDash(f,f.s*9999,f.y-80);f.vanish=16;if(crossed(o,x0,f.x))skillHit(f,o,VOLT_D[1],o.x,o.y-90,5,x0)}
    if(t===18){const d1=Math.abs(f.x-f.vx0),back=Math.min(Math.abs(f.x-(o.x-f.s*130)),Math.max(140,W*1.4-d1)); // back through the foe and a little past them: about 1.3 lengths of the arena in all, never over 1.5
      const x0=voltDash(f,f.x-f.s*back,f.y-70);f.vanish=6;if(crossed(o,x0,f.x))skillHit(f,o,VOLT_D[1],o.x,o.y-90,5,x0)}
    if(t===24){f.s=o.x>f.x?1:-1;f.upose=[.45,40,10,1.0,...LL];f.uk=1}
    return t>=36}},
  ult(f,o,e){ // อัสนีพยัคฆ์: four bolts back and forth through the foe, then up into the sky and down onto them like a thunderbolt
    if(e===0){set(f,'ult');f.upose=[.5,30,18,1.4,1.05,.3,-.75,-1.1];f.uk=.4;sfx('vcharge');f.vd=1}
    if(e<12)voltCharge(f);
    if(e>=12&&e<=36&&(e-12)%8===0){const x0=voltDash(f,o.x+f.vd*R(150,210),f.y-82-R(-10,10));f.vanish=10;f.vd=-f.vd;
      if(crossed(o,x0,f.x)){ultHit(f,o,VOLT_D[2],0);slashFx(o.x,o.y-90,R(-1,1),f.col)}}
    if(e===46){const x0=f.x;f.vanish=40;voltLine(f,x0,f.y-60,x0+R(-20,20),-120,2);sfx('voltdash')}
    if(e===66){f.x=clampX(o.x-f.s*60);fxs.push({ty:'bolt',x:o.x,y0:-140,y1:GY,col:f.col,t:0,life:26,w:3});fxs.push({ty:'zap',x0:o.x,y0:-140,x1:o.x,y1:GY,col:'#ffffff',t:0,life:14,w:1.6});
      sfx('thunder');sfx('boom');G.white=.9;G.shake=16;flashFx(o.x,GY-40,160);fxs.push({ty:'ring',x:o.x,y:GY,col:f.col,t:0,life:42,big:1});
      sparks(o.x,GY-10,50,11);dust(o.x);ultHit(f,o,VOLT_D[3],1)}
    if(e===72){f.vanish=0;f.s=o.x>f.x?1:-1;f.upose=[.55,44,16,.7,...LL];f.uk=1}
    if(e===96){f.upose=ST.raiko;f.uk=.3}
    return e>=110;
  },
  sfx:{
    voltdash(){const t=AC.currentTime;nz(t,{type:'highpass',f:[[0,3000]],d:.06,peak:.8});for(let k=0;k<3;k++)nz(t+k*.025,{type:'bandpass',f:[[0,R(2000,5000)]],q:3,d:.04,peak:.45});
      const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(2400,t);o.frequency.exponentialRampToValueAtTime(180,t+.18);env(g,t,.003,.12,.18);o.connect(g);g.connect(SFXG);g.connect(REV);o.start(t);o.stop(t+.2);thump(t,90,.15,.5)},
    vcharge(){const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(420,t+.3);env(g,t,.02,.05,.32);o.connect(g);g.connect(SFXG);o.start(t);o.stop(t+.34);
      nz(t,{type:'bandpass',f:[[0,1500],[.3,5000]],q:4,a:.2,d:.12,peak:.18})},
  },
});
