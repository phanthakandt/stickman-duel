/* ศึกสติ๊กแมน · เหมันต์ธารา (glacier) — สายเหมันต์: สะสมแต้มน้ำแข็งครบ 3 แล้วแตกระเบิด แช่แข็งศัตรู */
/* ---------- ice (เหมันต์ธารา): frost stacks that shatter at 5, an ice-coated blade, freezing ---------- */
const FROST_MAX=3;
function frostP(f,x,y,vx,vy,r,life){parts.push({x,y,vx,vy,r,life,max:life,fire:1,fl:1,pal:['#ffffff','#d8f7ff',f.col],col:f.col})}
function addFrost(f,o,n){if(o.st==='ko'||!(G.phase==='fight'))return;o.frost=(o.frost||0)+n;o.frostT=1200;o.frostSrc=f;
  if(o.frost>=FROST_MAX){o.frost=0;o.frostT=0;iceBurst(f,o)}else pop(o.x+R(-8,8),o.y-196,'น้ำแข็ง '+o.frost+'/'+FROST_MAX,f.col)}
function iceBurst(f,o){monoRun(isMirror(f),()=>{ // a full set of stacks: the ice on the foe bursts apart
  sfx('shatter');sfx('boom');const d=Math.round(32*f.pow);dotHurt(f,o,d);o.fl=6;o.frozen=0;
  pop(o.x,o.y-120,''+d,f.col,2);pop(o.x,o.y-200,'น้ำแข็งแตก!',f.col,3);flashFx(o.x,o.y-90,170);fxs.push({ty:'ring',x:o.x,y:GY,col:f.col,t:0,life:34,big:1});
  for(let i=0;i<46;i++){const a=R(0,6.28),v=R(3,11);parts.push({x:o.x+R(-14,14),y:o.y-R(30,140),vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,life:RI(18,36),col:Math.random()<.5?'#ffffff':f.col,r:R(1.5,3.2),sp:1})}
  G.shake=Math.max(G.shake,14);G.hitstop=Math.max(G.hitstop,10);if(o.hp<=0)ko(f,o)})}
function iceTick(f){
  if(f.iceBlade>0){f.iceBlade--;if(f.gripW&&f.tipW&&G.f%3===0){const u=R(.15,1);monoRun(isMirror(f),()=>parts.push({x:f.gripW[0]+(f.tipW[0]-f.gripW[0])*u,y:f.gripW[1]+(f.tipW[1]-f.gripW[1])*u,vx:R(-.3,.3),vy:R(.2,.8),life:RI(16,26),col:Math.random()<.5?'#ffffff':f.col,r:R(1.5,2.5),fl:1}))}}
  if(f.frost>0&&--f.frostT<=0)f.frost=0;
  if(f.frozen>0){f.frozen--;f.vx=0;if(f.vy<0)f.vy=0;const src=f.frozenSrc||f;
    if(f.st!=='ko'&&f.st!=='hurt'&&f.st!=='stun')set(f,'stun');
    if(f.frozen%20===0&&f.frozen>0&&!G.ult&&G.phase==='fight'&&f.st!=='ko'){dotHurt(src,f,2);pop(f.x+R(-12,12),f.y-130,'2',src.col);if(f.hp<=0)ko(src,f)}
    if(f.frozen===0&&f.st==='stun'&&!G.ult)idle(f)}
}
function glacier(f,o,x,life){const ks=Array.from({length:11},(_,i)=>({dx:(i-5)*13+R(-5,5),h:R(70,175)*(1-Math.abs(i-5)/8),w:R(12,20),lean:R(-.25,.25)}));
  return{t:0,life,upd(){this.t++;if(this.t%5===0&&this.t<this.life-20)parts.push({x:x+R(-60,60),y:GY-R(0,150),vx:R(-.3,.3),vy:-R(.2,.6),life:RI(26,40),col:'#e8fbff',r:R(1,2),fl:1});
      if(this.t>=this.life){this.dead=1;sfx('shatter');for(let i=0;i<30;i++){const a=R(Math.PI,Math.PI*2),v=R(2,7);parts.push({x:x+R(-50,50),y:GY-R(10,120),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(16,30),col:Math.random()<.5?'#ffffff':f.col,r:R(1.5,3),sp:1})}}},
    draw(){const g=Math.min(1,this.t/12),a=Math.min(1,(this.life-this.t)/16);ctx.save();ctx.globalAlpha=a;
      ks.forEach(k=>{const h=k.h*g,bx=x+k.dx,tx=bx+Math.sin(k.lean)*h;const gr=ctx.createLinearGradient(0,GY-h,0,GY);gr.addColorStop(0,'rgba(240,252,255,.9)');gr.addColorStop(1,'rgba(120,200,240,.55)');
        ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(bx-k.w/2,GY);ctx.lineTo(tx,GY-h);ctx.lineTo(bx+k.w/2,GY);ctx.closePath();ctx.fill();
        ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.5;ctx.stroke();ctx.beginPath();ctx.moveTo(bx-k.w*.15,GY-4);ctx.lineTo(tx,GY-h+6);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.stroke()});
      ctx.restore()}}}
function iceTrail(f,x0,x1){const dir=Math.sign(x1-x0)||f.s,n=Math.max(2,Math.floor(Math.abs(x1-x0)/34));return{t:0,upd(){this.t++;if(this.t%2===0&&this.t/2<=n){sfx('rustle');const xx=x0+dir*34*(this.t/2);for(let i=0;i<4;i++)parts.push({x:xx+R(-8,8),y:GY-2,vx:R(-1.5,1.5),vy:-R(1,4),life:RI(12,22),col:'#e8fbff',r:R(1.5,3),sp:1})}if(this.t>n*2+40)this.dead=1},
  draw(){const k=Math.min(n,Math.floor(this.t/2)),a=Math.min(1,(n*2+40-this.t)/20);ctx.save();ctx.globalAlpha=a;for(let i=1;i<=k;i++){const xx=x0+dir*34*i,h=18+i*4;
    ctx.fillStyle='rgba(200,240,255,.8)';ctx.beginPath();ctx.moveTo(xx-8,GY);ctx.lineTo(xx+dir*4,GY-h);ctx.lineTo(xx+8,GY);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke()}ctx.restore()}}}
defineFighter({id:13,key:'glacier',
  name:'เหมันต์ธารา',stance:'yuki',alt:['#d6c2ff','#5a4a99'],col:'#a8f0ff',dark:'#2a7a99',acc:'icicle',style:'สายเหมันต์',desc:'สะสมแต้มน้ำแข็งครบ 3 แล้วแตกระเบิด แช่แข็งศัตรู',agg:.66,pb:.34,agi:.16,jumpy:.1,spd:2.7,pow:1.06,
  pose:[.1,24,14,1.8,.55,.12,-.4,-.6],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {[[-9,-6,-2.4,13],[-12,2,-2.0,11],[-4,-12,-2.8,10]].forEach(([dx,dy,a,l])=>{ctx.save();ctx.translate(hx+s*dx,hy+dy);ctx.rotate(a*s);ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(0,-l);ctx.lineTo(3,0);ctx.closePath();ctx.fillStyle=flash?'#fff':f.col;ctx.fill();ctx.strokeStyle=rim;ctx.lineWidth=1.5;ctx.stroke();ctx.restore()})}}},
  icon:'<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M9 4l3 3l3-3M9 20l3-3l3 3"/>',
  sktxt:[['ไอเหมันต์','พ่นไอเย็นเป็นสายไปข้างหน้า โดนแล้วได้รับดาเมจและติดแต้มน้ำแข็ง 1 แต้ม (สะสมครบ 3 แต้ม น้ำแข็งจะแตกระเบิดใส่ตัวศัตรู ดาเมจรุนแรง)'],['ดาบเหมันต์','เคลือบดาบด้วยน้ำแข็ง 7 วินาที ฟันโดนทุกครั้งเพิ่มแต้มน้ำแข็ง 1 แต้ม'],['ธารน้ำแข็ง','ธารน้ำแข็งงอกขึ้นกลืนตัวคู่ต่อสู้ ตัวแข็งขยับไม่ได้ราว 3 วินาที โดนความเย็นกัด รับดาเมจต่อเนื่อง ปิดท้ายด้วยแต้มน้ำแข็งอีก 2 แต้ม']],
  skill:{name:'ไอเหมันต์',lead:12,want:d=>d<220?.45:.05,run(f,o,t){ // a breath of freezing mist; a hit adds one frost stack
    if(t===1){f.upose=[.3,8,28,-1.1,.75,.22,-.55,-.75];f.uk=.4}
    if(t>=8&&t<30){const mx=f.x+f.s*30,my=f.y-120;if(t%7===1)sfx('frost');for(let i=0;i<5;i++)frostP(f,mx,my+R(-4,4),f.s*R(8,13),R(-1.6,1.6)+.4,R(3,7),RI(18,28))}
    if(t===14||t===24){const inR=(o.x-f.x)*f.s>-10&&Math.abs(o.x-f.x)<250&&o.y>GY-130;if(inR&&skillHit(f,o,8,o.x,o.y-100,2,f.x)==='hit')addFrost(f,o,1)}
    return t>=36}},
  skill2:{name:'ดาบเหมันต์',lead:99,want:(d,f)=>f.iceBlade>0?0:d<260?.5:.2,run(f,o,t){ // coat the blade in ice: every landed cut adds a frost stack
    if(t===1){f.upose=[0,10,-6,3.05,.5,.1,-.4,-.6];f.uk=.4}
    if(t===12){sfx('freeze');f.iceBlade=600;if(f.gripW&&f.tipW)for(let i=0;i<24;i++){const u=Math.random();parts.push({x:f.gripW[0]+(f.tipW[0]-f.gripW[0])*u,y:f.gripW[1]+(f.tipW[1]-f.gripW[1])*u,vx:R(-2,2),vy:R(-2,1),life:RI(18,28),col:Math.random()<.5?'#ffffff':f.col,r:R(1.5,3),sp:1})}flashFx(f.tipW?f.tipW[0]:f.x,f.tipW?f.tipW[1]:f.y-120,60)}
    return t>=24}},
  ult(f,o,e){ // เหมันต์ธารา: a glacier swallows the foe, freezing them solid while the cold bites
    if(e===0){set(f,'ult');f.upose=[.3,30,30,1.2,.75,.22,-.55,-.75];f.uk=.4}
    if(e===6){sfx('frost');ufx.push(iceTrail(f,f.x+f.s*40,o.x))}
    if(e===26){sfx('freeze');props.push(glacier(f,o,o.x,230));o.frozen=Math.max(o.frozen||0,200);o.frozenSrc=f;o.vx=0;o.fl=4;flashFx(o.x,o.y-80,140);G.shake=12;pop(o.x,o.y-200,'ตัวแข็ง!',f.col,3)}
    if(e>=40&&e<100&&e%12===0)ultHit(f,o,3,0,o.x+R(-16,16),o.y-90+R(-30,30));
    if(e===104){ultHit(f,o,10,0);flashFx(o.x,o.y-90,150);G.shake=14;addFrost(f,o,2);if(o.hp<=0)ko(f,o)}
    if(e===96){f.upose=ST.yuki;f.uk=.3}
    return e>=124;
  },
  sfx:{
    frost(){const t=AC.currentTime;nz(t,{type:'highpass',f:[[0,6000],[.3,3500]],q:.7,a:.03,d:.3,peak:.22});nz(t,{f:[[0,1800],[.3,900]],q:1,a:.03,d:.25,peak:.12})},
    freeze(){const t=AC.currentTime;for(let k=0;k<7;k++)nz(t+k*.03,{type:'bandpass',f:[[0,R(3000,7000)]],q:5,d:.08,peak:.35});steel(t+.05,620,1.2,.12,1,.8);thump(t,70,.4,.5)},
  },
  state:{frost:0,frostT:0,frostSrc:null,iceBlade:0,frozen:0,frozenSrc:null},
  ghost:{frozen:0,frost:0,iceBlade:0},
  hooks:{
    tick:[300,iceTick],
    cutMul:f=>f.iceBlade>0?1.15:1,
    onCut:[200,(f,o)=>{if(f.iceBlade>0)addFrost(f,o,1)}],
    drawOver:[100,D=>{const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
  if(f.frost>0){const sc=f.frostSrc&&isMirror(f.frostSrc)?'#dddddd':(f.frostSrc||f).col;for(let i=0;i<FROST_MAX;i++){const px=hx+(i-(FROST_MAX-1)/2)*12,py=hy-30;ctx.beginPath();ctx.moveTo(px,py-6);ctx.lineTo(px+4,py);ctx.lineTo(px,py+6);ctx.lineTo(px-4,py);ctx.closePath();
    ctx.fillStyle=i<f.frost?sc:'#0008';ctx.fill();ctx.strokeStyle=i<f.frost?'#fff':sc+'88';ctx.lineWidth=1.2;ctx.stroke()}}}],
    drawFront:D=>{const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
  if(f.frozen>0){const a=Math.min(1,f.frozen/20);ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(170,235,255,.3)';ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2; // block of ice
    ctx.beginPath();ctx.moveTo(-36,2);ctx.lineTo(-40,-120);ctx.lineTo(-22,-176);ctx.lineTo(18,-182);ctx.lineTo(40,-130);ctx.lineTo(36,2);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-26,-150);ctx.lineTo(-8,-170);ctx.moveTo(-30,-110);ctx.lineTo(4,-160);ctx.stroke();ctx.restore()}},
  },
});
