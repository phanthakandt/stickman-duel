/* ศึกสติ๊กแมน · นีลนภา (rain) — สายตั้งรับ: ใจเย็น ตั้งดาบรอปัดแล้วสวน */
// light blades as pictures drawn once (GPU layer): each falling blade redrew a shadowBlur glow every frame, and the
// ultimate has about 15 at once. One picture per colour and blade size; borrowed (mirror) blades use a grey picture.
// kind: 1 = skill blade, 2 = the great blade of skill 2, 'u' = ultimate blade. Without WebGL the old 2D drawing stays.
const RAIN_BLADE={1:{len:80,lw:4,core:1.5,gh:8,gy:68,glw:3,blur:16},2:{len:160,lw:8,core:3,gh:16,gy:136,glw:6,blur:32},u:{len:90,lw:5,core:2,gh:9,gy:78,glw:3,blur:18}};
function rainBladeTex(col,kind){const b=RAIN_BLADE[kind],g=b.blur*.7,m=g*2.2;
  return GFX.bake('rainBlade|'+kind+'|'+col,b.gh*2+2*m,b.len+2*m,c=>{const t=-b.len/2,y=b.len/2,gy=y-b.gy;
    c.globalCompositeOperation='lighter';c.shadowColor=col;c.shadowBlur=g*GFX.BAKE;c.strokeStyle=col;c.lineWidth=b.lw;
    c.beginPath();c.moveTo(0,t);c.lineTo(0,y);c.stroke();c.strokeStyle='#fff';c.lineWidth=b.core;c.stroke();
    c.lineWidth=b.glw;c.beginPath();c.moveTo(-b.gh,gy);c.lineTo(b.gh,gy);c.stroke()});
}
function rainBlade(u,col,kind,a){GFX.spr(rainBladeTex(u.mono?gray(col):col,kind),u.x,u.y-RAIN_BLADE[kind].len/2,0,a,true)}
function dropSword(f,o,x,delay,dmg,sc=1){return{x,y:-80-delay,t:0,upd(){if(!this.hit){this.y+=24;if(this.y>=GY-40){this.hit=1;sparks(this.x,GY-40,10*sc,5*sc);if(sc>1){flashFx(this.x,GY-60,80*sc);G.shake=8}
      if(Math.abs(o.x-this.x)<42*sc)skillHit(f,o,dmg,this.x,GY-80,3*sc,null)}}else if(++this.t>14)this.dead=1},
  draw(){if(GFX.ok){rainBlade(this,f.col,sc>1?2:1,this.hit?1-this.t/14:1);return}
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=this.hit?1-this.t/14:1;ctx.shadowColor=f.col;ctx.shadowBlur=16*sc;ctx.strokeStyle=f.col;ctx.lineWidth=4*sc;
    ctx.beginPath();ctx.moveTo(this.x,this.y-80*sc);ctx.lineTo(this.x,this.y);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5*sc;ctx.stroke();
    ctx.lineWidth=3*sc;ctx.beginPath();ctx.moveTo(this.x-8*sc,this.y-68*sc);ctx.lineTo(this.x+8*sc,this.y-68*sc);ctx.stroke();ctx.restore()}}}
defineFighter({id:1,key:'rain',
  name:'นีลนภา',stance:'chudan',alt:['#8f8cff','#2e3a96'],col:'#3fbcff',dark:'#185b86',acc:'band',style:'สายตั้งรับ',desc:'ใจเย็น ตั้งดาบรอปัดแล้วสวน',agg:.5,pb:.52,agi:.16,jumpy:.07,spd:2.5,pow:1.14,
  pose:[.1,20,26,2.05,.45,.05,-.3,-.5],
  icon:'<path d="M6 3v13M12 5v15M18 3v13M4 7h4M10 9h4M16 7h4"/>',
  sktxt:[['ดาบฟ้าร่วง','ดาบแสง 3 เล่มร่วงลงตรงจุดที่คู่ต่อสู้ยืนอยู่'],['ม่านฟ้าครึ้ม','ดาบแสงร่วงเป็นแนวยาว 7 เล่มไล่ไปข้างหน้า ตามด้วยดาบยักษ์อีก 1 เล่ม'],['ห่าฝนนภา','ฝนดาบแสงตกใส่คู่ต่อสู้ต่อเนื่อง ปิดท้ายด้วยลำแสงจากฟ้า']],
  skill:{name:'ดาบฟ้าร่วง',lead:26,want:d=>d>90?.3:.08,run(f,o,t){ // three falling blades on the spot the foe stands
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===12){const tx=o.x;ufx.push(marker(tx,f.col,30));[-34,0,34].forEach((dx,k)=>ufx.push(dropSword(f,o,tx+dx,k*40+50,4)))}
    return t>=30}},
  skill2:{name:'ม่านฟ้าครึ้ม',lead:30,want:d=>d>80?.35:.1,run(f,o,t){ // a marching line of blades, then one great blade
    if(t===1){f.upose=RAISE;f.uk=.35}
    if(t===12){const dir=f.s,tx=o.x;for(let k=0;k<7;k++)ufx.push(dropSword(f,o,f.x+dir*(70+k*48),k*34+30,4));
      ufx.push(marker(tx,f.col,70,70));ufx.push(dropSword(f,o,tx,420,10,2))}
    return t>=36}},
  ult(f,o,e){ // นีลนภา: a sky of light blades falls on the target
    if(e===0){set(f,'ult');f.upose=RAISE;f.uk=.3}
    if(e>=8&&e<68&&e%4===0){const x=o.x+R(-70,70),dl=R(0,20);ufx.push({x,y:-80-dl,t:0,upd(){if(!this.hit){this.y+=26;if(this.y>=GY-40){this.hit=1;ultHit(f,o,2,0,this.x,GY-70)}}else if(++this.t>16)this.dead=1},
      draw(){if(GFX.ok){rainBlade(this,f.col,'u',this.hit?1-this.t/16:1);return}
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=this.hit?1-this.t/16:1;ctx.shadowColor=f.col;ctx.shadowBlur=18;ctx.strokeStyle=f.col;ctx.lineWidth=5;
        ctx.beginPath();ctx.moveTo(this.x,this.y-90);ctx.lineTo(this.x,this.y);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
        ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(this.x-9,this.y-78);ctx.lineTo(this.x+9,this.y-78);ctx.stroke();ctx.restore()}})}
    if(e===84){const x=o.x;ufx.push({t:0,upd(){if(++this.t>34)this.dead=1},draw(){const a=1-this.t/34,w=70*a+10;ctx.save();ctx.globalCompositeOperation='lighter';
      const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,f.col+'00');g.addColorStop(.5,'#ffffff');g.addColorStop(1,f.col+'00');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-w,-200,w*2,GY+200);ctx.restore()}})}
    if(e===86)ultHit(f,o,6,1);
    if(e===88){f.upose=ATK.men.B;f.uk=.5}
    return e>=115;
  },
});
