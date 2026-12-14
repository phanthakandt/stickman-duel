/* ศึกสติ๊กแมน · draw: วาดนักดาบ เอฟเฟกต์ HUD ป้ายผู้ชนะ และทั้งฉาก
   drawFighter วาดเป็นชั้น: drawAura → ตัว → ของบนหัวด้านหลัง → ดาบ → หัว → drawCrown → ของบนหัว → drawOver → ตา → drawFront */
/* ---------- drawing ---------- */
function stroke(pts,col,w){
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
  ctx.strokeStyle='#120a07';ctx.lineWidth=w+4;ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
}
function ik(S,T,a,b,s){ // the elbow takes the lower of the two ways; s (facing) breaks a near tie toward the front
  const dx=T[0]-S[0],dy=T[1]-S[1],d=Math.max(Math.abs(a-b)+.01,Math.min(a+b-.01,Math.hypot(dx,dy)));
  const th=Math.atan2(dy,dx),al=Math.acos((a*a+d*d-b*b)/(2*a*d));
  const E1=[S[0]+a*Math.cos(th+al),S[1]+a*Math.sin(th+al)],E2=[S[0]+a*Math.cos(th-al),S[1]+a*Math.sin(th-al)];
  // a hand straight below the shoulder leaves both elbows at the same height: "the lower one" then swaps sides every frame
  // (สุวรรณรัตติกาล standing still before a round). Within 4 units of a tie the elbow goes to the front instead.
  const E=s&&Math.abs(E1[1]-E2[1])<4?((E1[0]-S[0])*s>(E2[0]-S[0])*s?E1:E2):E1[1]>E2[1]?E1:E2,q=Math.hypot(T[0]-E[0],T[1]-E[1])||1;
  return [E,[E[0]+(T[0]-E[0])/q*b,E[1]+(T[1]-E[1])/q*b]];
}
const BLADE=98;
const layer=(n,D)=>{for(const h of hooks(n))h.fn(D)};
const tint=f=>{for(const h of hooks('tint')){const t=h.fn(f);if(t)return t}return null}; // {body, rim} colours a kit puts on the stickman (rage)
const fighterAlpha=f=>{for(const h of hooks('alpha')){const a=h.fn(f);if(a!=null)return a}return null}; // how see-through a fighter is drawn (hidden in fog)
/* head wear shared by more than one fighter (the rest lives in each fighter's file, drawAcc) */
const NOACC={};
ACC.band={back(D){const {s,hx,hy,wv}=D;
  ctx.strokeStyle='#1c1515';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx-s*10,hy-4);ctx.quadraticCurveTo(hx-s*24,hy-8+wv,hx-s*36,hy+wv*1.5);ctx.stroke()},
  head(D){const {hx,hy}=D;ctx.fillStyle='#1c1515';ctx.fillRect(hx-12,hy-7,24,4)}};
// the blade's glow and the eye as pictures drawn once (IMG, plain 2D drawImage): both redrew a shadowBlur glow every frame
// for both fighters all match long. The glow strength is rounded to steps of 2 (about 20 blade pictures per colour, kept
// under IMG's memory cap).
// a katana blade as a filled shape along the curve p0 → (cx,cy) → p1: the edge on the outer (convex) side, tapering a little,
// and a pointed tip (kissaki, the last `kiss` units): the edge rounds up and the back drops to meet it on the centre line at p1
function bladeShape(c,x0,y0,cx,cy,x1,y1,hw,kiss){
  const ex=x1-x0,ey=y1-y0,len=Math.hypot(ex,ey)||1,sd=(ex*(cy-y0)-ey*(cx-x0))>0?1:-1,uk=Math.max(0,1-kiss/len),E=[],B=[];
  for(let i=0;i<=14;i++){const u=i<8?i/8*uk:uk+(1-uk)*(i-7)/7,v=1-u;
    const px=v*v*x0+2*u*v*cx+u*u*x1,py=v*v*y0+2*u*v*cy+u*u*y1,tx=v*(cx-x0)+u*(x1-cx),ty=v*(cy-y0)+u*(y1-cy),tl=Math.hypot(tx,ty)||1;
    const nx=-ty/tl*sd,ny=tx/tl*sd,w=hw*(1-.2*u),t=u>uk?(u-uk)/(1-uk):0,we=w*Math.sqrt(Math.max(0,1-t*t)),wb=w*(1-t*t);
    E.push(px+nx*we,py+ny*we);B.push(px-nx*wb,py-ny*wb)}
  c.beginPath();c.moveTo(E[0],E[1]);for(let i=2;i<E.length;i+=2)c.lineTo(E[i],E[i+1]);
  for(let i=B.length-4;i>=0;i-=2)c.lineTo(B[i],B[i+1]);c.closePath()}
function bladeTex(lw,q,col){const g=q*.7,m=g*2.2,L=BLADE-7;
  return IMG.get('blade|'+lw+'|'+q+'|'+col,L+lw+2*m,8+lw+2*m,c=>{c.shadowColor=col;c.shadowBlur=g*2;c.fillStyle=col;
    bladeShape(c,-L/2,0,52-7-L/2,4,L/2,0,lw/2,12);c.fill()});
}
function eyeTex(ko,col){const g=8*.7,m=g*2.2,w=ko?6:7,h=ko?1.5:2.5;
  return IMG.get('eye|'+(ko?1:0)+'|'+col,w+2*m,h+2*m,c=>{c.shadowColor=col;c.shadowBlur=g*4;c.fillStyle=col;c.fillRect(-w/2,-h/2,w,h)},4);
}
function drawFighter(f){
  const [tg,k]=target(f);if(!f.p)f.p={...tg};
  if(!(f.frozen>0))K.forEach(key=>f.p[key]+=(tg[key]-f.p[key])*k); // frozen: pose locks in place
  const p=f.p,s=f.s,L=a=>Math.cos(a)*30;
  const hgt=Math.max(0,GY-f.y);ctx.fillStyle=`rgba(10,4,2,${.5-Math.min(.3,hgt/400)})`;
  ctx.beginPath();ctx.ellipse(f.x,GY+3,30-Math.min(14,hgt/12),6,0,0,7);ctx.fill();
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(p.rot*s);
  const hip=[0,-Math.max(L(p.t1)+L(p.s1),L(p.t2)+L(p.s2),20)];
  const seg=(o,a,l)=>[o[0]+Math.sin(a)*l*s,o[1]+Math.cos(a)*l];
  const up=l=>[hip[0]+Math.sin(p.lean)*l*s,hip[1]-Math.cos(p.lean)*l];
  const neck=up(42),head=up(56),sh=up(36);
  const k1=seg(hip,p.t1,30),f1=seg(k1,p.s1,30),k2=seg(hip,p.t2,30),f2=seg(k2,p.s2,30);
  const g=[sh[0]+p.gx*s,sh[1]+p.gy];
  const dv=[Math.sin(p.sw)*s,Math.cos(p.sw)],nv=[-dv[1],dv[0]],at=(d,o=0)=>[g[0]+dv[0]*d+nv[0]*o,g[1]+dv[1]*d+nv[1]*o];
  const [e1,h1]=ik(sh,g,24,22,s);let e2,h2;
  if(f.st==='ultpose'){e2=seg(sh,-.12,24);h2=seg(e2,-.02,22)}else[e2,h2]=ik(sh,at(-15),24,22,s);
  const ultMe=G.ult&&G.ult.f===f,dkn=G.dark||0,ac=ACC[f.acc]||NOACC,D={f,s,hip,neck,head,hx:head[0],hy:head[1]};
  layer('drawAura',D); // behind everything (a body of fire)
  if(ultMe&&f.st==='ultpose'){const pu=.22+Math.sin(G.f*.2)*.06,ag=ctx.createRadialGradient(hip[0],hip[1]-20,4,hip[0],hip[1]-20,120);ag.addColorStop(0,f.col+'88');ag.addColorStop(1,f.col+'00');
    ctx.save();ctx.globalAlpha=pu*3;ctx.globalCompositeOperation='lighter';ctx.fillStyle=ag;ctx.beginPath();ctx.arc(hip[0],hip[1]-20,120,0,7);ctx.fill();ctx.restore()}
  if(f.fl>0)f.fl--;
  const flash=(f.st==='hurt'&&f.t<5)||f.fl>0,tn=tint(f),body=flash?'#ffffff':tn?tn.body:'#0d0a0a',rim=flash?'#ffffff':tn?tn.rim:f.poison>0?'rgba(166,227,74,.6)':dkn>.2?(ultMe?f.col:'rgba(255,255,255,.4)'):'rgba(255,236,220,.2)';
  D.flash=flash;D.body=body;D.rim=rim;
  layer('drawGlow',D); // a glow round the body (rage)
  const line=(pts,w)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.strokeStyle=rim;ctx.lineWidth=w+3;ctx.stroke();ctx.strokeStyle=body;ctx.lineWidth=w;ctx.stroke()};
  ctx.lineCap=ctx.lineJoin='round';
  const wv=Math.sin(G.f*.25+f.id)*4,hx=head[0],hy=head[1];
  D.wv=wv;
  if(ac.back)ac.back(D); // head wear that hangs behind the body (ponytail, scarf, headband tails)
  line([sh,e2,h2],6);
  line([hip,k2,f2],7);line([hip,neck],8);line([hip,k1,f1],7);
  // sword
  const tip=at(BLADE);f.tipW=[f.x+tip[0],f.y+tip[1]];f.gripW=[f.x+g[0],f.y+g[1]];f.trail=f.trail||[];
  if(active(f)||(f.st==='special'&&f.t>=22&&f.t<28))f.trail.push([at(20),tip]);else f.trail.splice(0,2);
  if(f.trail.length>(KITS[f.ult].trail||7))f.trail.shift(); // some kits leave a longer wake
  const noSteel=hooks('bladeHide').some(h=>h.fn(f)); // a kit's own blade (sand) leaves no steel wake
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(!noSteel)for(let i=1;i<f.trail.length;i++){const [ha,ta]=f.trail[i-1],[hb,tb]=f.trail[i];
    ctx.globalAlpha=i/f.trail.length*.7;ctx.fillStyle=f.col;
    ctx.beginPath();ctx.moveTo(...ha);ctx.lineTo(...ta);ctx.lineTo(...tb);ctx.lineTo(...hb);ctx.fill()}
  ctx.restore();
  ctx.strokeStyle='#000';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(...at(-22));ctx.lineTo(...at(4));ctx.stroke();
  ctx.strokeStyle=f.dark;ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='#000';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(...at(5,-8));ctx.lineTo(...at(5,8));ctx.stroke();
  ctx.strokeStyle=f.col;ctx.lineWidth=1.5;ctx.stroke();
  const charge=f.st==='special'&&f.t<22,pulse=.75+Math.sin(G.f*.15+f.id)*.25;
  const bb=charge?12+f.t*1.2:active(f)?28:16*pulse;
  const q0=at(7),q1=at(52,4*s),bl=(c,hw)=>bladeShape(c,q0[0],q0[1],q1[0],q1[1],tip[0],tip[1],hw,12);
  if(noSteel)layer('drawBlade',{f,s,g,tip,at,q0,q1}); // a kit can turn the steel into something else (sand): it draws the blade itself
  else{
  if(IMG_ON){const lw=charge?8:6,q=Math.round(bb/2)*2,cd=(7+BLADE)/2; // the blade's glow: a picture in the sword's own frame (along, across)
    IMG.putM(bladeTex(lw,q,f.col),dv[0],dv[1],s*nv[0],s*nv[1],g[0]+dv[0]*cd,g[1]+dv[1]*cd,1)}
  else{ctx.shadowColor=f.col;ctx.shadowBlur=bb;ctx.fillStyle=f.col;bl(ctx,charge?4:3);ctx.fill()}
  ctx.shadowBlur=0;ctx.fillStyle='#fff';bl(ctx,1.1);ctx.fill();
  if(f.st==='ultpose'&&G.ult){const T=G.ult.t;ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=f.col;
    if(!lowGlow(Math.min(q0[0],q1[0],tip[0])-2,Math.min(q0[1],q1[1],tip[1])-2,Math.max(q0[0],q1[0],tip[0])+2,Math.max(q0[1],q1[1],tip[1])+2,40,f.col,c=>{c.fillStyle=f.col;bl(c,2);c.fill()})){ctx.shadowColor=f.col;ctx.shadowBlur=40}
    bl(ctx,2);ctx.fill();ctx.shadowBlur=0;
    for(let k=0;k<3;k++){const u=(T*.028+k/3)%1,q=at(7+u*(BLADE-7)),rr=10+8*Math.sin(u*Math.PI);
      const gr=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],rr);gr.addColorStop(0,'#fff');gr.addColorStop(.35,f.col);gr.addColorStop(1,f.col+'00');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(q[0],q[1],rr,0,7);ctx.fill()}
    ctx.restore()}
  }
  line([sh,e1,h1],6);
  // head
  ctx.fillStyle=rim;ctx.beginPath();ctx.arc(hx,hy,14,0,7);ctx.fill();
  ctx.fillStyle=body;ctx.beginPath();ctx.arc(hx,hy,12.5,0,7);ctx.fill();
  const shape=(pts,fill)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(q=>ctx.lineTo(q[0],q[1]));ctx.closePath();ctx.lineWidth=3;ctx.strokeStyle=rim;ctx.stroke();ctx.fillStyle=fill;ctx.fill()};D.shape=shape;
  layer('drawCrown',D); // above the head (the rage eye)
  if(ac.head)ac.head(D); // the fighter's own head wear
  layer('drawOver',D); // marks and shells over the body (frost marks, blood shell)
  if(ac.noEye); // the clock face has no eye
  else if(!flash&&IMG_ON){const ko=f.st==='ko'; // the eye's glow, a picture
    IMG.put(eyeTex(ko,f.col),ko?hx+s*4:(s>0?hx+5.5:hx-5.5),ko?hy-.25:hy-.75,0,1)}
  else{ctx.shadowColor=f.col;ctx.shadowBlur=8;ctx.fillStyle=flash?'#000':f.col;
    if(f.st==='ko')ctx.fillRect(hx+s*4-3,hy-1,6,1.5);else ctx.fillRect(s>0?hx+2:hx-9,hy-2,7,2.5);
    ctx.shadowBlur=0}
  layer('drawFront',D); // in front of everything (a block of ice)
  ctx.restore();
}
const fxBox=(ps,m)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of ps){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return [a-m,b-m,c+m,d+m]}; // box round points, m past them
function drawFx(e){
  if(e.ty==='arc'){
    const rev=Math.min(1,(e.t+1)/e.sf),life=1-Math.max(0,e.t-e.sf)/12,N=22,out=[],inn=[];
    for(let i=0;i<=N;i++){const u=i/N*rev,a=e.a0+(e.a1-e.a0)*u,dx=Math.sin(a)*e.s,dy=Math.cos(a),w=(3+30*Math.pow(u/rev,1.7))*life*e.aw;
      out.push([e.x+dx*e.r,e.y+dy*e.r]);inn.push([e.x+dx*(e.r-w),e.y+dy*(e.r-w)])}
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.85*life;ctx.fillStyle=e.col;inn.reverse();
    const poly=c=>{c.beginPath();c.moveTo(...out[0]);out.forEach(q=>c.lineTo(...q));inn.forEach(q=>c.lineTo(...q))};
    if(lowGlow(...fxBox(out.concat(inn),1),24,e.col,c=>{c.fillStyle=e.col;poly(c);c.fill()}))poly(ctx),ctx.fill();
    else{ctx.shadowColor=e.col;ctx.shadowBlur=24;poly(ctx);ctx.fill()}
    ctx.shadowBlur=0;ctx.globalAlpha=life;ctx.strokeStyle='#fff';ctx.lineWidth=2.5*life+.5;
    ctx.beginPath();out.slice(Math.floor(N*.25)).forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.stroke();
    ctx.restore();
  }else if(e.ty==='bolt'||e.ty==='zap'){
    const a=1-e.t/e.life,w=e.w||1,x0=e.ty==='bolt'?e.x+R(-26,26)*w:e.x0,y0=e.ty==='bolt'?e.y0:e.y0,x1=e.ty==='bolt'?e.x:e.x1,y1=e.ty==='bolt'?e.y1:e.y1;
    const L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L,n=14,pts=[[x0,y0]];
    for(let i=1;i<n;i++){const u=i/n,o=R(-20,20)*w*(1-Math.abs(u-.5));pts.push([x0+(x1-x0)*u+nx*o,y0+(y1-y0)*u+ny*o])}pts.push([x1,y1]);
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,a*1.6);ctx.lineJoin='round';
    const path=()=>{ctx.beginPath();ctx.moveTo(...pts[0]);pts.forEach(q=>ctx.lineTo(...q))};
    if(lowGlow(...fxBox(pts,7*w*a+2),30,e.col,c=>{c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);pts.forEach(q=>c.lineTo(...q));c.strokeStyle=e.col;c.lineWidth=7*w*a+2;c.stroke()})){path();ctx.strokeStyle=e.col;ctx.lineWidth=7*w*a+2;ctx.stroke()}
    else{ctx.shadowColor=e.col;ctx.shadowBlur=30;path();ctx.strokeStyle=e.col;ctx.lineWidth=7*w*a+2;ctx.stroke()}
    ctx.shadowBlur=0;path();ctx.strokeStyle='#fff';ctx.lineWidth=2.6*w*a+1;ctx.stroke();
    ctx.strokeStyle=e.col;ctx.lineWidth=1.5*w;
    for(let k=0;k<3;k++){let q=pts[RI(3,n-3)];ctx.beginPath();ctx.moveTo(...q);for(let j=0;j<4;j++){q=[q[0]+R(-18,18)*w+nx*R(-10,10),q[1]+R(4,16)*(e.ty==='bolt'?1:R(-1,1))];ctx.lineTo(...q)}ctx.stroke()}
    const g=ctx.createRadialGradient(x1,y1,0,x1,y1,70*w);g.addColorStop(0,'rgba(255,255,255,'+.8*a+')');g.addColorStop(.4,e.col+'88');g.addColorStop(1,e.col+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x1,y1,70*w,0,7);ctx.fill();
    ctx.restore();
  }else if(e.ty==='ring'){
    const u=e.t/e.life,rx=(e.big?30:12)+u*(e.big?420:190),a=1-u;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;
    const lw=(e.big?6:3)*a+1,el=c=>{c.beginPath();c.ellipse(e.x,e.y,rx,rx*.22,0,0,7)}; // the white line kept the colour's glow too
    if(lowGlow(e.x-rx-lw,e.y-rx*.22-lw,e.x+rx+lw,e.y+rx*.22+lw,16,e.col,c=>{el(c);c.strokeStyle='#fff';c.lineWidth=lw;c.stroke();c.lineWidth=1;c.stroke()})){
      el(ctx);ctx.strokeStyle=e.col;ctx.lineWidth=lw;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();ctx.restore();return}
    ctx.shadowColor=e.col;ctx.shadowBlur=16;ctx.strokeStyle=e.col;ctx.lineWidth=lw;el(ctx);ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();ctx.restore();
  }else if(e.ty==='flash'){
    const u=e.t/e.life;ctx.save();ctx.globalCompositeOperation='lighter';
    const gr=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,e.r*(.4+u));gr.addColorStop(0,`rgba(255,255,230,${1-u})`);gr.addColorStop(.3,`rgba(255,200,90,${.7*(1-u)})`);gr.addColorStop(1,'rgba(255,150,40,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(e.x,e.y,e.r*(.4+u),0,7);ctx.fill();
    ctx.strokeStyle=`rgba(255,240,200,${1-u})`;ctx.lineWidth=2;
    for(let i=0;i<6;i++){const a=i*1.047+e.x;ctx.beginPath();ctx.moveTo(e.x+Math.cos(a)*e.r*.2,e.y+Math.sin(a)*e.r*.2);ctx.lineTo(e.x+Math.cos(a)*e.r*(.5+u),e.y+Math.sin(a)*e.r*(.5+u));ctx.stroke()}
    ctx.restore();
  }else{
    const l=90*(1-e.t/14)+20,w=6*(1-e.t/14);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.a);
    const sh=c=>{c.beginPath();c.moveTo(-l,0);c.quadraticCurveTo(0,-w,l,0);c.quadraticCurveTo(0,w,-l,0)};ctx.fillStyle='#fff';
    if(!lowGlow(-l,-w,l,w,16,e.col,c=>{c.fillStyle='#fff';sh(c);c.fill()})){ctx.shadowColor=e.col;ctx.shadowBlur=16}
    sh(ctx);ctx.fill();ctx.restore();
  }
}
function hud(){
  F.forEach((f,i)=>{
    const w=Math.min(380,W*.4),x=i?W-52-w:52,y=22,dir=i?-1:1; // 52 in from the edge: room for the round sword badge (.hilt) outside the bar
    ctx.fillStyle='#120a07cc';ctx.fillRect(x-4,y-4,w+8,30);
    const fill=(v,c)=>{const ww=w*v/100;ctx.fillStyle=c;ctx.fillRect(i?x+w-ww:x,y,ww,22)};
    fill(f.gh,'#fff6');
    fill(f.hp,f.hp>30?f.col:(G.f%20<10?'#ff2a2a':f.col));
    for(const h of hooks('hudBar'))h.fn(f,i,x,y,w); // a kit's own marks on the life bar (blood shell)
    ctx.strokeStyle='#f6eadb55';ctx.lineWidth=1.5;ctx.strokeRect(x,y,w,22);
    // energy
    const ew=w*.6,ex=i?x+w-ew:x,nomag=KITS[f.ult].magic===false,full=!nomag&&f.en>=100;
    if(nomag){const lb=KITS[f.ult].hudLabel;ctx.font='600 13px Kanit, sans-serif';ctx.textAlign=i?'right':'left';ctx.textBaseline='middle';ctx.fillStyle='#120a07';ctx.fillText(lb,(i?x+w:x)+1,y+37);ctx.fillStyle=f.col;ctx.fillText(lb,i?x+w:x,y+36)}
    else{ctx.fillStyle='#120a07cc';ctx.fillRect(ex,y+32,ew,8);
    ctx.fillStyle=full?(G.f%16<8?'#ffc94a':'#fff3c2'):'#ffc94a99';
    ctx.fillRect(i?ex+ew-ew*f.en/100:ex,y+32,ew*f.en/100,8);
    ctx.fillStyle='#120a07';for(const q of [1/3,2/3])ctx.fillRect(ex+ew*q-1,y+31,2,10);}
    ctx.font='600 20px Kanit, sans-serif';ctx.textAlign=i?'right':'left';ctx.textBaseline='top';
    ctx.fillStyle='#120a07';ctx.fillText(f.name,(i?x+w:x)+2,y+46);ctx.fillStyle='#f6eadb';ctx.fillText(f.name,i?x+w:x,y+44);const nw=ctx.measureText(f.name).width;
    if(!nomag){// ult gauge: fills as the cooldown runs out; a full, glowing bar means the ultimate is ready
      const gw=120,gx=i?x:x+w-gw,gy=y+50,fill=1-Math.max(0,f.ultCd)/ULT_CD,rdy=fill>=1;
      ctx.fillStyle='#120a07cc';ctx.fillRect(gx-1,gy-1,gw+2,8);
      ctx.save();if(rdy){ctx.shadowColor=f.col;ctx.shadowBlur=10+6*Math.sin(G.f*.15)}ctx.globalAlpha=rdy?1:.55;ctx.fillStyle=f.col;
      ctx.fillRect(i?gx+gw*(1-fill):gx,gy,gw*fill,6);ctx.restore();
      if(rdy){ctx.fillStyle='rgba(255,255,255,'+(.35+.25*Math.sin(G.f*.15))+')';ctx.fillRect(gx,gy,gw,2)}}
    if(full&&!nomag){ctx.font='600 13px Kanit, sans-serif';ctx.fillStyle='#ffc94a';ctx.fillText('มานาเต็ม',i?ex-8:ex+ew+8,y+29);}
    for(let r=0;r<need();r++){const px=i?x+w-nw-22-r*20:x+nw+22+r*20;
      ctx.beginPath();ctx.arc(px,y+57,7,0,7);ctx.fillStyle=f.wins>r?'#ffc94a':'#120a07aa';ctx.fill();ctx.strokeStyle='#ffc94a';ctx.lineWidth=1.5;ctx.stroke()}
  });
  ctx.fillStyle='#120a07dd';ctx.fillRect(W/2-36,14,72,50);
  ctx.font='30px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#f6eadb';ctx.fillText('∞',W/2,40);
  ctx.font='600 13px Kanit, sans-serif';ctx.fillStyle='#b9a796';ctx.fillText(G.tn&&TN&&TN.r<TN.rounds.length?`${tnLabel()} · ยก ${G.round}`:G.gt&&GT?`ด่าน ${Math.min(GT.idx+1,GT.queue.length)}/${GT.queue.length} · ยก ${G.round}`:G.run&&RUN?`${runLabel()} · ยก ${G.round}`:'ยกที่ '+G.round,W/2,76);
}
function ultTitle(){
  const U=G.ult,t=U.t,f=U.f;if(t<18||t>106)return;
  const a=Math.min(1,(t-18)/10)*Math.min(1,(106-t)/10),sl=(1-Math.min(1,(t-18)/16))*50,cx=W/2+f.s*185;
  ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='600 24px Kanit, sans-serif';ctx.fillStyle='#ffffff';ctx.fillText('ปลดปล่อยดาบ',cx-sl,H/2-44);
  ctx.strokeStyle=f.col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-150*a,H/2-18);ctx.lineTo(cx+150*a,H/2-18);ctx.stroke();
  ctx.font='700 '+(f.name.length>12?46:58)+'px Kanit, sans-serif';ctx.shadowColor=f.col;ctx.shadowBlur=26;ctx.fillStyle=f.col;ctx.fillText(f.name,cx+sl,H/2+30);
  ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.globalAlpha=a*.9;ctx.fillText(f.name,cx+sl,H/2+30);ctx.globalAlpha=a;ctx.shadowBlur=26;ctx.fillStyle=f.col+'aa';ctx.fillText(f.name,cx+sl,H/2+30);
  {const KF=KITS[f.ult],sub=KF.ultSub&&KF.ultSub(f);if(sub){ctx.shadowBlur=0;ctx.globalAlpha=a*.85;ctx.font='600 18px Kanit, sans-serif';ctx.fillStyle='#d8dcff';ctx.fillText(sub,cx+sl,H/2+76)}} // a line under the name (whose power a mirror borrowed)
  ctx.restore();
}
/* ---------- winner banner: the winner's name and sword, centre screen, until the player presses on ---------- */
function drawKatana(x,y,len,ang,col,dark,k){ // a big katana: wrapped grip, oval guard, glowing curved blade (k = 0..1 reveal)
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);const gl=len*.24,bl=(len-gl)*k;ctx.lineCap='round';
  ctx.strokeStyle='#000';ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(-gl,0);ctx.lineTo(0,0);ctx.stroke();
  ctx.strokeStyle=dark;ctx.lineWidth=5;ctx.setLineDash([9,7]);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(4,0,7,22,0,0,7);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.stroke();
  if(bl>2){const kb=Math.min(34,bl*.3),b=hw=>bladeShape(ctx,12,0,12+bl*.55,-bl*.025,12+bl,-bl*.06,hw,kb);
    ctx.shadowColor=col;ctx.shadowBlur=40;ctx.fillStyle=col;b(7.5);ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='#fff';b(2.5);ctx.fill()}
  ctx.restore()}
function drawWin(){
  const w=G.win;if(!w)return;const t=G.pt,a=Math.min(1,t/24),k=ease(Math.max(0,(t-6)/30));
  ctx.save();ctx.fillStyle=`rgba(8,4,2,${.62*a})`;ctx.fillRect(0,0,W,H);
  const g=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,360);g.addColorStop(0,w.f.col+'44');g.addColorStop(1,w.f.col+'00');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const gd=w.gold,oy=gd?-60:0; // เส้นทางนักดาบ: room under the sword for the gold won (ผู้ใช้ 14 ธ.ค.)
  drawKatana(W/2-146,H/2+66+oy,560,0,w.f.col,w.f.dark,k);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='600 26px Kanit, sans-serif';ctx.fillStyle='#ffc94a';ctx.fillText(w.title,W/2,H/2-112+oy);
  const nm=w.f.name,sz=nm.length>12?60:72;ctx.font=`700 ${sz}px Kanit, sans-serif`;ctx.lineWidth=10;ctx.strokeStyle='#120a07';ctx.strokeText(nm,W/2,H/2-48+oy);
  ctx.shadowColor=w.f.col;ctx.shadowBlur=30;ctx.fillStyle=w.f.col;ctx.fillText(nm,W/2,H/2-48+oy);ctx.shadowBlur=0;
  ctx.font='600 20px Kanit, sans-serif';ctx.fillStyle='#b9a796';ctx.fillText(w.f.style,W/2,H/2+8+oy);
  if(gd)drawGoldWon(gd,t,H/2+62);
  if(w.sub){ctx.font=`600 ${gd?19:22}px Kanit, sans-serif`;ctx.fillStyle='#f6eadb';ctx.fillText(w.sub,W/2,gd?H/2+124:H/2+118)}
  ctx.restore()}
// the gold a run stage paid: a coin, the amount counting up, then where it came from and the purse
function drawGoldWon(gd,t,y){const u=Math.max(0,Math.min(1,(t-30)/34)),n=Math.round(gd.g*ease(u)),a=Math.min(1,Math.max(0,(t-24)/10));if(a<=0)return;
  if(u>0&&!gd.rang){gd.rang=1;sfx('coin')}if(u>=1&&!gd.rang2){gd.rang2=1;sfx('coin')}
  ctx.save();ctx.globalAlpha*=a;const txt=`+${n} ทอง`;ctx.font='700 38px Kanit, sans-serif';const tw=ctx.measureText(txt).width,x0=W/2-(tw+44)/2;
  const pw=Math.max(tw+90,330),ph=72;ctx.fillStyle='rgba(18,10,6,.78)';ctx.strokeStyle='#c99a2e';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(W/2-pw/2,y-30,pw,ph,14):ctx.rect(W/2-pw/2,y-30,pw,ph);ctx.fill();ctx.stroke();
  const cx=x0+16,cy=y-2,pulse=u<1?1+.12*Math.sin(t*.6):1;ctx.save();ctx.translate(cx,cy);ctx.scale(pulse,pulse);
  ctx.fillStyle='#ffc94a';ctx.strokeStyle='#8a5a12';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,15,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#b9821c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.stroke();ctx.restore();
  ctx.textAlign='left';ctx.shadowColor='#ffc94a';ctx.shadowBlur=16;ctx.fillStyle='#ffd76a';ctx.fillText(txt,x0+44,y-2);ctx.shadowBlur=0;ctx.textAlign='center';
  const parts=[(gd.sweep?'ชนะรวด 2-0':'ชนะ 2-1')+` +${gd.g-(gd.boss?RUN_GOLD.boss:0)}`];if(gd.boss)parts.push(`ล้มบอส +${RUN_GOLD.boss}`);parts.push(`ทองทั้งหมด ${gd.total-gd.g+n}`);
  ctx.font='600 15px Kanit, sans-serif';ctx.fillStyle='#d8c8b4';ctx.fillText(parts.join('  ·  '),W/2,y+28);ctx.restore()}
function drawMsg(){
  const m=G.msg;if(!m||m.t>m.dur)return;
  const a=Math.min(1,m.t/6),sc=calm?1:1+Math.max(0,(8-m.t)/8)*.6;
  ctx.save();ctx.globalAlpha=m.dur-m.t<10?(m.dur-m.t)/10:a;ctx.translate(W/2,H/2-30);ctx.scale(sc,sc);
  ctx.font='86px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=10;ctx.strokeStyle='#120a07';ctx.strokeText(m.txt,0,0);
  const g=ctx.createLinearGradient(0,-40,0,40);g.addColorStop(0,'#fff3c2');g.addColorStop(1,'#ffb02e');ctx.fillStyle=g;ctx.fillText(m.txt,0,0);
  if(m.sub){ctx.font='600 22px Kanit, sans-serif';ctx.lineWidth=6;ctx.strokeText(m.sub,0,64);ctx.fillStyle='#f6eadb';ctx.fillText(m.sub,0,64)}
  ctx.restore();
}
function render(){
  if(ctx===mainCtx){ // follow the arena's on-screen size (not while a clip is recording: the video keeps one size)
    if(fitWant&&!(typeof REC!=='undefined'&&REC&&!REC.armed))fitCanvas();
    mainCtx.setTransform(RS,0,0,RS,0,0);
  }
  const ct=G.camT||{x:W/2,y:H/2,z:1};G.cam=G.cam||{x:W/2,y:H/2,z:1};const cm=G.cam;
  const tz=ct.z,tx=Math.max(W/2/tz,Math.min(W-W/2/tz,ct.x)),ty=Math.max(H/2/tz,Math.min(H-H/2/tz,ct.y));
  cm.z+=(tz-cm.z)*.08;cm.x+=(tx-cm.x)*.08;cm.y+=(ty-cm.y)*.08;
  G.dark=(G.dark||0)+((G.darkT||0)-(G.dark||0))*.08;
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.save();
  if(G.shake>.5&&!calm)ctx.translate(R(-G.shake,G.shake),R(-G.shake,G.shake));
  ctx.translate(W/2,H/2);ctx.scale(cm.z,cm.z);ctx.translate(-cm.x,-cm.y);
  ctx.drawImage(bg,0,0,W,H);
  if(G.dark>.01){ctx.fillStyle=`rgba(0,0,0,${G.dark})`;ctx.fillRect(-W,-H,W*3,H*3)}
  {const m=drawSplit(props,u=>u.draw());if(m.length)monoLayer(()=>m.forEach(u=>u.draw()))}
  [...F].sort((a,b)=>(a.st==='ko')-(b.st==='ko')).reverse().forEach(f=>{if(f.banished>0)return;if(f.vanish>0)return;if(f.hexT>0){drawChicken(f);return} // hexed: a chicken (run.js)
    ctx.save();{const al=fighterAlpha(f);if(al!=null)ctx.globalAlpha=al}monoBuffed(f)?monoLayer(()=>drawFighter(f)):drawFighter(f);ctx.restore()});
  CL.forEach(c=>{ctx.save();ctx.globalAlpha=.62+.08*Math.sin(G.f*.2+c.x);isMirror(c)?monoLayer(()=>drawFighter(c)):drawFighter(c);ctx.restore()}); // shadow clones, a little see-through
  projs.forEach(p=>{
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(Math.sign(p.vx),1);
    const wv=c=>{c.beginPath();c.arc(-14,0,40,-1.15,1.15);c.arc(-30,0,36,1.05,-1.05,true)};ctx.fillStyle=p.o.col;
    if(!lowGlow(-66,-40,26,40,22,p.o.col,c=>{c.fillStyle=p.o.col;wv(c);c.fill()})){ctx.shadowColor=p.o.col;ctx.shadowBlur=22}
    wv(ctx);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(-14,0,38,-.9,.9);ctx.stroke();
    ctx.restore();
  });
  {const mu=drawSplit(ufx,u=>u.draw()),mf=drawSplit(fxs,drawFx);if(mu.length||mf.length)monoLayer(()=>{mu.forEach(u=>u.draw());mf.forEach(drawFx)})}
  GFX.flush(); // the WebGL layer: what effects queued with GFX.spr() this frame, in the effects' place (under particles)
  
  parts.forEach(p=>{
    ctx.globalAlpha=Math.min(1,p.life/12);
    if(p.fire){const u=p.life/p.max;ctx.globalCompositeOperation=p.wet?'source-over':'lighter';ctx.globalAlpha=Math.min(1,u*1.4)*(p.wet?.7:.8);ctx.fillStyle=p.pal[u>.62?0:u>.3?1:2];ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.globalCompositeOperation='source-over'}
    else if(p.sp){ctx.globalCompositeOperation='lighter';ctx.strokeStyle=p.col;ctx.lineWidth=p.r;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*2.4,p.y-p.vy*2.4);ctx.stroke();ctx.globalCompositeOperation='source-over'}
    else{ctx.fillStyle=p.col;ctx.fillRect(p.x-p.r/2,p.y-p.r/2,p.r,p.r)}
  });
  ctx.globalAlpha=1;
  {const tp=props.filter(u=>u.top),m=[];tp.forEach(u=>u.mono?m.push(u):u.top());if(m.length)monoLayer(()=>m.forEach(u=>u.top()))} // fog drifts over the fighters
  ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
  pops.forEach(p=>{const c=p.big===2,sc=p.big&&p.t<6?(c?2.2-p.t*.2:1.6-p.t*.1):1;ctx.font=(c?64:p.big===3?38:p.big?30:22)*sc+'px '+FONT;ctx.globalAlpha=c?Math.min(1,(45-p.t)/12):1-p.t/45;
    ctx.lineWidth=c?9:5;ctx.strokeStyle=c?'#2a0000':'#120a07';ctx.strokeText(p.txt,p.x,p.y);
    if(c||p.big===3){ctx.shadowColor=p.col;ctx.shadowBlur=18;ctx.fillStyle=p.col}else ctx.fillStyle=p.col;ctx.fillText(p.txt,p.x,p.y);ctx.shadowBlur=0});
  ctx.globalAlpha=1;ctx.restore();
  if(G.slowT>0){const v=ctx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.9);v.addColorStop(0,'#0000');v.addColorStop(1,'#000a');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
  if(G.dark>.01){const b=58*G.dark;ctx.fillStyle='#000';ctx.fillRect(0,0,W,b);ctx.fillRect(0,H-b,W,b)}
  if(G.white>.02){ctx.fillStyle=`rgba(255,255,255,${G.white})`;ctx.fillRect(0,0,W,H);G.white*=.88}
  if(G.ult)ultTitle();else{ctx.globalAlpha=1-Math.min(1,G.dark*1.5);hud();ctx.globalAlpha=1}
  if(['over','gtnext','gtend','tnnext','tnend','runnext','runend'].includes(G.phase))drawWin(); // เส้นทางนักดาบ too: the sword is the win screen (ผู้ใช้ 14 ธ.ค.)
  drawMsg();
  if(paused){ctx.fillStyle='#0008';ctx.fillRect(0,0,W,H);ctx.font='700 40px Kanit, sans-serif';ctx.fillStyle='#f6eadb';ctx.textAlign='center';ctx.fillText('หยุดชั่วคราว',W/2,H/2)}
}
