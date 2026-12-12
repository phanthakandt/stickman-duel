/* ศึกสติ๊กแมน · ธุลีมรุ (sand) — สายทราย: ใบดาบสลายเป็นผงทราย ฟาดเป็นแส้ยาวถึงทุกที่ในสนาม */
/* ---------- sand (ธุลีมรุ): the blade falls to sand and lashes out as a whip that reaches anywhere on the field ---------- */
const SAND_T=420,SAND_LASH=[5,7],SAND_GRAB=9,SAND_PALE='#f2d29b';
const sandGrain=(x,y,col,sp=1)=>parts.push({x,y,vx:R(-1,1)*sp,vy:R(-.6,.9)*sp,life:RI(14,26),col:Math.random()<.5?col:SAND_PALE,r:R(1.2,2.4)});
// the blade itself as the whip: the sand runs out from the hilt to (x1,y1), dense and thick, then draws back into a blade (ผู้ใช้ 12 ธ.ค.)
function sandWhip(f,x1,y1,life=18,wide=1){const sag=R(26,60)*(Math.random()<.5?1:-1),ph=R(0,TAU),OUT=3,HOLD=8;
  return{t:0,upd(){this.t++;f.whipT=G.f+2; // while it is out there is no blade in his hand: it is all out here
      if(this.t===OUT)for(let i=0;i<18*wide;i++)sandGrain(x1+R(-14,14),y1+R(-14,14),f.col,2.6);
      if(this.t>HOLD&&this.t%2===0)sandGrain(x1+R(-20,20),y1+R(-10,10),f.col,.8);
      if(this.t>life)this.dead=1},
    draw(){const g=f.gripW||[f.x+f.s*30,f.y-100],ext=this.t<OUT?this.t/OUT:this.t<HOLD?1:Math.max(0,1-(this.t-HOLD)/(life-HOLD)),
        ex=g[0]+(x1-g[0])*ext,ey=g[1]+(y1-g[1])*ext,L=Math.hypot(ex-g[0],ey-g[1]);if(L<4)return;
      const nx=-(ey-g[1])/L,ny=(ex-g[0])/L,sw=sag*Math.min(1,L/300)*(this.t<HOLD?1:.5),
        pt=u=>{const w=Math.sin(u*Math.PI)*sw+Math.sin(u*8+ph+this.t*.7)*5*u;return[g[0]+(ex-g[0])*u+nx*w,g[1]+(ey-g[1])*u+ny*w]};
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap=ctx.lineJoin='round';
      ctx.globalAlpha=.32;ctx.strokeStyle=f.col;ctx.lineWidth=18*wide;ctx.beginPath();for(let k=0;k<=24;k++){const q=pt(k/24);k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke();
      const n=Math.min(1800,Math.round(L*2.4*wide)+60);
      for(let k=0;k<n;k++){const u=((k*.6180339)%1),q=pt(u),hw=(13*(1-u)+5)*wide,h1=Math.sin(k*12.9898)*43758.5,h2=Math.sin(k*78.233)*12345.6,r1=h1-Math.floor(h1)-.5,r2=h2-Math.floor(h2)-.5,
          fl=Math.sin(this.t*.5+k)*1.2,ox=nx*(r1*2*hw+fl)+r2*3,oy=ny*(r1*2*hw+fl)+r2*3,z=(k%6?2.6:3.8)*(1-u*.3);
        ctx.globalAlpha=.55+.45*(1-Math.abs(r1)*2);ctx.fillStyle=k%5===0?'#fff':k%2?f.col:SAND_PALE;ctx.fillRect(q[0]+ox-z/2,q[1]+oy-z/2,z,z)}
      ctx.restore()}}}
function sandTick(f,o){
  if(!(f.sandT>0))return;f.sandT--;if(f.lashCd>0)f.lashCd--;
  if(G.f%3===0&&f.tipW&&!hiddenFx(f))monoRun(isMirror(f),()=>sandGrain(f.tipW[0]+R(-8,8),f.tipW[1]+R(-8,8),f.col,.5)); // grains running off the sand blade
  if(f.sandT===0){monoRun(isMirror(f),()=>{for(let i=0;i<20;i++)sandGrain(f.x+f.s*R(10,90),f.y-R(60,150),f.col,1.5);pop(f.x,f.y-180,'ทรายคืนร่างเป็นดาบ',SAND_PALE,1)});return}
  // a lash from afar: while the blade is sand he needs no reach — anywhere on the field, as long as he faces the foe
  const d=Math.abs(o.x-f.x);
  if(G.phase==='fight'&&!G.ult&&f.lashCd<=0&&f.y>=GY&&(f.st==='idle'||f.st==='walk')&&d>110&&o.st!=='ko'&&!(o.banished>0)&&!(o.vanish>0)&&!(f.silence>0)){
    f.s=o.x>f.x?1:-1;set(f,'s_lash');f.mh=-1;f.aid++;f.lashCd=RI(28,52)}
}
// the ultimate: the sand spirals up round the foe into a ball, lifts them into the air, and is cut three times (ผู้ใช้ 12 ธ.ค.)
function sandOrb(f,o,life){const x=o.x,y0=Math.min(o.y,GY)-74,RAD=82,RISE=130,FORM=18;let lifted=0;
  return{t:0,sq:0,burst:0,x,y:y0,upd(){this.t++;if(this.sq>0)this.sq--;const t=this.t;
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
      ctx.restore()}}}
function sandStorm(f,life){const G0=Array.from({length:140},()=>[R(0,W),R(0,H),R(4,10),R(1,3)]);
  return{t:0,upd(){if(++this.t>life)this.dead=1},draw(){const a=Math.min(1,this.t/20,(life-this.t)/20);ctx.save();
    ctx.globalAlpha=a*.22;ctx.fillStyle=f.col;ctx.fillRect(0,0,W,H);ctx.globalAlpha=a*.7;
    for(const g of G0){const x=((g[0]+this.t*g[2])%(W+40))-20,y=g[1]+Math.sin(this.t*.05+g[0])*12;ctx.fillStyle=g[3]>2?SAND_PALE:f.col;ctx.fillRect(x,y,g[3]*2.2,g[3]*.8)}
    ctx.restore()}}}
defineFighter({id:23,key:'sand',
  name:'ธุลีมรุ',stance:'suna',alt:['#9fd8ff','#2a5a80'],col:'#e59a80',dark:'#7a3a2a',acc:'turban',style:'สายทราย',desc:'ใบดาบสลายเป็นผงทราย ฟาดเป็นแส้ยาวถึงทุกที่ในสนาม',agg:.6,pb:.4,agi:.14,jumpy:.1,spd:2.9,pow:.98,
  pose:[.08,18,6,1.2,.5,.08,-.36,-.56], // the blade held out level, low and long: a whip about to uncoil
  trail:9,
  forms:{
    s_lash:{name:'แส้ธุลี',end:30,k:.8, // the arm whips back over the shoulder then cracks forward: the sand blade runs out across the field
      keys:[[0,[.08,18,6,1.2,.5,.08,-.36,-.56]],[9,[-.12,-6,-34,-2.5,.45,.05,-.3,-.5]],[13,[.38,46,6,.9,.9,.2,-.7,-1]],[26,[.2,30,10,.9,.6,.1,-.45,-.7]]],
      hits:[[12,15,SAND_LASH,900,3,0,1.1]],
      fx(f,t){if(t===13)for(let i=fxs.length-1;i>=0;i--)if(fxs[i].ty==='arc'&&fxs[i].col===f.col&&Math.abs(fxs[i].x-f.x)<160){fxs.splice(i,1);break} // no steel arc: the swing is all in the sand
        if(t===12){const o=foeOf(f);sfx('sandlash');const reach=o&&(o.x-f.x)*f.s>-10?o.x:f.x+f.s*900;monoRun(isMirror(f),()=>ufx.push(sandWhip(f,Math.max(10,Math.min(W-10,reach)),(o?o.y:f.y)-90,18)))}}},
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
  sktxt:[['แส้ธุลีรัด','สะบัดแส้ทรายพุ่งไปถึงศัตรูไม่ว่าอยู่ตรงไหนของสนาม ถ้าโดนจะกระชากศัตรูเข้ามาหาตัว'],['ดาบธุลี','ใบดาบสลายเป็นผงทราย 7 วินาที ระหว่างนั้นฟาดเป็นแส้ยาวได้ทั่วทั้งสนาม ศัตรูอยู่ไกลแค่ไหนก็ฟันถึง'],['มหาพายุทราย','ทรายหมุนวนขึ้นจากพื้นกลืนศัตรูไว้ในก้อนทรายกลมแล้วลอยขึ้นกลางอากาศ พายุทรายปกคลุมสนาม ใบดาบที่กลายเป็นทรายฟันก้อนทราย 3 ครั้ง ครั้งสุดท้ายก้อนทรายแตกกระจาย']],
  skill:{name:'แส้ธุลีรัด',lead:12,want:d=>d>220?.55:d>140?.25:.05,run(f,o,t){ // a whip of sand flung out to the foe wherever they are, then hauled back
    if(t===1){f.upose=[-.12,-6,-34,-2.5,.45,.05,-.3,-.5];f.uk=.4;for(let i=0;i<10;i++)sandGrain(f.x+f.s*R(10,60),f.y-R(80,140),f.col,1)}
    if(t===10){f.upose=[.38,46,6,.9,.9,.2,-.7,-1];f.uk=.8;sfx('sandlash');ufx.push(sandWhip(f,o.x,o.y-90,22,1.3));
      if(!hiddenFx(o)){const r=skillHit(f,o,SAND_GRAB,o.x,o.y-90,0,f.x);
        if(r==='hit'&&Math.abs(o.x-f.x)>120){o.vx=-Math.sign(o.x-f.x)*15;o.vy=-4;pop(o.x,o.y-178,'กระชาก!',f.col,1)}}}
    if(t===24){f.upose=ST.suna;f.uk=.3}
    return t>=30}},
  skill2:{name:'ดาบธุลี',lead:99,want:(d,f)=>f.sandT>0?0:d>160?.55:.3,run(f,o,t){ // the steel falls away to sand: for seven seconds his reach is the whole field
    if(t===1){f.upose=[0,10,-50,-1.57,...LB];f.uk=.4}
    if(t>1&&t<14&&f.tipW)for(let i=0;i<3;i++)sandGrain(f.tipW[0]+R(-30,30),f.tipW[1]+R(-10,60),f.col,1.2);
    if(t===14){f.sandT=SAND_T;f.lashCd=8;sfx('sandform');flashFx(f.x,f.y-120,70);pop(f.x,f.y-205,'ดาบกลายเป็นทราย',f.col,1);fxs.push({ty:'ring',x:f.x,y:f.y-62,col:f.col,t:0,life:24})}
    if(t===22){f.upose=ST.suna;f.uk=.3}
    return t>=28}},
  ult(f,o,e){ // ธุลีมรุ: มหาพายุทราย. The sand swallows the foe into a ball and lifts them; in a storm, his blade turned to sand cuts the ball three times and it bursts
    if(e===0){set(f,'ult');f.upose=[-.05,4,-50,-1.57,...LB];f.uk=.4;sfx('sandgrab');f.sandHold=sandOrb(f,o,140);ufx.push(f.sandHold);G.shake=8}
    if(e===18){pop(o.x,o.y-215,'ทรายกลืนร่าง!',f.col,3);ultHit(f,o,2,0,o.x,o.y-88);sfx('sandstorm');ufx.push(sandStorm(f,110))}
    const B=f.sandHold;
    if(B&&(e===46||e===62||e===80)){const k=(e-46)/16,last=e===80; // three cuts of the sand blade into the ball
      f.s=B.x>f.x?1:-1;f.upose=k===1?[-.1,-4,-36,-2.4,.6,.1,-.4,-.6]:[.38,48,4,.7,.95,.2,-.7,-1];f.uk=.9;sfx('sandlash',last?1:0);B.sq=5;
      ufx.push(sandWhip(f,B.x+R(-10,10),B.y+R(-20,20),last?20:12,last?1.8:1.2));for(let i=0;i<14;i++)sandGrain(B.x+R(-50,50),B.y+R(-50,50),f.col,3);
      if(!last)cut(f,o,k?R(-.9,-.4):R(.4,.9),6);else{B.burst=1;ultHit(f,o,14,1,B.x,B.y);G.shake=24;G.white=.18}}
    if(e===104){f.upose=ST.suna;f.uk=.3}
    return e>=128;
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
  state:{sandT:0,lashCd:0,whipT:0},
  hooks:{
    tick:[1500,sandTick],
    bladeHide:f=>f.sandT>0||f.whipT>G.f,
    drawBlade:D=>{const {f,s,at,tip}=D;if(f.whipT>G.f||!(f.sandT>0))return; // a whip out: the blade is all in the whip // the blade as running sand: grains along its line, a soft glow, gaps where it drifts
      const a=Math.min(1,f.sandT/20,(SAND_T-f.sandT+1)/6);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.32*a;ctx.strokeStyle=f.col;ctx.lineWidth=9;ctx.lineCap='round';
      ctx.beginPath();for(let k=0;k<=10;k++){const q=at(7+k/10*(BLADE-7));k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke();ctx.globalAlpha=a;
      for(let k=0;k<170;k++){const u=(k*.6180339)%1*1.08,q=at(7+u*(BLADE-7)),sp=2+u*5,dr=Math.sin(G.f*.21+k*1.7)*sp,dy=Math.cos(G.f*.17+k*2.3)*sp+(u>1?(u-1)*30:0),z=k%5?2.2:3; // past the tip the grains drift off
        ctx.globalAlpha=a*(u>1?Math.max(0,1-(u-1)*12):1);ctx.fillStyle=k%4===0?'#fff':k%2?f.col:SAND_PALE;ctx.fillRect(q[0]+dr-z/2,q[1]+dy-z/2,z,z)}
      ctx.restore()},
    buffed:f=>f.sandT>0,
  },
});
