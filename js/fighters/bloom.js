/* ศึกสติ๊กแมน · บุปผามัจจุราช (bloom) — สายบุปผาพิษ: ดอกไม้ดูดเลือด ทางดอกไม้พิษทำให้เชื่องช้า */
/* ---------- flowers (บุปผามัจจุราช): life-draining blooms, poison and slowness ---------- */
function drawFlower(x,y,r,n,rot,col,mid,c=ctx){if(r<=.5)return;c.save();c.translate(x,y);c.rotate(rot);
  for(let i=0;i<n;i++){c.save();c.rotate(i/n*Math.PI*2);c.beginPath();c.ellipse(r*.55,0,r*.62,r*.34,0,0,7);c.fillStyle=col;c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.stroke();c.restore()}
  c.beginPath();c.arc(0,0,r*.32,0,7);c.fillStyle=mid;c.fill();c.restore()}
function leech(f,o){let acc=0;return{t:0,life:190,upd(){this.t++;
    if((o.st==='ko'||f.st==='ko')&&this.t<this.life-20)this.t=this.life-20;
    if(this.t%30===0&&this.t<this.life-20&&!(o.vanish>0||o.banished>0)&&!G.ult&&G.phase==='fight'){dotHurt(f,o,2);healHp(f,1);f.gh=Math.max(f.gh,f.hp);acc+=1;o.fl=2;
      for(let i=0;i<6;i++)parts.push({x:o.x+R(-8,8),y:o.y-124,vx:(f.x-o.x)/28+R(-1,1),vy:R(-3,-1),life:28,col:Math.random()<.5?f.col:'#ff4d6d',r:R(2,3.5),fl:1});
      if(acc>=3){pop(f.x,f.y-150,'+'+acc,'#7dffa0');sfx('heal');acc=0}
      if(o.hp<=0)ko(f,o)}
    if(this.t>=this.life)this.dead=1},
  draw(){if(o.vanish>0||o.banished>0||o.gone)return;const g=Math.min(1,this.t/16),a=Math.min(1,(this.life-this.t)/20),x=o.x-o.s*6,y=o.y-130;
    ctx.save();ctx.globalAlpha=a;ctx.lineCap='round';ctx.strokeStyle='#2f7d32';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(o.x,o.y-96);ctx.quadraticCurveTo(o.x-o.s*18,o.y-112,x,y);ctx.stroke();
    ctx.fillStyle='#3e9a3a';ctx.beginPath();ctx.ellipse(o.x-o.s*12,o.y-108,6*g,2.6*g,.6,0,7);ctx.fill();
    const fr=15*g*1.2; // the flower's glow at low resolution (shadowBlur only when that is off)
    if(!lowGlow(x-fr,y-fr,x+fr,y+fr,12,f.col,c=>drawFlower(x,y,15*g,6,G.f*.02,f.col,'#ffe066',c))){ctx.shadowColor=f.col;ctx.shadowBlur=12}drawFlower(x,y,15*g,6,G.f*.02,f.col,'#ffe066');ctx.restore()}}}
function trapFlower(f,o,x,delay,grp){const rot=R(0,6),h=R(14,24);return{x,t:0,life:300,upd(){this.t++;const e=this.t-delay;
    if(e===1){sfx('rustle');for(let i=0;i<6;i++)parts.push({x:x+R(-6,6),y:GY-2,vx:R(-1.5,1.5),vy:-R(1,3),life:RI(12,20),col:'#6b4a2a',r:R(1.5,3)})}
    if(grp.n>=2&&!this.popd&&this.t<this.life-30)this.t=this.life-30; // after two flowers are triggered, the rest of the path wilts
    if(e>6&&!this.popd&&!(grp.n>=2)&&o.st!=='ko'&&G.f-(grp.last||-99)>40&&!G.ult&&G.phase==='fight'&&Math.abs(o.x-x)<26&&o.y>GY-50){this.popd=1;grp.n=(grp.n||0)+1;grp.last=G.f;this.t=Math.max(this.t,this.life-14);
      sfx('bloom');afflict(f,o,90,120);dotHurt(f,o,3);o.fl=4;pop(o.x+R(-10,10),o.y-120,'3',POISON);
      for(let i=0;i<16;i++){const a=R(0,6.28),v=R(1,4);parts.push({x,y:GY-h,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,life:RI(18,30),col:Math.random()<.5?f.col:POISON,r:R(2,3.5),fl:1})}
      if(o.hp<=0)ko(f,o)}
    if(this.t>=this.life)this.dead=1},
  draw(){const e=this.t-delay;if(e<=0)return;const g=Math.min(1,e/10),a=Math.min(1,(this.life-this.t)/(this.popd?14:30)),sw=Math.sin(G.f*.06+x)*.15;
    ctx.save();ctx.globalAlpha=a;ctx.translate(x,GY);ctx.rotate(sw);ctx.lineCap='round';
    ctx.strokeStyle='#2f7d32';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-h*g);ctx.stroke();
    ctx.fillStyle='#3e9a3a';ctx.beginPath();ctx.ellipse(-5,-h*g*.45,5*g,2.2*g,-.5,0,7);ctx.fill();
    drawFlower(0,-h*g,10*g,5,rot,f.col,POISON);ctx.restore()}}}
function garden(f,cx){const small=Array.from({length:32},()=>{const x=R(20,W-20);return{x,d:Math.abs(x-cx)/14+R(0,8),h:R(10,30),r:R(6,11),rot:R(0,6),n:RI(5,6),col:Math.random()<.3?'#ffd1ec':f.col}});
  return{t:0,life:420,upd(){this.t++;
      if(this.t%3===0&&this.t<this.life-30)parts.push({x:cx+R(-70,70),y:GY-210+R(-40,40),vx:R(-1.2,1.2),vy:R(-.6,.4),life:RI(40,70),col:Math.random()<.5?'#fff3a0':POISON,r:R(1.5,3),fl:1});
      if(this.t%4===0&&this.t<this.life-30){const s=small[RI(0,small.length-1)];parts.push({x:s.x,y:GY-s.h,vx:R(-.4,.4),vy:-R(.3,.9),life:RI(30,50),col:'#fff3a0',r:R(1,2),fl:1})}
      if(this.t>=this.life)this.dead=1},
    draw(){const t=this.t,a=Math.min(1,(this.life-t)/40);ctx.save();ctx.globalAlpha=a;ctx.lineCap='round';
      small.forEach(s=>{const g=Math.max(0,Math.min(1,(t-s.d)/12));if(!g)return;const sw=Math.sin(G.f*.05+s.x)*.12;ctx.save();ctx.translate(s.x,GY);ctx.rotate(sw);
        ctx.strokeStyle='#2f7d32';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-s.h*g);ctx.stroke();drawFlower(0,-s.h*g,s.r*g,s.n,s.rot,s.col,'#ffe066');ctx.restore()});
      const g=Math.min(1,t/30),H2=210*g,open=Math.min(1,Math.max(0,(t-14)/40)),hy=GY-H2;
      ctx.strokeStyle='#1f5e22';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(cx,GY);ctx.quadraticCurveTo(cx+34,GY-H2*.5,cx,hy);ctx.stroke();ctx.strokeStyle='#3e9a3a';ctx.lineWidth=6;ctx.stroke();
      [[-1,.3],[1,.52]].forEach(([k,u])=>{ctx.save();ctx.translate(cx+16*Math.sin(u*Math.PI),GY-H2*u);ctx.rotate(k*.55);ctx.fillStyle='#3e9a3a';ctx.beginPath();ctx.ellipse(k*28*g,0,32*g,11*g,0,0,7);ctx.fill();ctx.strokeStyle='#1f5e22';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(k*56*g,0);ctx.stroke();ctx.restore()});
      ctx.save();ctx.globalCompositeOperation='lighter';const rr=170*open+1,gg=ctx.createRadialGradient(cx,hy,5,cx,hy,rr);gg.addColorStop(0,f.col+'99');gg.addColorStop(1,f.col+'00');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(cx,hy,rr,0,7);ctx.fill();ctx.restore();
      const rot=t*.004;drawFlower(cx,hy,(30+75*open)*g,10,rot,f.col,'#ffe066');drawFlower(cx,hy,(20+48*open)*g,8,.3-rot,'#ffc2e8','#ffe066');
      ctx.fillStyle='#c98a00';for(let i=0;i<10;i++){const a=i/10*6.28+rot*3,rd=(8+6*open)*g;ctx.beginPath();ctx.arc(cx+Math.cos(a)*rd,hy+Math.sin(a)*rd,2*g,0,7);ctx.fill()}
      ctx.restore()}};
}
defineFighter({id:12,key:'bloom',
  name:'บุปผามัจจุราช',stance:'hana',alt:['#ffd84a','#8a6a12'],col:'#e255e0',dark:'#7a1f78',acc:'thorn',style:'สายบุปผาพิษ',desc:'ดอกไม้ดูดเลือด ทางดอกไม้พิษทำให้เชื่องช้า',agg:.62,pb:.3,agi:.18,jumpy:.12,spd:2.7,pow:1,
  pose:[.12,-4,20,2.6,.55,.12,-.4,-.6],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.lineCap='round';ctx.strokeStyle='#1f3d1a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hx-12,hy-6);ctx.lineTo(hx+12,hy-6);ctx.stroke(); // a thorn-vine headband, tied at the back
    ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(hx-s*11,hy-6);ctx.quadraticCurveTo(hx-s*24,hy-9+wv,hx-s*34,hy-2+wv*1.5);ctx.moveTo(hx-s*11,hy-5);ctx.quadraticCurveTo(hx-s*22,hy-2+wv,hx-s*30,hy+6+wv*1.3);ctx.stroke();
    ctx.fillStyle='#1f3d1a';for(const dx of [-8,-2,4,10]){ctx.beginPath();ctx.moveTo(hx+s*dx-2,hy-8);ctx.lineTo(hx+s*dx,hy-13);ctx.lineTo(hx+s*dx+2,hy-8);ctx.fill()}
    ctx.fillStyle=flash?'#fff':f.col;ctx.fillRect(hx-s*12-2,hy-8,4,4)}}},
  icon:'<circle cx="12" cy="8" r="2"/><path d="M12 6c-1-3 1-4 0-4M12 10v12M12 16c-3-1-5 0-6 2M12 18c3-1 5 0 6 2M9 7c-3-1-4 2-2 3c1 1 3 0 5-2M15 7c3-1 4 2 2 3c-1 1-3 0-5-2"/>',
  sktxt:[['บุปผาสูบโลหิต','ดอกไม้งอกบนตัวคู่ต่อสู้ ดูดเลือดทีละน้อยมาเติมให้ตัวเองราว 3 วินาที'],['วิถีบุปผาพิษ','ฟันแล้วดอกไม้งอกเป็นแนวไปข้างหน้า ใครเหยียบจะเชื่องช้าและติดพิษ (ติดพิษ = ช้าลงหนักและดาเมจลดลง 30%)'],['สวนบุปผาพิษ','ดอกไม้ยักษ์และดอกเล็กๆ งอกเต็มสนาม คู่ต่อสู้เชื่องช้า 4 วินาทีและติดพิษ 4 วินาที']],
  skill:{name:'บุปผาสูบโลหิต',lead:14,want:d=>d<320?.35:.12,run(f,o,t){ // a flower takes root on the foe and drains their life into the caster
    if(t===1){f.upose=[.1,20,-10,2.4,.5,.1,-.4,-.6];f.uk=.45}
    if(t===12){f.upose=[.3,36,4,1.57,...LL];f.uk=.9;sfx('bloom');for(let i=0;i<10;i++)parts.push({x:o.x+R(-20,20),y:o.y-R(90,140),vx:R(-1,1),vy:-R(.5,1.5),life:RI(16,26),col:f.col,r:R(2,3),fl:1});
      if(skillHit(f,o,5,o.x,o.y-110,2,null)==='hit'&&!o.clone)ufx.push(leech(f,o))}
    return t>=28}},
  skill2:{name:'วิถีบุปผาพิษ',lead:10,want:d=>d>50&&d<380?.38:.1,run(f,o,t){ // a cut that seeds a line of poison flowers along the ground
    if(t===1){f.upose=ATK.kesa.A;f.uk=.5}
    if(t===10){f.upose=ATK.kesa.B;f.uk=1;arcFx(f,ATK.kesa);sfx('bloom');const dir=f.s,x0=f.x,grp={};for(let k=0;k<7;k++)props.push(trapFlower(f,o,clampX(x0+dir*(60+k*48)),k*4,grp))}
    return t>=30}},
  ult(f,o,e){ // บุปผามัจจุราช: a giant flower and a field of small ones; the foe is left slowed and poisoned
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3}
    if(e===8){props.push(garden(f,clampX(o.x)));sfx('bloom');sfx('rustle');G.shake=8;erupt(clampX(o.x),f)}
    if(e>=24&&e<84&&e%12===0)ultHit(f,o,3,0,o.x+R(-20,20),o.y-90+R(-30,30));
    if(e===88){ultHit(f,o,14,1);afflict(f,o,240,240)}
    if(e===90){f.upose=ATK.men.B;f.uk=.4}
    return e>=118;
  },
  sfx:{
    bloom(){const t=AC.currentTime;[659,784,988,1319].forEach((fr,k)=>tone(t+k*.05,'sine',fr,fr*1.01,.5,.08,SFXG,1,.01));nz(t,{type:'bandpass',f:[[0,3000],[.3,5000]],q:1.5,a:.02,d:.25,peak:.12})},
  },
});
