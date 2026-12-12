/* ศึกสติ๊กแมน · บุษบาราตรี (petal) — สายนักฆ่า: เงียบ เร็ว หลบแล้วสวนแม่น */
// petals as pictures drawn once (GPU layer): the soft glow used to be a shadowBlur on every petal every frame,
// which made this ult stutter. Borrowed (mirror) petals use a grey picture. Without WebGL the old 2D drawing stays.
const PETAL_GLOW=7;
function petalTex(col,kind){ // kind: 'ult' (glow + white core), 'skill' (glow), 'leaf' (no glow)
  const g=kind==='leaf'?0:PETAL_GLOW,rx=kind==='ult'?7:6,ry=kind==='ult'?3.2:kind==='skill'?2.8:2.6,m=g*2.2;
  return GFX.bake('petal|'+kind+'|'+col,rx*2+m*2,ry*2+m*2,c=>{
    if(g){c.shadowColor=col;c.shadowBlur=g*GFX.BAKE}c.fillStyle=col;c.beginPath();c.ellipse(0,0,rx,ry,0,0,7);c.fill();
    if(kind==='ult'){c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,2.5,1.2,0,0,7);c.fill()}});
}
function petalField(col){ // the flower field's glowing floor ring
  return GFX.bake('petalField|'+col,236,56,c=>{
    const g=c.createRadialGradient(0,0,0,0,0,115);g.addColorStop(0,col+'66');g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.ellipse(0,0,115,26,0,0,7);c.fill();
    c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,110,24,0,0,7);c.stroke()});
}
defineFighter({id:5,key:'petal',
  name:'บุษบาราตรี',stance:'gedan',alt:['#ff6b8f','#8f2340'],col:'#c49bff',dark:'#5d3f99',acc:'hood',style:'สายนักฆ่า',desc:'เงียบ เร็ว หลบแล้วสวนแม่น',agg:0.5,pb:0.2,agi:0.2,jumpy:.16,spd:2.9,pow:0.93,
  pose:[.12,22,32,.85,.5,.1,-.35,-.55],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    shape([[hx-s*14,hy+8],[hx-s*15,hy-6],[hx-s*4,hy-16],[hx+s*9,hy-12],[hx-s*2,hy-10],[hx-s*6,hy+2]],'#1a1515');}},
  icon:'<path d="M12 12c-3-3-3-7 0-9c3 2 3 6 0 9zM12 12c3-3 7-3 9 0c-2 3-6 3-9 0zM12 12c3 3 3 7 0 9c-3-2-3-6 0-9zM12 12c-3 3-7 3-9 0c2-3 6-3 9 0z"/>',
  sktxt:[['กลีบราตรี','กลีบดอกไม้หมุนวนรอบตัวคู่ต่อสู้ บาดซ้ำ 3 ครั้ง'],['สวนราตรีบาน','สร้างวงดอกไม้ใต้เท้าคู่ต่อสู้ ใครยืนในวงจะรับดาเมจต่อเนื่อง และถูกดูดเลือดมาฟื้นฟู HP ให้'],['พายุกลีบราตรี','กลีบดอกไม้นับร้อยหมุนบีบเข้าหาคู่ต่อสู้ แล้วระเบิดบานพร้อมกัน']],
  skill:{name:'กลีบราตรี',lead:22,want:d=>d>80?.3:.1,run(f,o,t){ // a brief whirl of night petals around the foe
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===10)for(let i=0;i<26;i++){const a0=R(0,6.28),r0=R(50,90),sp=R(.12,.2),rot=R(0,6);
      ufx.push({t:0,x:o.x,y:o.y-85,upd(){this.t++;const a=a0+this.t*sp,r=r0*(1-this.t/70);this.x=o.x+Math.cos(a)*r;this.y=o.y-85+Math.sin(a)*r*.5;if(this.t>48)this.dead=1},
        draw(){if(GFX.ok){GFX.spr(petalTex(this.mono?gray(f.col):f.col,'skill'),this.x,this.y,rot+this.t*.2,this.t>38?(48-this.t)/10:1,true);return}
          ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=this.t>38?(48-this.t)/10:1;ctx.translate(this.x,this.y);ctx.rotate(rot+this.t*.2);ctx.shadowColor=f.col;ctx.shadowBlur=8;
          ctx.fillStyle=f.col;ctx.beginPath();ctx.ellipse(0,0,6,2.8,0,0,7);ctx.fill();ctx.restore()}})}
    if(t===22||t===34||t===46)skillHit(f,o,3,o.x,o.y-85,2,null);
    return t>=48}},
  skill2:{name:'สวนราตรีบาน',lead:22,want:d=>d>60?.35:.15,run(f,o,t){ // a lingering flower field that drains life
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===12){const tx=o.x;ufx.push({t:0,upd(){this.t++;
        if(this.t%3===0)parts.push({x:tx+R(-110,110),y:GY-R(0,8),vx:R(-.3,.3),vy:-R(.6,1.6),life:RI(30,50),col:Math.random()<.3?'#fff':f.col,r:R(1.5,3),fl:1});
        if(this.t%15===0&&Math.abs(o.x-tx)<110&&o.y>GY-60&&skillHit(f,o,3,o.x,o.y-60,1,null)==='hit'){healHp(f,2);f.gh=Math.max(f.gh,f.hp);pop(f.x,f.y-150,'+2','#7dffa0')}
        if(this.t>105)this.dead=1},
        draw(){const a=Math.min(1,this.t/10)*Math.min(1,(105-this.t)/15);
          if(GFX.ok){const col=this.mono?gray(f.col):f.col,leaf=petalTex(col,'leaf');GFX.spr(petalField(col),tx,GY,0,a,true);
            for(let i=0;i<9;i++)GFX.spr(leaf,tx-96+i*24+Math.sin(this.t*.05+i)*4,GY-2+(i%2)*6,this.t*.03+i,a,true);return}
          ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;
          const g=ctx.createRadialGradient(tx,GY,0,tx,GY,115);g.addColorStop(0,f.col+'66');g.addColorStop(1,f.col+'00');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(tx,GY,115,26,0,0,7);ctx.fill();
          ctx.strokeStyle=f.col;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(tx,GY,110,24,0,0,7);ctx.stroke();
          for(let i=0;i<9;i++){const px=tx-96+i*24+Math.sin(this.t*.05+i)*4,py=GY-2+(i%2)*6;ctx.fillStyle=f.col;ctx.beginPath();ctx.ellipse(px,py,6,2.6,this.t*.03+i,0,7);ctx.fill()}
          ctx.restore()}})}
    return t>=24}},
  ult(f,o,e){ // บุษบาราตรี: a storm of night petals closes in, then blooms
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3;
      for(let i=0;i<70;i++){const a0=R(0,6.28),r0=R(80,170),h=R(-70,70),sp=R(.08,.15),rot=R(0,6);
        ufx.push({t:0,upd(){this.t++;if(this.t<68){const a=a0+this.t*sp,r=r0*(1-this.t/90);this.x=o.x+Math.cos(a)*r;this.y=o.y-85+Math.sin(a)*r*.5+h*(1-this.t/68);this.vx=Math.cos(a0+this.t*sp)*9;this.vy=Math.sin(a0+this.t*sp)*6-3}
          else{this.x+=this.vx;this.y+=this.vy;this.vy+=.15}if(this.t>110)this.dead=1},
          draw(){if(this.x===undefined)return;
            if(GFX.ok){GFX.spr(petalTex(this.mono?gray(f.col):f.col,'ult'),this.x,this.y,rot+this.t*.2,this.t>90?(110-this.t)/20:1,true);return}
            ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=this.t>90?(110-this.t)/20:1;ctx.translate(this.x,this.y);ctx.rotate(rot+this.t*.2);ctx.shadowColor=f.col;ctx.shadowBlur=10;
            ctx.fillStyle=f.col;ctx.beginPath();ctx.ellipse(0,0,7,3.2,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,2.5,1.2,0,0,7);ctx.fill();ctx.restore()}})}}
    if(e>0&&e<64&&e%9===0)ultHit(f,o,3,0);
    if(e===66){f.upose=ATK.men.B;f.uk=.6}
    if(e===68){ultHit(f,o,10,1);flashFx(o.x,o.y-85,220)}
    return e>=105;
  },
});
