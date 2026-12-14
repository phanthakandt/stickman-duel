/* ศึกสติ๊กแมน · physics: update() ของนักดาบแต่ละเฟรม (เคลื่อนที่ แรงโน้มถ่วง ท่าฟัน สกิล และ tick ของสถานะ) step() ของทั้งสนาม และการเริ่ม/จบยก */
const timeWarp=()=>{for(const h of hooks('timeWarp')){const r=h.fn();if(r)return r}return null}; // {f: the fighter whose time runs fast, div} or null
function update(f,o,think,fast){
  const dg=drag(f),held=dg&&!!(ATK[f.st]||FORMS[f.st])&&G.f%(dg>1?2:4)===0;if(!held)f.t++; // slowed: swings at 3/4 speed, poisoned: at half speed
  if(think){const KF=KITS[f.ult];if(KF.beforeThink)KF.beforeThink(f,o)} // a kit's own reflex before the AI thinks
  if(think)brain(f,o);
  const A=ATK[f.st];
  if(A){
    if(!held&&f.t===A.w){if(A.lunge)f.vx=f.s*A.lunge;arcFx(f,A)}
    if(active(f)&&!f.hit)strike(f,o,A);
    if(ATK[f.st]&&f.t>=A.end)idle(f);
  }
  if(FORMS[f.st])formUpdate(f,o,FORMS[f.st],held);
  switch(f.st){
    case 'skill':if(monoRun(isMirror(f),()=>(f.big?SKILL2:SKILL)[kitOf(f)].run(f,o,f.t)))idle(f);break;
    case 'block':case 'parry':case 'recoil':if(f.t>=f.dur)idle(f);break;
    case 'hurt':if(f.hd&&f.t%3===0)parts.push({x:f.x+R(-20,20),y:f.y-R(20,130),vx:R(-2,2),vy:R(-2,2),life:8,col:Math.random()<.5?'#fff':'#ff8fd0',r:R(1,2),sp:1});
      if(f.t>=(f.hd||16)&&f.y>=GY)idle(f);break;
    case 'walk':{const sl=[1,.75,.55][drag(f)];f.vx=f.wd*f.spd*sl;f.ph+=.2*f.wd*f.s*sl;break}
  }
  f.vy+=.7;f.x+=f.vx;f.y+=f.vy;
  if(f.y>=GY){
    if(f.st==='ko'&&f.vy>4){f.y=GY;f.vy*=-.35;dust(f.x)}
    else{if(f.vy>2)dust(f.x);if(f.st==='air'||f.st==='airslash')idle(f);f.y=GY;f.vy=0}
  }
  if(f.y>=GY&&f.st!=='walk')f.vx*=f.st==='ko'?.9:.8;
  f.x=Math.max(30,Math.min(W-30,f.x));
  if(f.y>=GY&&['idle','walk','block'].includes(f.st)){const tw=o.x>f.x?1:-1;f.s=f.confuse>0&&(G.f+f.id*37)%90<34?-tw:tw} // confused: keeps turning the wrong way
  if(fast)return; // the extra beat of a fighter whose time runs fast: it moves and swings again, but nothing else ticks twice
  if(f.gh>f.hp)f.gh=Math.max(f.hp,f.gh-.5);
  if(G.phase==='fight')f.en=Math.min(100,f.en+.05);
  const pl=parts.length;
  for(const h of hooks('tick'))h.fn(f,o); // burning, poison, buffs and statuses running down: every 'tick' hook, in its fixed order
  if((f.vanish>0||f.banished>0)&&parts.length>pl)parts.length=pl;
  if(f.ultCd>0&&G.phase==='fight'&&!G.ult)f.ultCd--;
}

/* ---------- flow ---------- */
function startRound(){CL=[];F.forEach(resetF);projs=[];ufx=[];props=[];G.ult=null;G.camT=null;G.darkT=0;G.phase='intro';G.pt=0;G.timer=3600;G.winner=null}
function newMatch(){
  F=[mk(0,picks[0]),mk(1,picks[1])];G={f:G.f||0,round:1,phase:'ready',pt:0,timer:3600,hitstop:0,shake:0,slowT:0,msg:null,bet:null,locked:false,gt:!!GT,tn:!!TN,run:!!RUN};
  parts=[];pops=[];startRound();G.phase='ready';G.msg=null;renderCards();betLine();
  if(GT){addLog(`— ด่าน ${GT.idx+1}/${GT.queue.length}: <b style="color:${F[0].col}">${F[0].name}</b> ปะทะ <b style="color:${F[1].col}">${F[1].name}</b> —`);
    setReady(GT.idx?`ด่าน ${GT.idx+1}/${GT.queue.length} · ${F[0].name} ปะทะ ${F[1].name}`:`ตัวเอก ${F[0].name} · ต้องล้มคู่ต่อสู้ ${GT.queue.length} ตัว ชนะ 2 ใน 3 ยก`,'เริ่มสู้!',false)}
  else if(TN)setReady(`${tnLabel()} · ${F[0].name} ปะทะ ${F[1].name}`,'เริ่มสู้!',false);
  else{addLog(`— แมตช์ใหม่: <b style="color:${F[0].col}">${F[0].name}</b> ปะทะ <b style="color:${F[1].col}">${F[1].name}</b> —`);setReady('','เริ่มสู้!',false)}
}
function endRound(){
  if(F.some(f=>f.wins>=need())){
    const w=F.find(f=>f.wins>=need());if(G.gt){gtResult(w);return}if(G.tn){tnResult(w);return}if(G.run){runResult(w);return}
    G.phase='over';G.pt=0;G.msg=null;sfx('gong');G.win={f:w,title:'ผู้ชนะ',sub:`ชนะ ${w.wins} ต่อ ${F.find(f=>f!==w).wins} ยก`};setReady('','สู้ต่อ',true);
    addLog(`<b style="color:${w.col}">${w.name}</b> ชนะแมตช์ ${w.wins}–${F.find(f=>f!==w).wins}`+(G.bet!==null?(F[G.bet]===w?' · คุณทายถูก!':' · คุณทายผิด'):''));
    betLine(w);
  }else{G.round++;startRound()}
}
function step(){
  G.f++;
  for(const f of F)if(f.mods){if(f.mods.mana!==1&&f._en!=null&&f.en>f._en)f.en=Math.min(100,f._en+(f.en-f._en)*f.mods.mana);f._en=f.en} // เส้นทางนักดาบ: mana gained since last frame, scaled by the picks
  if(G.slowT>0)G.slowT--;
  parts.forEach(p=>{if(p.fire){p.vx*=.95;p.vy=p.vy*.95-.07;p.r*=1.025}p.x+=p.vx;p.y+=p.vy;if(p.sp){p.vx*=.95;p.vy=p.vy*.97+.2;if(p.y>GY+6&&p.vy>0){p.y=GY+6;p.vy*=-.35}}else if(!p.fl)p.vy+=.25;p.life--});parts=parts.filter(p=>p.life>0);
  pops.forEach(p=>{p.t++;p.y-=p.big===2?.35:.8});fxs.forEach(e=>e.t++);fxs=fxs.filter(e=>e.t<e.life);pops=pops.filter(p=>p.t<45);
  if(G.msg)G.msg.t++;
  G.shake*=.85;
  if(G.hitstop>0){G.hitstop--;return}
  // slowed time ('timeWarp' hook): the slowed foe (with everything they made) moves one frame in div, the fast fighter moves twice a frame
  const fight0=G.phase==='fight'&&!G.ult,tw=fight0?timeWarp():null,cs=tw?tw.f:null,slowF=cs?foeOf(cs):null,still=!!slowF&&G.f%tw.div!==0;
  F.forEach(f=>f.tslow=f===slowF);
  const own=(f,u0,p0)=>{for(let i=u0;i<ufx.length;i++)if(!ufx[i].own)ufx[i].own=f;for(let i=p0;i<props.length;i++)if(!props[i].own)props[i].own=f};
  props.forEach(u=>{if(still&&u.own===slowF)return;monoRun(u.mono,()=>u.upd())});props=props.filter(u=>!u.dead);
  ufx.forEach(u=>{if(still&&u.own===slowF)return;monoRun(u.mono,()=>u.upd())});ufx=ufx.filter(u=>!u.dead);
  ufx.forEach(u=>{if(typeof u.x==='number'){u._vx=u._px==null?0:u.x-u._px;u._px=u.x}}); // how fast each flying thing moves, so fighters can see it coming
  if(G.ult){const uf=G.ult.f,u0=ufx.length,p0=props.length;runUlt();own(uf,u0,p0)}
  G.pt++;
  const [a,b]=F,fight=G.phase==='fight'&&!G.ult;
  if(G.phase==='intro'){
    if(G.pt===1)msg('ROUND '+G.round,58);
    if(G.pt===60)msg('3',40);
    if(G.pt===105)msg('2',40);
    if(G.pt===150)msg('1',40);
    if(G.pt===195)msg('Duel!',45);
    if(G.pt>=200)G.phase='fight';
  }
  const run=(f,foe)=>{if(still&&f===slowF)return;let u0=ufx.length,p0=props.length;update(f,foe,fight);own(f,u0,p0);
    if(f===cs&&fight&&f.st!=='ko'&&f.st!=='stun'&&!(f.rooted>0)&&!(f.frozen>0)&&!(f.banished>0)){u0=ufx.length;p0=props.length;update(f,pickTarget(f,foeOf(f)),fight,1);own(f,u0,p0)}};
  run(a,pickTarget(a,b));run(b,pickTarget(b,a));
  for(const h of hooks('afterMove'))h.fn(); // after both fighters have moved (a kit can record where its fighter stood)
  CL.forEach(c=>{if(c.gone||still&&c.owner===slowF)return;const foe=c.owner===a?b:a;c.life--;update(c,foe,fight);c.en=0;if(c.life<=0||c.owner.st==='ko'||G.phase==='ko')killClone(c,1)});CL=CL.filter(c=>!c.gone);
  const dx=b.x-a.x;
  if(Math.abs(dx)<34&&a.st!=='ko'&&b.st!=='ko'&&!(a.banished>0)&&!(b.banished>0)&&!(a.vanish>0)&&!(b.vanish>0)&&!a.dashing&&!b.dashing&&Math.abs(a.y-b.y)<60){const push=(34-Math.abs(dx))/2*(Math.sign(dx)||1);a.x-=push;b.x+=push}
  projs.forEach(p=>{
    if(still&&p.o===slowF)return;
    p.x+=p.vx;p.t++;
    if(p.t%2)parts.push({x:p.x,y:p.y+R(-6,6),vx:-p.vx*.1,vy:R(-1,1),life:16,col:p.o.col,r:R(2,4)});
    const o=p.o===a?b:a;
    if(o.st!=='ko'&&Math.abs(o.x-p.x)<30&&Math.abs(o.y-70-p.y)<60){
      p.dead=true;const pw=p.o.pow;
      if((o.st==='block'||o.st==='parry')&&o.s===-Math.sign(p.vx)){if(o.st==='block'&&o.t<=7){healHp(o,5);o.en=Math.min(100,o.en+30);set(o,'parry');o.dur=14;sparks(p.x,p.y,60,10);flashFx(p.x,p.y,90);pop(p.x,p.y-26,'Deflect!',o.col,1);G.hitstop=12}else{hurtHp(o,3);o.vx=Math.sign(p.vx)*5;sparks(p.x,p.y,26,6);pop(p.x,p.y-16,'ปัด','#fff3c2');G.hitstop=5}}
      else{const d=Math.round(14*pw*weak(p.o));hurtHp(o,d);set(o,'hurt');o.vx=Math.sign(p.vx)*8;o.vy=-6;slashFx(p.x,p.y,-.9*Math.sign(p.vx),p.o.col);burst(p.x,p.y,'#fff',18,6);burst(p.x,p.y,p.o.col,16,5);pop(p.x,p.y-14,'-'+d,'#fff');G.hitstop=8;G.shake=11}
      if(o.hp<=0)ko(p.o,o);
    }
    if(p.x<-30||p.x>W+30)p.dead=true;
  });
  projs=projs.filter(p=>!p.dead);
  if(G.phase==='ko'){
    if(G.pt===60&&G.winner&&G.winner.st!=='ko'){set(G.winner,'win')}
    if(G.pt>=200)endRound();
  }
  if(G.phase==='gtnext'){
    if(G.pt===2&&F[0].st!=='ko')set(F[0],'win');
  }
  if(G.phase==='gtend'&&G.pt===2){const w=GT.clear?F[0]:F[1];if(w.st!=='ko')set(w,'win')}
  if((G.phase==='tnnext'||G.phase==='tnend'||G.phase==='runnext'||G.phase==='runend')&&G.pt===2&&G.win.f.st!=='ko')set(G.win.f,'win');
  if(G.phase==='over'){
    if(G.pt===2){const w=F.find(f=>f.wins>=2);if(w.st!=='ko')set(w,'win')}
  }
}
