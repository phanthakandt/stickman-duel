/* ศึกสติ๊กแมน · จันทราสะท้อน (mimic) — สายเงาสะท้อน: ทุกท่าสุ่มยืมมาจากนักดาบคนอื่น */
const pickKit=()=>{const ks=KIT();return ks[Math.floor(Math.random()*ks.length)]};
// the mimic rolls which move it will borrow *before* deciding, then judges the moment exactly like that move's owner would
function mimicKit(f,big){const k=big?'pre2':'pre1';if(!f[k])f[k]=pickKit();return f[k]}
defineFighter({id:10,key:'mimic',
  name:'จันทราสะท้อน',stance:'seigan',alt:['#ffd6f0','#7a4a6a'],col:'#eef0ff',dark:'#5f6280',acc:'mask',style:'สายเงาสะท้อน',desc:'ทุกท่าสุ่มยืมมาจากนักดาบคนอื่น',agg:.66,pb:0.32,agi:.18,jumpy:.12,spd:2.7,pow:1.06,
  pose:[.08,22,-8,2.3,.5,.1,-.35,-.55],
  mirror:true, // borrows other swords' moves (drawn in black and white); its own kit is never borrowed
  kitOf:f=>f.borrow||'dash',
  pickSkill:(f,big)=>mimicKit(f,big),
  castBegin(f,o,big){const k=big?'pre2':'pre1';f.borrow=f[k]||pickKit();f[k]=pickKit();f.borrowPow=(ROSTER.find(r=>r.ult===f.borrow)||f).pow},
  castEnd(f){pop(Math.max(170,Math.min(W-170,f.x)),f.y-205,'ยืมท่า '+nameOfKit(f.borrow),'#d8dcff')},
  ultBegin(f){const ks=KIT();f.borrow=ks[Math.floor(Math.random()*ks.length)]},
  skillPow:f=>f.borrowPow?Math.max(f.pow,f.borrowPow):f.pow,
  ultSub:f=>'ยืมพลังของ '+nameOfKit(f.borrow),
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.save();ctx.translate(hx+s*2,hy);ctx.beginPath();ctx.ellipse(0,0,9.5,12,0,0,7);ctx.fillStyle=flash?'#000':'#e9eaf4';ctx.fill();ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1;ctx.stroke();
    ctx.restore()}}},
  icon:'<path d="M14 3a9 9 0 1 0 7 13a7 7 0 0 1-7-13z"/><path d="M16 8l2 2M18 6l1 1"/>',
  sktxt:[['เงาสะท้อน','สุ่มยืมสกิล 1 ของนักดาบคนอื่นมาใช้ ท่าที่ยืมมาจะเป็นสีขาว-ดำ'],['เงาสะท้อนคู่','สุ่มยืมสกิล 2 ของนักดาบคนอื่นมาใช้ ท่าที่ยืมมาจะเป็นสีขาว-ดำ'],['จันทร์สะท้อนพลัง','สุ่มยืมท่าไม้ตายของนักดาบคนอื่นมาใช้ ท่าที่ยืมมาจะเป็นสีขาว-ดำ']],
});
