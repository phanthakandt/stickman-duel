/* ศึกสติ๊กแมน · โลหิตราชันย์ (roar) — สายคลั่งโลหิต: คมดาบคริแน่นอน เกราะโลหิต คำรามคลั่ง */
const SHIELD_HP=14,SHIELD_T=300,THORNS=.5;
function thorns(o,a,d){ // เกราะโลหิต: half of every blow that lands on the shell comes back as blood spikes
  const r=d*THORNS,by=HITBY;HITBY=null;const t=a.clone?a:a;hurtHp(t,r,1);HITBY=by;t.fl=Math.max(t.fl||0,2);
  for(let i=0;i<10;i++){const u=i/10;parts.push({x:o.x+(t.x-o.x)*u+R(-6,6),y:o.y-90+R(-20,20),vx:Math.sign(t.x-o.x||1)*R(3,7),vy:R(-1.5,1.5),life:RI(10,18),col:Math.random()<.5?o.col:'#ff9aa4',r:R(2,3.5),sp:1})}
  pop(t.x,t.y-160,'สะท้อน '+Math.round(r),o.col);sfx('clash');if(t.hp<=0&&t.st!=='ko')ko(o,t)}
function shatter(o){sfx('shatter');for(let i=0;i<24;i++){const a=R(0,6.28),v=R(2,7);parts.push({x:o.x+Math.cos(a)*30,y:o.y-90+Math.sin(a)*50,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(16,30),col:Math.random()<.5?'#fff':o.col,r:R(1.5,3),sp:1})}pop(o.x,o.y-170,'เกราะแตก!',o.col,1)}
// the blood shell and the rage eye as pictures drawn once (IMG, stamped with drawImage in their own layer):
// both redrew a shadowBlur glow every frame.
function roarTex(kind,col){const hex=kind.startsWith('hex'),g=(hex?18:14)*.7,m=g*2.2;
  return IMG.get('roar|'+kind+'|'+col,hex?104+2*m:kind==='eye'?26+2*m:9+2*m,hex?184+2*m:kind==='eye'?20+2*m:9+2*m,(c,S)=>{
    c.globalCompositeOperation='lighter';c.shadowColor=col;c.shadowBlur=g*S;c.lineCap=c.lineJoin='round';
    if(hex){c.beginPath();for(let k=0;k<=6;k++){const a=k/6*Math.PI*2+Math.PI/6,px=Math.cos(a)*52,py=Math.sin(a)*92;k?c.lineTo(px,py):c.moveTo(px,py)}
      if(kind==='hex'){c.globalAlpha=.75;c.strokeStyle=col;c.lineWidth=3;c.stroke()}else{c.globalAlpha=.12;c.fillStyle=col;c.fill()}} // drawn at the strength used in play: light added past full would be lost
    else if(kind==='eye'){c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(0,-10,13,0);c.quadraticCurveTo(0,10,-13,0);c.stroke()}
    else{c.fillStyle='#ff6070';c.beginPath();c.arc(0,0,3.6,0,7);c.fill()}});
}
defineFighter({id:9,key:'roar',
  name:'โลหิตราชันย์',stance:'oni',alt:['#e8e8f0','#5a5a6a'],col:'#e0142e',dark:'#5c0612',acc:'horns',style:'สายคลั่งโลหิต',desc:'คมดาบคริแน่นอน เกราะโลหิต คำรามคลั่ง',agg:.8,pb:0.29,agi:0.13,jumpy:.08,spd:2.6,pow:1.09,
  pose:[.25,26,8,1.45,.7,.2,-.6,-.8],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {[-1,1].forEach(k=>{const bx=hx+k*7,by=hy-9;shape([[bx-3*k,by+2],[bx+k*8,by-10],[bx+k*6,by-20],[bx+k*3,by-11],[bx+3*k,by+2]],body)})}}},
  icon:'<path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z"/><path d="M10 15l2 2l2-2"/>',
  sktxt:[['คมโลหิต','ชุบดาบด้วยเลือด ฟันโดนครั้งต่อไปคริติคอลแน่นอน'],['เกราะโลหิต','สร้างเกราะเลือดหนามรับดาเมจแทนเล็กน้อย อยู่ได้ 5 วินาทีหรือจนแตก ระหว่างนั้นใครตีโดนเกราะจะโดนหนามเลือดสะท้อนกลับครึ่งหนึ่งของดาเมจที่ตีเข้ามา'],['คำรามโลหิต','คำรามกระแทกคู่ต่อสู้กระเด็น แล้วเข้าสู่ร่างคลั่ง 8 วินาที ทุกดาบคริติคอลและทะลวงการปัด']],
  skill:{name:'คมโลหิต',lead:99,want:(d,f)=>f.critNext||f.rage>0?0:d<260?.5:.2,run(f,o,t){ // the next landed cut is a guaranteed critical
    if(t===1){f.upose=[0,10,-6,3.05,.6,.15,-.45,-.65];f.uk=.4}
    if(t===12){f.critNext=true;sfx('cast',0);flashFx(f.tipW?f.tipW[0]:f.x,f.tipW?f.tipW[1]:f.y-120,70);
      if(f.gripW&&f.tipW)for(let i=0;i<20;i++){const u=Math.random();parts.push({x:f.gripW[0]+(f.tipW[0]-f.gripW[0])*u,y:f.gripW[1]+(f.tipW[1]-f.gripW[1])*u,vx:R(-1.5,1.5),vy:-R(.5,2.5),life:RI(18,30),col:f.col,r:R(2,3.5),sp:1})}}
    return t>=24}},
  skill2:{name:'เกราะโลหิต',lead:99,want:(d,f)=>f.shield>0?0:d<240?.45:.2,run(f,o,t){ // a blood shell that soaks up a little damage for 5 s and throws half of every blow back at the striker
    if(t===1){f.upose=[-.15,12,-10,2.9,.65,.15,-.55,-.75];f.uk=.4}
    if(t===14){f.shield=SHIELD_HP;f.shieldT=SHIELD_T;fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:34,big:1});flashFx(f.x,f.y-90,120);G.shake=6}
    return t>=28}},
  ult(f,o,e){ // โลหิตราชันย์: a roar that blasts the foe back and turns the body blood-red; every cut crits while it lasts
    if(e===0){set(f,'ult');f.upose=[-.35,14,-30,3.7,.75,.25,-.6,-.8];f.uk=.35}
    if(e===10){sfx('roar');f.rage=480;G.shake=22;flashFx(f.x,f.y-110,220);
      for(let k=0;k<3;k++)fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:30+k*12,big:1});
      for(let i=0;i<60;i++){const a=R(Math.PI*1.05,Math.PI*1.95),v=R(3,11);parts.push({x:f.x,y:f.y-100,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(20,40),col:Math.random()<.5?f.col:'#ff9aa4',r:R(2,4),sp:1})}
      pop(f.x,f.y-190,'คลั่งโลหิต!',f.col,3)}
    if(e===16&&Math.abs(o.x-f.x)<420&&o.st!=='ko'){set(o,'hurt');o.hd=40;o.vx=Math.sign(o.x-f.x||f.s)*12;o.vy=-6;o.fl=6}
    if(e===30){f.upose=ST.oni;f.uk=.3}
    return e>=56;
  },
  sfx:{
    roar(){const t=AC.currentTime;const o=AC.createOscillator(),lp=AC.createBiquadFilter(),g=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(62,t+1.3);
      lf.frequency.value=23;lg.gain.value=9;lf.connect(lg);lg.connect(o.frequency);lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(300,t+1.3);env(g,t,.06,.7,1.3);o.connect(lp);lp.connect(g);g.connect(SFXG);g.connect(REV);o.start(t);lf.start(t);o.stop(t+1.5);lf.stop(t+1.5);
      nz(t,{type:'bandpass',f:[[0,500],[1.2,250]],q:1.2,a:.06,d:1.2,peak:.6,rev:1});thump(t,55,1,.8)},
  },
  state:{rage:0,shield:0,shieldT:0,critNext:false},
  ghost:{rage:0,shield:0,critNext:false},
  hooks:{
    hurt:[400,(o,d)=>{if(o.shield>0){if(HITBY&&HITBY!==o&&d>0)thorns(o,HITBY,d);const a=Math.min(o.shield,d);o.shield-=a;d-=a;if(o.shield<=0){o.shield=0;o.shieldT=0;shatter(o)}}return d}], // the blood shell drinks the blow and spikes the striker
    tick:[1300,(f,o)=>{
  if(f.rage>0){if(G.phase==='fight'&&!G.ult)f.rage--;if(G.f%2===0)monoRun(isMirror(f),()=>parts.push({x:f.x+R(-20,20),y:f.y-R(10,130),vx:R(-.4,.4),vy:-R(1,2.5),life:RI(16,28),col:Math.random()<.5?f.col:'#ff8a8a',r:R(1.5,3),fl:1}))}
  if(f.shieldT>0){f.shieldT--;if(f.shieldT<=0&&f.shield>0){f.shield=0;shatter(f)}}
  if(f.critNext&&G.f%3===0&&f.gripW&&f.tipW){const u=Math.random();parts.push({x:f.gripW[0]+(f.tipW[0]-f.gripW[0])*u,y:f.gripW[1]+(f.tipW[1]-f.gripW[1])*u,vx:0,vy:R(.5,1.5),life:20,col:f.col,r:R(1.5,2.5)})}}],
    heavy:f=>f.rage>0, // rage cuts crush through a guard
    sureCrit:f=>{const c=f.critNext||f.rage>0;f.critNext=false;return c},
    tint:f=>f.rage>0?{body:'#8a0a18',rim:'#ff5a6a'}:null,
    drawGlow:D=>{const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
  if(f.rage>0){ctx.save();ctx.globalCompositeOperation='lighter';const rg=ctx.createRadialGradient(hip[0],hip[1]-30,6,hip[0],hip[1]-30,100);rg.addColorStop(0,f.col+'77');rg.addColorStop(1,f.col+'00');ctx.globalAlpha=.7+.3*Math.sin(G.f*.3);ctx.fillStyle=rg;ctx.beginPath();ctx.arc(hip[0],hip[1]-30,100,0,7);ctx.fill();ctx.restore()}},
    drawCrown:D=>{const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
  if(f.rage>0&&IMG_ON){const ey=hy-46+Math.sin(G.f*.12)*2,ex=hx,k=(3.6+Math.sin(G.f*.3))/3.6;IMG.put(roarTex('eye',f.col),ex,ey,0,1,true);IMG.put(roarTex('pupil',f.col),ex,ey,0,1,true,k,k);return}
  if(f.rage>0){const ey=hy-46+Math.sin(G.f*.12)*2,ex=hx;ctx.save();ctx.globalCompositeOperation='lighter';ctx.shadowColor=f.col;ctx.shadowBlur=14;ctx.strokeStyle=f.col;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(ex-13,ey);ctx.quadraticCurveTo(ex,ey-10,ex+13,ey);ctx.quadraticCurveTo(ex,ey+10,ex-13,ey);ctx.stroke();ctx.fillStyle='#ff6070';ctx.beginPath();ctx.arc(ex,ey,3.6+Math.sin(G.f*.3),0,7);ctx.fill();ctx.restore()}},
    drawOver:[200,D=>{const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
  if(f.shield>0&&IMG_ON){const sa=Math.min(1,f.shieldT/30),cx=hip[0],cy=hip[1]-36;
    IMG.put(roarTex('hex',f.col),cx,cy,0,sa*(.55+.2*Math.sin(G.f*.25))/.75,true);IMG.put(roarTex('hexFill',f.col),cx,cy,0,sa,true);return}
  if(f.shield>0){const sa=Math.min(1,f.shieldT/30);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=sa*(.55+.2*Math.sin(G.f*.25));ctx.strokeStyle=f.col;ctx.lineWidth=3;ctx.shadowColor=f.col;ctx.shadowBlur=18;
    ctx.beginPath();for(let k=0;k<=6;k++){const a=k/6*Math.PI*2+Math.PI/6,px=hip[0]+Math.cos(a)*52,py=hip[1]-36+Math.sin(a)*92;k?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke();
    ctx.globalAlpha=sa*.12;ctx.fillStyle=f.col;ctx.fill();ctx.restore()}}],
    hudBar:(f,i,x,y,w)=>{
    if(f.shield>0){const sw=w*Math.min(100-f.hp,f.shield/HPM)/100,sx=i?x+w-w*f.hp/100-sw:x+w*f.hp/100;ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(sx,y,sw,22);ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(i?x+w-w*f.hp/100-2:x+w*f.hp/100,y,2,22)}},
    buffed:f=>f.rage>0||f.shield>0||f.critNext,
  },
});
