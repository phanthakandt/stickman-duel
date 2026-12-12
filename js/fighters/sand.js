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
// the ultimate: a sand blade the height of the field sweeping across it
function sandSweep(f,o,dir,dmg){const y=o.y-92,x0=dir>0?-60:W+60,x1=dir>0?W+60:-60,T=14;let done=0;
  return{t:0,x:x0,upd(){this.t++;const px=this.x;this.x=x0+(x1-x0)*Math.min(1,this.t/T);
      if(!done&&(px-o.x)*(this.x-o.x)<=0){done=1;if(!hiddenFx(o)){cut(f,o,dir>0?.1:Math.PI-.1,dmg);for(let i=0;i<22;i++)sandGrain(o.x,y+R(-30,30),f.col,3)}}
      if(this.t>T+10)this.dead=1},
    draw(){const a=this.t<=T?1:Math.max(0,1-(this.t-T)/10),x=this.x;ctx.save();ctx.globalCompositeOperation='lighter';
      for(let k=0;k<70;k++){const u=k/70,bx=x-dir*u*240,by=y+Math.sin(u*7+this.t)*14*u+(k%5-2)*3;ctx.globalAlpha=a*(1-u)*.9;ctx.fillStyle=k%3?f.col:k%2?SAND_PALE:'#fff';ctx.fillRect(bx-1.5,by-1.5,3,3)}
      ctx.globalAlpha=a*.55;ctx.strokeStyle=f.col;ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y-70);ctx.quadraticCurveTo(x+dir*26,y,x,y+70);ctx.stroke();
      ctx.globalAlpha=a;ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.stroke();ctx.restore()}}}
function sandColossus(f,o,T){const tx=o.x,top=-40,bot=Math.min(o.y,GY)-40;let hit=0; // a sword of sand as tall as the sky falls point first onto the foe
  return{t:0,upd(){this.t++;if(this.t===T&&!hit){hit=1;sfx('sandlash',1);ultHit(f,o,16,1,tx,bot);G.shake=26;G.white=.2;fxs.push({ty:'ring',x:tx,y:GY,col:f.col,t:0,life:40,big:1});for(let i=0;i<70;i++)sandGrain(tx+R(-60,60),GY-R(0,40),f.col,5)}
      if(this.t>T+22)this.dead=1},
    draw(){const u=Math.min(1,this.t/T),ease=u*u,y=top+(bot-top)*ease,a=this.t<=T?Math.min(1,this.t/6):Math.max(0,1-(this.t-T)/14);if(a<=0)return;
      ctx.save();ctx.globalCompositeOperation='lighter';const L=380,w=22;
      for(let k=0;k<240;k++){const v=(k*0.6180339)%1,yy=y-v*L,hw=w*(v<.08?v/.08:1)*(1-v*.35),xx=tx+Math.sin(k*12.97)*hw;
        ctx.globalAlpha=a*(.4+.6*((k*7)%10)/10);ctx.fillStyle=k%3?f.col:k%2?SAND_PALE:'#fff';ctx.fillRect(xx-1.6,yy-1.6,3.2,3.2)}
      ctx.globalAlpha=a*.4;ctx.fillStyle=f.col;ctx.fillRect(tx-w*.7,y-L,w*1.4,L-6);
      ctx.globalAlpha=a*.9;ctx.fillStyle='#fff';ctx.fillRect(tx-1.5,y-L,3,L);
      ctx.globalAlpha=a*.25;ctx.beginPath();ctx.ellipse(tx,GY+2,40+60*ease,8,0,0,TAU);ctx.fill();ctx.restore()}}}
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
  sktxt:[['แส้ธุลีรัด','สะบัดแส้ทรายพุ่งไปถึงศัตรูไม่ว่าอยู่ตรงไหนของสนาม ถ้าโดนจะกระชากศัตรูเข้ามาหาตัว'],['ดาบธุลี','ใบดาบสลายเป็นผงทราย 7 วินาที ระหว่างนั้นฟาดเป็นแส้ยาวได้ทั่วทั้งสนาม ศัตรูอยู่ไกลแค่ไหนก็ฟันถึง'],['มหาพายุทราย','พายุทรายปกคลุมสนาม ใบดาบทรายยักษ์กวาดผ่านทั้งสนาม 3 ครั้ง แล้วดาบทรายสูงเท่าฟ้าพุ่งลงปักศัตรู']],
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
  ult(f,o,e){ // ธุลีมรุ: มหาพายุทราย. A storm over the field, three sweeps of a sand blade across all of it, then a sword of sand falls from the sky
    if(e===0){set(f,'ult');f.upose=[-.1,6,-48,-1.6,...LB];f.uk=.3;sfx('sandstorm');ufx.push(sandStorm(f,150))}
    if(e===22||e===42||e===62){const k=(e-22)/20,dir=k%2?-1:1;f.upose=k%2?[.3,-30,0,-2.6,.7,.15,-.45,-.7]:[.35,44,4,.8,.9,.2,-.7,-1];f.uk=.8;f.s=o.x>f.x?1:-1;sfx('sandlash');ufx.push(sandSweep(f,o,dir,5));if(k===0)pop(o.x,o.y-200,'มหาพายุทราย!',f.col,3)}
    if(e===84){f.upose=[-.05,4,-56,-1.57,...LB];f.uk=.5;ufx.push(sandColossus(f,o,22))}
    if(e===108){f.upose=ST.suna;f.uk=.3}
    return e>=140;
  },
  sfx:{
    sandlash(big){const t=AC.currentTime,d=big?.9:.32;nz(t,{type:'bandpass',f:[[0,big?900:1600],[d*.4,big?3200:5200],[d,1200]],q:1.2,a:.01,d,peak:big?.6:.38}); // a hiss of sand cracking out like a whip
      nz(t+d*.35,{type:'highpass',f:[[0,3000]],q:.7,a:.002,d:.06,peak:.3});if(big)thump(t+.05,60,.6,.7)},
    sandform(){const t=AC.currentTime;nz(t,{type:'bandpass',f:[[0,5200],[.6,900]],q:1,a:.05,d:.7,peak:.4}); // steel crumbling to sand: a long falling hiss
      for(let k=0;k<8;k++)nz(t+k*.05,{type:'highpass',f:[[0,R(4000,8000)]],q:2,a:.001,d:.03,peak:.12});tone(t,'sine',520,180,.6,.05,SFXG,1,.01)},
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
