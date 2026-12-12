/* ศึกสติ๊กแมน · ธุลีมรุ (sand) — สายทราย: ใบดาบสลายเป็นผงทราย ฟาดเป็นแส้ยาวถึงทุกที่ในสนาม */
/* ---------- sand (ธุลีมรุ): the blade falls to sand and lashes out as a whip that reaches anywhere on the field ---------- */
const SAND_T=420,SAND_LASH=[5,7],SAND_GRAB=9,SAND_PALE='#f2d29b';
const sandGrain=(x,y,col,sp=1)=>parts.push({x,y,vx:R(-1,1)*sp,vy:R(-.6,.9)*sp,life:RI(14,26),col:Math.random()<.5?col:SAND_PALE,r:R(1.2,2.4)});
// the lash (ผู้ใช้ 12 ธ.ค.): the blade looks like any blade, but as it comes down a sweep of sand follows it out like the tail of a whip,
// as far as the foe is, or the whole field. Nobody can see how long the blade really is. Centre (cx,cy) is his sword hand, dir which way he
// faces, rr the reach. Angles: 0 straight ahead, negative up. The sweep reaches aM (the target) at frame 4, then runs on to a1; the far
// end lags behind the hand like the tail of a whip and cracks through last
function sandArc(f,cx,cy,dir,rr,a0,aM,a1,life=16,wide=1){const LAG=1.7,ease=u=>u*u*(3-2*u),
    ang=t=>t<=0?a0:t<=4?a0+(aM-a0)*ease(t/4):t<=7?aM+(a1-aM)*ease((t-4)/3):a1;
  return{t:0,upd(){this.t++;
      if(this.t===4)for(let i=0;i<10*wide;i++){const r=R(.3,1)*rr,a=ang(4-LAG*r/rr),x=cx+dir*Math.cos(a)*r,y=cy+Math.sin(a)*r;if(x>0&&x<W&&y>0&&y<GY)sandGrain(x,y,f.col,2)}
      if(this.t>7&&this.t%2===0)for(let i=0;i<4*wide;i++){const r=R(.2,1)*rr,x=cx+dir*Math.cos(a1)*r,y=cy+Math.sin(a1)*r;if(x>0&&x<W&&y>0&&y<GY)parts.push({x,y,vx:R(-.4,.4),vy:R(.5,1.5),life:RI(16,26),col:Math.random()<.5?f.col:SAND_PALE,r:R(1.2,2.2)})}
      if(this.t>life)this.dead=1},
    draw(){const fade=this.t<=7?1:Math.max(0,1-(this.t-7)/(life-7));if(fade<=0)return;
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
      const at=(tt,r)=>{const a=ang(tt-LAG*r/rr);return[cx+dir*Math.cos(a)*r,cy+Math.sin(a)*r]},inside=q=>q[0]>-30&&q[0]<W+30&&q[1]>-30&&q[1]<H+30;
      ctx.globalAlpha=.28*fade;ctx.strokeStyle=f.col;ctx.lineWidth=12*wide;ctx.beginPath();for(let k=0;k<=30;k++){const q=at(this.t,60+(rr-60)*k/30);k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke();
      for(let j=0;j<6;j++){const tt=this.t-j*.7,n=Math.round(Math.min(520,rr/2.1)*(j?.5:1)*wide); // the leading edge, and the wake of sand behind it
        for(let k=0;k<n;k++){const h=Math.sin((k+j*977)*12.9898)*43758.5,u=h-Math.floor(h),r=60+(rr-60)*((k*.6180339+j*.13)%1),q=at(tt,r);if(!inside(q))continue;
          const sp=(3+10*r/rr)*wide,ox=(u-.5)*2*sp,oy=Math.sin(k*7.3+this.t)*sp*.6,z=(k%6?2.2:3.2)*wide**.5;
          ctx.globalAlpha=fade*(1-j/6)*(.6+.4*u);ctx.fillStyle=k%5===0?'#fff':k%2?f.col:SAND_PALE;ctx.fillRect(q[0]+ox-z/2,q[1]+oy-z/2,z,z)}}
      ctx.restore()}}}
// a lash at the foe from the sword hand (or out to the far edge of the field if nobody is in front)
function sandLash(f,o,life=16,wide=1){const cx=f.x+f.s*18,cy=f.y-112,front=o&&(o.x-f.x)*f.s>-10,tx=front?o.x:f.x+f.s*940,ty=front?o.y-90:f.y-100,D=Math.max(40,Math.abs(tx-cx)),
    aM=Math.atan2(ty-cy,D),rr=Math.min(980,Math.hypot(D,ty-cy)+60);return sandArc(f,cx,cy,f.s,rr,aM-2.2,aM,aM+.6,life,wide)}
function sandTick(f,o){
  if(!(f.sandT>0))return;f.sandT--;if(f.lashCd>0)f.lashCd--;
  if(G.f%2===0&&f.tipW&&f.gripW&&!hiddenFx(f))monoRun(isMirror(f),()=>{const u=R(.2,1.1);sandGrain(f.gripW[0]+(f.tipW[0]-f.gripW[0])*u,f.gripW[1]+(f.tipW[1]-f.gripW[1])*u,f.col,.5)}); // sand running off the blade
  if(f.sandT===0){monoRun(isMirror(f),()=>{for(let i=0;i<20;i++)sandGrain(f.x+f.s*R(10,90),f.y-R(60,150),f.col,1.5);pop(f.x,f.y-180,'ทรายคืนร่างเป็นดาบ',SAND_PALE,1)});return}
  // a lash from afar: while the blade is sand he needs no reach — anywhere on the field, as long as he faces the foe
  const d=Math.abs(o.x-f.x);
  if(G.phase==='fight'&&!G.ult&&f.lashCd<=0&&f.y>=GY&&(f.st==='idle'||f.st==='walk')&&d>110&&o.st!=='ko'&&!(o.banished>0)&&!(o.vanish>0)&&!(f.silence>0)&&!(f.hexT>0)){
    f.s=o.x>f.x?1:-1;set(f,'s_lash');f.mh=-1;f.aid++;f.lashCd=RI(28,52)}
}
// the ultimate: the sand spirals up round the foe into a ball, lifts them into the air, and is cut three times (ผู้ใช้ 12 ธ.ค.)
function sandOrb(f,o,life){const x=o.x,y0=Math.min(o.y,GY)-74,RAD=82,RISE=130,FORM=18;let lifted=0;
  return{t:0,sq:0,burst:0,cuts:[],glow:0,x,y:y0,upd(){this.t++;if(this.sq>0)this.sq--;const t=this.t;
      if(t<FORM)for(let i=0;i<4;i++){const an=R(0,TAU),d=R(70,130);parts.push({x:x+Math.cos(an)*d,y:GY-R(0,20),vx:-Math.cos(an)*d/12,vy:-R(4,7),life:12,col:Math.random()<.5?f.col:SAND_PALE,r:R(1.5,2.6)})}
      const u=Math.min(1,Math.max(0,(t-FORM)/22)),e=1-Math.pow(1-u,3);this.y=y0-RISE*e;
      if(!this.burst&&!hiddenFx(o)){o.y=Math.min(GY,this.y+74);o.vy=0;lifted=1} // the foe rises inside it
      if(this.burst===1){this.burst=2;for(let i=0;i<90;i++){const an=R(0,TAU),v=R(3,10);parts.push({x:this.x+Math.cos(an)*R(0,40),y:this.y+Math.sin(an)*R(0,40),vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:RI(20,38),col:i%3?SAND_PALE:f.col,r:R(2,4)})}
        fxs.push({ty:'ring',x:this.x,y:this.y,col:f.col,t:0,life:36,big:1});if(lifted&&!hiddenFx(o))o.vy=-2} // let go: the foe drops
      if(this.burst||t>life)this.dead=this.burst?(t>this.bt+1):t>life;if(this.burst&&!this.bt)this.bt=t},
    draw(){if(this.burst)return;const t=this.t,form=Math.min(1,t/FORM),r=RAD*(.35+.65*(1-Math.pow(1-form,2)))*(1-this.sq*.025),x=this.x,y=this.y;
      ctx.save();
      ctx.globalAlpha=.3*form;ctx.fillStyle='#0a0604';ctx.beginPath();ctx.ellipse(x,GY+3,r*(.9-.4*(y0-y)/RISE),9,0,0,TAU);ctx.fill(); // its shadow, shrinking as it rises
      ctx.globalAlpha=form;ctx.fillStyle='#3e2a18';ctx.beginPath();ctx.arc(x,y,r+3,0,TAU);ctx.fill();
      const gr=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,'#ecd6a8');gr.addColorStop(.55,'#c9a777');gr.addColorStop(1,'#8a6a40');
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
      ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip(); // bands of sand swirling round it, and grains
      ctx.lineCap='round';for(let b=0;b<5;b++){const ph=t*.09*(b%2?1:-1.3)+b*1.3,yy=y+(b-2)*r*.36;ctx.strokeStyle=b%2?'rgba(255,240,210,.35)':'rgba(90,60,30,.3)';ctx.lineWidth=5;
        ctx.beginPath();ctx.ellipse(x,yy,r*1.05,r*.22,Math.sin(ph)*.25,ph,ph+2.4);ctx.stroke()}
      for(let k=0;k<170;k++){const h=Math.sin(k*91.7)*4375.85,u=h-Math.floor(h),h2=Math.sin(k*47.3)*2381.3,v=h2-Math.floor(h2),an=u*TAU+t*.05*(k%2?1:-1),d=Math.sqrt(v)*r;
        ctx.fillStyle=k%3?'#f2e2bc':k%2?f.col:'#7a5a34';ctx.fillRect(x+Math.cos(an)*d-1.2,y+Math.sin(an)*d*.95-1.2,2.4,2.4)}
      ctx.restore();
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=form*(.35+this.sq*.12);ctx.strokeStyle=f.col;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r+1,0,TAU);ctx.stroke();
      for(const c of this.cuts){const dx=Math.cos(c)*r*1.15,dy=Math.sin(c)*r*1.15,g=.55+this.glow*.45+Math.sin(t*.6)*.1*this.glow; // the cuts across it, burning brighter before it falls apart
        ctx.globalAlpha=form*g;ctx.strokeStyle=f.col;ctx.lineWidth=5+this.glow*5;ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+dx,y+dy);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5+this.glow*1.5;ctx.stroke()}
      ctx.restore()}}}
function sandStorm(f,life){const G0=Array.from({length:140},()=>[R(0,W),R(0,H),R(4,10),R(1,3)]);
  return{t:0,upd(){if(++this.t>life)this.dead=1},draw(){const a=Math.min(1,this.t/20,(life-this.t)/20);ctx.save();
    ctx.globalAlpha=a*.22;ctx.fillStyle=f.col;ctx.fillRect(0,0,W,H);ctx.globalAlpha=a*.7;
    for(const g of G0){const x=((g[0]+this.t*g[2])%(W+40))-20,y=g[1]+Math.sin(this.t*.05+g[0])*12;ctx.fillStyle=g[3]>2?SAND_PALE:f.col;ctx.fillRect(x,y,g[3]*2.2,g[3]*.8)}
    ctx.restore()}}}
defineFighter({id:23,key:'sand',
  name:'ธุลีมรุ',stance:'suna',alt:['#9fd8ff','#2a5a80'],col:'#e59a80',dark:'#7a3a2a',acc:'turban',style:'สายทราย',desc:'ดาบที่ไม่มีใครรู้ว่ายาวแค่ไหน ฟันลงแล้วทรายหวดตามไปถึงสุดสนาม',agg:.6,pb:.4,agi:.14,jumpy:.1,spd:2.9,pow:.98,
  pose:[.08,18,6,1.2,.5,.08,-.36,-.56], // the blade held out level, low and long: a whip about to uncoil
  trail:9,
  forms:{
    s_lash:{name:'แส้ธุลี',end:30,k:.8, // the arm whips back over the shoulder then cracks forward: the sand blade runs out across the field
      keys:[[0,[.08,18,6,1.2,.5,.08,-.36,-.56]],[9,[-.12,-6,-34,-2.5,.45,.05,-.3,-.5]],[13,[.38,46,6,.9,.9,.2,-.7,-1]],[26,[.2,30,10,.9,.6,.1,-.45,-.7]]],
      hits:[[12,15,SAND_LASH,900,3,0,1.1]],
      fx(f,t){if(t===7){sfx('sandlash');monoRun(isMirror(f),()=>ufx.push(sandLash(f,foeOf(f))))}}},
  },
  drawAcc:{
    back(D){const {f,s,hip,neck,head,hx,hy,wv}=D; // the tail of the head cloth streams out behind
      ctx.save();ctx.lineCap='round';ctx.strokeStyle='#2a2018';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(hx-s*8,hy+2);ctx.quadraticCurveTo(hx-s*24,hy+10+wv,hx-s*40,hy+4+wv*1.8);ctx.stroke();
      ctx.strokeStyle='#e9dcc0';ctx.lineWidth=4.5;ctx.stroke();ctx.strokeStyle=f.col;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(hx-s*14,hy+6);ctx.quadraticCurveTo(hx-s*26,hy+11+wv,hx-s*38,hy+5+wv*1.8);ctx.stroke();ctx.restore()},
    head(D){const {f,s,hx,hy,flash,shape}=D; // a wrapped desert turban with a stone of his colour at the brow
      shape([[hx-s*13,hy-2],[hx-s*14,hy-10],[hx-s*8,hy-18],[hx+s*2,hy-20],[hx+s*11,hy-16],[hx+s*14,hy-8],[hx+s*13,hy-2]],flash?'#fff':'#e9dcc0');
      ctx.save();ctx.strokeStyle='#b8a888';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(hx-s*12,hy-8);ctx.quadraticCurveTo(hx,hy-14,hx+s*13,hy-6);ctx.moveTo(hx-s*9,hy-15);ctx.quadraticCurveTo(hx+s*2,hy-19,hx+s*11,hy-13);ctx.stroke();
      ctx.fillStyle=f.col;ctx.strokeStyle='#2a2018';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(hx+s*6,hy-15);ctx.lineTo(hx+s*9,hy-11);ctx.lineTo(hx+s*6,hy-7);ctx.lineTo(hx+s*3,hy-11);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}},
  icon:'<path d="M3 21l3-3M4 16l4 4M7 17l4-4"/><path d="M12.5 11.5l1.5-1.5M15.5 8.5l1-1M18 6l.8-.8M20.3 3.7l.4-.4"/><path d="M14 14c2 1 4 0 6 2M16 18c1.5 0 3 .5 4 2"/>',
  sktxt:[['แส้ธุลีรัด','ฟันลงแล้วทรายหวดตามไปถึงศัตรูไม่ว่าอยู่ตรงไหนของสนาม ถ้าโดนจะกระชากศัตรูเข้ามาหาตัว'],['ดาบธุลี','7 วินาที ดาบดูเหมือนดาบปกติ แต่ทุกครั้งที่ฟันลงจะมีทรายหวดตามไปเหมือนแส้ ยาวถึงศัตรูไม่ว่าอยู่ตรงไหนของสนาม ไม่มีใครรู้ว่าดาบยาวแค่ไหน'],['มหาพายุทราย','ทรายกลืนศัตรูไว้ในก้อนกลมแล้วลอยขึ้น เขาหายไปในพายุทรายแล้วฟันทั่วทั้งสนาม 3 ครั้งจาก 3 ทิศด้วยใบดาบที่ยาวเท่าสนาม กลับมายืนที่เดิมแล้วลดดาบลง ก้อนทรายจึงแตกตามรอยฟัน']],
  skill:{name:'แส้ธุลีรัด',lead:12,want:d=>d>220?.55:d>140?.25:.05,run(f,o,t){ // a whip of sand flung out to the foe wherever they are, then hauled back
    if(t===1){f.upose=[-.12,-6,-34,-2.5,.45,.05,-.3,-.5];f.uk=.4;for(let i=0;i<10;i++)sandGrain(f.x+f.s*R(10,60),f.y-R(80,140),f.col,1)}
    if(t===7){sfx('sandlash');ufx.push(sandLash(f,o,20,1.3))}
    if(t===10)f.upose=[.38,46,6,.9,.9,.2,-.7,-1],f.uk=.8;
    if(t===13){
      if(!hiddenFx(o)){const r=skillHit(f,o,SAND_GRAB,o.x,o.y-90,0,f.x);
        if(r==='hit'&&Math.abs(o.x-f.x)>120){o.vx=-Math.sign(o.x-f.x)*15;o.vy=-4;pop(o.x,o.y-178,'กระชาก!',f.col,1)}}}
    if(t===24){f.upose=ST.suna;f.uk=.3}
    return t>=30}},
  skill2:{name:'ดาบธุลี',lead:99,want:(d,f)=>f.sandT>0?0:d>160?.55:.3,run(f,o,t){ // the steel falls away to sand: for seven seconds his reach is the whole field
    if(t===1){f.upose=[0,10,-50,-1.57,...LB];f.uk=.4}
    if(t>1&&t<14&&f.tipW)for(let i=0;i<3;i++)sandGrain(f.tipW[0]+R(-30,30),f.tipW[1]+R(-10,60),f.col,1.2);
    if(t===14){f.sandT=SAND_T;f.lashCd=8;sfx('sandform');flashFx(f.x,f.y-120,70);pop(f.x,f.y-205,'ดาบธุลี',f.col,1);fxs.push({ty:'ring',x:f.x,y:f.y-62,col:f.col,t:0,life:24})}
    if(t===22){f.upose=ST.suna;f.uk=.3}
    return t>=28}},
  ult(f,o,e){ // ธุลีมรุ: มหาพายุทราย (ผู้ใช้ 12 ธ.ค.). The sand swallows the foe into a ball and lifts it; he vanishes into the storm and cuts across
    // the whole field three times from three places, a blade as long as the field; back where he began he lowers the blade, and only then does the ball fall apart along the cuts
    const B=f.sandHold,puff=(x,y)=>{for(let i=0;i<26;i++)sandGrain(x+R(-26,26),y-R(10,170),f.col,2.2);fxs.push({ty:'ring',x,y:y-80,col:f.col,t:0,life:18})},
      warp=(x,y)=>{puff(f.x,f.y);f.x=Math.max(50,Math.min(W-50,x));f.y=y;f.s=B&&B.x<f.x?-1:1;puff(f.x,f.y);sfx('sandform')}, // gone in a burst of sand, there in another
      sweep=(k)=>{const dir=f.s,cx=f.x+dir*18,cy=f.y-112,D=Math.max(40,Math.abs(B.x-cx)),aM=Math.atan2(B.y-cy,D),SW=[[-2.3,.9],[1.7,-1.1],[-1.9,1.25]][k];
        ufx.push(sandArc(f,cx,cy,dir,1250,aM+SW[0],aM,aM+SW[1],26,1.8));sfx('sandlash',1);f.upose=k===1?[-.15,-6,-40,-2.5,.6,.1,-.4,-.6]:[.4,50,2,.8,1,.25,-.8,-1.1];f.uk=.95;
        return Math.atan2(Math.sin(aM),dir*Math.cos(aM))};
    if(e===0){f.sandX0=f.x;set(f,'ult');f.upose=[-.05,4,-50,-1.57,...LB];f.uk=.4;sfx('sandgrab');f.sandHold=sandOrb(f,o,220);ufx.push(f.sandHold);G.shake=8}
    if(e===18){pop(o.x,o.y-215,'ทรายกลืนร่าง!',f.col,3);ultHit(f,o,2,0,o.x,o.y-88);sfx('sandstorm');ufx.push(sandStorm(f,150))}
    if(!B)return e>=40;
    if(e===38){f.upose=[-.1,-4,-36,-2.4,.6,.1,-.4,-.6];f.uk=.5} // the blade drawn back
    if(e===42)B.cut0=sweep(0);                                                                  // one: from where he stands, down across the whole field
    if(e===58)warp(B.x-(f.sandX0<B.x?-1:1)*230,GY);if(e===62)B.cut1=sweep(1);                   // two: from the far side, rising
    if(e===78)warp(B.x+(f.sandX0<B.x?-1:1)*170,GY-300);if(e===82)B.cut2=sweep(2);               // three: from high in the air, falling
    for(const [k,at] of [[0,46],[1,66],[2,86]])if(e===at){B.cuts.push(B['cut'+k]);B.sq=5;G.shake=14;cut(f,o,B['cut'+k],4);for(let i=0;i<20;i++)sandGrain(B.x+R(-60,60),B.y+R(-60,60),f.col,3.5)}
    if(e===102){warp(f.sandX0,GY);f.upose=ST.suna;f.uk=.25;pop(f.x,f.y-205,'…',SAND_PALE,1)}  // back where he began, the blade lowered
    if(e>=110&&e<134)B.glow=(e-110)/24;
    if(e===134){B.burst=1;sfx('sandlash',1);sfx('sandgrab');ultHit(f,o,14,1,B.x,B.y);G.shake=28;G.white=.22;pop(B.x,B.y-120,'มหาพายุทราย',f.col,3)} // and only now it falls apart along the cuts
    return e>=168;
  },
  sfx:{
    sandlash(big){const t=AC.currentTime,d=big?.9:.32;nz(t,{type:'bandpass',f:[[0,big?900:1600],[d*.4,big?3200:5200],[d,1200]],q:1.2,a:.01,d,peak:big?.6:.38}); // a hiss of sand cracking out like a whip
      nz(t+d*.35,{type:'highpass',f:[[0,3000]],q:.7,a:.002,d:.06,peak:.3});if(big)thump(t+.05,60,.6,.7)},
    sandform(){const t=AC.currentTime;nz(t,{type:'bandpass',f:[[0,5200],[.6,900]],q:1,a:.05,d:.7,peak:.4}); // steel crumbling to sand: a long falling hiss
      for(let k=0;k<8;k++)nz(t+k*.05,{type:'highpass',f:[[0,R(4000,8000)]],q:2,a:.001,d:.03,peak:.12});tone(t,'sine',520,180,.6,.05,SFXG,1,.01)},
    sandgrab(){const t=AC.currentTime;thump(t,55,.9,.8);nz(t,{type:'lowpass',f:[[0,300],[.5,1200],[1,500]],q:.7,a:.05,d:1,peak:.5}); // the ground heaving up into hands
      for(let k=0;k<6;k++)nz(t+.1+k*.07,{type:'bandpass',f:[[0,R(1500,4000)]],q:3,a:.002,d:.06,peak:.18})},
    sandstorm(){const t=AC.currentTime;nz(t,{type:'bandpass',f:[[0,400],[.8,1400],[2.2,600]],q:.8,a:.4,d:2.2,peak:.45,rev:1});nz(t+.2,{type:'lowpass',f:[[0,300]],q:.5,a:.3,d:2,peak:.3})}, // a desert wind rising
  },
  state:{sandT:0,lashCd:0},
  hooks:{
    tick:[1500,sandTick],
    buffed:f=>f.sandT>0,
  },
});
