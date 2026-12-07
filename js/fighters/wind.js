/* ศึกสติ๊กแมน · หยกพรายพลิ้ว (wind) — สายพลิ้วไหว: หลบเก่ง ชอบกระโดดฟันจากกลางอากาศ */
// the wind crescent; its glow is drawn at low resolution with lowGlow (shadowBlur only when that is switched off)
function windCrescent(c){c.beginPath();c.arc(-14,0,40,-1.25,1.25);c.arc(-34,0,38,1.1,-1.1,true);c.fill()}
function bolt(f,o,x,y,dir,dmg,sc){return{x,y,t:0,upd(){this.x+=dir*15;this.t++;
    if(this.t%2)parts.push({x:this.x-dir*24,y:this.y+R(-24,24),vx:-dir*R(2,4),vy:0,life:12,col:'#fff',r:R(1,2),fl:1});
    if((o.x-this.x)*dir<18&&(o.x-this.x)*dir>-45&&Math.abs(o.y-90-this.y)<70){skillHit(f,o,dmg,this.x,this.y,6,this.x-dir*40);this.dead=1}
    if(this.x<-60||this.x>W+60||this.t>90)this.dead=1},
  draw(){ctx.save();ctx.translate(this.x,this.y);ctx.scale(dir*sc,sc);ctx.globalCompositeOperation='lighter';ctx.fillStyle=f.col;
    if(!lowGlow(-30,-40,30,40,20,f.col,windCrescent)){ctx.shadowColor=f.col;ctx.shadowBlur=20}windCrescent(ctx);ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-14,0,39,-1,1);ctx.stroke();ctx.restore()}}}
defineFighter({id:2,key:'wind',
  name:'หยกพรายพลิ้ว',stance:'waki',alt:['#b4f05a','#5a7d1c'],col:'#5ce0c0',dark:'#1d7a66',acc:'scarf',style:'สายพลิ้วไหว',desc:'หลบเก่ง ชอบกระโดดฟันจากกลางอากาศ',agg:0.66,pb:0.32,agi:.3,jumpy:.2,spd:3.1,pow:1.09,
  pose:[.2,2,30,-1.25,.6,.15,-.45,-.65],
  drawAcc:{back(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.strokeStyle='#1c1515';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(neck[0],neck[1]+2);
    ctx.bezierCurveTo(neck[0]-s*20,neck[1]-4+wv,neck[0]-s*36,neck[1]+10-wv,neck[0]-s*60,neck[1]+4+wv*2);ctx.stroke()}}},
  icon:'<path d="M15 3a9 9 0 1 0 0 18a7 7 0 1 1 0-18z"/>',
  sktxt:[['ลมหยกเฉือน','ฟันปล่อยคมลมรูปพระจันทร์เสี้ยวพุ่งไปข้างหน้า 1 ลูก'],['พายุหยกสามคม','ปล่อยคมลม 3 ลูก สูง ต่ำ แล้วลูกใหญ่ตรงกลาง'],['พายุหยกห้าคม','ฟันติดกันปล่อยคมลม 5 ลูก ลูกสุดท้ายแรงที่สุด']],
  skill:{name:'ลมหยกเฉือน',lead:18,want:d=>d>110?.35:.05,run(f,o,t){ // a single razor wind crescent
    if(t===1){f.upose=ATK.kesa.A;f.uk=.5}
    if(t===10){f.upose=ATK.kesa.B;f.uk=1;arcFx(f,ATK.kesa);ufx.push(bolt(f,o,f.x+f.s*50,f.y-92,f.s,9,1.1))}
    return t>=28}},
  skill2:{name:'พายุหยกสามคม',lead:16,want:d=>d>100?.4:.1,run(f,o,t){ // high, low, then a large mid crescent
    const shots={8:[ATK.kesa,-125,6,1],20:[ATK.kiriage,-58,6,1],34:[ATK.kesa,-92,9,1.6]};
    if(t===1){f.upose=ATK.kesa.A;f.uk=.6}
    if(t===14){f.upose=ATK.kiriage.A;f.uk=.7}if(t===27){f.upose=ATK.kesa.A;f.uk=.7}
    const sh=shots[t];if(sh){f.upose=sh[0].B;f.uk=1;arcFx(f,sh[0]);ufx.push(bolt(f,o,f.x+f.s*50,f.y+sh[1],f.s,sh[2],sh[3]))}
    return t>=48}},
  ult(f,o,e){ // หยกพรายพลิ้ว: five razor wind crescents in a row
    if(e===0)set(f,'ult');
    const k=Math.floor(e/12),A=k%2?ATK.kiriage:ATK.kesa;
    if(k<5&&e%12===0){f.upose=A.A;f.uk=.6}
    if(k<5&&e%12===4){f.upose=A.B;f.uk=1;arcFx(f,A);const fin=k===4,dir=f.s;
      ufx.push({x:f.x+dir*50,y:f.y-95+(k%2?-18:14),t:0,upd(){this.x+=dir*17;this.t++;
        if(this.t%2)parts.push({x:this.x-dir*30,y:this.y+R(-30,30),vx:-dir*R(2,5),vy:0,life:14,col:'#fff',r:R(1,2),fl:1});
        if(!this.hit&&(o.x-this.x)*dir<20){this.hit=1;ultHit(f,o,6,fin,this.x,this.y);this.dead=1}
        if(this.x<-60||this.x>W+60)this.dead=1},
        draw(){ctx.save();ctx.translate(this.x,this.y);ctx.scale(dir*1.5,1.5);ctx.globalCompositeOperation='lighter';ctx.fillStyle=f.col;
          if(!lowGlow(-30,-40,30,40,24,f.col,windCrescent)){ctx.shadowColor=f.col;ctx.shadowBlur=24}windCrescent(ctx);ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-14,0,39,-1,1);ctx.stroke();ctx.restore()}})}
    return e>=70;
  },
});
