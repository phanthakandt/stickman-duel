/* ศึกสติ๊กแมน · วัชระไร้เวท (pure) — สายดาบบริสุทธิ์: ใช้เวทไม่ได้เลย แต่ฝีมือดาบสุดทุกด้าน กายต้านเวท */
/* ---------- วัชระไร้เวท: a sword master's own forms. Each is a run of key poses, so the blade can spin through whole turns,
   go behind his back, or cut several times in one breath. Keys: [frame, pose]; hits: [from, to, damage, reach, knockback, heavy, weight] ---------- */
const MST_DMG=.56;
const MST={
  m_twirl:{name:'ดาบหมุนวงจันทร์',end:46,k:.75, // the blade wheels twice in his fingers, nicking as it turns, then snaps straight into a thrust
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[8,[.1,26,4,-.78+Math.PI,...LB]],[14,[.12,30,0,-.78+TAU,...LB]],[20,[.12,30,-4,-.78+TAU+Math.PI,...LB]],[25,[.1,22,0,1.57+2*TAU,...LB]],[29,[.42,48,6,1.57+2*TAU,...LL]],[38,[.42,48,6,1.57+2*TAU,...LL]]],
    hits:[[9,12,[3,4],122,2,0,.5],[17,20,[3,4],122,2,0,.5],[27,31,[7,9],168,6,1,1]],lunge:[[26,8]]},
  m_back:{name:'ดาบเงาหลัง',end:42,k:.7, // turns half away, the sword lying down his spine, then whips it over his head without looking
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[9,[-.28,-14,8,-1.7,.55,.1,-.4,-.6]],[13,[-.2,-6,-30,-2.9,.6,.1,-.45,-.6]],[17,[.45,36,14,.55-TAU,...LL]],[30,[.45,36,14,.55-TAU,...LL]]],
    hits:[[14,18,[10,12],142,8,1,1.3]],lunge:[[13,6]]},
  m_teep:{name:'ถีบยอดหน้า',end:34,k:.92, // a snap kick: the knee flies up, the leg splits straight up into the foe's face, blade trailing behind for balance, then he follows in with a rising cut
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[3,[-.25,-4,10,-1.7,2.05,.7,-.08,-.15]],[6,[-.55,-14,4,-2.1,2.5,2.55,-.05,-.1]],[10,[-.55,-14,4,-2.1,2.5,2.55,-.05,-.1]],[13,[-.2,-2,10,-1.7,1.9,.6,-.1,-.2]],[16,[.3,24,16,-.6,...LL]],[20,[.4,44,-10,2.3,...LL]],[28,[.4,44,-10,2.3,...LL]]],
    hits:[[5,9,[4,5],120,12,1,1,{blunt:'kick',hy:140}],[18,21,[6,8],150,4,1,1.1]],lunge:[[3,5],[15,10]],
    fx(f,t){if(t===5){sfx('dash');for(let i=0;i<8;i++){const u=i/8;parts.push({x:f.x+f.s*(10+u*40),y:f.y-50-u*70,vx:f.s*R(2,4),vy:-R(1,3),life:RI(8,14),col:'#fff',r:R(1.5,2.5),fl:1})}}
      if(t===6){G.shake=Math.max(G.shake,3);fxs.push({ty:'arc',x:f.x+f.s*8,y:f.y-70,s:f.s,a0:.6,a1:2.6,r:62,col:'#ffffff',sf:3,aw:.8,t:0,life:10})}}},
  m_head:{name:'โขกหัวทลายฟ้า',end:46,k:.8, // steps inside the sword's reach, rears back and drives his forehead plate into the foe's face, then a rising cut while they reel
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[5,[-.3,4,16,-.9,.7,.15,-.45,-.7]],[9,[-.35,0,18,-.9,.75,.2,-.5,-.75]],[12,[.95,10,24,-.6,.8,.25,-.55,-.8]],[17,[.6,10,22,-.7,.7,.2,-.5,-.7]],[22,[.2,16,26,-1.3,...LB]],[27,[.3,40,-24,2.6,...LL]],[36,[.3,40,-24,2.6,...LL]]],
    hits:[[11,14,[6,7],82,3,0,1,{blunt:'head',hy:150,daze:18}],[25,29,[9,11],140,8,1,1.2]],lunge:[[4,7],[23,5]],fx(f,t){if(t===12)G.shake=Math.max(G.shake,4)}},
  m_pommel:{name:'ด้ามพิฆาต',end:44,k:.8, // the reversed grip turns the pommel into a fist: a jab with the hilt, then the blade comes over the top
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[5,[.05,0,-6,-1.57,...LB]],[9,[.3,46,-14,-1.57,...LL]],[13,[.25,40,-12,-1.57,...LL]],[17,[.1,10,-30,-3.1,...LB]],[21,[.45,40,10,-4.45,...LL]],[30,[.45,40,10,-4.45,...LL]]],
    hits:[[8,11,[4,5],112,3,0,.8,{blunt:'pommel',hy:118,daze:8}],[19,23,[9,11],148,7,1,1.2]],lunge:[[7,5],[18,6]]},
  m_flash:{name:'ดาบแสงวาบ',end:40,k:.8, // sinks low with the blade drawn back, then is suddenly past the gap with the point already in
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[10,[.45,-2,30,-1.7,.95,.2,-.75,-1.1]],[13,[.5,52,4,1.57,1.05,.4,-.7,-.9]],[28,[.5,52,4,1.57,1.05,.4,-.7,-.9]]],
    hits:[[12,16,[10,13],196,7,1,1.2]],lunge:[[11,17]],fx(f,t){if(t===11){ufx.push(afterimages(f,f.x,f.x+f.s*150));sfx('dash')}}},
  m_spin:{name:'วงดาบรอบกาย',end:40,k:.8, // spins right round on one foot, the flat blade drawing a full circle at the waist
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[6,[.2,28,10,1.57,.7,.2,-.4,-.6]],[14,[.25,32,12,1.57,.7,.2,-.4,-.6]],[18,[.3,40,10,1.45,...LL]],[28,[.3,40,10,1.45,...LL]]],
    hits:[[15,19,[8,10],150,9,1,1.1]],flip:[8,14],fx(f,t){if(t===14)fxs.push({ty:'ring',x:f.x,y:f.y-62,col:f.col,t:0,life:20})}},
  m_blink:{name:'พริบตาประหาร',end:46,k:.85,threat:[10,330], // pure leg speed: he sinks, kicks off and is through the foe and out the far side before the cut even shows
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[8,[.55,6,26,-1.9,1.1,.25,-.85,-1.2]],[10,[.6,50,6,1.45,1.15,.45,-.8,-1]],[16,[.6,50,6,1.45,1.15,.45,-.8,-1]],[22,[.35,46,14,1.2,.9,.3,-.6,-.8]],[34,[.2,30,18,.9,...LB]]],
    hits:[],fx(f,t){const o=foeOf(f);
      if(t===4){sfx('cast');for(let i=0;i<10;i++)parts.push({x:f.x-f.s*R(0,20),y:f.y-R(0,6),vx:-f.s*R(1,4),vy:-R(.5,2),life:RI(14,24),col:'#c9b38a',r:R(2,4)})}
      if(t===9){f.ifr=6;f.dashing=1;f.bx0=f.x;f.bx1=clampX(o.x+f.s*120);f.bpass=0;sfx('dash');G.shake=Math.max(G.shake,6);dust(f.x);
        ufx.push(streak(f.x,f.bx1,f.y-70,f.col));ufx.push(afterimages(f,f.x,f.bx1))}
      if(t>=9&&t<=12){const u=(t-8)/4,x=f.bx0+(f.bx1-f.bx0)*u;
        if(!f.bpass&&(o.x-f.x)*f.s>0&&(x-o.x)*f.s>=0){f.bpass=1;f.hit=false; // the blade goes in as he passes: still a sword cut, so a guard or a jump can meet it
          strike(f,o,{rg:260,dmg:[BLINK_DMG[0]*MST_DMG,BLINK_DMG[1]*MST_DMG],kb:3,hv:1,aw:1.2,B:[0,0,0,.5]});f.bhit=o.st==='hurt'}
        f.x=x;f.vx=0}
      if(t===13){f.dashing=0;dust(f.x);f.vx=f.s*2}
      if(t===20&&f.bhit&&!(o.vanish>0)&&!(o.banished>0)){sfx('sting');flashFx(o.x,o.y-90,90);slashFx(o.x,o.y-90,-.5,'#fff');slashFx(o.x,o.y-90,-.5,f.col);sparks(o.x,o.y-90,18,6)} // and only now does the cut show
      if(t===30)f.s=o.x>f.x?1:-1}},
  m_chase:{name:'',end:30,k:.9, // ถึงไหนถึงกัน: the foe dashes or blinks away and he is already on their heels, cutting as he lands
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[2,[.55,6,26,-1.9,1.1,.25,-.85,-1.2]],[4,[.6,50,6,1.45,1.15,.45,-.8,-1]],[10,[.6,50,6,1.45,1.15,.45,-.8,-1]],[13,[.35,40,-20,2.6,...LL]],[22,[.35,40,-20,2.6,...LL]]],
    hits:[[11,14,[8,10],150,6,1,1.1]],
    fx(f,t){const o=foeOf(f);if(t===1){f.carr=0;sfx('dash');dust(f.x);G.shake=Math.max(G.shake,4)}
      if(t>=2&&t<=10&&!f.carr){f.s=o.x>f.x?1:-1;const d=(o.x-f.s*80)-f.x,st=Math.sign(d)*Math.min(Math.abs(d),34),x0=f.x;f.x=clampX(f.x+st);f.vx=0;f.dashing=1;
        ufx.push(streak(x0,f.x,f.y-70,f.col));for(let i=0;i<3;i++)parts.push({x:x0+(f.x-x0)*Math.random(),y:f.y-R(20,130),vx:-f.s*R(1,3),vy:0,life:RI(8,14),col:'#fff',r:R(1,2),fl:1});
        if(Math.abs(d)<=34){f.carr=1;f.dashing=0}}
      if(t===11){f.dashing=0;f.s=o.x>f.x?1:-1}}},
  m_spellcut:{end:22,k:.95, // ฟันเวทขาด: a short, very fast rising cut into whatever spell is coming; it never touches the foe (reach -20)
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[3,[.3,40,-20,-2.2,.8,.2,-.5,-.8]],[8,[.42,52,8,1.2,.95,.25,-.7,-1]],[18,[.2,30,14,.6,.6,.1,-.45,-.7]]],
    hits:[[3,8,[0,0],-20,0,0,1.3]]},
  m_flourish:{end:34,k:.6, // nothing to cut: he just spins the sword idly in one hand
    keys:[[0,[.04,14,12,-.78,.45,.05,-.3,-.5]],[10,[.04,18,14,-.78+Math.PI,.45,.05,-.3,-.5]],[20,[.04,18,14,-.78+TAU,.45,.05,-.3,-.5]],[28,[.04,14,24,-.78+TAU,.45,.05,-.3,-.5]]],hits:[]},
};
const BLINK_DMG=[14,17];
for(const k in MST)MST[k].dk=MST_DMG;
MST.m_blink.keepDash=t=>t>=9&&t<=12;MST.m_chase.keepDash=t=>t<=10; // still mid-dash after the move ends its own dash state
function pureChase(f){ // ถึงไหนถึงกัน: if the foe dashes or blinks, วัชระไร้เวท goes right after them
  const o=foeOf(f),px=f.ox;f.ox=o.x;if(px==null)return;if(f.chaseCd>0){f.chaseCd--;return}
  if(G.ult||G.phase!=='fight'||!['idle','walk','block'].includes(f.st)||f.y<GY||f.frozen>0||f.banished>0||hiddenFx(o)||o.st==='hurt'||o.st==='recoil')return;
  if(!(o.dashing||Math.abs(o.x-px)>=14)||Math.abs(o.x-f.x)<95)return;
  set(f,'m_chase');f.mh=-1;f.chaseCd=CHASE_CD;pop(f.x,f.y-172,'ถึงไหนถึงกัน!',f.col,1)}
const CHASE_CD=150;
const PURE_RES=.5,PURE_HP=.87,PURE_CUT=.4,PURE_CUT_CD=80,PURE_CUT_WIN=24; // ฟันเวทขาด (ผู้ใช้ 12 ธ.ค.): a 40% chance to cut an incoming spell apart, then 24 frames in which the rest of it is cut too, and 80 frames before the next
//  // a body with no magic in it: half damage from magic, but only 87% of the usual life
defineFighter({id:18,key:'pure',
  name:'วัชระไร้เวท',stance:'muso',alt:['#7fa8d8','#2c4a70'],col:'#b5a55a',dark:'#4f4520',acc:'hachigane',style:'สายดาบบริสุทธิ์',desc:'ใช้เวทไม่ได้เลย แต่ฝีมือดาบสุดทุกด้าน กายต้านเวท',agg:.82,pb:.52,agi:.3,jumpy:.2,spd:3.2,pow:1.22,
  pose:[.04,14,12,-.78,.45,.05,-.3,-.5], // relaxed and upright, sword held reversed: the pommel toward the foe, the blade trailing down behind him
  magic:false, // no skills, no ultimate, no mana bar; nobody can borrow from him
  hudLabel:'ไร้เวท · ต้านเวท 50%',
  skLabels:['ไร้เวท','ฟันเวทขาด','สุดฝีมือ'],
  skNote:'ความสามารถติดตัว · ทำงานตลอดเวลา',
  trail:11, // the master's blade leaves a longer wake
  forms:MST,
  dodge:{wind:9,form:'m_blink'},
  beforeThink(f){pureChase(f)},
  ai:{
    mid(f,o,d,r,atk){if(d>140&&d<330&&r<.32){atk(d<215&&Math.random()<.5?'m_flash':'m_blink');return true}},
    far(f,o,d,r){if(d>240&&r<.06&&f.st==='idle'){set(f,'m_flourish');f.cd=RI(4,10);return true}},
    attack(f,o,d,r,atk){const P2=[['m_twirl',.17],['m_back',.17],['m_spin',.14],['m_teep',.17],['m_head',.13],['m_pommel',.17],['men',.05]]; // the forms are the point: plain cuts only now and then
    let q=Math.random(),i=0;while(i<P2.length-1&&q>P2[i][1]){q-=P2[i][1];i++}atk(P2[i][0]);return true}},
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.save();ctx.lineCap='round';ctx.strokeStyle='#2a2620';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hx-s*12,hy-6);ctx.quadraticCurveTo(hx-s*26,hy-10+wv,hx-s*36,hy-2+wv*1.6);ctx.stroke();
    ctx.beginPath();ctx.moveTo(hx-s*12,hy-6);ctx.quadraticCurveTo(hx-s*22,hy-2-wv*.6,hx-s*30,hy+8+wv);ctx.stroke();
    const pg=ctx.createLinearGradient(hx,hy-12,hx,hy-2);pg.addColorStop(0,flash?'#fff':'#e8e2cf');pg.addColorStop(1,flash?'#fff':'#8d8670');ctx.fillStyle=pg;ctx.strokeStyle='#2a2620';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(hx-s*9,hy-12);ctx.lineTo(hx+s*13,hy-12);ctx.lineTo(hx+s*14,hy-3);ctx.lineTo(hx-s*9,hy-3);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=f.col;ctx.beginPath();ctx.arc(hx+s*3,hy-7.5,1.8,0,7);ctx.fill();ctx.restore()}}},
  icon:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8M9 16l7-9"/>',
  sktxt:[['ไร้เวท (ติดตัว)','ใช้สกิลและท่าไม้ตายไม่ได้เลยแม้แต่ท่าเดียว ไม่มีแถบมานา สู้ด้วยดาบล้วนๆ ตั้งแต่ต้นจนจบ จันทราสะท้อนก็ยืมอะไรจากเขาไม่ได้ ข้อเสียคือเป็นร่างมนุษย์ธรรมดา พลังชีวิตน้อยกว่าคนอื่นราว 13%'],['กายต้านเวท · ฟันเวทขาด (ติดตัว)','ดาเมจที่ไม่ได้มาจากคมดาบ ทั้งสกิล ท่าไม้ตาย ไฟ พิษ หมอก และแมลง ลดลงเหลือครึ่งเดียว เกิดวงแสงซีดตรงจุดที่โดน และเมื่อสกิลหรือกระสุนเวทพุ่งเข้ามา มีโอกาส 40% ที่เขาจะหันไปฟันจนเวทแตกสลายเป็นเศษเสี้ยว ไม่โดนเลยแม้แต่นิดเดียว (ท่าไม้ตายฟันไม่ได้)'],['สุดยอดฝีมือ (ติดตัว)','ความดุดัน การป้องกัน การหลบหลีก ความเร็ว และพลังโจมตี สูงสุดทุกด้าน ใช้ดาบเหมือนเป็นส่วนหนึ่งของร่างกาย มีกระบวนท่าเฉพาะตัว 8 ท่าที่ผสมดาบเข้ากับร่างกาย: ถีบยอดหน้า (ถีบกระเด็นแล้วตามฟัน) โขกหัวทลายฟ้า (โขกจนมึนแล้วฟันเสย) ด้ามพิฆาต (กระแทกด้วยด้ามแล้วฟันข้ามหัว) ดาบหมุนวงจันทร์ (ควงดาบสองรอบแล้วแทง) ดาบเงาหลัง (สะบัดดาบจากหลังข้ามหัว) ดาบแสงวาบ (พุ่งแทงไกล) วงดาบรอบกาย (หมุนตัวฟัน) และพริบตาประหาร (พุ่งทะลุผ่านศัตรูไปอีกฝั่ง แล้วรอยดาบจึงปรากฏตามหลัง) ยามว่างยังควงดาบเล่นในมือ และถึงไหนถึงกัน: ถ้าศัตรูพุ่งหรือวาร์ปหนี เขาจะพุ่งตามไปติดตัวแล้วฟันทันที']],
  state:{cutWin:0,cutCd:0},
  sfx:{spellcut(){const t=AC.currentTime;nz(t,{type:'highpass',f:[[0,6000],[.12,2500]],q:1,a:.001,d:.14,peak:.5}); // a clean cut, and the spell shattering like glass
      for(let k=0;k<9;k++)tone(t+.03+k*.022,'sine',R(1800,4200),R(900,2000),.18,.05,SFXG,1,.002);thump(t,140,.15,.35)}},
  hooks:{
    evade:(f,o,kind)=>{if(kind!=='skill'||o.ult!=='pure'||o.clone)return; // ฟันเวทขาด: he cuts the spell itself apart
      if(o.cutWin>G.f)return true; // the rest of a spell he has already cut
      if(o.cutCd>G.f||!['idle','walk','block','parry','air'].includes(o.st)||Math.random()>=PURE_CUT)return;
      o.cutWin=G.f+PURE_CUT_WIN;o.cutCd=G.f+PURE_CUT_CD;o.s=Math.sign(f.x-o.x)||o.s;if(o.y>=GY){set(o,'m_spellcut');o.mh=-1}
      const px=o.x+o.s*46,py=o.y-104;slashFx(px,py,-.9,'#fff');slashFx(px,py,-.75,o.col);flashFx(px,py,90);G.hitstop=Math.max(G.hitstop,5);sfx('spellcut');
      for(let i=0;i<26;i++){const a=R(0,TAU),v=R(2,8);parts.push({x:px,y:py,vx:Math.cos(a)*v+o.s*2,vy:Math.sin(a)*v-1,life:RI(14,28),col:i%3?f.col:'#fff',r:R(1.5,3.2),fl:1})} // the spell in shards, in its caster's colour
      pop(o.x,o.y-190,'ฟันเวทขาด!',o.col,2);return true},
    hurt:[100,(o,d,m)=>{if(o.ult==='pure'){if(!m)d*=PURE_RES;d/=PURE_HP}return d}], // a body with no magic in it
    resist:[200,(o,d,x,y)=>{if(o.ult!=='pure'||o.clone)return;d=Math.max(1,Math.round(d*PURE_RES));
  fxs.push({ty:'ring',x,y,col:'#f6eadb',t:0,life:16});if(!(o.resPop>G.f)){o.resPop=G.f+70;pop(o.x,o.y-185,'ต้านเวท',o.col,1)}return d}],
  },
});
