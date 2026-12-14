/* ศึกสติ๊กแมน · อนันตดารา (void) — สายต่างมิติ: ฟันอากาศแตกเป็นแก้ว พาศัตรูหายเข้ามิติ ฉีกห้วงอวกาศ */
/* ---------- void (อนันตดารา): cracking space like glass, banishing the foe, tearing a rift ---------- */
function crack(f,x,y,sc){const rays=Array.from({length:11},(_,i)=>{const a=i/11*6.28+R(-.2,.2),L=R(45,85)*sc,pts=[[0,0]];for(let k=1;k<=4;k++)pts.push([Math.cos(a+R(-.25,.25))*L*k/4,Math.sin(a+R(-.25,.25))*L*k/4]);return pts});
  return{t:0,life:36,upd(){this.t++;if(this.t===24){sfx('glass');for(let i=0;i<26;i++){const a=R(0,6.28),v=R(2,7);parts.push({x:x+Math.cos(a)*R(5,40)*sc,y:y+Math.sin(a)*R(5,40)*sc,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(16,30),col:Math.random()<.6?'#ffffff':f.col,r:R(1.5,3),sp:1})}}if(this.t>=this.life)this.dead=1},
  draw(){const g=Math.min(1,this.t/4),a=Math.min(1,(this.life-this.t)/12);ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;
    const hole=ctx.createRadialGradient(0,0,2,0,0,40*sc);hole.addColorStop(0,'#05030fcc');hole.addColorStop(1,'#05030f00');ctx.fillStyle=hole;ctx.beginPath();ctx.arc(0,0,40*sc,0,7);ctx.fill();
    const lines=c=>{c.lineJoin='round';c.strokeStyle='#ffffff';c.lineWidth=1.8;
      rays.forEach(p=>{c.beginPath();const n=Math.max(1,Math.round((p.length-1)*g));c.moveTo(0,0);for(let k=1;k<=n;k++)c.lineTo(p[k][0],p[k][1]);c.stroke()});
      c.lineWidth=1.2;c.strokeStyle=f.col;[2,3].forEach(k=>{if(g<1)return;c.beginPath();rays.forEach((p,i)=>i?c.lineTo(p[k][0],p[k][1]):c.moveTo(p[k][0],p[k][1]));c.closePath();c.stroke()})};
    const e=90*sc; // the glow at low resolution (lowGlow), then the sharp lines; without it, shadowBlur as before
    if(lowGlow(-e,-e,e,e,12,f.col,lines))lines(ctx);else{ctx.shadowColor=f.col;ctx.shadowBlur=12;lines(ctx)}
    ctx.restore()}}}
function voidGate(f,o,x){let held=false,out=false,dir=1;const ry=100;
  return{t:0,upd(){const t=++this.t;
      if(t===18){if(Math.abs(o.x-x)<140&&Math.abs(o.x-f.x)<260&&o.st!=='ko'&&f.st!=='ko'&&!G.ult&&!(o.banished>0)){held=true;dir=Math.sign(o.x-f.x)||f.s;sfx('warp'); // the portal swallows both swordsmen
        [f,o].forEach(q=>{q.banished=92;q.vx=q.vy=0;set(q,'stun');sparks(q.x,q.y-80,24,7)});pop(x,GY-200,'หายไปในมิติ!',f.col,1)}}
      if(held&&t===106){held=false;out=true;f.banished=0;if(f.st!=='ko'){f.x=clampX(x-dir*20);f.y=GY-100;f.vx=-dir*7;f.vy=-7;f.s=dir;set(f,'air');f.used=true}
        if(o.st!=='ko'){o.banished=0;o.x=clampX(x+dir*20);o.y=GY-100;o.vx=dir*7;o.vy=-7;set(o,'hurt');o.hd=30;sfx('warp');sparks(x,GY-90,40,8); // both are flung out in opposite directions
        if(Math.random()<.5){const h=14;healHp(f,h);f.gh=Math.max(f.gh,f.hp);pop(f.x,f.y-160,'+'+h+' มิติเยียวยา','#7dffa0',1);sfx('heal');
          for(let i=0;i<14;i++)parts.push({x:o.x+R(-20,20),y:o.y-R(40,140),vx:(f.x-o.x)/26+R(-1,1),vy:R(-2,1),life:28,col:'#9dffb0',r:R(2,3.5),fl:1})}
        else{const d=Math.round(22*f.pow);dotHurt(f,o,d);o.fl=6;pop(o.x,o.y-140,'-'+d,f.col,1);pop(o.x,o.y-195,'แรงบีบมิติ!',f.col,1);flashFx(o.x,o.y-80,120);G.shake=Math.max(G.shake,10);sfx('hit',1);if(o.hp<=0)ko(f,o)}}}
      if(t>=(out?130:held?200:42))this.dead=1},
    draw(){const t=this.t,op=out?(t<106?1:Math.max(0,1-(t-106)/24)):held?(t<40?Math.max(0,1-(t-18)/22):t<88?0:Math.min(1,(t-88)/18)):(t<18?t/18:Math.max(0,1-(t-18)/22));
      const k=t<18?t/18:op;if(k<=0)return;const cy=GY-90,rx=48*k,yy=ry*k;ctx.save();
      ctx.beginPath();ctx.ellipse(x,cy,rx,yy,0,0,7);const g=ctx.createRadialGradient(x,cy,4,x,cy,yy);g.addColorStop(0,'#000000');g.addColorStop(.6,'#120a33');g.addColorStop(1,f.col+'aa');ctx.fillStyle=g;ctx.fill();
      ctx.save();ctx.clip();for(let i=0;i<14;i++){const a=G.f*.03+i*2.4,r=(i*7%yy);ctx.fillStyle='#fff';ctx.globalAlpha=.6+.4*Math.sin(G.f*.2+i);ctx.fillRect(x+Math.cos(a)*r*.4,cy+Math.sin(a)*r,1.6,1.6)}ctx.restore();
      if(lowGlow(x-rx-2,cy-yy-2,x+rx+2,cy+yy+2,18,f.col,c=>{c.beginPath();c.ellipse(x,cy,rx,yy,0,0,7);c.strokeStyle=f.col;c.lineWidth=3;c.stroke()})){ctx.strokeStyle=f.col;ctx.lineWidth=3;ctx.stroke()}
      else{ctx.shadowColor=f.col;ctx.shadowBlur=18;ctx.strokeStyle=f.col;ctx.lineWidth=3;ctx.stroke()}ctx.shadowBlur=0;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.2;ctx.stroke();ctx.restore()}}}
function rift(f,o){const cx=o.x,cy=o.y-100,a=f.s>0?.55:Math.PI-.55,L=560,N=18,ux=Math.cos(a),uy=Math.sin(a),nx=-uy,ny=ux;
  const C=Array.from({length:N+1},(_,i)=>{const u=i/N,j=i&&i<N?R(-14,14):0;return[cx+ux*(u-.5)*L+nx*j,cy+uy*(u-.5)*L+ny*j,u]});
  const stars=Array.from({length:90},()=>[cx+R(-L/2,L/2),cy+R(-L*.35,L*.35),R(.6,2.2),R(0,6)]);
  const br=Array.from({length:12},()=>{const i=RI(2,N-2),sd=Math.random()<.5?-1:1,pts=[];let px=C[i][0],py=C[i][1];for(let k=0;k<4;k++){px+=nx*sd*R(8,18)+ux*R(-10,10);py+=ny*sd*R(8,18)+uy*R(-10,10);pts.push([px,py])}return{i,pts}});
  return{t:0,life:150,upd(){this.t++;if(this.t%2===0&&this.t<this.life-25){const c=C[RI(2,N-2)];parts.push({x:c[0],y:c[1],vx:R(-2,2),vy:R(-2,2),life:RI(20,40),col:Math.random()<.5?'#ffffff':f.col,r:R(1,2.4),fl:1})}if(this.t>=this.life)this.dead=1},
    draw(){const t=this.t,op=Math.min(1,t/14)*Math.min(1,(this.life-t)/25),W2=70*op;if(op<=0)return;
      const w=u=>Math.pow(Math.sin(Math.PI*u),.8)*W2;ctx.save();
      const edge=c=>{c.beginPath();C.forEach(([x,y,u],i)=>{const px=x+nx*w(u),py=y+ny*w(u);i?c.lineTo(px,py):c.moveTo(px,py)});for(let i=N;i>=0;i--){const [x,y,u]=C[i];c.lineTo(x-nx*w(u),y-ny*w(u))}c.closePath()};edge(ctx);
      ctx.save();ctx.clip();const bg=ctx.createLinearGradient(cx-L/2,cy,cx+L/2,cy);bg.addColorStop(0,'#05030f');bg.addColorStop(.5,'#160a3a');bg.addColorStop(1,'#05030f');ctx.fillStyle=bg;ctx.fillRect(cx-L,cy-L,L*2,L*2);
      [[cx-80,cy-20,f.col],[cx+90,cy+30,'#ff4fd8']].forEach(([x,y,c])=>{const g=ctx.createRadialGradient(x,y,4,x,y,150);g.addColorStop(0,c+'77');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-150,y-150,300,300)});
      stars.forEach(([x,y,r,ph])=>{ctx.globalAlpha=.5+.5*Math.sin(G.f*.15+ph);ctx.fillStyle='#ffffff';ctx.fillRect(x,y,r,r)});ctx.restore();
      ctx.lineJoin='round';let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;C.forEach(([x,y])=>{bx0=Math.min(bx0,x);by0=Math.min(by0,y);bx1=Math.max(bx1,x);by1=Math.max(by1,y)});const wm=W2+4;
      if(lowGlow(bx0-wm,by0-wm,bx1+wm,by1+wm,26,f.col,c=>{c.lineJoin='round';edge(c);c.strokeStyle=f.col;c.lineWidth=4;c.stroke()})){ctx.strokeStyle=f.col;ctx.lineWidth=4;ctx.stroke()}
      else{ctx.shadowColor=f.col;ctx.shadowBlur=26;ctx.strokeStyle=f.col;ctx.lineWidth=4;ctx.stroke()}ctx.shadowBlur=0;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.6;ctx.stroke();
      ctx.globalAlpha=op;ctx.strokeStyle='#ffffffcc';ctx.lineWidth=1.2;br.forEach(b=>{const [x,y,u]=C[b.i],sd=Math.sign((b.pts[0][0]-x)*nx+(b.pts[0][1]-y)*ny)||1;ctx.beginPath();ctx.moveTo(x+nx*w(u)*sd,y+ny*w(u)*sd);b.pts.forEach(([px,py])=>ctx.lineTo(px+nx*w(u)*sd,py+ny*w(u)*sd));ctx.stroke()});
      ctx.restore()}}}
defineFighter({id:14,key:'void',
  name:'อนันตดารา',stance:'sora',alt:['#ffd27a','#7a5a1a'],col:'#8f7bff',dark:'#2a1f6b',acc:'orbit',style:'สายต่างมิติ',desc:'ฟันอากาศแตกเป็นแก้ว พาศัตรูหายเข้ามิติ ฉีกห้วงอวกาศ',agg:.64,pb:.3,agi:.2,jumpy:.14,spd:2.8,pow:1,
  pose:[.15,-10,10,2.0,.6,.15,-.45,-.65],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.strokeStyle=f.col+'77';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(hx,hy-4,19,6,-.15*s,0,7);ctx.stroke();for(let k=0;k<2;k++){const a=G.f*.06+k*Math.PI;ctx.fillStyle=flash?'#fff':k?'#ffffff':f.col;ctx.beginPath();ctx.arc(hx+Math.cos(a)*19,hy-4+Math.sin(a)*6-Math.cos(a)*2*s,2.4,0,7);ctx.fill()}}}},
  icon:'<path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z"/><path d="M3 21l4-4M17 17l4 4M4 4l3 3"/>',
  sktxt:[['ฟันมิติ','ฟันจนอากาศตรงหน้าแตกร้าวเหมือนกระจก ศัตรูที่อยู่ในระยะโดนดาเมจและกระเด็น'],['ประตูมิติ','เปิดประตูมิติกลางระหว่างสองฝ่าย ดึงทั้งตัวเองและศัตรูหายไปจากสนามราว 1.5 วินาที ตอนกลับออกมาทั้งคู่กระเด็นไปคนละทาง แล้วสุ่ม 1 ใน 2 อย่าง: ฟื้นฟู HP ให้ตัวเอง หรือศัตรูโดนแรงบีบมิติรับดาเมจ'],['ฉีกห้วงมิติ','ฟันมิติอย่างรุนแรงจนฉีกขาดเป็นช่องโหว่ของอวกาศ ศัตรูโดนกระหน่ำจากในรอยแยกหลายครั้งก่อนปิดท้ายด้วยแรงระเบิด']],
  skill:{name:'ฟันมิติ',lead:12,want:d=>d<240?.4:.05,run(f,o,t){ // a cut that cracks the air itself like glass
    if(t===1){f.upose=ATK.kesa.A;f.uk=.5}
    if(t===10){f.upose=ATK.kesa.B;f.uk=1;arcFx(f,ATK.kesa);const inR=(o.x-f.x)*f.s>-10&&Math.abs(o.x-f.x)<240&&o.y>GY-140;
      ufx.push(crack(f,inR?o.x:f.x+f.s*150,f.y-100,1));sfx('crack');if(inR)skillHit(f,o,12,o.x,o.y-100,5,f.x)}
    return t>=30}},
  skill2:{name:'ประตูมิติ',lead:99,want:d=>d<240?.4:0,run(f,o,t){ // a portal swallows the foe; when they come back, either the caster heals or the foe is crushed
    if(t===1){f.upose=[.1,20,-10,2.4,.5,.1,-.4,-.6];f.uk=.45}
    if(t===8){f.upose=[.3,36,4,1.57,...LL];f.uk=.9;sfx('warp');ufx.push(voidGate(f,o,(f.x+o.x)/2))}
    return t>=26}},
  ult(f,o,e){ // อนันตดารา: one savage cut tears space open; the foe is battered by the void inside
    if(e===0){set(f,'ult');f.upose=ATK.men.A;f.uk=.5}
    if(e===12){f.upose=ATK.men.B;f.uk=1;sfx('glass',1);sfx('boom');G.white=.6;G.shake=18;ufx.push(rift(f,o));ufx.push(crack(f,o.x,o.y-100,1.8))}
    if(e>=30&&e<90&&e%10===0){ultHit(f,o,5,0,o.x+R(-20,20),o.y-90+R(-40,40));if(e%20===0)ufx.push(crack(f,o.x+R(-60,60),o.y-100+R(-50,50),.7))}
    if(e===100)ultHit(f,o,16,1);
    if(e===104){f.upose=ST.sora;f.uk=.3}
    return e>=130;
  },
  sfx:{
    glass(big){ // "เพล้ง": a bright crash, a burst of crackle, then shards tinkling down
      const t=AC.currentTime,k=big?1.3:1;
      nz(t,{type:'highpass',f:[[0,2200],[.2,4000]],q:.5,a:.001,d:.22*k,peak:.95});
      nz(t,{type:'bandpass',f:[[0,4800]],q:.7,a:.001,d:.14*k,peak:.7});
      nz(t,{type:'lowpass',f:[[0,1200],[.08,300]],q:.7,a:.001,d:.08,peak:.45});
      for(let i=0;i<34;i++)nz(t+Math.pow(Math.random(),1.6)*.12,{type:'bandpass',f:[[0,R(3000,10000)]],q:9,a:.001,d:R(.008,.03),peak:R(.25,.6)});
      for(let i=0;i<Math.round(46*k);i++){const dt=.015+Math.pow(Math.random(),2.2)*.75*k,fr=R(2600,8200);
        tone(t+dt,'sine',fr,fr*R(.996,1.004),R(.03,.11),R(.035,.1)*(1-dt/(.8*k)),SFXG,1,.0008)}
    },
    crack(){const t=AC.currentTime;for(let i=0;i<10;i++)nz(t+i*R(.006,.016),{type:'bandpass',f:[[0,R(2500,7000)]],q:7,a:.001,d:R(.01,.025),peak:R(.3,.6)});nz(t,{type:'highpass',f:[[0,3000]],a:.001,d:.05,peak:.35})},
    warp(){const t=AC.currentTime;tone(t,'sine',900,90,.5,.18,SFXG,1,.02);tone(t,'triangle',1400,140,.45,.08,SFXG,1,.02);nz(t,{f:[[0,3000],[.5,300]],q:2,a:.05,d:.45,peak:.2,rev:1})},
  },
});
