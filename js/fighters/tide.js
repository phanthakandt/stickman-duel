/* ศึกสติ๊กแมน · นทีสมุทร (tide) — สายวารี: บอลน้ำ น้ำพุพุ่ง คลื่นยักษ์ซัด */
/* ---------- water ---------- */
function drops(x,y,n,f,sp=5){for(let i=0;i<n;i++)parts.push({x:x+R(-8,8),y:y+R(-8,8),vx:R(-sp,sp),vy:R(-sp*1.3,sp*.2),life:RI(16,30),col:Math.random()<.35?'#e8f6ff':f.col,r:R(1.5,3.5)})}
function orb(f,o,x,y,dir,dmg,big){return{x,y,t:0,upd(){this.x+=dir*11;this.t++;this.y=y+Math.sin(this.t*.3)*4;
    if(this.t%2)parts.push({x:this.x-dir*12,y:this.y+R(-6,6),vx:-dir*R(.5,1.5),vy:R(0,1),life:14,col:Math.random()<.4?'#e8f6ff':f.col,r:R(1.5,3)});
    if((o.x-this.x)*dir<16&&(o.x-this.x)*dir>-45&&Math.abs(o.y-90-this.y)<70){sfx('splash');drops(this.x,this.y,22,f,6);skillHit(f,o,dmg,this.x,this.y,big?9:7,this.x-dir*40);this.dead=1}
    if(this.x<-40||this.x>W+40)this.dead=1},
  draw(){const r=big?22:15,w=1+Math.sin(this.t*.5)*.08;ctx.save();ctx.translate(this.x,this.y);ctx.scale(w,2-w);
    const g=ctx.createRadialGradient(-r*.3,-r*.3,1,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.35,f.col+'dd');g.addColorStop(1,f.dark+'cc');
    if(!lowGlow(-r,-r,r,r,16,f.col,c=>{c.fillStyle='rgba(0,0,0,.85)';c.beginPath();c.arc(0,0,r,0,7);c.fill()})){ctx.shadowColor=f.col;ctx.shadowBlur=16} // glow at low resolution (shadowBlur only when that is off)
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#e8f6ffaa';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}}}
/* draws into a scratch layer, then fades it out horizontally from x0 (clear) to x1 (solid) */
let FADE=null;
function fadeLayer(draw,x0,x1){
  if(!FADE)FADE=document.createElement('canvas');if(FADE.width!==cv.width||FADE.height!==cv.height){FADE.width=cv.width;FADE.height=cv.height}
  const w=FADE.getContext('2d'),m=ctx.getTransform(),keep=ctx;
  w.setTransform(1,0,0,1,0,0);w.globalAlpha=1;w.globalCompositeOperation='source-over';w.clearRect(0,0,FADE.width,FADE.height);w.setTransform(m);
  ctx=w;try{draw()}finally{ctx=keep}
  w.save();w.globalCompositeOperation='destination-in';const g=w.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(0,0,0,.7)');g.addColorStop(1,'#000');w.fillStyle=g;w.fillRect(-W*2,-H*2,W*5,H*5);w.restore();
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(FADE,0,0);ctx.restore();
}
/* a water jet particle: drawn like a flame (glowing, swelling, fading) but in water colours */
const WATER=['#8ad8ff','#62c6ff','#4cb8f6'],FOAM=['#ffffff','#f4fbff','#e2f5ff']; // body of the water is sky blue, foam is white
function jet(f,x,y,vx,vy,r,life,foam){parts.push({x,y,vx,vy,r,life,max:life,fire:1,fl:1,pal:foam?FOAM:WATER,col:f.col,wet:1})}
function geyser(f,o,x,delay){let juggle=false;return{t:0,upd(){this.t++;const e=this.t-delay;
    if(e===0){sfx('gush');G.shake=Math.max(G.shake,8);for(let i=0;i<30;i++)jet(f,x+R(-20,20),GY-6,R(-6,6),-R(3,10),R(4,8),RI(16,26),1);
      if(Math.abs(o.x-x)<72&&o.st!=='ko'){const r=skillHit(f,o,15,o.x,o.y-70,2,null);if(r==='hit'){o.vy=-14;juggle=true}}}
    if(e>=0&&e<62){const k=e<48?1:(62-e)/14;
      for(let i=0;i<Math.ceil(6*k);i++)jet(f,x+R(-12,12),GY-4,R(-1.4,1.4),-R(15,21)*(.55+.45*k),R(5,10),RI(24,36));
      for(let i=0;i<Math.ceil(2*k);i++){const sd=Math.random()<.5?-1:1;jet(f,x+sd*R(8,18),GY-4,sd*R(.8,2.2),-R(14,20)*(.55+.45*k),R(4,7),RI(22,34),1)} // foam rides the edges of the column
      if(e%3===0)parts.push({x:x+R(-34,34),y:GY-R(210,280)*k,vx:R(-3,3),vy:R(-2,1),life:RI(20,32),col:Math.random()<.6?'#ffffff':'#9fdcff',r:R(2,4)});
      if(e%2===0)for(let i=0;i<2;i++){const sd=Math.random()<.5?-1:1;jet(f,x+sd*R(10,30),GY-4,sd*R(2,4.5),-R(1,3),R(4,7),RI(14,22),1)}} // white foam churning at the base
    if(e>0&&e<75){
      if(juggle&&e%12===0&&e<=36&&Math.abs(o.x-x)<60&&o.st!=='ko'&&!G.ult){dotHurt(f,o,3);o.vy=Math.min(o.vy,-5);o.fl=3;pop(o.x,o.y-130,'3',f.col);if(o.hp<=0)ko(f,o)}}
    if(e>=80)this.dead=1},
  draw(){const e=this.t-delay;if(e<0){const a=.4+.4*Math.sin(this.t*.8);ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=f.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,GY+2,70,14,0,0,7);ctx.stroke();ctx.restore();return}
    if(e>=70)return;const a=Math.min(1,(70-e)/16)*(.8+.2*Math.random());ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;
    const g=ctx.createRadialGradient(x,GY-10,4,x,GY-10,90);g.addColorStop(0,'#cfefffaa');g.addColorStop(.35,'#62c6ff66');g.addColorStop(1,'#62c6ff00');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,GY-10,90,40,0,0,7);ctx.fill();ctx.restore()}}}
defineFighter({id:11,key:'tide',
  name:'นทีสมุทร',stance:'nagare',alt:['#7fffd4','#1f6f5f'],col:'#3d6cff',dark:'#122a7a',acc:'topknot',style:'สายวารี',desc:'บอลน้ำ น้ำพุพุ่ง คลื่นยักษ์ซัด',agg:0.67,pb:0.33,agi:.18,jumpy:.12,spd:2.7,pow:1.06,
  pose:[.15,24,30,1.4,.6,.15,-.45,-.65],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {shape([[hx-s*4,hy-11],[hx-s*2,hy-17],[hx-s*12,hy-19],[hx-s*14,hy-14],[hx-s*10,hy-10]],body);ctx.strokeStyle=f.col;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(hx-s*5,hy-15);ctx.lineTo(hx-s*5,hy-11);ctx.stroke()}}},
  icon:'<path d="M2 15c3-4 5-4 7 0s4 4 7 0s4-4 6 0M2 20c3-3 5-3 7 0s4 3 7 0s4-3 6 0M8 10c0-4 4-7 8-6c-3 1-4 3-3 6"/>',
  sktxt:[['บอลวารี','ยิงลูกน้ำหมุนพุ่งไปข้างหน้า'],['น้ำพุทะลวง','น้ำพุพุ่งขึ้นจากใต้เท้าคู่ต่อสู้ ดีดให้ลอยแล้วซัดซ้ำกลางอากาศ'],['คลื่นยักษ์','คลื่นยักษ์ซัดคู่ต่อสู้ไปทั้งตัว แล้วกระแทกเข้ากับขอบสนาม']],
  skill:{name:'บอลวารี',lead:18,want:d=>d>90?.4:.1,run(f,o,t){ // a spinning water orb
    if(t===1){f.upose=ATK.kesa.A;f.uk=.5}
    if(t===10){f.upose=[.3,36,4,1.57,...LL];f.uk=1;sfx('splash');ufx.push(orb(f,o,f.x+f.s*60,f.y-95,f.s,11,0))}
    return t>=26}},
  skill2:{name:'น้ำพุทะลวง',lead:22,want:d=>.35,run(f,o,t){ // a geyser bursts under the foe and juggles them
    if(t===1){f.upose=[.15,24,30,.5,.6,.15,-.45,-.65];f.uk=.45}
    if(t===8)ufx.push(geyser(f,o,o.x+o.vx*6,12));
    return t>=30}},
  ult(f,o,e){ // นทีสมุทร: a towering wave that carries the foe and slams them into the edge of the arena
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3}
    if(e===10){sfx('wave');G.darkT=.5;const dir=f.s;let front=f.x-dir*140,caught=false,dist=0;
      ufx.push({t:0,upd(){this.t++;front+=dir*10;dist+=10;G.shake=Math.max(G.shake,3);G.camT={x:front-dir*120,y:H/2-30,z:1.08};
          if(!caught&&!this.done&&(front-o.x)*dir>-30&&o.st!=='ko'){caught=true;o.fl=4}
          if(caught&&o.st!=='ko'){o.x=Math.max(40,Math.min(W-40,front+dir*12));o.vx=0;o.y=Math.min(o.y,GY);
            if(this.t%10===0&&(this.n=(this.n||0)+1)<=6)ultHit(f,o,4,0,o.x,o.y-90);
            this.ct=(this.ct||0)+1;if((this.n||0)>=6||this.ct>80){caught=false;this.done=true;fxs.push({ty:'ring',x:o.x,y:GY,col:f.col,t:0,life:40,big:1});drops(o.x,o.y-80,60,f,10);sfx('splash');ultHit(f,o,16,1)}}
          for(let i=0;i<4;i++)parts.push({x:front+R(-20,10)*dir,y:GY-R(100,260),vx:dir*R(2,6),vy:-R(0,3),life:RI(14,26),col:Math.random()<.5?'#e8f6ff':f.col,r:R(2,4)});
          if((front<-260||front>W+260)&&(!caught||this.done))this.dead=1},
        draw(){const H2=280,back=front-dir*680,L=front-back;fadeLayer(()=>{
          const ridge=u=>GY-H2*(.04+.96*Math.pow(u,1.7))+Math.sin(G.f*.22+u*9)*8*(1-u)*Math.min(1,u*4); // long low tail rising to the crest
          ctx.save();ctx.globalAlpha=.9;
          const g=ctx.createLinearGradient(0,GY-H2,0,GY);g.addColorStop(0,'#cfefff');g.addColorStop(.18,f.col);g.addColorStop(.75,f.dark);g.addColorStop(1,'#060c22');ctx.fillStyle=g;
          ctx.beginPath();ctx.moveTo(back,GY);
          for(let k=0;k<=30;k++){const u=k/30;ctx.lineTo(back+L*u*.93,ridge(u))}
          const cx=front-dir*L*.07,cy=GY-H2;
          ctx.bezierCurveTo(cx+dir*60,cy-14,front+dir*95,GY-H2*.86,front+dir*78,GY-H2*.62);   // the lip pitches forward
          ctx.bezierCurveTo(front+dir*66,GY-H2*.48,front+dir*34,GY-H2*.55,front+dir*30,GY-H2*.66); // and curls back under
          ctx.bezierCurveTo(front+dir*10,GY-H2*.45,front+dir*24,GY-H2*.15,front+dir*46,GY);        // the face
          ctx.closePath();ctx.fill();
          ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22;ctx.strokeStyle='#bfe6ff';ctx.lineWidth=10;
          for(let b=1;b<=3;b++){ctx.beginPath();for(let k=0;k<=24;k++){const u=k/24;const xx=back+L*u*.9,yy=ridge(u)+b*42+Math.sin(G.f*.3+k*.8+b)*5;k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke()}
          ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.strokeStyle='#ffffff';ctx.lineWidth=6;ctx.lineCap='round';
          const lip=c=>{c.beginPath();for(let k=18;k<=30;k++){const u=k/30;k===18?c.moveTo(back+L*u*.93,ridge(u)):c.lineTo(back+L*u*.93,ridge(u))}
            c.bezierCurveTo(cx+dir*60,cy-14,front+dir*95,GY-H2*.86,front+dir*78,GY-H2*.62)};
          const lx=[back+L*.56,back+L*.93,cx+dir*60,front+dir*95,front+dir*78]; // the white crest's glow at low resolution (shadowBlur only when that is off)
          if(!lowGlow(Math.min(...lx)-4,GY-H2*1.25,Math.max(...lx)+4,GY-H2*.4,12,'#ffffff',c=>{c.lineWidth=6;c.lineCap='round';c.strokeStyle='#ffffff';lip(c);c.stroke()})){ctx.shadowColor='#ffffff';ctx.shadowBlur=12}
          lip(ctx);ctx.stroke();ctx.shadowBlur=0;
          ctx.restore()},back,back+L*.55)}})}
    if(e===24){f.upose=ATK.men.B;f.uk=.4}
    return e>=40;
  },
  sfx:{
    splash(){const t=AC.currentTime;nz(t,{f:[[0,1800],[.25,600]],q:.9,d:.25,peak:.6});for(let k=0;k<5;k++)tone(t+R(0,.12),'sine',R(500,1100),R(900,1800),.05,.12)},
    gush(){const t=AC.currentTime;nz(t,{f:[[0,300],[.5,2200],[1,800]],q:.8,a:.15,d:.9,peak:.6});nz(t,{type:'highpass',f:[[0,3500]],a:.1,d:.8,peak:.15})},
    wave(){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,200],[1.2,900],[2.4,300]],q:.7,a:.8,d:1.6,peak:.9,rev:1});nz(t+.6,{f:[[0,800],[1.4,2500]],q:.6,a:.6,d:1.2,peak:.35})},
  },
});
