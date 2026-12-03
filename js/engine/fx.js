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
function streak(x0,x1,y,col){sfx('dash');return{t:0,upd(){if(++this.t>26)this.dead=1},draw(){
  const a=1-this.t/26,g=ctx.createLinearGradient(x0,0,x1,0);g.addColorStop(0,col+'00');g.addColorStop(.7,col);g.addColorStop(1,'#ffffff');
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
