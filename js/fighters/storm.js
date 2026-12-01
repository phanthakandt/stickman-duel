/* ศึกสติ๊กแมน · ชมพูนุทพิโรธ (storm) — สายอัสนี: ฟาดสายฟ้าให้ชา แล้วรุมฟัน */
function thunder(f,o,tx,delay,dmg,w,stun,ult){return{t:0,upd(){this.t++;
    if(this.t===delay){sfx('thunder');fxs.push({ty:'bolt',x:tx,y0:-80,y1:GY,col:f.col,t:0,life:14,w});flashFx(tx,GY-30,70*w);sparks(tx,GY-10,16*w,6*w);G.shake=Math.max(G.shake,7*w);
      if(Math.abs(o.x-tx)<50*w&&o.y>GY-140){if(ult)ultHit(f,o,dmg,0,o.x,o.y-90);else if(skillHit(f,o,dmg,o.x,o.y-90,4,null)==='hit'&&stun)o.hd=stun}}
    if(this.t>delay)this.dead=1},
  draw(){if(this.t>=delay)return;const a=.4+.4*Math.sin(this.t*.8);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.strokeStyle=f.col;ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(tx,GY+2,50*w,11*w,0,0,7);ctx.stroke();ctx.globalAlpha=a*.35;ctx.fillStyle=f.col;ctx.fillRect(tx-2,0,4,GY);ctx.restore()}}}
defineFighter({id:6,key:'storm',
  name:'ชมพูนุทพิโรธ',stance:'kasumi',alt:['#7af0ff','#1f6f80'],col:'#ff5fb7',dark:'#8f1f5e',acc:'pony',style:'สายอัสนี',desc:'ฟาดสายฟ้าให้ชา แล้วรุมฟัน',agg:.74,pb:.29,agi:.22,jumpy:.15,spd:3,pow:1.09,
  pose:[.05,12,-22,1.75,.5,.1,-.35,-.55],
  drawAcc:{back(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.strokeStyle=rim;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(hx-s*9,hy-8);ctx.quadraticCurveTo(hx-s*34,hy-10+wv,hx-s*36,hy+16+wv*1.4);ctx.quadraticCurveTo(hx-s*37,hy+30+wv*1.8,hx-s*30,hy+44+wv*2);ctx.stroke();ctx.strokeStyle='#1c1515';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#1c1515';ctx.beginPath();ctx.arc(hx-s*11,hy-8,4,0,7);ctx.fill()}}},
  icon:'<path d="M13 2L5 14h6l-2 8l8-12h-6z"/>',
  sktxt:[['อัสนีแล่น','สายฟ้าแล่นออกจากดาบ ถ้าโดนคู่ต่อสู้จะชาขยับไม่ได้ครู่หนึ่ง'],['อัสนีบาตสามสาย','ฟ้าผ่า 3 ครั้งตามตำแหน่งคู่ต่อสู้ โดนครั้งไหนก็ชา'],['อัสนีพิโรธ','เรียกฟ้าผ่าลงดาบตัวเอง แล้วผ่าใส่คู่ต่อสู้ 5 ครั้งก่อนสายฟ้าใหญ่ปิดท้าย']],
  skill:{name:'อัสนีแล่น',lead:12,want:d=>d<330?.3:0,run(f,o,t){ // a crackling arc from the blade that leaves the foe numb
    if(t===1){f.upose=ATK.kesa.A;f.uk=.5}
    if(t===12){f.upose=[.3,36,4,1.57,...LL];f.uk=1;
      const x0=f.x+f.s*120,y0=f.y-96,inR=(o.x-f.x)*f.s>0&&Math.abs(o.x-f.x)<330,x1=inR?o.x:f.x+f.s*330;
      sfx('thunder');fxs.push({ty:'zap',x0,y0,x1,y1:o.y-90,col:f.col,t:0,life:12,w:.9});G.shake=5;
      if(inR&&skillHit(f,o,7,o.x,o.y-90,3,f.x)==='hit')o.hd=40}
    return t>=28}},
  skill2:{name:'อัสนีบาตสามสาย',lead:24,want:d=>.32,run(f,o,t){ // three bolts, each aimed where the foe is now
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===8||t===22||t===36)ufx.push(thunder(f,o,o.x+(t===8?0:R(-25,25)),16,8,1.25,26));
    if(t===24||t===38){f.upose=RAISE;f.uk=.4}
    return t>=56}},
  ult(f,o,e){ // ชมพูนุทพิโรธ: calls the lightning down onto its own blade, then onto the foe
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3;G.darkT=.93}
    if(e===14){sfx('thunder');const tx=f.tipW?f.tipW[0]:f.x;fxs.push({ty:'bolt',x:tx,y0:-80,y1:f.tipW?f.tipW[1]:f.y-150,col:f.col,t:0,life:18,w:1.3});G.white=.55;G.shake=9;sparks(tx,f.y-150,30,8)}
    if(e>=20&&e<34&&e%2===0)parts.push({x:f.x+R(-30,30),y:f.y-R(40,160),vx:R(-3,3),vy:R(-3,3),life:10,col:'#fff',r:R(1,2),sp:1});
    if([34,42,50,58,66].includes(e))ufx.push(thunder(f,o,o.x+R(-12,12),1,4,1.1,0,1));
    if(e===74){f.upose=ATK.men.A;f.uk=.5}
    if(e===84){sfx('thunder');fxs.push({ty:'bolt',x:o.x,y0:-120,y1:GY,col:f.col,t:0,life:26,w:3.2});G.white=1;fxs.push({ty:'ring',x:o.x,y:GY,col:f.col,t:0,life:42,big:1});ultHit(f,o,16,1);f.upose=ATK.men.B;f.uk=.6}
    return e>=118;
  },
});
