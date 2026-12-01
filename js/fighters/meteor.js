/* ศึกสติ๊กแมน · อำพันหลับใหล (meteor) — สายดาบหนัก: เดินช้า แต่ฟันทีหนักที่สุด */
function ember(f,o,x0,x1){return{t:0,x:x0,y:GY-40,upd(){this.t++;const u=Math.min(1,this.t/26);this.x=x0+(x1-x0)*u;this.y=GY-40-Math.sin(u*Math.PI)*110+u*40;
    if(this.t%2)parts.push({x:this.x,y:this.y,vx:R(-.4,.4),vy:-R(.5,1.5),life:14,col:f.col,r:R(1.5,3),fl:1});
    if(this.t===26){flashFx(x1,GY-20,60);sparks(x1,GY-10,14,5);if(Math.abs(o.x-x1)<50)skillHit(f,o,4,o.x,GY-50,4,null)}
    if(this.t>27)this.dead=1},
  draw(){if(this.t>=26)return;const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,18);g.addColorStop(0,'#fff');g.addColorStop(.4,f.col);g.addColorStop(1,f.col+'00');
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.beginPath();ctx.arc(this.x,this.y,18,0,7);ctx.fill();ctx.restore()}}}
defineFighter({id:3,key:'meteor',
  name:'อำพันหลับใหล',stance:'hasso',alt:['#d4d4d4','#5e5e5e'],col:'#e8a25c',dark:'#8a5624',acc:'hat',style:'สายดาบหนัก',desc:'เดินช้า แต่ฟันทีหนักที่สุด',agg:.66,pb:.42,agi:.06,jumpy:.05,spd:2.15,pow:1.22,
  pose:[.05,8,-6,3,.5,.1,-.4,-.6],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {shape([[hx-34,hy-5],[hx,hy-27],[hx+34,hy-5]],'#1a1512')}}},
  icon:'<circle cx="15" cy="15" r="5"/><path d="M11 11L4 4M13 9L8 3M9 13L3 8"/>',
  sktxt:[['อำพันร่วง','เรียกลูกไฟตกใส่จุดที่คู่ต่อสู้ยืน'],['อำพันแตกกระจาย','ลูกไฟใหญ่ตกลงมา แล้วแตกเป็นสะเก็ดไฟกระเด็นออกไปอีก 4 ลูก'],['อุกกาบาตอำพัน','เรียกอุกกาบาตยักษ์ตกใส่คู่ต่อสู้ ดาเมจครั้งเดียวสูงมาก']],
  skill:{name:'อำพันร่วง',lead:40,want:d=>d>100?.3:.06,run(f,o,t){ // a small ember falls where the foe stands
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===10){const tx=o.x,x0=tx-f.s*140,y0=60;ufx.push(marker(tx,f.col,40));
      ufx.push({t:0,x:x0,y:y0,upd(){this.t++;const u=Math.min(1,this.t/38),q=u*u;this.x=x0+(tx-x0)*q;this.y=y0+(GY-40-y0)*q;
        if(this.t<38)parts.push({x:this.x+R(-10,10),y:this.y+R(-10,10),vx:R(-.5,.5),vy:-R(1,2),life:RI(12,22),col:Math.random()<.5?'#ffcf5a':f.col,r:R(2,4),fl:1});
        if(this.t===38){sfx('boom');flashFx(tx,GY-40,120);fxs.push({ty:'ring',x:tx,y:GY,col:f.col,t:0,life:30});G.shake=10;
          for(let i=0;i<30;i++){const a=R(Math.PI,Math.PI*2),v=R(2,8);parts.push({x:tx,y:GY-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(16,30),col:Math.random()<.5?'#ff8a2a':f.col,r:R(2,4)})}
          if(Math.abs(o.x-tx)<70)skillHit(f,o,12,o.x,GY-60,8,null)}
        if(this.t>40)this.dead=1},
        draw(){if(this.t>=38)return;const r=16+10*Math.min(1,this.t/38),g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,r*1.8);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffe08a');g.addColorStop(.6,f.col);g.addColorStop(1,f.col+'00');
          ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.beginPath();ctx.arc(this.x,this.y,r*1.8,0,7);ctx.fill();ctx.restore()}})}
    if(t===40){f.upose=ATK.men.B;f.uk=.5}
    return t>=44}},
  skill2:{name:'อำพันแตกกระจาย',lead:44,want:d=>d>100?.35:.08,run(f,o,t){ // a big ember that bursts into four smaller ones
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===10){const tx=o.x,x0=tx-f.s*180,y0=40;ufx.push(marker(tx,f.col,46,100));
      ufx.push({t:0,x:x0,y:y0,upd(){this.t++;const u=Math.min(1,this.t/44),q=u*u;this.x=x0+(tx-x0)*q;this.y=y0+(GY-40-y0)*q;
        if(this.t<44)for(let i=0;i<2;i++)parts.push({x:this.x+R(-16,16),y:this.y+R(-16,16),vx:R(-.5,.5),vy:-R(1,2.5),life:RI(14,26),col:Math.random()<.5?'#ffcf5a':f.col,r:R(2,4),fl:1});
        if(this.t===44){sfx('boom');flashFx(tx,GY-40,170);fxs.push({ty:'ring',x:tx,y:GY,col:f.col,t:0,life:36,big:1});G.shake=14;
          for(let i=0;i<40;i++){const a=R(Math.PI,Math.PI*2),v=R(2,10);parts.push({x:tx,y:GY-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(16,34),col:Math.random()<.5?'#ff8a2a':f.col,r:R(2,4)})}
          if(Math.abs(o.x-tx)<100)skillHit(f,o,16,o.x,GY-60,9,null);
          [-150,-75,75,150].forEach(dx=>ufx.push(ember(f,o,tx,clampX(tx+dx))))}
        if(this.t>45)this.dead=1},
        draw(){if(this.t>=44)return;const r=22+18*Math.min(1,this.t/44),g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,r*1.8);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffe08a');g.addColorStop(.6,f.col);g.addColorStop(1,f.col+'00');
          ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.beginPath();ctx.arc(this.x,this.y,r*1.8,0,7);ctx.fill();ctx.restore()}})}
    if(t===48){f.upose=ATK.men.B;f.uk=.5}
    return t>=52}},
  ult(f,o,e){ // อำพันหลับใหล: calls down a great falling fireball
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3;const x0=Math.max(20,Math.min(W-20,o.x-f.s*380)),y0=40,tx=o.x,ty=GY-50;
      ufx.push({t:0,x:x0,y:y0,r:26,upd(){this.t++;const u=Math.min(1,this.t/70),q=u*u;this.x=x0+(tx-x0)*q;this.y=y0+(ty-y0)*q;this.r=34+56*u;
        if(this.t<70)for(let i=0;i<4;i++)parts.push({x:this.x+R(-this.r,this.r)*.6,y:this.y+R(-this.r,this.r)*.6,vx:R(-1,1)-(tx-x0)/90,vy:-R(1,3),life:RI(16,30),col:Math.random()<.5?'#ffcf5a':f.col,r:R(2,5),fl:1});
        if(this.t===70){ultHit(f,o,36,1,tx,ty);flashFx(tx,ty,300);G.shake=30;fxs.push({ty:'ring',x:tx,y:GY,col:f.col,t:0,life:42,big:1});
          for(let i=0;i<90;i++){const a=R(Math.PI,Math.PI*2),v=R(3,13);parts.push({x:tx,y:GY-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RI(20,45),col:Math.random()<.4?'#fff2b0':Math.random()<.5?'#ff8a2a':f.col,r:R(2,5)})}}
        if(this.t>100)this.dead=1},
        draw(){ctx.save();ctx.globalCompositeOperation='lighter';
          if(this.t<70){const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,this.r*1.8);g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#ffe08a');g.addColorStop(.55,f.col);g.addColorStop(1,f.col+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(this.x,this.y,this.r*1.8,0,7);ctx.fill()}
          else{const u=(this.t-70)/30,R2=60+260*u;const g=ctx.createRadialGradient(tx,ty,0,tx,ty,R2);g.addColorStop(0,`rgba(255,255,230,${1-u})`);g.addColorStop(.4,`rgba(255,160,60,${.8*(1-u)})`);g.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(tx,ty,R2,0,7);ctx.fill()}
          ctx.restore()}})}
    if(e===64){f.upose=ATK.men.B;f.uk=.6}
    return e>=125;
  },
});
