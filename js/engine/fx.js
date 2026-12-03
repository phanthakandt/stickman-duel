/* ศึกสติ๊กแมน · fx: อนุภาค ตัวเลขเด้ง ข้อความกลางจอ เส้นแสงฟัน เอฟเฟกต์ที่หลายตัวใช้ร่วมกัน และระบบวาดขาวดำของท่าที่ถูกยืม */
/* ---------- effects ---------- */
function burst(x,y,col,n,sp){for(let i=0;i<n;i++)parts.push({x,y,vx:R(-sp,sp),vy:R(-sp*1.4,sp*.4),life:RI(14,28),col,r:R(1.5,3.5)})}
function sparks(x,y,n,pw){for(let i=0;i<n;i++){const a=R(0,Math.PI*2),v=R(pw*.3,pw);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-pw*.25,life:RI(12,32),col:Math.random()<.35?'#ffffff':Math.random()<.5?'#ffd35a':'#ff9a3c',r:R(1,2.4),sp:1})}}
const dust=x=>burst(x,GY,'#d8b48a',8,2);
const pop=(x,y,txt,col,big)=>pops.push({x,y,txt,col,t:0,big});
const msg=(txt,dur=90,sub='')=>{if(['3','2','1'].includes(txt))sfx('beep');else if(txt==='Duel!'||/ชนะ!$/.test(txt))sfx('gong');G.msg={txt,t:0,dur,sub}};
function addLog(s){} // the results list was removed from the page
let fxs=[];
const slashFx=(x,y,a,col)=>fxs.push({ty:'line',x,y,a,col,t:0,life:14});
const flashFx=(x,y,r=60)=>fxs.push({ty:'flash',x,y,r,t:0,life:9});
function arcFx(f,A){sfx('slash',A.aw||1);
  const la=(A.A[0]+A.B[0])/2,gx=(A.A[1]+A.B[1])/2,gy=(A.A[2]+A.B[2])/2,hipY=f.y-56;
  const cx=f.x+f.s*(Math.sin(la)*36+gx+A.lunge*3),cy=hipY-Math.cos(la)*36+gy;
  fxs.push({ty:'arc',x:cx,y:cy,s:f.s,a0:A.A[3],a1:A.B[3],r:BLADE+12,col:f.col,sf:A.sf,aw:A.aw||1,t:0,life:A.sf+12});
}
/* dash streak on the GPU: the band and its 11 speed lines each redrew a shadowBlur 30 glow every frame (the heaviest thing in a dash).
   A blurred bar is (along the bar) × (across the bar), so each part is baked once as a white picture of those two profiles,
   stretched to the dash's length and tinted on the GPU. The profiles come from the browser's own shadowBlur, so the glow matches.
   Shared by every colour and length: 35 small pictures in all (2.6 MB), however many dashes there are. */
const STREAK_M=50,STREAK_H=18+2*STREAK_M, // glow margin round a bar, height of the glow pictures (game units)
  STREAK_P={},
  // the browser's shadowBlur 30 of a bar h tall (across=1) or of a bar's end (across=0), sampled at bake resolution over -span/2..span/2
  streakProf=(h,across,span)=>{const k=h+'|'+across+'|'+span;if(STREAK_P[k])return STREAK_P[k];
    const S=GFX.BAKE,n=Math.ceil(span*S),c=document.createElement('canvas');c.width=across?4:n;c.height=across?n:4;const x=c.getContext('2d'),O=20000;
    x.shadowColor='#fff';x.shadowBlur=30*S;if(across){x.shadowOffsetY=O;x.fillRect(-2000,n/2-h*S/2-O,4000,h*S)}else{x.shadowOffsetX=O;x.fillRect(-20000-O,-2000,20000+n/2,4000)}
    const d=x.getImageData(across?2:0,across?0:2,across?1:n,across?n:1).data,p=[];for(let i=0;i<n;i++)p.push(d[i*4+3]/255);
    return STREAK_P[k]=v=>p[Math.max(0,Math.min(n-1,Math.floor((v+span/2)*S)))]},
  barFill=(y,h)=>Math.max(0,Math.min(1,(h/2-Math.abs(y))*GFX.BAKE+.5)),
  // white picture w×h game units: pixel alpha = fx(along: 0..1 over the width) × fy(across: game units from the middle)
  streakTex=(key,w,h,fx,fy)=>GFX.bake('streak|'+key,w,h,c=>{const cw=c.canvas.width,ch=c.canvas.height,im=c.createImageData(cw,ch),d=im.data;
    const ax=[],ay=[];for(let i=0;i<cw;i++)ax.push(fx((i+.5)/cw));for(let j=0;j<ch;j++)ay.push(fy((j+.5)/ch*h-h/2));
    for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const k=(j*cw+i)*4;d[k]=d[k+1]=d[k+2]=255;d[k+3]=Math.round(255*Math.min(1,ax[i]*ay[j]))}
    c.putImageData(im,0,0)});
function streakGPU(x0,x1,y,col,a){
  const len=Math.abs(x1-x0),dir=x1>=x0?1:-1,cx=(x0+x1)/2,ab=Math.max(1,Math.ceil(a*10)),M=STREAK_M,H=STREAK_H;
  // band (18a tall, its height shrinks as it fades: glow pictures in 10 steps): glow = ramp up to 0.7 of the length, flat, then the bright end's falloff
  const gy=streakProf(18*ab/10,1,H),r=len*.7,flat=len-r-M;
  GFX.nowSpr(streakTex('ramp'+ab,32,H,u=>u,gy),x0+dir*r/2,y,0,a,dir*r/32,1,col);
  if(flat>0)GFX.nowSpr(streakTex('flat'+ab,4,H,()=>1,gy),x0+dir*(r+flat/2),y,0,a,dir*flat/4,1,col);
  const ex=streakProf(0,0,2*M);GFX.nowSpr(streakTex('end'+ab,M/2,H,u=>ex((u-.5)*2*M),gy),x1,y,0,a,dir*4,1,col); // smooth, so baked 4× narrower and stretched back
  // the fill: colour part (ramps in, then gives way to white) and the white end
  GFX.nowSpr(streakTex('fill',64,24,u=>u<.7?u/.7:1-(u-.7)/.3,y=>barFill(y,18)),cx,y,0,a,dir*len/64,a,col);
  GFX.nowSpr(streakTex('white',64,24,u=>u<.7?0:(u-.7)/.3,y=>barFill(y,18)),cx,y,0,a,dir*len/64,a);
  // the white core (3 tall) and ten faint speed lines (1.5 tall, half as bright): white bars with the colour's glow
  const g3=streakTex('glow3',4,H,()=>1,streakProf(3,1,H)),g15=streakTex('glow1.5',4,H,()=>1,streakProf(1.5,1,H)),tf=streakTex('bar',4,6,()=>1,y=>barFill(y,1.5));
  GFX.nowSpr(g3,cx,y,0,a,len/4,1,col);GFX.nowSpr(tf,cx,y,0,a,len/4,2);
  const xm=Math.min(x0,x1),l=len*.7;
  for(let i=0;i<10;i++){const xs=xm+i*17%60,yy=y+(i-5)*14+.75;GFX.nowSpr(g15,xs+l/2,yy,0,a*.5,l/4,1,col);GFX.nowSpr(tf,xs+l/2,yy,0,a*.5,l/4,1)}
  GFX.nowDraw(xm-M,y-70-M,Math.max(x0,x1)+M,y+60+M);
}
function streak(x0,x1,y,col){sfx('dash');return{t:0,upd(){if(++this.t>26)this.dead=1},draw(){
  const a=1-this.t/26;if(GFX.ok){if(a>0&&x1!==x0)streakGPU(x0,x1,y,col,a);return}
  const g=ctx.createLinearGradient(x0,0,x1,0);g.addColorStop(0,col+'00');g.addColorStop(.7,col);g.addColorStop(1,'#ffffff');
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=g;ctx.shadowColor=col;ctx.shadowBlur=30;
  ctx.fillRect(Math.min(x0,x1),y-9*a,Math.abs(x1-x0),18*a);ctx.fillStyle='#fff';ctx.fillRect(Math.min(x0,x1),y-1.5,Math.abs(x1-x0),3);
  for(let i=0;i<10;i++){const yy=y+(i-5)*14;ctx.globalAlpha=a*.5;ctx.fillRect(Math.min(x0,x1)+i*17%60,yy,Math.abs(x1-x0)*.7,1.5)}
  ctx.restore()}}}
function marker(x,col,life,rad=46){return{t:0,upd(){if(++this.t>life)this.dead=1},draw(){const a=.35+.35*Math.sin(this.t*.5);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;
  ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,GY+2,rad,rad*.22,0,0,7);ctx.stroke();ctx.restore()}}}
function poof(x,y,col){sfx('poof');for(let i=0;i<22;i++){const a=R(0,6.28),v=R(.8,3.5);parts.push({x:x+R(-14,14),y:y+R(-60,40),vx:Math.cos(a)*v,vy:Math.sin(a)*v-.6,life:RI(18,32),col:Math.random()<.35?col:'#cfcfd8',r:R(2.5,5),fl:1})}}
function erupt(x,f){sfx('wood');G.shake=Math.max(G.shake,9);for(let i=0;i<26;i++){const a=R(Math.PI*1.1,Math.PI*1.9),v=R(2,8);parts.push({x:x+R(-20,20),y:GY-4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(18,32),col:Math.random()<.5?'#6b4a2a':f.col,r:R(2,4)})}}
// what a copy of a fighter drops when it is drawn as an afterimage or a ghost: every kit lists its own visible buffs in defineFighter({ghost})
const ghostClear=()=>{const o={};for(const k in KITS)Object.assign(o,KITS[k].ghost);return o};
function afterimages(f,x0,x1){const snap={...f,p:{...(f.p||{})},trail:[],fl:0,...ghostClear()};
  return{t:0,upd(){if(++this.t>30)this.dead=1},draw(){for(let k=1;k<=5;k++){const u=k/6,a=Math.min(.4,.4-(this.t-u*8)/40);if(this.t<u*8||a<=0)continue;ctx.save();ctx.globalAlpha=a;drawFighter({...snap,x:x0+(x1-x0)*u});ctx.restore()}}}}
/* ---------- mirror kits (defineFighter({mirror:true})): anything one borrows from another sword is drawn in black and white ---------- */
const gray=c=>{if(typeof c!=='string'||c[0]!=='#')return c;let h=c.slice(1);if(h.length<=4)h=h.split('').map(x=>x+x).join('');
  const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16),l=Math.round(Math.min(255,Math.max(0,(.3*r+.59*g+.11*b-128)*1.15+128))).toString(16).padStart(2,'0');return '#'+l+l+l+h.slice(6)};
function monoPart(p){if(p.mono)return;p.mono=1;p.col=gray(p.col);if(p.pal)p.pal=p.pal.map(gray)}
// runs fn; every particle, effect and summoned object it creates is marked as borrowed
function monoRun(on,fn){if(!on)return fn();const a=parts.length,b=fxs.length,c=ufx.length,d=props.length;let r;try{r=fn()}finally{
  for(let i=a;i<parts.length;i++)monoPart(parts[i]);for(let i=b;i<fxs.length;i++)fxs[i].mono=1;for(let i=c;i<ufx.length;i++)ufx[i].mono=1;for(let i=d;i<props.length;i++)props[i].mono=1}return r}
const FILTER_OK=(()=>{try{const t=document.createElement('canvas');t.width=t.height=2;const x=t.getContext('2d');x.filter='grayscale(1)';x.fillStyle='#f00';x.fillRect(0,0,2,2);const d=x.getImageData(0,0,1,1).data;return Math.abs(d[0]-d[1])<8}catch(e){return false}})();
let MA=null,MB=null;
function monoLayer(draw){ // draws in greyscale: on the GPU (one pass per layer) when WebGL works, else canvas filter, else a desaturating scratch layer
  if(typeof GFX!=='undefined'&&GFX.ok){
    const ga=ctx.globalAlpha;if(!MA){MA=document.createElement('canvas');MB=document.createElement('canvas')}
    if(MA.width!==cv.width||MA.height!==cv.height){MA.width=cv.width;MA.height=cv.height}
    const a=MA.getContext('2d'),m=ctx.getTransform(),keep=ctx;
    a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.globalCompositeOperation='source-over';a.clearRect(0,0,MA.width,MA.height);a.setTransform(m);
    ctx=a;try{draw()}finally{ctx=keep}
    const out=GFX.gray(MA);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=ga;ctx.globalCompositeOperation='source-over';ctx.drawImage(out,0,0);ctx.restore();return;
  }
  if(FILTER_OK){ctx.save();ctx.filter='grayscale(1) contrast(1.15)';try{draw()}finally{ctx.restore()}return}
  const ga=ctx.globalAlpha;if(!MA){MA=document.createElement('canvas');MB=document.createElement('canvas')}
  for(const c of [MA,MB])if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}
  const a=MA.getContext('2d'),b=MB.getContext('2d'),m=ctx.getTransform(),keep=ctx;
  a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.globalCompositeOperation='source-over';a.clearRect(0,0,MA.width,MA.height);a.setTransform(m);
  ctx=a;try{draw()}finally{ctx=keep}
  b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.globalCompositeOperation='source-over';b.clearRect(0,0,MB.width,MB.height);b.drawImage(MA,0,0);
  b.globalCompositeOperation='saturation';b.fillStyle='#808080';b.fillRect(0,0,MB.width,MB.height);
  b.globalCompositeOperation='destination-in';b.drawImage(MA,0,0);b.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=ga;ctx.globalCompositeOperation='source-over';ctx.drawImage(MB,0,0);ctx.restore();
}
function drawSplit(list,fn){const m=[];list.forEach(u=>u.mono?m.push(u):fn(u));return m}
// a mirror fighter is drawn in black and white while it holds a borrowed buff (each kit says when through the 'buffed' hook) or is using a move
const monoBuffed=f=>isMirror(f)&&(hooks('buffed').some(h=>h.fn(f))||f.st==='skill'||f.st==='ult');
