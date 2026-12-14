/* ศึกสติ๊กแมน · ภมรมฤตยู (swarm) — สายภมร: เรียกฝูงแมลงรุมกัด แทงเหล็กในให้ติดพิษ */
/* ---------- insects (ภมรมฤตยู): bugs that circle the foe and bite; a stinger thrust that poisons ---------- */
function bug(f,o,life,dmg,gap,roam=0){let tg=o,ang=R(0,6.28);const r=R(38,70),sp=R(.05,.09)*(Math.random()<.5?-1:1),ph=R(0,6);
  // roam: first loop around the whole arena for a while, then go for the foe
  const ax=R(.018,.03),ay=R(.03,.05),rx=R(220,400),ry=R(50,110),cy=R(210,290),p2=R(0,6);
  return{summonOf:f,x:f.x+R(-10,10),y:f.y-R(90,130),t:0,next:roam+RI(20,40),dive:0,upd(){this.t++;if(tg.gone&&tg.owner)tg=tg.owner;
      const end=this.t>roam+life||tg.st==='ko'||f.st==='ko'||(G.phase!=='fight'&&!G.ult);
      if(end){this.y-=3;this.x+=Math.cos(ang)*3;this.gone=(this.gone||0)+1;if(this.gone>20||this.y<-20)this.dead=1;return}
      const hid=tg.vanish>0||tg.banished>0;ang+=sp;
      if(this.hold)roam=Math.max(roam,this.t+1); // held: keep circling the arena until the order comes
      if(this.charge){const tx=tg.x+R(-10,10),ty=tg.y-95+R(-25,25);this.dir=Math.sign(tx-this.x)||1;this.x+=(tx-this.x)*.2;this.y+=(ty-this.y)*.2;
        if(Math.hypot(tx-this.x,ty-this.y)<28||(this.ct=(this.ct||0)+1)>60){this.charge=0;roam=Math.min(roam,this.t);this.next=this.t+gap;
          if(!hid&&tg.st!=='ko')ultHit(f,tg,this.ult?3.1:1.5,0,this.x,this.y);burst(this.x,this.y,f.col,8,3);if(this.ult){this.dead=1;return}}
        return}
      if(this.t<roam){const k=this.t*1;const tx=W/2+Math.cos(k*ax+ph)*rx,ty=cy+Math.sin(k*ay+p2)*ry;this.dir=Math.sign(tx-this.x)||1;this.x+=(tx-this.x)*.05;this.y+=(ty-this.y)*.05;if(this.t%90===0&&Math.random()<.3)sfx('buzz');return}
      let tx=(hid?f.x:tg.x)+Math.cos(ang)*r,ty=(hid?f.y:tg.y)-95+Math.sin(ang*1.3+ph)*r*.55;
      if(this.dive>0){this.dive--;tx=tg.x+R(-6,6);ty=tg.y-95+R(-20,20);
        if(this.dive===0&&!hid&&Math.abs(tg.x-this.x)<40){ // bite
          const facing=Math.sign(this.x-tg.x)===tg.s||Math.abs(this.x-tg.x)<6;
          if((tg.st==='block'||tg.st==='parry')&&facing){sparks(this.x,this.y,6,3)}
          else{const d=dmg*f.pow*weak(f);dotHurt(f,tg,d);tg.fl=Math.max(tg.fl,2);pop(tg.x+R(-14,14),tg.y-120+R(-16,16),''+Math.round(d),f.col);burst(this.x,this.y,f.col,4,2);if(tg.hp<=0&&!tg.clone)ko(f,tg)}}}
      else if(this.t>=this.next&&!hid){this.dive=9;this.next=this.t+gap+RI(0,gap>>1);if(Math.random()<.4)sfx('buzz')}
      this.x+=(tx-this.x)*(this.dive>0?.32:.12);this.y+=(ty-this.y)*(this.dive>0?.32:.12)},
    draw(){const a=this.gone?Math.max(0,1-this.gone/20):Math.min(1,this.t/8);if(a<=0)return;const fl=Math.sin(G.f*1.6+ph)*.9,dir=this.t<roam?(this.dir||1):(-Math.sin(ang)*sp>0?1:-1);
      ctx.save();ctx.globalAlpha=a;ctx.translate(this.x,this.y);ctx.scale(dir*1.7,1.7);
      ctx.fillStyle='rgba(235,245,255,.6)';ctx.beginPath();ctx.ellipse(-1,-5,5,2.4+fl,-.6,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(2,-5,4.5,2.2-fl*.6,.5,0,7);ctx.fill();
      if(IMG_ON)IMG.put(swarmBody(f.col),0,0,0,1);else{ctx.shadowColor=f.col;ctx.shadowBlur=8;ctx.fillStyle=f.col;ctx.beginPath();ctx.ellipse(0,0,6.5,4,0,0,7);ctx.fill();ctx.shadowBlur=0} // glowing striped body, readable on the dark floor (drawn once, IMG)
      ctx.fillStyle='#120a07';ctx.fillRect(-2.6,-3.8,1.8,7.6);ctx.fillRect(.8,-3.6,1.6,7.2);ctx.beginPath();ctx.moveTo(-6.5,0);ctx.lineTo(-9,0);ctx.lineWidth=1.2;ctx.strokeStyle='#120a07';ctx.stroke();
      ctx.beginPath();ctx.arc(6,0,2.6,0,7);ctx.fill();
      ctx.restore()}}}
// a bee's glowing body, drawn once per colour (it was a shadowBlur on every bee every frame). The bee is drawn 1.7× larger,
// so the glow is baked at 1/1.7 to stay the width it was
function swarmBody(col){const g=8*.7/1.7,m=g*2.2;
  return IMG.get('swarmBody|'+col,13+2*m,8+2*m,(c,S)=>{c.shadowColor=col;c.shadowBlur=g*S;c.fillStyle=col;c.beginPath();c.ellipse(0,0,6.5,4,0,0,7);c.fill()},6);
}
defineFighter({id:16,key:'swarm',
  name:'ภมรมฤตยู',stance:'mushi',alt:['#9ad1ff','#2a5f8a'],col:'#f2b705',dark:'#7a5400',acc:'antenna',style:'สายภมร',desc:'เรียกฝูงแมลงรุมกัด แทงเหล็กในให้ติดพิษ',agg:.66,pb:.3,agi:.22,jumpy:.14,spd:2.9,pow:1,
  pose:[.2,30,0,1.57,.6,.15,-.45,-.65],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.strokeStyle=rim;ctx.lineWidth=2;[[-1,0],[1,1]].forEach(([k,i])=>{const sw=Math.sin(G.f*.15+i)*2;ctx.beginPath();ctx.moveTo(hx+s*(2+k*4),hy-11);ctx.quadraticCurveTo(hx+s*(6+k*6),hy-26,hx+s*(12+k*7)+sw,hy-30);ctx.stroke();ctx.fillStyle=flash?'#fff':f.col;ctx.beginPath();ctx.arc(hx+s*(12+k*7)+sw,hy-30,2.6,0,7);ctx.fill()})}}},
  icon:'<ellipse cx="12" cy="14" rx="4" ry="6"/><path d="M8 12.5h8M8 15.5h8M11 8L9 4M13 8l2-4"/><path d="M8 11C4 8 2 11 5 13M16 11c4-3 6 0 3 2"/>',
  sktxt:[['ภมรรุม','เรียกแมลง 3 ตัวออกมาบินวนรอบสังเวียน 2–4 วินาที แล้วค่อยบินไปรุมกัดศัตรูอีกราว 5 วินาที ใช้ซ้ำเพื่อเพิ่มแมลงได้เรื่อยๆ (กด 3 ครั้ง = 9 ตัว) ศัตรูที่ตั้งการ์ดหันหน้ารับจะปัดได้'],['เหล็กในพิฆาต','ง้างดาบแล้วพุ่งแทงเหมือนเหล็กในข้ามไปสุดสังเวียน ทะลุผ่านตัวศัตรู ทิ้งเงาตามหลังเป็นทาง ถ้าโดนศัตรูจะติดพิษ (ช้าลงหนัก ดาเมจลดลง 30% และรับดาเมจต่อเนื่องทีละน้อย) 3 วินาที'],['มหาฝูงภมร','ปล่อยแมลงอีก 10 ตัวขึ้นไปบินวนรอบสังเวียน รวมกับแมลงจากสกิล 1 ที่บินอยู่แล้ว จากนั้นฟันดาบสั่งการ แมลงทุกตัวพุ่งเข้ารุมกัดศัตรูพร้อมกัน']],
  skill:{name:'ภมรรุม',lead:99,want:(d,f)=>ufx.filter(u=>u.summonOf===f&&!u.gone).length>=9?0:.4,run(f,o,t){ // three more bugs join the swarm: they loop the arena for 2-4 s, then dive at the foe
    if(t===1){f.upose=RAISE;f.uk=.4}
    if(t===8||t===12||t===16){sfx('buzz');ufx.push(bug(f,o,285,1.7,52,RI(120,240)))}
    return t>=26}},
  skill2:{name:'เหล็กในพิฆาต',lead:12,want:d=>d>40?.34:.16,run(f,o,t){ // a stinger dash clean across the arena, through the foe; the hit poisons and slows
    if(t===1){f.upose=[-.2,-6,-4,1.57,.45,.1,-.5,-.7];f.uk=.5;f.dx1=f.s>0?W-50:50;f.dhit=0;sfx('cast',0)}
    if(t>=2&&t<10&&t%2===0&&f.tipW){sparks(f.tipW[0],f.tipW[1],3,2);parts.push({x:f.tipW[0],y:f.tipW[1],vx:0,vy:0,life:10,col:'#fff',r:3,fl:1})}
    if(t===10){f.upose=[.5,46,-2,1.57,...LL];f.uk=1;f.dashing=1;f.dx0=f.x;sfx('dash');sfx('sting');G.shake=Math.max(G.shake,5);
      ufx.push(streak(f.x,f.dx1,f.y-86,f.col));ufx.push(afterimages(f,f.x,f.dx1))}
    if(t>=10&&t<18){const px=f.x,nx=f.dx0+(f.dx1-f.dx0)*(t-9)/8;f.x=nx;f.vx=0;
      for(let i=0;i<5;i++)parts.push({x:px+(nx-px)*Math.random(),y:f.y-R(30,150),vx:-f.s*R(5,11),vy:0,life:RI(8,16),col:Math.random()<.5?'#ffffff':f.col,r:R(1,2.2),sp:1});
      if(!f.dhit&&o.st!=='ko'&&o.y>GY-130&&(o.x-px)*f.s>=-12&&(o.x-nx)*f.s<=0){f.dhit=1;const r=skillHit(f,o,7,o.x,o.y-95,3,f.dx0);
        if(r==='hit'){afflict(f,o,110,195);flashFx(o.x,o.y-95,130);slashFx(o.x,o.y-95,0,f.col);slashFx(o.x,o.y-92,0,'#fff');sparks(o.x,o.y-95,30,9);pop(o.x,o.y-200,'ปัก!',f.col,3);G.hitstop=8;G.shake=12}
        else if(r==='deflect'){f.dashing=0;set(f,'recoil');f.dur=24;f.vx=-f.s*6;return false}}}
    if(t===18){f.dashing=0;f.s=o.x>f.x?1:-1;f.upose=ST.mushi;f.uk=.35;dust(f.x)}
    return t>=30}},
  ult(f,o,e){ // ภมรมฤตยู: ten bugs join the swarm circling the arena; one cut, and every bug dives at the foe at once
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.35;ufx.forEach(u=>{if(u.summonOf===f&&!u.gone)u.hold=1})}
    if(e>=4&&e<44&&e%4===0){sfx('buzz');const b=bug(f,o,240,1.7,52,9999);b.hold=1;b.ult=1;ufx.push(b)}
    if(e===72){f.upose=ATK.men.A;f.uk=.5}
    if(e===84){f.upose=ATK.men.B;f.uk=1;arcFx(f,ATK.men);sfx('slash',1.6);sfx('buzz');G.shake=8;flashFx(f.tipW?f.tipW[0]:f.x,f.tipW?f.tipW[1]:f.y-120,90);
      ufx.forEach(u=>{if(u.summonOf===f&&!u.gone){u.hold=0;u.charge=1}})}
    if(e===126)ultHit(f,o,14,1);
    if(e===130){f.upose=ST.mushi;f.uk=.3}
    return e>=150;
  },
  sfx:{
    buzz(){const t=AC.currentTime,o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),lp=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=R(170,240);lf.frequency.value=R(28,40);lg.gain.value=40;lf.connect(lg);lg.connect(o.frequency);
      lp.type='bandpass';lp.frequency.value=900;lp.Q.value=1.2;env(g,t,.04,.12,.32);o.connect(lp);lp.connect(g);g.connect(SFXG);o.start(t);lf.start(t);o.stop(t+.42);lf.stop(t+.42)},
  },
});
