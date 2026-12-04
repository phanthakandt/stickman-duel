/* ศึกสติ๊กแมน · เทวาพิพากษ์ (holy) — สายเทวะศักดิ์สิทธิ์: พลีเลือดแลกพร ดาบยักษ์แห่งแสง พันธสัญญาที่เก็บทุกบาดแผล */
/* ---------- holy (เทวาพิพากษ์): a vow paid in his own blood, a giant blade of light, and a covenant that holds every wound and every blessing for later ---------- */
const HOLY_REGEN_T=300,HOLY_TICK=20,HOLY_SAC=8,HOLY_HEAL=32,HOLY_RES=.3,HOLY_RES_T=300,GIANT_D=17,COV_T=360,COV_HEAL_X=2;
// the halo, the covenant's hexagon and the giant blade of light as pictures drawn once (IMG, stamped with drawImage in
// their own layer): each redrew a shadowBlur glow every frame, and the halo is on him all match long.
function holyTex(kind,col){const g=(kind==='halo'?16:kind==='hex'?14:30)*.7,m=g*2.2;
  if(kind==='halo')return IMG.get('holy|halo|'+col,30+2*m,9+2*m,(c,S)=>{c.globalCompositeOperation='lighter';c.shadowColor=col.split('|')[1]||col;c.shadowBlur=g*S;
    c.strokeStyle=col.split('|')[0];c.lineWidth=3;c.beginPath();c.ellipse(0,0,15,4.5,0,0,7);c.stroke()});
  if(kind==='hex')return IMG.get('holy|hex|'+col,172+2*m,172+2*m,(c,S)=>{c.shadowColor=col;c.shadowBlur=g*S;c.strokeStyle=col;c.lineWidth=2.5;
    c.beginPath();for(let k=0;k<6;k++){const an=k*1.047;c.lineTo(Math.cos(an)*86,Math.sin(an)*86)}c.closePath();c.stroke()});
  return IMG.get('holy|blade|'+col,88+2*m,GIANT_L+39+2*m,(c,S)=>{c.translate(0,-(GIANT_L-39)/2); // the blade's own frame: pommel at -39, tip at L
    c.globalCompositeOperation='lighter';c.shadowColor=col;c.shadowBlur=g*S;const L=GIANT_L;
    const gr=c.createLinearGradient(0,0,0,L);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,col);gr.addColorStop(1,col+'66');c.fillStyle=gr;
    c.beginPath();c.moveTo(-16,30);c.lineTo(16,30);c.lineTo(10,L-30);c.lineTo(0,L);c.lineTo(-10,L-30);c.closePath();c.fill();
    c.fillStyle='#fff';c.fillRect(-44,18,88,12);c.fillRect(-6,-26,12,44);c.beginPath();c.arc(0,-30,9,0,7);c.fill();c.shadowBlur=0;
    c.globalAlpha=.8;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,40);c.lineTo(0,L-20);c.stroke()});
}
const GIANT_L=330;
function holyAura(f){ // a pale-gold shell while magic is warded off at 70%
  return{t:0,upd(){this.t++;if(!(f.holyRes>0)||f.st==='ko')this.dead=1},draw(){},top(){if(f.banished>0||f.vanish>0)return;const a=Math.min(1,this.t/10,f.holyRes/20),cy=f.y-80;
    ctx.save();ctx.globalAlpha=a*.5;const g=ctx.createRadialGradient(f.x,cy,10,f.x,cy,78);g.addColorStop(0,f.col+'00');g.addColorStop(.75,f.col+'22');g.addColorStop(1,f.col+'88');ctx.fillStyle=g;
    ctx.beginPath();ctx.ellipse(f.x,cy,58,92,0,0,7);ctx.fill();ctx.globalAlpha=a*.8;ctx.strokeStyle=f.col;ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.lineDashOffset=-G.f*.6;ctx.stroke();ctx.setLineDash([]);
    for(let k=0;k<4;k++){const an=G.f*.04+k*1.57;ctx.fillStyle='#fff';ctx.globalAlpha=a*.9;ctx.beginPath();ctx.arc(f.x+Math.cos(an)*58,cy+Math.sin(an)*92,2.2,0,7);ctx.fill()}ctx.restore()}}}
function covBarrier(f){ // the covenant: a hexagonal ward of runes; what strikes it, and what heals him, sinks into it and waits
  return{t:0,upd(){this.t++;if(!(f.covenant>0)||f.st==='ko')this.dead=1},draw(){},top(){if(f.banished>0||f.vanish>0)return;const a=Math.min(1,this.t/12),cx=f.x,cy=f.y-82,r=86+Math.sin(G.f*.07)*3;
    ctx.save();ctx.globalAlpha=a*.22;ctx.fillStyle=f.col;ctx.beginPath();for(let k=0;k<6;k++){const an=k*1.047+G.f*.01;ctx.lineTo(cx+Math.cos(an)*r*.8,cy+Math.sin(an)*r)}ctx.closePath();ctx.fill();
    if(IMG_ON){const th=G.f*.01,q=r/86;ctx.restore();ctx.save(); // the hexagon spins, then is squeezed to 80% wide, as before
      IMG.putM(holyTex('hex',f.col),.8*q*Math.cos(th),q*Math.sin(th),-.8*q*Math.sin(th),q*Math.cos(th),cx,cy,a*.9)}
    else{ctx.globalAlpha=a*.9;ctx.strokeStyle=f.col;ctx.lineWidth=2.5;ctx.shadowColor=f.col;ctx.shadowBlur=14;ctx.stroke();ctx.shadowBlur=0}
    ctx.font='600 13px Kanit, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const runes='ᚠᚢᚦᚨᚱᚲᚷᚹ';
    for(let k=0;k<8;k++){const an=-G.f*.02+k*.785;ctx.fillStyle=k%2?'#ffffff':f.col;ctx.globalAlpha=a*.75;ctx.fillText(runes[k],cx+Math.cos(an)*r*.62,cy+Math.sin(an)*r*.78)}
    const secs=Math.ceil(f.covenant/60),y=f.y-200;ctx.globalAlpha=a;ctx.font='700 15px Kanit, sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#120a07';
    const s1=`เก็บ -${Math.round(f.covDmg)}`,s2=`+${Math.round(f.covHeal)}×${COV_HEAL_X}`,s3=`${secs}`;
    ctx.strokeText(s1,cx-34,y);ctx.fillStyle='#ff7b6b';ctx.fillText(s1,cx-34,y);ctx.strokeText(s2,cx+36,y);ctx.fillStyle='#8dffa8';ctx.fillText(s2,cx+36,y);
    ctx.font='700 13px Kanit, sans-serif';ctx.strokeText(s3,cx,y-20);ctx.fillStyle=f.col;ctx.fillText(s3,cx,y-20);ctx.restore()}}}
function holySacrifice(f){const d=Math.min(HOLY_SAC,Math.max(0,(f.hp-1)*HPM));fxs.push({ty:'bolt',x:f.x,y0:-120,y1:GY,col:f.col,t:0,life:20,w:1.6});G.white=Math.max(G.white,.3);sfx('holyhit');
  if(f.covenant>0){f.covDmg+=d;covTick(f)}else{f.hp-=d/HPM;f.fl=2}pop(f.x,f.y-160,'-'+Math.round(d),'#ff7b6b')}
function holyBless(f){ // a stream of healing that stacks with any already flowing; one begun inside the covenant belongs to it in full
  f.regens=(f.regens||[]).concat([{left:HOLY_HEAL,cov:f.covenant>0}]);f.holyRes=HOLY_RES_T;props.push(holyAura(f));sfx('holyheal');
  pop(f.x,f.y-180,'ฟื้นเลือดต่อเนื่อง · กันเวท 70%','#8dffa8',1);
  for(let i=0;i<26;i++){const an=R(0,6.28),v=R(1,4);parts.push({x:f.x+Math.cos(an)*20,y:f.y-80+Math.sin(an)*40,vx:Math.cos(an)*v*.5,vy:-R(1,3),life:RI(24,40),col:Math.random()<.5?'#fff':f.col,r:R(2,3.5),fl:1})}}
function covTick(o,x,y){fxs.push({ty:'ring',x:x??o.x,y:y??o.y-90,col:o.col,t:0,life:14});sparks(x??o.x,y??o.y-90,6,4)}
function covRelease(f){ // the covenant ends: the healing comes back doubled, the damage comes back exactly as it was
  if(f.regens){f.regens.forEach(r=>{if(r.cov){f.covHeal+=r.left;r.left=0}});f.regens=f.regens.filter(r=>r.left>.01)} // a blessing begun inside the covenant is owed in full
  const foe=foeOf(f),H=f.covHeal*COV_HEAL_X,D=f.covDmg;f.covHeal=f.covDmg=0;sfx('covrelease');G.white=Math.max(G.white,.5);G.shake=Math.max(G.shake,8);
  for(let i=0;i<24;i++){const an=R(0,6.28),v=R(2,7);parts.push({x:f.x+Math.cos(an)*60,y:f.y-82+Math.sin(an)*80,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:RI(20,34),col:Math.random()<.5?'#fff':f.col,r:R(2,4),fl:1})}
  if(H>0){healHp(f,H);pop(f.x+24,f.y-170,'+'+Math.round(H),'#8dffa8',2)}
  if(D>0){f.hp=Math.max(0,f.hp-D/HPM);pop(f.x-24,f.y-150,'-'+Math.round(D),'#ff7b6b',2);f.fl=3}
  f.gh=Math.max(f.gh||0,f.hp);if(f.hp<=0&&f.st!=='ko'&&foe)ko(foe,f)}
function giantSword(f,o){ // a blade of light five times his height swings down from behind him
  const px=f.x-f.s*20,py=f.y-60,L=GIANT_L;let a0=-2.5,a=a0,hit=0;
  return{t:0,upd(){this.t++;const u=Math.min(1,Math.max(0,(this.t-6)/12));a=a0+(.35-a0)*(1-Math.pow(1-u,3));
      if(this.t===8)sfx('giant');
      if(!hit&&this.t===14){hit=1;G.shake=Math.max(G.shake,10);const reach=(o.x-px)*f.s;if(reach>-30&&reach<L+40&&!hiddenFx(o)){const r=skillHit(f,o,GIANT_D,o.x,o.y-90,10,px);if(r==='hit'){flashFx(o.x,o.y-90,110);slashFx(o.x,o.y-90,-.6*f.s,f.col)}}
        sparks(px+f.s*Math.sin(.35)*L,py+Math.cos(.35)*L*.2+40,30,8);dust(px+f.s*L*.8)}
      if(this.t>40)this.dead=1},
    draw(){const fade=this.t<6?this.t/6:this.t>28?Math.max(0,1-(this.t-28)/12):1;
      if(IMG_ON){const co=Math.cos(a),si=Math.sin(a),s=f.s,cy=(L-39)/2; // translate(px,py) · scale(s,1) · rotate(a), picture centred at (0,cy)
        IMG.putM(holyTex('blade',f.col),s*co,si,-s*si,co,px-s*si*cy,py+co*cy,fade,true)}
      else{ctx.save();ctx.translate(px,py);ctx.scale(f.s,1);ctx.rotate(a);ctx.globalAlpha=fade;
      ctx.globalCompositeOperation='lighter';ctx.shadowColor=f.col;ctx.shadowBlur=30;
      const g=ctx.createLinearGradient(0,0,0,L);g.addColorStop(0,'#ffffff');g.addColorStop(.5,f.col);g.addColorStop(1,f.col+'66');ctx.fillStyle=g;
      ctx.beginPath();ctx.moveTo(-16,30);ctx.lineTo(16,30);ctx.lineTo(10,L-30);ctx.lineTo(0,L);ctx.lineTo(-10,L-30);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(-44,18,88,12);ctx.fillRect(-6,-26,12,44);ctx.beginPath();ctx.arc(0,-30,9,0,7);ctx.fill();ctx.shadowBlur=0;
      ctx.globalAlpha=fade*.8;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,40);ctx.lineTo(0,L-20);ctx.stroke();ctx.restore()}
      if(this.t>=8&&this.t<=20){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35*(1-(this.t-8)/12);ctx.strokeStyle=f.col;ctx.lineWidth=26;ctx.beginPath();
        const s0=f.s>0?-Math.PI/2-a0:-Math.PI/2+a0;ctx.arc(px,py,L*.85,f.s>0?Math.PI/2-a:Math.PI/2+a,f.s>0?Math.PI/2-a0:Math.PI/2+a0,f.s>0);ctx.stroke();ctx.restore()}}}}
defineFighter({id:20,key:'holy',
  name:'เทวาพิพากษ์',stance:'seiken',alt:['#a8c8ff','#2a4a80'],col:'#ffe7a3',dark:'#7a5c18',acc:'halo',style:'สายเทวะศักดิ์สิทธิ์',desc:'พลีเลือดแลกพร ดาบยักษ์แห่งแสง พันธสัญญาที่เก็บทุกบาดแผล',agg:.62,pb:.38,agi:.18,jumpy:.1,spd:2.7,pow:1,
  pose:[.02,12,-22,3.14,.55,.1,-.4,-.6],
  drawAcc:{head(D){const {f,s,hip,neck,head,hx,hy,wv,rim,body,flash,shape}=D;
    {ctx.save();const hy2=hy-26+Math.sin(G.f*.06)*2; // a ring of light floating over his head, with faint rays
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle=flash?'#fff':f.col;
    if(IMG_ON){IMG.put(holyTex('halo',(flash?'#fff':f.col)+'|'+f.col),hx-s*1,hy2,0,1,true);ctx.lineWidth=3}
    else{ctx.shadowColor=f.col;ctx.shadowBlur=16;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(hx-s*1,hy2,15,4.5,0,0,7);ctx.stroke()}
    ctx.shadowBlur=0;ctx.globalAlpha=.35+.15*Math.sin(G.f*.1);ctx.lineWidth=1.5;for(let k=0;k<5;k++){const an=-1.05+k*.52;ctx.beginPath();ctx.moveTo(hx+Math.sin(an)*18,hy2-Math.cos(an)*6);ctx.lineTo(hx+Math.sin(an)*28,hy2-Math.cos(an)*14);ctx.stroke()}ctx.restore()}}},
  icon:'<ellipse cx="12" cy="4" rx="6" ry="2"/><path d="M12 8v14M7 12h10"/>',
  sktxt:[['พรโลหิตเทวา','คุกเข่าให้แสงศักดิ์สิทธิ์ทะลวงร่าง เสียเลือดตัวเองทีเดียวก่อน แล้วแสงจะค่อยๆ ฟื้นเลือดต่อเนื่องราว 5 วินาที รวมแล้วมากกว่าที่เสียไปหลายเท่า พร้อมเกราะแสงที่ลดดาเมจจากเวทลง 70% ตลอดช่วงนั้น'],['ดาบเทวะพิพากษ์','ชูดาบขึ้นฟ้า ดาบยักษ์แห่งแสงสูงกว่าตัวห้าเท่าปรากฏด้านหลังแล้วฟันลงมาใส่ศัตรูข้างหน้า'],['คำลวงแห่งพันธสัญญา','สร้างเกราะหกเหลี่ยมแห่งพันธสัญญา 6 วินาที ทุกดาเมจที่โดนและทุกฮีลที่ได้จะถูกเก็บไว้ในอีกมิติ เลือดจึงไม่ลดไม่เพิ่ม เปิดท่ามาพร้อมพรโลหิตเทวา 1 ครั้งในตัว และถ้าใช้สกิล 1 ซ้ำระหว่างนั้น ฮีลจะถูกนับเข้าพันธสัญญาเต็มก้อน เมื่อหมดเวลา ทุกอย่างกลับคืนมา ฮีลคูณ 2 ส่วนดาเมจคืนมาเท่าเดิม']],
  skill:{name:'พรโลหิตเทวา',lead:99,eager:1,want:(d,f)=>f.covenant>0?.9:f.holyRes>0?0:(f.hp<70?.5:.12),run(f,o,t){ // kneels and lets a shaft of light run him through, then the light heals far more than it took and wards off magic
    if(t===1){f.upose=[.25,10,14,.1,1.35,.05,-.35,-1.5];f.uk=.4;sfx('holychoir')}
    if(t===10)holySacrifice(f);
    if(t===30)holyBless(f); // the light then heals him a little at a time, far more than it took
    if(t===36){f.upose=ST.seiken;f.uk=.3}
    return t>=44}},
  skill2:{name:'ดาบเทวะพิพากษ์',lead:16,want:d=>d<340?.4:.1,run(f,o,t){ // raises his sword and a giant blade of light swings down from the sky behind him
    if(t===1){f.upose=RAISE;f.uk=.4;sfx('cast',1)}
    if(t===6)ufx.push(giantSword(f,o));
    if(t===18){f.upose=ATK.men.B;f.uk=.8}
    if(t===34){f.upose=ST.seiken;f.uk=.3}
    return t>=44}},
  ult(f,o,e){ // เทวาพิพากษ์: คำลวงแห่งพันธสัญญา. For six seconds every wound and every healing is held in another plane; then the heals return doubled and the wounds return as they were
    if(e===0){set(f,'ult');f.upose=[.0,8,-30,3.14,.55,.1,-.4,-.6];f.uk=.35;sfx('holychoir')}
    if(e===24){f.covenant=COV_T;f.covDmg=0;f.covHeal=0;props.push(covBarrier(f));sfx('covrelease');G.white=.7;G.shake=8;flashFx(f.x,f.y-90,180);
      fxs.push({ty:'ring',x:f.x,y:GY,col:f.col,t:0,life:40,big:1});pop(f.x,f.y-215,'ทุกบาดแผลและพรจะกลับมา',f.col,1)}
    if(e===30)holySacrifice(f);
    if(e===38)holyBless(f); // the covenant comes with one blessing already inside it
    if(e===40){f.upose=ST.seiken;f.uk=.3}
    return e>=56;
  },
  sfx:{
    holyhit(){const t=AC.currentTime;thump(t,70,.4,.8);[1046,1568].forEach((fr,k)=>tone(t+k*.02,'sine',fr,fr*.99,1.2,.08,SFXG,1,.003));nz(t,{type:'highpass',f:[[0,4000]],d:.25,peak:.3,rev:1})},
    holyheal(){const t=AC.currentTime;[523,659,784,1047,1319].forEach((fr,k)=>tone(t+k*.07,'sine',fr,fr,1.1,.07,SFXG,1,.01));nz(t,{type:'bandpass',f:[[0,5000],[.8,9000]],q:2,a:.1,d:.7,peak:.12,rev:1})},
    holychoir(){const t=AC.currentTime;[262,330,392,523].forEach((fr,k)=>{tone(t,'sine',fr,fr,1.8,.05,SFXG,1,.5);tone(t,'triangle',fr*1.003,fr*1.003,1.8,.02,SFXG,1,.6)})},
    giant(){const t=AC.currentTime;nz(t,{type:'lowpass',f:[[0,200],[.25,1400],[.5,200]],q:.8,a:.15,d:.35,peak:.8,rev:1});tone(t+.2,'sine',880,870,1.4,.07,SFXG,1,.005);tone(t+.2,'sine',1320,1310,1.2,.05,SFXG,1,.005);thump(t+.22,55,.5,.9)},
    covrelease(){const t=AC.currentTime;for(let k=0;k<5;k++)nz(t+k*.03,{type:'highpass',f:[[0,R(3000,7000)]],d:.12,peak:.35,rev:1});[784,988,1175,1568].forEach((fr,k)=>tone(t+k*.05,'sine',fr,fr,1.4,.06,SFXG,1,.005))},
  },
  state:{regens:[],regenAcc:0,holyRes:0,covenant:0,covDmg:0,covHeal:0},
  hooks:{
    tick:[[600,f=>{
  if(f.regens&&f.regens.length&&G.f%HOLY_TICK===0&&f.st!=='ko'){let h=0;f.regens.forEach(r=>{const a=Math.min(r.left,HOLY_HEAL*HOLY_TICK/HOLY_REGEN_T);r.left-=a;h+=a});f.regens=f.regens.filter(r=>r.left>.01);
    healHp(f,h);f.gh=Math.max(f.gh||0,f.hp);f.regenAcc=(f.regenAcc||0)+h;
    for(let i=0;i<4;i++)parts.push({x:f.x+R(-16,16),y:f.y-R(20,120),vx:R(-.3,.3),vy:-R(.6,1.4),life:RI(18,28),col:Math.random()<.5?'#8dffa8':f.col,r:R(1.5,2.5),fl:1});
    if(f.regenAcc>=4.5||!f.regens.length){pop(f.x+R(-12,12),f.y-150,(f.covenant>0?'เก็บ +':'+')+Math.round(f.regenAcc),'#8dffa8');f.regenAcc=0}}}],[900,f=>{if(f.holyRes>0)f.holyRes--;if(f.covenant>0&&--f.covenant===0)covRelease(f)}]],
    hurt:[200,(o,d,m)=>{if(!m&&o.holyRes>0)d*=HOLY_RES;if(o.covenant>0){o.covDmg+=d;if(d>0)covTick(o);return null}return d}], // the covenant keeps the wound for later
    heal:[100,(o,h)=>{if(o.covenant>0){o.covHeal+=h;return null}return h}],
    resist:[100,(o,d,x,y)=>{if(o.holyRes>0&&!o.clone){d=Math.max(1,Math.round(d*HOLY_RES));fxs.push({ty:'ring',x,y,col:o.col,t:0,life:16});return d}}], // the ward
    buffed:f=>f.holyRes>0||f.covenant>0,
  },
});
