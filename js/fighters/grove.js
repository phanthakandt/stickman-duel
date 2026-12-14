/* ศึกสติ๊กแมน · พฤกษาพนาลี (grove) — สายพงไพร: เรียกต้นไม้กระแทก หญ้าพันธนาการ */
/* ---------- forest: trees and vines that last 5 s then crumble ---------- */
const PROP_LIFE=300;
// glowing leaves as pictures drawn once (GPU layer): each leaf used to redraw a shadowBlur glow every frame (36+ during the ultimate)
// one white picture per radius step of 4, tinted to the fighter's colour on the GPU, so every colour (alt, mirror) shares the same 7 small pictures
const LEAF_GLOW=18,leafTex=rb=>GFX.bake('groveLeaf|'+rb,2*(rb+LEAF_GLOW*1.6),2*(rb+LEAF_GLOW*1.6),c=>{
  c.shadowColor='#fff';c.shadowBlur=LEAF_GLOW*GFX.BAKE;c.fillStyle='#fff';c.beginPath();c.arc(0,0,rb,0,7);c.fill()});
function tree(f,x,h,heal){
  const segs=[],leaves=[];let seed=Math.random()*1000;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  const grow=(x0,y0,a,len,w,d)=>{const x1=x0+Math.sin(a)*len,y1=y0-Math.cos(a)*len;segs.push([x0,y0,x1,y1,w]);
    if(d<3){grow(x1,y1,a-.35-rnd()*.35,len*.68,w*.62,d+1);grow(x1,y1,a+.35+rnd()*.35,len*.68,w*.62,d+1);if(d===0&&rnd()<.6)grow(x1,y1,a+(rnd()-.5)*.3,len*.7,w*.6,d+1)}
    else leaves.push([x1,y1,h*(.1+rnd()*.06)])};
  grow(0,0,(rnd()-.5)*.12,h*.42,h*.075,0);
  return{x,t:0,life:PROP_LIFE,healAcc:0,upd(){this.t++;
      if(heal&&this.t%15===0&&this.t<this.life-20&&f.st!=='ko'&&(G.phase==='fight'||G.ult)){healHp(f,heal);f.gh=Math.max(f.gh,f.hp);this.healAcc+=heal;
        parts.push({x:x+R(-h*.3,h*.3),y:GY-h*R(.5,.9),vx:(f.x-x)*.02,vy:R(-1,0),life:40,col:'#9dffb0',r:R(2,3.5),fl:1});
        if(this.healAcc>=6){pop(f.x,f.y-150,'+'+Math.round(this.healAcc),'#7dffa0');sfx('heal');this.healAcc=0}}
      if(this.t>this.life-40&&this.t%3===0)parts.push({x:x+R(-h*.35,h*.35),y:GY-h*R(.4,1),vx:R(-.8,.8),vy:R(.3,1.2),life:40,col:Math.random()<.5?f.col:f.dark,r:R(2,4),fl:1});
      if(this.t>=this.life)this.dead=1},
    draw(){const g=Math.min(1,this.t/10),a=Math.min(1,(this.life-this.t)/40),sw=Math.sin(G.f*.04+x)*.03;
      ctx.save();ctx.translate(x,GY);ctx.rotate(sw);ctx.scale(.6+.4*g,g*(1+.08*Math.sin(Math.min(1,this.t/14)*Math.PI)));ctx.globalAlpha=a;ctx.lineCap='round';
      segs.forEach(([x0,y0,x1,y1,w])=>{ctx.strokeStyle='rgba(255,236,220,.18)';ctx.lineWidth=w+3;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.strokeStyle='#0c0908';ctx.lineWidth=w;ctx.stroke()});
      if(GFX.ok){const la=heal?0x88/255:0x66/255;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
        leaves.forEach(([lx,ly,r])=>{const rb=Math.max(4,Math.round(r/4)*4),e=r+LEAF_GLOW*1.6;GFX.nowSpr(leafTex(rb),lx,ly,0,la,r/rb,r/rb,f.col);
          x0=Math.min(x0,lx-e);y0=Math.min(y0,ly-e);x1=Math.max(x1,lx+e);y1=Math.max(y1,ly+e)});
        GFX.nowDraw(x0,y0,x1,y1)}
      else{ctx.globalCompositeOperation='lighter';ctx.shadowColor=f.col;ctx.shadowBlur=LEAF_GLOW;
        leaves.forEach(([lx,ly,r])=>{ctx.fillStyle=f.col+(heal?'88':'66');ctx.beginPath();ctx.arc(lx,ly,r,0,7);ctx.fill()});
        ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0}
      leaves.forEach(([lx,ly,r])=>{ctx.fillStyle='#0b1f10';ctx.globalAlpha=a*.75;ctx.beginPath();ctx.arc(lx+r*.15,ly+r*.15,r*.72,0,7);ctx.fill()});
      if(heal){ctx.globalAlpha=a*(.35+.2*Math.sin(G.f*.1));ctx.globalCompositeOperation='lighter';const gg=ctx.createRadialGradient(0,-h*.6,10,0,-h*.6,h*.8);gg.addColorStop(0,'#9dffb066');gg.addColorStop(1,'#9dffb000');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(0,-h*.6,h*.8,0,7);ctx.fill()}
      ctx.restore()}};
}
const TREE_HEAL=2,SAPLING_HEAL=0; // the great tree heals, the saplings are only scenery
function vines(f,o,x){ // grass and vines that sprout around the foe and bind them
  const strands=Array.from({length:14},(_,k)=>({dx:R(-34,34),h:R(40,95),ph:R(0,6),w:R(2,3.5)}));
  return{t:0,life:PROP_LIFE,bound:0,upd(){this.t++;
      if(this.t===14){sfx('rustle');if(Math.abs(o.x-x)<62&&o.y>GY-40&&o.st!=='ko'){const r=skillHit(f,o,6,o.x,o.y-50,0,null);if(r==='hit'){o.hd=100;o.rooted=100;f.cd=0;o.vx=0;this.bound=96;pop(o.x,o.y-160,'โดนพันธนาการ!',f.col,1)}}}
      if(this.bound>0){this.bound--;if(this.t%15===0&&o.st!=='ko'&&!G.ult){dotHurt(f,o,2);pop(o.x+R(-10,10),o.y-120,'2',f.col);
          if(o.hp<=0)ko(f,o)}}
      if(this.t>=this.life)this.dead=1},
    draw(){this.paint(0)},top(){this.paint(1)}, // a few strands behind the foe, the rest over them, so they are bound in it (ผู้ใช้ 12 ธ.ค.: ไม่ใช่อยู่หลังตัว)
    paint(front){const g=Math.min(1,(this.t-6)/10);if(g<=0||(this.bound>0&&(o.vanish>0||o.banished>0)))return;const a=Math.min(1,(this.life-this.t)/40),cx=this.bound>0?o.x:x;
      ctx.save();ctx.globalAlpha=a;ctx.lineCap='round';
      strands.forEach((s,k)=>{if((k%3===0)===!!front)return;const hh=s.h*g*(this.bound>0?1.15:.8),wv=Math.sin(G.f*.08+s.ph)*6;ctx.beginPath();ctx.moveTo(cx+s.dx,GY);
        ctx.bezierCurveTo(cx+s.dx+wv,GY-hh*.4,cx+s.dx*(this.bound>0?.25:1)-wv,GY-hh*.75,cx+s.dx*(this.bound>0?.15:1)+wv*.5,GY-hh);
        ctx.strokeStyle='#0b1f10';ctx.lineWidth=s.w+2;ctx.stroke();ctx.strokeStyle=f.col;ctx.lineWidth=s.w*.55;ctx.globalCompositeOperation='lighter';ctx.stroke();ctx.globalCompositeOperation='source-over'});
      ctx.restore()}};
}
defineFighter({id:8,key:'grove',
  name:'พฤกษาพนาลี',stance:'kubi',alt:['#c9d94a','#5f6a12'],col:'#2bb35a',dark:'#0e5a26',acc:'leaf',style:'สายพงไพร',desc:'เรียกต้นไม้กระแทก หญ้าพันธนาการ',agg:0.66,pb:0.35,agi:.16,jumpy:.1,spd:2.5,pow:1.04,
  pose:[.06,-6,-26,-1.52,.5,.1,-.38,-.58],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {[[-12,-12,-2.2],[-15,-2,-2.7],[-4,-18,-1.7]].forEach(([dx,dy,a],k)=>{const sw=Math.sin(G.f*.12+k)*.12;ctx.save();ctx.translate(hx+s*dx,hy+dy);ctx.rotate((a+sw)*s);
    ctx.beginPath();ctx.ellipse(0,-9,4.5,10,0,0,7);ctx.fillStyle=body;ctx.fill();ctx.strokeStyle=rim;ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle=f.col;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-16);ctx.stroke();ctx.restore()})}}},
  icon:'<path d="M12 22V11M12 15l-4-3M12 13l4-3M12 3c-4 0-6 3-6 6s2 4 6 4s6-1 6-4s-2-6-6-6z"/>',
  sktxt:[['ไม้ผลุดพุ่ง','ต้นไม้งอกพรวดขึ้นใต้เท้าคู่ต่อสู้ กระแทกให้ลอย'],['เถาหญ้าพันธนาการ','เถาวัลย์พันขาคู่ต่อสู้ให้ขยับไม่ได้ และรับดาเมจต่อเนื่อง แล้วรีบเข้าไปฟัน'],['พนาพฤกษ์','ปลูกต้นไม้ใหญ่ที่ฟื้นฟู HP ให้ตัวเองเรื่อยๆ พร้อมต้นไม้เล็กอีก 2 ต้น']],
  skill:{name:'ไม้ผลุดพุ่ง',lead:26,want:d=>.32,run(f,o,t){ // a tree bursts up under the foe and throws them
    if(t===1){f.upose=[.15,24,30,.5,.6,.15,-.45,-.65];f.uk=.45}
    if(t===10){const tx=o.x;ufx.push(marker(tx,f.col,16,55));
      ufx.push({t:0,upd(){if(++this.t===16){erupt(tx,f);props.push(tree(f,tx,170,0));
        if(Math.abs(o.x-tx)<58&&o.st!=='ko'&&skillHit(f,o,12,o.x,o.y-80,2,null)==='hit')o.vy=-11;this.dead=1}},draw(){}})}
    return t>=30}},
  skill2:{name:'เถาหญ้าพันธนาการ',lead:16,want:d=>d<230?.45:0,run(f,o,t){ // grass and vines bind the foe in place
    if(t===1){f.upose=[.1,20,34,.35,.65,.15,-.5,-.7];f.uk=.45}
    if(t===8)props.push(vines(f,o,o.x));
    return t>=26}},
  ult(f,o,e){ // พฤกษาพนาลี: raises a great healing tree, with two saplings beside it
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3}
    if(e===8){const tx=clampX(f.x-f.s*90);erupt(tx,f);props.push(tree(f,tx,250,TREE_HEAL));G.shake=12;flashFx(tx,GY-120,160)}
    if(e===20){[-1,1].forEach(k=>{const tx=clampX(f.x-f.s*90+k*95);erupt(tx,f);props.push(tree(f,tx,150,SAPLING_HEAL))})}
    if(e===30){f.upose=ST.kubi;f.uk=.25}
    return e>=60;
  },
});
