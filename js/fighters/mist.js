/* ศึกสติ๊กแมน · ม่านหมอกทมิฬ (mist) — สายหมอกมายา: ซ่อนกายในหมอกพิษ ทำศัตรูสับสน ผนึกสกิล */
/* ---------- mist (ม่านหมอกทมิฬ): a veil of fog to hide in, a confusing wisp, and a fog that drowns the arena ---------- */
const MIST_T=180,MIST_MISS=.55,CONFUSE_T=210,FOG_T=600,MIST_RAD=120,MIST_TICK=2,MIST_DRAIN=1;
const PUFF={};
function puffImg(col){ // a soft fog puff, pre-rendered once per colour so many can be drawn cheaply
  if(PUFF[col])return PUFF[col];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(226,232,238,.9)');g.addColorStop(.45,col+'66');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,128,128);return PUFF[col]=c}
function puff(col,x,y,r,a){if(a<=0||r<=0)return;ctx.globalAlpha=a;ctx.drawImage(puffImg(col),x-r,y-r*.7,r*2,r*1.4)}
// the seal ring over a silenced foe and the core of the fog orb as pictures drawn once (IMG, stamped with drawImage):
// both redrew a shadowBlur glow every frame.
function mistTex(kind,col){const seal=kind==='seal',g=(seal?12:14)*.7,m=g*2.2;
  return IMG.get('mist|'+kind+'|'+col,seal?29+2*m:8+2*m,seal?29+2*m:8+2*m,(c,S)=>{c.shadowColor=col;c.shadowBlur=g*S;
    if(seal){c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(0,0,13,0,7);c.stroke();c.beginPath();c.moveTo(-9,-9);c.lineTo(9,9);c.stroke()}
    else{c.globalCompositeOperation='lighter';c.fillStyle='#ffffff';c.beginPath();c.arc(0,0,4,0,7);c.fill()}});
}
function mistCloud(f){ // fog that clings to the caster: drawn over them, so they fade into it
  const P=Array.from({length:13},(_,i)=>({dx:R(-95,95),dy:-R(10,175),r:R(55,95),ph:R(0,6),sp:R(.015,.03)}));let cx=f.x;
  return{t:0,acc:0,hacc:0,upd(){this.t++;cx+=(f.x-cx)*.12;
      if(this.t%30===0&&f.mist>0&&!hiddenFx(f)&&!G.ult&&G.phase==='fight'){const o=foeOf(f); // the fog is poisonous: whoever stands in it chokes
        if(o&&!hiddenFx(o)&&Math.abs(o.x-cx)<MIST_RAD&&o.y>GY-160){const d=MIST_TICK*f.pow;dotHurt(f,o,d);o.fl=Math.max(o.fl,2);afflict(f,o,0,35);this.acc+=d;
          for(let i=0;i<6;i++)parts.push({x:o.x+R(-14,14),y:o.y-R(30,120),vx:R(-.4,.4),vy:-R(.5,1.2),life:RI(18,28),col:Math.random()<.5?POISON:'#e6edf2',r:R(2,3.5),fl:1});
          const hl=d*MIST_DRAIN;if(f.hp>0&&f.st!=='ko'){healHp(f,hl);f.gh=Math.max(f.gh,f.hp);this.hacc+=hl} // the fog feeds on what it chokes out of the foe
          for(let i=0;i<5;i++){const u=i/5;parts.push({x:o.x+(cx-o.x)*u+R(-8,8),y:o.y-80-Math.sin(u*Math.PI)*40,vx:Math.sign(f.x-o.x)*R(1,2.4),vy:-R(.2,.6),life:RI(18,30),col:'#7dffa0',r:R(1.8,3),fl:1})}
          if(this.acc>=4){pop(o.x+R(-10,10),o.y-130,''+Math.round(this.acc),POISON);this.acc=0}if(this.hacc>=4){pop(f.x,f.y-155,'+'+Math.round(this.hacc),'#7dffa0');sfx('heal');this.hacc=0}if(o.hp<=0)ko(f,o)}}if(this.t%5===0&&f.mist>0&&!hiddenFx(f))parts.push({x:cx+R(-80,80),y:GY-R(0,10),vx:R(-.5,.5),vy:-R(.2,.6),life:RI(30,50),col:'#dfe6ec',r:R(2,3.5),fl:1});
      if((f.mist<=0||f.st==='ko')&&!this.end)this.end=this.t;if(this.end&&this.t-this.end>30)this.dead=1},
    draw(){},top(){if(f.banished>0||f.vanish>0)return;const a=Math.min(1,this.t/14)*(this.end?Math.max(0,1-(this.t-this.end)/30):1);if(a<=0)return;
      ctx.save();P.forEach(p=>puff(f.col,cx+p.dx+Math.sin(G.f*p.sp+p.ph)*16,f.y+p.dy+Math.cos(G.f*p.sp*1.3+p.ph)*8,p.r*(.85+.15*Math.sin(G.f*.02+p.ph)),a*.55));ctx.restore()}}}
function confuse(f,o,n){if(o.st==='ko'||o.clone)return;const fresh=!(o.confuse>0);o.confuse=Math.max(o.confuse||0,n);if(fresh){pop(o.x,o.y-178,'สับสน!',f.col,1);props.push(dizzy(f,o))}}
function dizzy(f,o){ // wisps and question marks circling the confused foe's head
  return{t:0,upd(){this.t++;if(!(o.confuse>0)||o.st==='ko')this.dead=1},draw(){},top(){if(hiddenFx(o))return;const a=Math.min(1,this.t/10,o.confuse/20),hx=o.x,hy=o.y-150;
    ctx.save();for(let k=0;k<3;k++){const an=G.f*.09+k*2.09;puff(f.col,hx+Math.cos(an)*26,hy+Math.sin(an)*7,16,a*.7)}
    ctx.globalAlpha=a;ctx.font='22px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#120a07';
    for(let k=0;k<2;k++){const an=-G.f*.07+k*Math.PI,x=hx+Math.cos(an)*22,y=hy-10+Math.sin(an)*6;ctx.strokeText('?',x,y);ctx.fillStyle=k?'#ffffff':f.col;ctx.fillText('?',x,y)}ctx.restore()}}}
function mistOrb(f,o,x,y){ // a drifting knot of fog that homes in on the foe's head
  let vx=f.s*7,vy=-1;return{x,y,t:0,upd(){this.t++;if(hiddenFx(o)){this.dead=1;burst(this.x,this.y,'#dfe6ec',10,2);return}
      const tx=o.x,ty=o.y-130,dx=tx-this.x,dy=ty-this.y,d=Math.hypot(dx,dy)||1;vx+=dx/d*1.1;vy+=dy/d*1.1;const sp=Math.hypot(vx,vy);if(sp>10){vx*=10/sp;vy*=10/sp}this.x+=vx;this.y+=vy;
      if(this.t%2)parts.push({x:this.x+R(-8,8),y:this.y+R(-8,8),vx:-vx*.1+R(-.4,.4),vy:-vy*.1+R(-.4,.4),life:RI(16,26),col:Math.random()<.5?'#e6edf2':f.col,r:R(2,4),fl:1});
      if(d<26||this.t>70){this.dead=1;sfx('poof');for(let i=0;i<18;i++){const an=R(0,6.28),v=R(1,3);parts.push({x:this.x,y:this.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.6,life:RI(20,34),col:Math.random()<.5?'#e6edf2':f.col,r:R(2.5,4.5),fl:1})}
        if(d<60&&skillHit(f,o,6,o.x,o.y-120,2,this.x-Math.sign(vx||1)*30)==='hit'){sfx('confuse');confuse(f,o,CONFUSE_T);afflict(f,o,0,90)}}},
    draw(){ctx.save();for(let k=0;k<5;k++){const an=this.t*.25+k*1.26;puff(f.col,this.x+Math.cos(an)*9,this.y+Math.sin(an)*6,20+k*2,.75)}
      if(IMG_ON){ctx.restore();IMG.put(mistTex('orb',f.col),this.x,this.y,0,.9,true);return}
      ctx.globalAlpha=.9;ctx.globalCompositeOperation='lighter';ctx.fillStyle='#ffffff';ctx.shadowColor=f.col;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(this.x,this.y,4,0,7);ctx.fill();ctx.restore()}}}
function fogField(f,o,x0,life){ // the ultimate's fog: rolls out from the caster over the whole arena and lingers
  const P=Array.from({length:30},(_,i)=>({x:R(-60,W+60),y:GY-R(-10,i<12?70:230),r:R(80,150),v:R(.15,.45)*(Math.random()<.5?-1:1),ph:R(0,6)}));
  return{t:0,life,upd(){this.t++;P.forEach(p=>{p.x+=p.v;if(p.x<-160)p.x=W+160;if(p.x>W+160)p.x=-160});
      if(this.t%4===0&&this.t<life-40)parts.push({x:R(0,W),y:GY-R(0,8),vx:R(-.6,.6),vy:-R(.2,.5),life:RI(40,60),col:'#dfe6ec',r:R(2,3),fl:1});
      if(this.t>=life)this.dead=1},
    draw(){},top(){const reach=this.t*26,out=Math.min(1,(life-this.t)/50);if(out<=0)return;ctx.save();
      const wash=ctx.createLinearGradient(0,GY-320,0,GY+20);wash.addColorStop(0,'rgba(200,210,220,0)');wash.addColorStop(1,'rgba(200,212,224,'+(.28*out*Math.min(1,this.t/40))+')');ctx.fillStyle=wash;ctx.fillRect(-W,GY-320,W*3,H);
      P.forEach(p=>{const near=Math.max(0,Math.min(1,(reach-Math.abs(p.x-x0))/140));puff(f.col,p.x,p.y+Math.sin(G.f*.02+p.ph)*10,p.r*(.9+.1*Math.sin(G.f*.03+p.ph)),near*out*.42)});ctx.restore()}}}
function sealMark(f,o){ // over the foe while the fog lasts: a broken seal ring, they can use no skill
  return{t:0,upd(){this.t++;if(!(o.silence>0)||o.st==='ko')this.dead=1},draw(){},top(){if(hiddenFx(o))return;const a=Math.min(1,this.t/12,o.silence/20),x=o.x,y=o.y-196+Math.sin(G.f*.08)*3;
    if(IMG_ON){IMG.put(mistTex('seal',f.col),x,y,0,a);ctx.save()}
    else{ctx.save();ctx.globalAlpha=a;ctx.shadowColor=f.col;ctx.shadowBlur=12;ctx.strokeStyle=f.col;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x-9,y-9);ctx.lineTo(x+9,y+9);ctx.stroke();ctx.shadowBlur=0}ctx.fillStyle='#ffc94a';ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+4,y);ctx.lineTo(x,y+6);ctx.lineTo(x-4,y);ctx.closePath();ctx.globalAlpha=a*.5;ctx.fill();
    for(let k=0;k<4;k++){const u=((G.f*.6+k*25)%100)/100;puff(f.col,x+R(-1,1)+(k-1.5)*14,o.y-8-u*30,22,a*.35*(1-u))}ctx.restore()}}}
defineFighter({id:17,key:'mist',
  name:'ม่านหมอกทมิฬ',stance:'kiri',alt:['#c9b27a','#6a5526'],col:'#9fb6c8',dark:'#33475a',acc:'veil',style:'สายหมอกมายา',desc:'ซ่อนกายในหมอกพิษ ทำศัตรูสับสน ผนึกสกิล',agg:.66,pb:.3,agi:.2,jumpy:.12,spd:2.8,pow:.9,
  pose:[.14,-6,22,-2.2,.6,.14,-.45,-.7],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.save();ctx.fillStyle='#22262e';ctx.strokeStyle=rim;ctx.lineWidth=2; // a cloth veil over the lower face, its tail streaming back, and a wisp of fog curling off the crown
    ctx.beginPath();ctx.moveTo(hx-s*13,hy+1);ctx.lineTo(hx+s*14,hy+1);ctx.lineTo(hx+s*11,hy+9);ctx.lineTo(hx+s*4,hy+22);ctx.lineTo(hx-s*4,hy+12);ctx.lineTo(hx-s*12,hy+7);ctx.closePath();ctx.stroke();ctx.fill();
    ctx.lineCap='round';ctx.strokeStyle='#22262e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hx-s*11,hy+2);ctx.bezierCurveTo(hx-s*24,hy+wv,hx-s*32,hy+14-wv,hx-s*44,hy+10+wv*1.6);ctx.stroke();
    ctx.globalAlpha=.55;ctx.strokeStyle=flash?'#fff':f.col;ctx.lineWidth=3;for(let k=0;k<2;k++){const u=(G.f*.012+k*.5)%1,sw=Math.sin(G.f*.06+k*2)*6;ctx.globalAlpha=.6*Math.sin(u*Math.PI);
      ctx.beginPath();ctx.moveTo(hx-s*4,hy-12);ctx.bezierCurveTo(hx-s*(10+sw),hy-20-u*10,hx+s*(6-sw),hy-28-u*18,hx-s*(8+sw*.5),hy-34-u*26);ctx.stroke()}ctx.restore()}}},
  icon:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h17M5 16h12a3 3 0 1 1-3 3M2 20h6"/>',
  sktxt:[['ม่านหมอกพราง','ปล่อยหมอกพิษหนาห่อหุ้มตัวเองราว 3 วินาที ตัวจางหายเข้าไปในหมอก ศัตรูที่อยู่ใกล้จะสำลักพิษ รับดาเมจต่อเนื่องและติดพิษ ส่วนเลือดที่หมอกดูดมาจะฟื้นเลือดให้ตัวเอง ศัตรูมองไม่ค่อยเห็น ตั้งการ์ดรับไม่ทัน และฟันหรือใช้สกิลใส่พลาดราวครึ่งหนึ่ง'],['หมอกมายาสับสน','ปล่อยก้อนหมอกลอยไล่ไปครอบหัวศัตรู ถ้าโดน ศัตรูจะติดพิษ 1.5 วินาที (ช้าลงหนัก ดาเมจลดลง 30% รับดาเมจต่อเนื่องทีละน้อย) และสับสนราว 3.5 วินาที เดินผิดทาง หันฟันผิดด้าน และตั้งการ์ดพลาดบ่อย'],['ทมิฬหมอกครอบพิภพ','หมอกทมิฬท่วมทั้งสังเวียน เงาดาบพุ่งออกจากหมอกเฉือนศัตรูหลายครั้ง จากนั้นหมอกยังปกคลุมอยู่ราว 10 วินาที ศัตรูช้าลงอย่างมาก และถูกผนึก ใช้สกิลและท่าไม้ตายไม่ได้']],
  skill:{name:'ม่านหมอกพราง',lead:99,want:(d,f)=>f.mist>0?0:d<260?.45:.18,run(f,o,t){ // wrap yourself in fog: the foe can barely see you, guards late and often swings at nothing
    if(t===1){f.upose=[-.1,4,30,-1.3,.6,.15,-.5,-.7];f.uk=.4}
    if(t===8){sfx('mist');f.mist=MIST_T;props.push(mistCloud(f));for(let i=0;i<26;i++){const an=R(0,6.28),v=R(1,4);parts.push({x:f.x+R(-20,20),y:f.y-R(20,140),vx:Math.cos(an)*v,vy:Math.sin(an)*v*.5,life:RI(24,40),col:Math.random()<.5?'#e6edf2':f.col,r:R(2.5,5),fl:1})}}
    return t>=22}},
  skill2:{name:'หมอกมายาสับสน',lead:16,want:(d,f)=>foeOf(f).confuse>0?0:d<340?.42:.12,run(f,o,t){ // a knot of fog flies at the foe's head; a hit leaves them confused
    if(t===1){f.upose=ATK.kesa.A;f.uk=.5}
    if(t===10){f.upose=[.3,36,4,1.57,...LL];f.uk=1;sfx('mist');ufx.push(mistOrb(f,o,f.x+f.s*50,f.y-110))}
    return t>=28}},
  ult(f,o,e){ // ม่านหมอกทมิฬ: fog drowns the arena, blades cut from inside it, and the foe is left slowed and sealed
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3;sfx('fogult')}
    if(e===6){props.push(fogField(f,o,f.x,FOG_T+90));G.shake=6}
    if(e>=30&&e<80&&e%10===0){const a=R(-1.4,1.4);ufx.push(afterimages({...f,x:o.x-Math.sign(o.x-f.x||1)*R(60,110)},o.x+R(-120,120),o.x));cut(f,o,a,2)}
    if(e===84){f.upose=ATK.men.B;f.uk=.8}
    if(e===90){ultHit(f,o,6,1);if(o.st!=='ko'){o.fogSlow=Math.max(o.fogSlow||0,FOG_T);o.silence=Math.max(o.silence||0,FOG_T);props.push(sealMark(f,o));pop(o.x,o.y-215,'ผนึกสกิล! ช้าลงหนัก',f.col,1)}}
    if(e===100){f.upose=ST.kiri;f.uk=.3}
    return e>=124;
  },
  sfx:{
    mist(){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,220],[.45,1100],[1.1,260]],q:.7,a:.35,d:.85,peak:.5,rev:1});nz(t,{type:'bandpass',f:[[0,1600],[.7,3600]],q:.8,a:.3,d:.55,peak:.1,rev:1});tone(t,'sine',196,174,1.1,.06,SFXG,1,.3)},
    confuse(){const t=AC.currentTime,o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(280,t+.7);
      lf.frequency.value=9;lg.gain.value=60;lf.connect(lg);lg.connect(o.frequency);env(g,t,.02,.12,.7);o.connect(g);g.connect(SFXG);g.connect(REV);o.start(t);lf.start(t);o.stop(t+.8);lf.stop(t+.8);
      tone(t+.05,'sine',1180,620,.6,.05,SFXG,1,.02);nz(t,{f:[[0,500],[.4,2200]],q:1.5,a:.12,d:.35,peak:.16,rev:1})},
    fogult(){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,110],[1.2,420],[2.6,120]],q:.7,a:1,d:2,peak:.8,rev:1});nz(t+.3,{f:[[0,400],[1.3,1500],[2.6,500]],q:3,a:1,d:1.6,peak:.22,rev:1});
      [220,261.6,311.1,370].forEach((fr,k)=>tone(t+.2+k*.12,'sine',fr,fr*.985,2.2,.045,SFXG,1,.9));thump(t+.2,48,1.4,.7)},
  },
  state:{mist:0},
  hooks:{
    evade:[100,(f,o,kind)=>{if(o.mist>0&&Math.random()<MIST_MISS){if(kind==='strike'){f.hit=true;sfx('whiff');pop(o.x,o.y-150,'พลาด!','#dfe6ec');for(let i=0;i<8;i++)parts.push({x:o.x+R(-30,30),y:o.y-R(40,130),vx:f.s*R(1,3),vy:R(-.5,.5),life:RI(16,26),col:'#e6edf2',r:R(2,4),fl:1});}else pop(o.x,o.y-150,'พลาด!','#dfe6ec');return true}return false}], // a cut or a spell into the fog may find nothing
    unseen:(f,o)=>o.mist>0&&Math.random()<.6, // the cut coming through the fog cannot be made out
    alpha:f=>f.mist>0&&f.st!=='ko'?.3+.7*Math.max(0,1-f.mist/20)*(f.mist<20?1:0):null,
    tick:[950,f=>{if(f.mist>0)f.mist--}],
  },
});
