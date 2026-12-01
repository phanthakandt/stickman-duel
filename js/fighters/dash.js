/* ศึกสติ๊กแมน · ชาดอัสดง (dash) — สายบุกดุดัน: ฟันรัวไม่หยุด แต่การ์ดหลวม */
defineFighter({id:0,key:'dash',
  name:'ชาดอัสดง',stance:'jodan',alt:['#ff7ab8','#93285e'],col:'#ff5a3c',dark:'#8f2716',acc:'spike',style:'สายบุกดุดัน',desc:'ฟันรัวไม่หยุด แต่การ์ดหลวม',agg:.82,pb:.25,agi:.14,jumpy:.12,spd:2.8,pow:0.97,
  pose:[0,6,-34,3.55,.5,.1,-.35,-.55],
  dodge:{wind:8,skip:6,mana:1}, // dashes out of the way of anything flying at him
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    shape([[hx+s*10,hy-7],[hx+s*3,hy-27],[hx-s*2,hy-12],[hx-s*12,hy-25],[hx-s*10,hy-8],[hx-s*25,hy-14],[hx-s*12,hy+1]],body);}},
  icon:'<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>',
  sktxt:[['ก้าวชาด','พุ่งทะลุตัวคู่ต่อสู้พร้อมฟันหนึ่งดาบ ถ้าโดนปัดแบบพอดีจังหวะจะเสียหลัก'],['สามก้าวสนธยา','พุ่งฟันทะลุไปกลับรอบตัวคู่ต่อสู้ 3 ครั้งติดกัน'],['สนธยาฉีกฟ้า','พุ่งทะลุผ่านตัวคู่ต่อสู้ในพริบตา แล้วรอยฟันค่อยๆ ระเบิดตามหลังอีก 4 ครั้ง']],
  skill:{name:'ก้าวชาด',lead:14,want:d=>d<300?.3:0,run(f,o,t){ // a short version of the dashing cut
    if(t===1){f.upose=ATK.kesa.A;f.uk=.45}
    if(t===14){const x0=f.x,x1=clampX(o.x+f.s*70),reach=(o.x-x0)*f.s>-10&&(x1-o.x)*f.s>=0;
      ufx.push(streak(x0,x1,f.y-82,f.col));f.x=x1;f.upose=[.4,36,20,.5,...LL];f.uk=1;
      if(reach&&skillHit(f,o,10,o.x,o.y-90,7,x0)==='deflect'){set(f,'recoil');f.dur=26}
      else if(reach)slashFx(o.x,o.y-90,-.6*f.s,f.col)}
    return t>=34}},
  skill2:{name:'สามก้าวสนธยา',lead:14,want:d=>d<320?.35:0,run(f,o,t){ // three dashes back and forth through the foe
    if(t===1){f.upose=ATK.kesa.A;f.uk=.5}
    if(t===14||t===32||t===50){const x0=f.x,side=o.x>f.x?1:-1,x1=clampX(o.x+side*80);
      ufx.push(streak(x0,x1,f.y-82,f.col));f.x=x1;f.s=side;f.upose=[.4,36,20,.5,...LL];f.uk=1;
      const r=skillHit(f,o,8,o.x,o.y-90,4,x0);if(r==='hit')slashFx(o.x,o.y-90,(t===32?.6:-.6),f.col);if(r==='deflect'){set(f,'recoil');f.dur=26;return false}}
    if(t===22||t===40){f.s=o.x>f.x?1:-1;f.upose=ATK.kesa.A;f.uk=.6}
    return t>=66}},
  ult(f,o,e){ // ชาดอัสดง: lunge straight through the target, delayed cuts bloom after
    if(e===0){set(f,'ult');f.upose=ATK.kesa.A;f.uk=.4}
    if(e===16){const x0=f.x,x1=clampX(o.x+f.s*120);ufx.push(streak(x0,x1,f.y-82,f.col));f.x=x1;f.upose=[.4,36,20,.5,...LL];f.uk=1;sparks(o.x,o.y-90,24,8);G.shake=10;G.hitstop=8}
    if(e===44)cut(f,o,-.85,8);if(e===51)cut(f,o,.85,8);if(e===58)cut(f,o,.05,8);
    if(e===72){cut(f,o,-1.4,12,1)}
    if(e===74){f.upose=IAI;f.uk=.15}
    return e>=110;
  },
});
