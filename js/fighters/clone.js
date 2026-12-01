/* ศึกสติ๊กแมน · มายาพันร่าง (clone) — สายแยกร่าง: ล่องหนหายตัว แยกร่างเงาออกมาช่วยรุม */
function vanishNow(f,n){f.vanish=n;f.blockAt=0;poof(f.x,f.y-80,f.col)}
defineFighter({id:15,key:'clone',
  name:'มายาพันร่าง',stance:'kage',alt:['#ff8fd0','#7a2a5a'],col:'#b6ff5c',dark:'#4d7a12',acc:'ninja',style:'สายแยกร่าง',desc:'ล่องหนหายตัว แยกร่างเงาออกมาช่วยรุม',agg:.68,pb:.26,agi:.24,jumpy:.16,spd:3,pow:1,
  pose:[.3,4,26,-1.4,.8,.15,-.6,-.9],
  dodge:{wind:6,mana:1},
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.strokeStyle='#1c1515';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hx-12,hy-5);ctx.lineTo(hx+12,hy-5);ctx.stroke();ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(hx-s*11,hy-5);ctx.bezierCurveTo(hx-s*26,hy-8+wv,hx-s*38,hy+2-wv,hx-s*50,hy-2+wv*2);ctx.moveTo(hx-s*11,hy-4);ctx.bezierCurveTo(hx-s*24,hy+2+wv,hx-s*34,hy+12-wv,hx-s*44,hy+10+wv*1.6);ctx.stroke();ctx.fillStyle=flash?'#fff':f.col;ctx.fillRect(hx-s*12-2.5,hy-7.5,5,5)}}},
  icon:'<circle cx="8" cy="6" r="2.5"/><path d="M8 9v6M5 21l3-6l3 6M5 12h6"/><g stroke-dasharray="2 2"><circle cx="16" cy="6" r="2.5"/><path d="M16 9v6M13 21l3-6l3 6M13 12h6"/></g>',
  sktxt:[['ล่องหน','หายตัวไปครู่หนึ่ง ระหว่างนั้นโดนโจมตีไม่ได้ แล้วโผล่ออกมาข้างหลังศัตรูพร้อมฟันสวนทันที'],['แยกเงา','หายตัวแล้วกลับมาพร้อมร่างแยก 1 ร่างที่อีกฝั่งของศัตรู ร่างแยกฟันได้เบากว่าร่างจริง (40%) โดนอะไรนิดเดียวก็สลาย อยู่ได้นานสุด 8 วินาที และศัตรูจะหันไปสู้กับร่างที่อยู่ใกล้ที่สุด'],['พันเงามายา','หายตัวแล้วกลับมาพร้อมร่างแยก 3 ร่างล้อมศัตรู ร่างแยกพุ่งฟันผ่านทีละร่าง ปิดท้ายด้วยร่างจริง จากนั้นร่างแยกอยู่ช่วยสู้ต่อ']],
  skill:{name:'ล่องหน',lead:99,want:d=>d<220?.32:.1,run(f,o,t){ // vanish for a moment and slip round behind the foe
    if(t===1){f.upose=ST.kage;f.uk=.5}
    if(t===6)vanishNow(f,54);
    if(t===58){const side=o.x>f.x?1:-1;f.vanish=0;f.x=clampX(o.x+side*70);f.s=-side;poof(f.x,f.y-80,f.col);f.counter=true}
    return t>=62}},
  skill2:{name:'แยกเงา',lead:99,want:(d,f)=>myClones(f).length>=2?0:d<320?.42:.15,run(f,o,t){ // vanish, then come back with a shadow clone on the foe's far side
    if(t===1){f.upose=ST.kage;f.uk=.5}
    if(t===6)vanishNow(f,34);
    if(t===40){f.vanish=0;poof(f.x,f.y-80,f.col);const side=o.x>f.x?1:-1,c=spawnClone(f,o.x+side*80);c.s=-side}
    return t>=48}},
  ult(f,o,e){ // มายาพันร่าง: vanish, return with three shadow clones, and all four cut through the foe in turn
    if(e===0){set(f,'ult');f.upose=[0,6,-34,3.55,.5,.1,-.35,-.55];f.uk=.4}
    if(e===8)vanishNow(f,40);
    if(e===40){const side=o.x>f.x?1:-1;f.vanish=0;f.x=clampX(o.x-side*150);f.s=side;poof(f.x,f.y-80,f.col);f.upose=ATK.kesa.A;f.uk=.6;
      f.ucl=[-80,80,150].map(dx=>{const c=spawnClone(f,o.x+side*dx);c.s=o.x>c.x?1:-1;set(c,'idle');return c});G.shake=6}
    const cs=f.ucl||[];
    [50,58,66].forEach((at,k)=>{const c=cs[k];if(e===at&&c&&!c.gone){const x0=c.x,sd=o.x>x0?1:-1,x1=clampX(o.x+sd*90);ufx.push(streak(x0,x1,c.y-82,f.col));c.x=x1;c.s=-sd;cut(f,o,R(-1,1),4)}});
    if(e===78){const x0=f.x,sd=o.x>x0?1:-1,x1=clampX(o.x+sd*100);ufx.push(streak(x0,x1,f.y-82,f.col));f.x=x1;f.s=-sd;f.upose=[.4,36,20,.5,...LL];f.uk=1;cut(f,o,-1.2,12,1)}
    if(e===96){f.upose=ST.kage;f.uk=.3}
    return e>=112;
  },
});
