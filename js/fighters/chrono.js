/* ศึกสติ๊กแมน · กาลานุภาพ (chrono) — สายกาลเวลา: ย้อนเวลาลบบาดแผล เงาจากวินาทีก่อนตามฟัน หยุดโลกให้ช้าจนเกือบนิ่ง */
/* ---------- chrono (กาลานุภาพ): his own wounds rewound, echoes of himself from a second ago, and a world slowed almost to a stop ---------- */
const REWIND_T=180,REWIND_MAX=18,REWIND_D=9,ECHO_T=300,ECHO_D=3,ECHO_STAG=16,ECHO_LAG=60,CHRONO_T=180,CHRONO_DIV=5,HIST_N=200;
function chronoRec(f){if(f.clone)return;const h=f.hh||(f.hh=[]);h.push({hp:f.hp,x:f.x,y:f.y,s:f.s,p:f.p?{...f.p}:null});if(h.length>HIST_N)h.shift()} // the last few seconds of him: life, place and pose
const pastOf=(f,n)=>{const h=f.hh||[];return h.length?h[Math.max(0,h.length-1-n)]:null};
const rewindGain=f=>{const p=pastOf(f,REWIND_T);return p?Math.min(REWIND_MAX,Math.max(0,p.hp-f.hp)*HPM):0}; // the life he had three seconds ago, less what he has now
let GHOST=null;const ghostOf=()=>GHOST||(GHOST={trail:[],fl:0,...ghostClear(),poison:0,mist:0,echo:0,chrono:0,st:'skill',uk:1}); // what a ghost of him drops: every kit's visible buffs
function ghostDraw(f,g,a){ // a see-through copy of him with a soft glow of his colour behind it
  if(a<=.01)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.55;const gr=ctx.createRadialGradient(g.x,g.y-80,6,g.x,g.y-80,80);
  gr.addColorStop(0,f.col+'88');gr.addColorStop(1,f.col+'00');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(g.x,g.y-80,60,95,0,0,7);ctx.fill();ctx.restore();
  ctx.save();ctx.globalAlpha=a;drawFighter(g);ctx.restore()}
// clock faces as pictures drawn once (IMG, stamped with drawImage in place): the rings, hour marks and hands each had a shadowBlur glow redrawn
// every frame, and the ultimate's dial has 60 marks. Sizes are rounded to whole units so each size is drawn once.
const CLOCK_GLOW=8.4;
function clockTex(kind,col,r,ticks){const g=CLOCK_GLOW,m=g*2.2;
  return IMG.get('clock|'+kind+'|'+col+'|'+r+'|'+ticks,kind==='dial'?2*r+2*m:kind==='dot'?6+2*m:3+2*m,kind==='dial'?2*r+2*m:kind==='hour'?r+2*m:kind==='min'?1.6*r+2*m:6+2*m,(c,S)=>{
    c.globalCompositeOperation='lighter';c.shadowColor=col;c.shadowBlur=g*S;
    if(kind==='dial'){const lines=c=>{c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.lineWidth=1;c.globalAlpha=.5;c.beginPath();c.arc(0,0,r*.84,0,TAU);c.stroke();c.globalAlpha=1;
        for(let k=0;k<ticks;k++){const an=k/ticks*TAU,l=k%(ticks/4)===0?.16:.09;c.lineWidth=k%(ticks/4)===0?3:1.6;c.beginPath();c.moveTo(Math.sin(an)*r*(1-l),-Math.cos(an)*r*(1-l));c.lineTo(Math.sin(an)*r*.97,-Math.cos(an)*r*.97);c.stroke()}};
      if(!FILTER_OK){lines(c);return}
      // the glow of all 62 strokes as one blur of a half-size layer (the glows add up, so one blur of the sum is the same picture):
      // a shadow per stroke over the big dial took about 350 ms, a stall on the ultimate's first frame
      const cw=c.canvas.width,ch=c.canvas.height,mk=()=>{const h=document.createElement('canvas');h.width=Math.ceil(cw/2);h.height=Math.ceil(ch/2);return h},h=mk(),b=mk();
      const hx=h.getContext('2d');hx.setTransform(S/2,0,0,S/2,h.width/2,h.height/2);hx.globalCompositeOperation='lighter';lines(hx);
      const bx=b.getContext('2d');bx.filter='blur('+(g*S/4)+'px)';bx.drawImage(h,0,0);
      c.save();c.setTransform(1,0,0,1,0,0);c.shadowBlur=0;c.drawImage(b,0,0,cw,ch);c.restore();c.shadowBlur=0;lines(c)}
    else if(kind==='hour'){c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.5);c.stroke()}
    else if(kind==='min'){c.strokeStyle='#ffffff';c.lineWidth=1.8;c.beginPath();c.moveTo(0,r*.12);c.lineTo(0,-r*.8);c.stroke()}
    else{c.fillStyle=col;c.beginPath();c.arc(0,0,3,0,TAU);c.fill()}});
}
function clockFace(x,y,r,col,a,h1,h2,ticks=12){ // a ring of hour marks with two hands
  if(IMG_ON){r=Math.round(r);if(a<=.003||r<1)return; // the hands' pictures are centred on the pivot
    IMG.put(clockTex('dial',col,r,ticks),x,y,0,a,true);IMG.put(clockTex('hour',col,r,ticks),x,y,h1,a,true);IMG.put(clockTex('min',col,r,ticks),x,y,h2,a,true);IMG.put(clockTex('dot',col,0,0),x,y,0,a,true);return}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.shadowColor=col;ctx.shadowBlur=12;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();ctx.lineWidth=1;ctx.globalAlpha=a*.5;ctx.beginPath();ctx.arc(x,y,r*.84,0,TAU);ctx.stroke();ctx.globalAlpha=a;
  for(let k=0;k<ticks;k++){const an=k/ticks*TAU,l=k%(ticks/4)===0?.16:.09;ctx.lineWidth=k%(ticks/4)===0?3:1.6;ctx.beginPath();ctx.moveTo(x+Math.sin(an)*r*(1-l),y-Math.cos(an)*r*(1-l));ctx.lineTo(x+Math.sin(an)*r*.97,y-Math.cos(an)*r*.97);ctx.stroke()}
  ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sin(h1)*r*.5,y-Math.cos(h1)*r*.5);ctx.stroke();
  ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x-Math.sin(h2)*r*.12,y+Math.cos(h2)*r*.12);ctx.lineTo(x+Math.sin(h2)*r*.8,y-Math.cos(h2)*r*.8);ctx.stroke();
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,3,0,TAU);ctx.fill();ctx.restore()}
function rewindDial(f,x,y){ // skill 1: a clock spinning backwards where he stood, the hands racing anticlockwise
  return{t:0,upd(){if(++this.t>34)this.dead=1},draw(){const u=this.t/34,a=Math.min(1,this.t/5)*(1-Math.max(0,u-.6)/.4),r=44+u*26;clockFace(x,y,r,f.col,a,-this.t*.35,-this.t*1.1)}}}
function rewindStream(f,x0,y0){ // threads of light running back from where he was into where he is
  const pts=[];for(let n=REWIND_T;n>=0;n-=12){const p=pastOf(f,n);if(p)pts.push([p.x,p.y-80+R(-30,30)])}
  for(const [x,y] of pts)for(let i=0;i<2;i++)parts.push({x:x+R(-10,10),y:y+R(-20,20),vx:(x0-x)/R(14,22),vy:(y0-y)/R(14,22),life:RI(12,20),col:Math.random()<.5?'#ffffff':f.col,r:R(1.5,2.6),fl:1})}
function echoAura(f){ // skill 2 is running: two faint copies of him lag behind him, and a clock ring turns at his feet
  return{t:0,upd(){this.t++;if(!(f.echo>0)||f.st==='ko')this.dead=1},
    draw(){if(hiddenFx(f))return;const a=Math.min(1,this.t/10,f.echo/20);
      [[16,.22],[8,.32]].forEach(([n,al])=>{const p=pastOf(f,n);if(p&&p.p&&Math.hypot(p.x-f.x,p.y-f.y)>6)ghostDraw(f,{...f,...ghostOf(),x:p.x,y:p.y,s:p.s,upose:K.map(k=>p.p[k]),p:{...p.p}},al*a)});
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.75;ctx.strokeStyle=f.col;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(f.x,GY+2,42,9,0,0,TAU);ctx.stroke();
      for(let k=0;k<12;k++){const an=k/12*TAU;ctx.beginPath();ctx.moveTo(f.x+Math.cos(an)*35,GY+2+Math.sin(an)*7.5);ctx.lineTo(f.x+Math.cos(an)*42,GY+2+Math.sin(an)*9);ctx.stroke()}
      const an=-Math.PI/2+G.f*.1;ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(f.x,GY+2);ctx.lineTo(f.x+Math.cos(an)*36,GY+2+Math.sin(an)*7.8);ctx.stroke();ctx.restore()}}}
function echoChain(f,o){ // a cut lands: two or three of him from a second ago blink in round the foe, one after another, each cutting once
  if(f.echoBusy>0||hiddenFx(o))return;const n=RI(2,3);f.echoBusy=n*11+18;
  monoRun(isMirror(f),()=>{for(let k=0;k<n;k++)ufx.push(echoGhost(f,o,k,4+k*11,n))})}
function echoGhost(f,o,k,delay,n){let g=null;
  return{t:0,upd(){this.t++;const e=this.t-delay;
      if(hiddenFx(o)){this.dead=1;return} // the foe is gone (banished, vanished, a popped clone, down): the echoes go with them
      if(e===0){const p=pastOf(f,ECHO_LAG),side=(o.x>f.x?1:-1)*(k%2?-1:1),gx=clampX(o.x+side*72),s=Math.sign(o.x-gx)||1;
        g={...f,...ghostOf(),x:gx,y:GY,s,upose:ATK.kesa.A,uk:.6,p:p&&p.p?{...p.p}:f.p?{...f.p}:null};sfx('tick');
        for(let i=0;i<14;i++){const an=R(0,TAU),v=R(1,3.5);parts.push({x:gx+Math.cos(an)*24,y:GY-90+Math.sin(an)*60,vx:-Math.cos(an)*v,vy:-Math.sin(an)*v,life:RI(10,16),col:Math.random()<.5?'#fff':f.col,r:R(1.5,2.5),fl:1})}}
      if(e===6&&g){g.upose=k===2?ATK.men.B:ATK.kesa.B;g.uk=1;sfx('echo');
        fxs.push({ty:'arc',x:g.x+g.s*40,y:GY-120,s:g.s,a0:k===2?4.1:3.7,a1:k===2?1.25:.55,r:BLADE+12,col:f.col,sf:3,aw:1,t:0,life:14});
        const r=skillHit(f,o,ECHO_D,o.x,o.y-90,3,g.x);
        if(r==='hit'){o.hd=ECHO_STAG;slashFx(o.x,o.y-90,R(-1,1),f.col);slashFx(o.x,o.y-90,R(-1,1),'#fff');if(k===0)pop(o.x,o.y-178,'ชะงัก!',f.col,1)}}
      if(e>26)this.dead=1},
    draw(){const e=this.t-delay;if(e<0||!g)return;const a=Math.min(1,e/4)*Math.min(1,(26-e)/8)*.62;ghostDraw(f,g,a);
      if(e<10)clockFace(g.x,GY-90,30+e*3,f.col,(1-e/10)*.8,-e*.6,e*.9)}}}
function chronoEnd(f){sfx('timeresume');pop(f.x,f.y-180,'เวลาเดินต่อ',f.col,1);fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:30,big:1})}
function gearPath(x,y,r,n,rot){ctx.beginPath();for(let i=0;i<n*2;i++){const a0=rot+i/(n*2)*TAU,a1=rot+(i+1)/(n*2)*TAU,rr=i%2?r*.82:r;ctx.lineTo(x+Math.cos(a0)*rr,y+Math.sin(a0)*rr);ctx.lineTo(x+Math.cos(a1)*rr,y+Math.sin(a1)*rr)}ctx.closePath()}
function chronoField(f){ // the ultimate: a vast clock fills the sky, its hands race and then all but stop; the foe drifts in slow motion inside it
  let h1=0,h2=0,sec=0,a=0;const motes=Array.from({length:46},()=>({x:R(0,W),y:R(40,GY-6),r:R(1,2.4),ph:R(0,TAU)}));
  return{t:0,upd(){this.t++;const o=foeOf(f),on=(f.chrono>0||(G.ult&&G.ult.f===f))&&f.st!=='ko'&&o&&o.st!=='ko'&&(G.phase==='fight');
      a+=on?(1-a)*.12:-.07;if(!on&&a<=0)this.dead=1;
      if(f.chrono>0){h1+=.0008;h2+=.006;if(f.chrono%30===0){sec+=TAU/60;sfx('tock')}}else{const sp=Math.max(0,1-this.t/40);h1+=.05*sp;h2+=.42*sp;sec+=.6*sp}},
    draw(){if(a<=.01)return;const cx=W/2,cy=225,r=200;
      ctx.save();ctx.globalAlpha=a*.28;ctx.fillStyle='#160a30';ctx.fillRect(-W,-H,W*3,H*3); // the light itself turns cold and still
      const g=ctx.createRadialGradient(cx,cy,10,cx,cy,r*1.3);g.addColorStop(0,f.col+'44');g.addColorStop(1,f.col+'00');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(cx-r*1.4,cy-r*1.4,r*2.8,r*2.8);ctx.restore();
      ctx.save();ctx.globalAlpha=a*.35;ctx.strokeStyle=f.col;ctx.lineWidth=2;gearPath(110,120,62,12,G.f*.002);ctx.stroke();gearPath(W-120,150,48,10,-G.f*.0026);ctx.stroke();gearPath(W-60,330,36,8,G.f*.0035);ctx.stroke();ctx.restore();
      clockFace(cx,cy,r,f.col,a*.7,h1,h2,60);
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.55;ctx.font='600 22px Kanit, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=f.col;
      ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((tx,k)=>{const an=k/12*TAU;ctx.fillText(tx,cx+Math.sin(an)*r*.7,cy-Math.cos(an)*r*.7)});
      ctx.globalAlpha=a*.9;ctx.strokeStyle='#ffd27a';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(cx-Math.sin(sec)*r*.15,cy+Math.cos(sec)*r*.15);ctx.lineTo(cx+Math.sin(sec)*r*.92,cy-Math.cos(sec)*r*.92);ctx.stroke(); // the second hand, one tick every half second
      for(const m of motes){ctx.globalAlpha=a*(.35+.3*Math.sin(m.ph+G.f*.01));ctx.fillStyle=Math.random()<.02?'#fff':f.col;ctx.beginPath();ctx.arc(m.x+Math.sin(G.f*.004+m.ph)*3,m.y+Math.cos(G.f*.003+m.ph)*2,m.r,0,TAU);ctx.fill()} // dust hanging still in the air
      ctx.restore()},
    top(){if(a<=.01)return;const o=foeOf(f);
      ctx.save();const v=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);v.addColorStop(0,f.col+'00');v.addColorStop(1,f.col+'55');ctx.globalAlpha=a;ctx.fillStyle=v;ctx.fillRect(0,0,W,H);ctx.restore();
      if(f.chrono>0&&o&&!hiddenFx(o)){const cy=o.y-90,u=(G.f%90)/90; // the foe: wrapped in a slow ripple of time, a dial over them barely moving
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.25;const g=ctx.createRadialGradient(o.x,cy,8,o.x,cy,90);g.addColorStop(0,'#9ad8ff55');g.addColorStop(1,'#9ad8ff00');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(o.x,cy,62,100,0,0,TAU);ctx.fill();
        ctx.globalAlpha=a*.5*(1-u);ctx.strokeStyle='#bfe6ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(o.x,cy,40+u*40,64+u*60,0,0,TAU);ctx.stroke();ctx.restore();
        clockFace(o.x,o.y-200,16,f.col,a*.85,h1*4,sec,12)}
      if(f.chrono>0&&!hiddenFx(f)){ctx.save();ctx.globalAlpha=a;ctx.font='700 16px Kanit, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#120a07';const s1=Math.ceil(f.chrono/60)+'';
        ctx.strokeText(s1,f.x,f.y-200);ctx.fillStyle=f.col;ctx.fillText(s1,f.x,f.y-200);ctx.restore()}}}}
defineFighter({id:21,key:'chrono',
  name:'กาลานุภาพ',stance:'toki',alt:['#7affd1','#1f6a55'],col:'#b04dff',dark:'#4a1680',acc:'clock',style:'สายกาลเวลา',desc:'ย้อนเวลาลบบาดแผล เงาจากวินาทีก่อนตามฟัน หยุดโลกให้ช้าจนเกือบนิ่ง',agg:.64,pb:.28,agi:.16,jumpy:.12,spd:2.7,pow:.95,
  pose:[.1,24,-16,2.55,.55,.12,-.42,-.62], // the blade held up and forward like a clock hand at two o'clock,
  dodge:{wind:9,skip:4,mana:1},
  drawAcc:{noEye:true,head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.save(); // his face is a plain violet clock: just a short hour hand and a long minute hand, forever turning
    ctx.fillStyle=flash?'#fff':f.col;ctx.beginPath();ctx.arc(hx,hy,12.5,0,TAU);ctx.fill();
    const mn=(G.f*.045+f.id*2)*(f.st==='ko'?0:1),hr=mn/12+1.1;ctx.lineCap='round';ctx.strokeStyle='#120a07';
    ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+Math.sin(hr)*5.5,hy-Math.cos(hr)*5.5);ctx.stroke();
    ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+Math.sin(mn)*9.5,hy-Math.cos(mn)*9.5);ctx.stroke();ctx.restore()}}},
  icon:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6M12 2v3M19 5l1.5-1.5"/>',
  sktxt:[['ก้าวข้ามกาล','หมุนนาฬิกาย้อนกลับ แล้วพุ่งข้ามเวลาทะลุผ่านตัวศัตรูไปโผล่อีกฝั่งพร้อมฟันหนึ่งดาบ ร่างกายย้อนกลับไปเป็นเหมือนเมื่อ 3 วินาทีก่อน เลือดที่เสียไปในช่วงนั้นกลับคืนมา สูงสุด 18 (ถ้า 3 วินาทีก่อนเลือดน้อยกว่าตอนนี้ก็ไม่เสียอะไร)'],['เงาวินาทีก่อน','บัพตัวเอง 5 วินาที ทุกครั้งที่ฟันโดน ตัวเขาจากวินาทีก่อนหน้าจะแวบเข้ามาฟันต่อทีละร่างรอบตัวศัตรู สุ่มต่อเนื่อง 2 หรือ 3 ร่าง ศัตรูที่โดนจะชะงัก ถ้าศัตรูหายไปจากสนาม เงาก็หายไปด้วย'],['กาลหยุดนิ่ง','นาฬิกายักษ์ปรากฏเต็มฟ้า เข็มหมุนเร็วแล้วเกือบหยุดนิ่ง 3 วินาที ศัตรูและทุกอย่างที่ศัตรูปล่อยออกมาเคลื่อนไหวแบบสโลขั้นสุด (ช้าลงเหลือ 1 ใน 5) ตั้งการ์ดหรือหลบไม่ทัน ส่วนตัวเขาเดินและฟันเร็วขึ้นเป็น 2 เท่า']],
  skill:{name:'ก้าวข้ามกาล',lead:12,eager:1,want:(d,f)=>{const g=rewindGain(f);return g>=14?.9:g>=7?.45:d>80&&d<300?.12:0},run(f,o,t){ // a backwards clock where he stands, then he skips straight through the foe and his body is as it was three seconds ago
    if(t===1){f.upose=[.42,-6,26,-1.45,.95,.22,-.72,-1.05];f.uk=.45;sfx('rewind');ufx.push(rewindDial(f,f.x,f.y-90))}
    if(t>1&&t<12&&t%3===0)rewindStream(f,f.x,f.y-80);
    if(t===12){const x0=f.x,x1=clampX(o.x+f.s*95),reach=(o.x-x0)*f.s>-10&&(x1-o.x)*f.s>=0&&!hiddenFx(o);f.ifr=8;
      ufx.push(streak(x0,x1,f.y-82,f.col));ufx.push(afterimages(f,x0,x1));f.x=x1;f.vx=0;f.upose=[.4,40,16,.6,...LL];f.uk=1;
      const g=rewindGain(f);sfx('tick');fxs.push({ty:'ring',x:x1,y:f.y-90,col:f.col,t:0,life:22});flashFx(x1,f.y-90,90);
      if(g>=1){healHp(f,g);f.gh=Math.max(f.gh,f.hp);pop(f.x,f.y-180,'ย้อนเวลา +'+Math.round(g),'#8dffa8',1);for(let i=0;i<18;i++)parts.push({x:f.x+R(-20,20),y:f.y-R(20,130),vx:R(-.4,.4),vy:-R(.8,2),life:RI(18,30),col:Math.random()<.5?'#8dffa8':f.col,r:R(1.5,3),fl:1})}
      if(reach){const r=skillHit(f,o,REWIND_D,o.x,o.y-90,6,x0);if(r==='hit')slashFx(o.x,o.y-90,-.6*f.s,f.col);if(r==='deflect'){set(f,'recoil');f.dur=24}}}
    if(t===22){f.s=o.x>f.x?1:-1;f.upose=ST.toki;f.uk=.3}
    return t>=30}},
  skill2:{name:'เงาวินาทีก่อน',lead:99,want:(d,f)=>f.echo>0?0:d<260?.5:.2,run(f,o,t){ // for five seconds every cut that lands is followed by two or three of him from a second ago
    if(t===1){f.upose=[0,6,-40,Math.PI,...LB];f.uk=.4}
    if(t===12){f.echo=ECHO_T;f.echoBusy=0;props.push(echoAura(f));sfx('echo');sfx('tick');fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:34,big:1});flashFx(f.x,f.y-110,100);G.shake=Math.max(G.shake,5);
      ufx.push(rewindDial(f,f.x,f.y-100));pop(f.x,f.y-205,'เงาจากอดีตตามฟัน',f.col,1)}
    if(t===20){f.upose=ST.toki;f.uk=.3}
    return t>=28}},
  ult(f,o,e){ // กาลานุภาพ: กาลหยุดนิ่ง. A vast clock fills the sky, its hands race and then all but stop: the foe moves at a fifth of the speed, he at twice
    if(e===0){set(f,'ult');f.upose=[0,4,-44,Math.PI,...LB];f.uk=.3;sfx('chronobell');props.push(chronoField(f))}
    if(e===26){f.upose=[.3,40,10,1.2,...LL];f.uk=.9}
    if(e===30){f.chrono=CHRONO_T;o.blockAt=0;sfx('timestop');G.white=.55;G.shake=10;flashFx(f.x,f.y-90,160);fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:40,big:1});
      if(!hiddenFx(o))fxs.push({ty:'ring',x:o.x,y:o.y-90,col:'#bfe6ff',t:0,life:30});pop(f.x,f.y-215,'กาลหยุดนิ่ง!',f.col,3)}
    if(e===44){f.upose=ST.toki;f.uk=.3}
    return e>=52;
  },
  sfx:{
    tick(){const t=AC.currentTime;nz(t,{type:'bandpass',f:[[0,4200]],q:7,a:.001,d:.03,peak:.55});tone(t,'square',2600,2100,.025,.05);thump(t,320,.05,.3)}, // a clock tick
    tock(){const t=AC.currentTime;nz(t,{type:'bandpass',f:[[0,700]],q:6,a:.002,d:.12,peak:.55,rev:1});thump(t,90,.35,.6);tone(t,'sine',196,190,.9,.06,SFXG,1,.004)}, // slowed time: a deep, drawn-out tock
    rewind(){const t=AC.currentTime;for(let k=0;k<10;k++){const dt=.22*Math.sqrt(k/10);nz(t+dt,{type:'bandpass',f:[[0,R(3000,5200)]],q:7,a:.001,d:.025,peak:.4})} // ticks racing backwards, a tape-rewind warble and a reversed swell
      tone(t,'sawtooth',1400,160,.32,.05,SFXG,1,.01);nz(t,{f:[[0,700],[.4,4800]],q:2.5,a:.4,d:.05,peak:.32,rev:1});tone(t+.38,'sine',880,1320,.25,.08,SFXG,1,.005)},
    echo(){const t=AC.currentTime;[0,.07,.14].forEach((dt,k)=>{nz(t+dt,{f:[[0,900],[.12,3400],[.2,1200]],q:2,a:.03,d:.12,peak:.28/(k+1),rev:1});tone(t+dt,'sine',1568,1560,.35,.06/(k+1),SFXG,1,.003)})}, // a cut with its own echoes ringing after it
    chronobell(){const t=AC.currentTime;steel(t,98,3.4,.5,1,.5);steel(t+.02,196,2.6,.22,1,.4);thump(t,55,1.4,.8);for(let k=0;k<8;k++)nz(t+.4+k*.11,{type:'bandpass',f:[[0,R(1800,3200)]],q:8,a:.001,d:.03,peak:.3})}, // a tower clock's bell and its gears turning
    timestop(){const t=AC.currentTime;const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(38,t+1.2);env(g,t,.01,.2,1.2);o.connect(g);g.connect(SFXG);g.connect(REV);o.start(t);o.stop(t+1.3); // everything winds down like a stopping record
      nz(t,{type:'lowpass',f:[[0,3000],[1.2,90]],q:.8,a:.005,d:1.2,peak:.6,rev:1});thump(t,60,1,.9);nz(t,{type:'highpass',f:[[0,5000]],d:.06,peak:.5})},
    timeresume(){const t=AC.currentTime;tone(t,'sawtooth',60,520,.5,.08,SFXG,1,.35);nz(t,{f:[[0,300],[.5,3600]],q:2,a:.45,d:.08,peak:.3,rev:1});nz(t+.5,{type:'bandpass',f:[[0,4200]],q:7,a:.001,d:.03,peak:.5})}, // and winds back up,
  },
  state:{hh:[],echo:0,echoBusy:0,chrono:0},
  hooks:{
    tick:[700,f=>{
  if(f.st==='ko'){f.echo=0;f.chrono=0}if(f.echo>0)f.echo--;if(f.echoBusy>0)f.echoBusy--;if(f.chrono>0&&G.phase==='fight'&&!G.ult&&--f.chrono===0)chronoEnd(f);}],
    onCut:[300,(f,o)=>{if(f.echo>0&&!f.clone)echoChain(f,o)}], // his self from a second ago steps in and cuts again
    timeWarp:()=>{const f=F.find(f=>f.chrono>0&&f.st!=='ko');return f?{f,div:CHRONO_DIV}:null}, // the foe moves one frame in CHRONO_DIV, he moves twice
    afterMove:()=>F.forEach(f=>{if(f.ult==='chrono'||isMirror(f))chronoRec(f)}), // remembers where he was (a mirror remembers too, for borrowed rewinds)
    buffed:f=>f.echo>0||f.chrono>0,
  },
});
