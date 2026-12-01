/* ศึกสติ๊กแมน · tournament: โหมดไล่ล้มทุกตัว (gauntlet) และทัวร์นาเมนต์ 8/16 คน พร้อมแผนผังสายการแข่ง */
/* ---------- gauntlet: one hero against every other sword in random order, one round each, until they fall ---------- */
let GT=null;
const need=()=>2; // every match, duel or gauntlet stage, is best of three
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=RI(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
function gtRecords(){try{return JSON.parse(localStorage.getItem('sd-gt')||'{}')}catch(e){return{}}}
function gtSave(n,clear){const r=gtRecords(),k=ROSTER[GT.hero].name,o=r[k]||{best:0,clears:0};o.best=Math.max(o.best,n);if(clear)o.clears++;r[k]=o;try{localStorage.setItem('sd-gt',JSON.stringify(r))}catch(e){}return o}
function gtStart(hero){GT={hero,queue:shuffle(ROSTER.map((_,i)=>i).filter(i=>i!==hero)),idx:0};picks=[hero,GT.queue[0]];document.body.classList.add('gt');newMatch()}
function gtResult(w){
  const n=GT.queue.length,h=F[0],o=F[1];G.pt=0;
  if(w===h){GT.idx++;
    if(GT.idx>=n){G.phase='gtend';GT.clear=true;const rec=gtSave(GT.idx,true);sfx('gong');
      G.msg=null;G.win={f:h,title:'เคลียร์!',sub:`ล้มครบทั้ง ${n} ตัว · เคลียร์มาแล้ว ${rec.clears} ครั้ง`};
      addLog(`🏆 <b style="color:${h.col}">${h.name}</b> เคลียร์โหมดไล่ล้ม! (เคลียร์มาแล้ว ${rec.clears} ครั้ง)`);
      setReady('','เล่นอีกรอบ',true)}
    else{G.phase='gtnext';G.msg=null;sfx('gong');G.win={f:h,title:`ผ่านด่าน ${GT.idx}/${n}`,sub:`ด่านต่อไป: ${ROSTER[GT.queue[GT.idx]].name}`};setReady('','สู้ต่อ',true);
      addLog(`ด่าน ${GT.idx}/${n} — <b style="color:${h.col}">${h.name}</b> ล้ม <b style="color:${o.col}">${o.name}</b> ได้`)}
  }else{G.phase='gtend';const rec=gtSave(GT.idx,false);
    G.msg=null;sfx('gong');G.win={f:o,title:'ผู้ชนะ',sub:`${h.name} ล้มได้ ${GT.idx} จาก ${n} ตัว · สถิติดีสุด ${rec.best}`};
    addLog(`<b style="color:${h.col}">${h.name}</b> แพ้ให้ <b style="color:${o.col}">${o.name}</b> ที่ด่าน ${GT.idx+1} · ล้มได้ ${GT.idx} ตัว (สถิติดีสุด ${rec.best})`);
    setReady('','ลองใหม่',true)}
}
/* ---------- tournament: 8 or 16 swords, a drawn bracket, best of three each, down to one champion ---------- */
let TN=null,TNS=8,TNP=[];try{const v=+localStorage.getItem('sd-tns');if(v===8||v===16)TNS=v}catch(e){}
const tnRoundName=n=>n===2?'รอบชิงชนะเลิศ':n===4?'รอบรองชนะเลิศ':`รอบ ${n} คน`;
function tnFill(){TNP=TNP.filter((v,i,a)=>a.indexOf(v)===i).slice(0,TNS);const rest=shuffle(ROSTER.map((_,i)=>i).filter(i=>!TNP.includes(i)));while(TNP.length<TNS&&rest.length)TNP.push(rest.pop())}
function tnRounds(order){const rs=[],n=order.length;rs.push(Array.from({length:n/2},(_,i)=>({a:order[2*i]??null,b:order[2*i+1]??null,w:null})));
  for(let k=n/4;k>=1;k/=2)rs.push(Array.from({length:k},()=>({a:null,b:null,w:null})));return rs}
function tnStart(){TN={size:TNS,rounds:tnRounds(TNP.slice()),r:0,m:0};const M=TN.rounds[0][0];picks=[M.a,M.b];document.body.classList.add('tn');newMatch();renderBracket()}
const tnCur=()=>TN.rounds[TN.r][TN.m];
const tnLabel=()=>`${tnRoundName(TN.rounds[TN.r].length*2)} · คู่ที่ ${TN.m+1}/${TN.rounds[TN.r].length}`;
function tnResult(w){
  const M=tnCur(),R=TN.rounds;M.w=w===F[0]?M.a:M.b;M.sa=F[0].wins;M.sb=F[1].wins;G.pt=0;G.msg=null;sfx('gong');
  if(TN.r+1<R.length)R[TN.r+1][TN.m>>1][TN.m%2?'b':'a']=M.w;
  const l=F.find(f=>f!==w),r0=TN.r;TN.m++;if(TN.m>=R[TN.r].length){TN.r++;TN.m=0}
  if(TN.r>=R.length){TN.champ=M.w;G.phase='tnend';G.win={f:w,title:'แชมป์!',sub:`ชนะเลิศทัวร์นาเมนต์ ${TN.size} คน · นัดชิงชนะ ${w.wins}–${l.wins}`};setReady('','จัดทัวร์ใหม่',true)}
  else{const N=tnCur();G.phase='tnnext';G.win={f:w,title:`ชนะ ${w.wins}–${l.wins} · ผ่านเข้า${tnRoundName(R[r0+1].length*2)}`,sub:`คู่ต่อไป (${tnLabel()}): ${ROSTER[N.a].name} ปะทะ ${ROSTER[N.b].name}`};setReady('','สู้ต่อ',true)}
  betLine(w);renderBracket();
}
function bracketSVG(R,cur){ // a left-to-right bracket: names in each sword's colour, winners lit, the match being fought ringed in gold
  const n0=R[0].length,bw=152,bh=50,gap=36,U=66,top=34,W=R.length*(bw+gap)+bw,H=top+n0*U,cy=[];let o='';
  const T=(x,y,t,st)=>`<text x="${x}" y="${y}" style="${st}">${t}</text>`;
  R.forEach((rd,k)=>{cy[k]=rd.map((_,j)=>k?(cy[k-1][2*j]+cy[k-1][2*j+1])/2:top+(j+.5)*U);const x=k*(bw+gap);
    o+=T(x+bw/2,18,tnRoundName(rd.length*2),'font:600 14px Kanit,sans-serif;fill:#ffc94a;text-anchor:middle');
    rd.forEach((M,j)=>{const y=cy[k][j]-bh/2,on=cur&&cur.r===k&&cur.m===j;
      o+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" style="fill:#221a15;stroke:${on?'#ffc94a':'#4a382c'};stroke-width:${on?3:1.5}"/>`;
      o+=`<line x1="${x+6}" y1="${y+bh/2}" x2="${x+bw-6}" y2="${y+bh/2}" style="stroke:#ffffff14"/>`;
      [[M.a,M.sa],[M.b,M.sb]].forEach(([id,sc],q)=>{const ry=y+q*bh/2,r=id==null?null:ROSTER[id],won=M.w!=null&&M.w===id,lost=M.w!=null&&!won,mid=ry+bh/4+5;
        if(won)o+=`<rect x="${x+2}" y="${ry+2}" width="${bw-4}" height="${bh/2-4}" rx="6" style="fill:${r.col}26"/>`;
        o+=T(x+10,mid,r?r.name:'—',`font:${won?700:500} 14px Kanit,sans-serif;fill:${r?r.col:'#8a7a6a'};opacity:${lost?.4:1}`);
        if(sc!=null)o+=T(x+bw-10,mid,sc,`font:700 14px Kanit,sans-serif;fill:${won?'#ffc94a':'#8a7a6a'};text-anchor:end`)});
      if(on)o+=`<circle cx="${x+bw-2}" cy="${y+2}" r="6" style="fill:#ffc94a"><animate attributeName="opacity" values="1;.3;1" dur="1.2s" repeatCount="indefinite"/></circle>`;
      const nx=x+bw+gap,col=M.w!=null?'#ffc94a':'#4a382c'; // elbow to this winner's row in the next match (or to the champion box)
      o+=`<path d="M${x+bw} ${cy[k][j]}H${x+bw+gap/2}V${'NY'+k+'_'+j}H${nx}" style="fill:none;stroke:${col};stroke-width:${M.w!=null?2.5:1.5}"/>`})});
  // the elbows' end height is only known once the next round's centres are: patch them in
  o=o.replace(/NY(\d+)_(\d+)/g,(_,k,j)=>{k=+k;j=+j;return k+1<R.length?cy[k+1][j>>1]+(j%2?1:-1)*bh/4:cy[k][j]});
  const x=R.length*(bw+gap),y=cy[R.length-1][0]-bh/2-6,ch=R[R.length-1][0].w;const r=ch!=null?ROSTER[ch]:null;
  o+=T(x+bw/2,18,'แชมป์','font:600 14px Kanit,sans-serif;fill:#ffc94a;text-anchor:middle');
  o+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh+12}" rx="10" style="fill:${r?r.col+'2e':'#221a15'};stroke:#ffc94a;stroke-width:${r?3:1.5}"/>`;
  o+=`<path d="M${x+bw/2-14} ${y+20}l4-12l6 7l4-9l4 9l6-7l4 12z" style="fill:${r?'#ffc94a':'#4a382c'}"/>`;
  o+=T(x+bw/2,y+bh,r?r.name:'?',`font:700 ${r?16:18}px Kanit,sans-serif;fill:${r?r.col:'#8a7a6a'};text-anchor:middle`);
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" style="width:100%;max-width:${W}px;min-width:${Math.round(W*(W>800?.8:.88))}px" role="img" aria-label="แผนผังทัวร์นาเมนต์">${o}</svg>`}
function bracketPNG(R,title,sub,cur){ // the same bracket as the chart on the page, drawn on a canvas so it can be saved as a picture
  const n0=R[0].length,bw=152,bh=50,gap=36,U=66,P=36,HD=96,top=HD+34,BW=R.length*(bw+gap)+bw,Wc=BW+P*2,Hc=top+n0*U+P+20,S=2;
  const c=document.createElement('canvas');c.width=Wc*S;c.height=Hc*S;const x=c.getContext('2d');x.scale(S,S);
  const g=x.createRadialGradient(Wc/2,0,20,Wc/2,0,Math.max(Wc,Hc));g.addColorStop(0,'#5a2a22');g.addColorStop(.75,'#16110e');x.fillStyle=g;x.fillRect(0,0,Wc,Hc);
  const F=(w,sz)=>x.font=`${w} ${sz}px Kanit, sans-serif`,rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h)};
  x.textBaseline='middle';x.textAlign='center';F(700,32);x.fillStyle='#ffc94a';x.fillText(title,Wc/2,40);F(500,17);x.fillStyle='#b9a796';x.fillText(sub,Wc/2,74);
  const cy=[];
  R.forEach((rd,k)=>{cy[k]=rd.map((_,j)=>k?(cy[k-1][2*j]+cy[k-1][2*j+1])/2:top+(j+.5)*U)});
  R.forEach((rd,k)=>{const X=P+k*(bw+gap);x.textAlign='center';F(600,14);x.fillStyle='#ffc94a';x.fillText(tnRoundName(rd.length*2),X+bw/2,HD+16);
    rd.forEach((M,j)=>{const Y=cy[k][j]-bh/2,nx=X+bw+gap,ny=k+1<R.length?cy[k+1][j>>1]+(j%2?1:-1)*bh/4:cy[k][j],won=M.w!=null;
      x.strokeStyle=won?'#ffc94a':'#4a382c';x.lineWidth=won?2.5:1.5;x.beginPath();x.moveTo(X+bw,cy[k][j]);x.lineTo(X+bw+gap/2,cy[k][j]);x.lineTo(X+bw+gap/2,ny);x.lineTo(nx,ny);x.stroke();
      const on=cur&&cur.r===k&&cur.m===j;rr(X,Y,bw,bh,8);x.fillStyle='#221a15';x.fill();x.strokeStyle=on?'#ffc94a':'#4a382c';x.lineWidth=on?3:1.5;x.stroke(); // the match about to be fought is ringed in gold, as on the page
      x.strokeStyle='#ffffff14';x.lineWidth=1;x.beginPath();x.moveTo(X+6,Y+bh/2);x.lineTo(X+bw-6,Y+bh/2);x.stroke();
      [[M.a,M.sa],[M.b,M.sb]].forEach(([id,sc],q)=>{const ry=Y+q*bh/2,r=id==null?null:ROSTER[id],w=won&&M.w===id,l=won&&!w,mid=ry+bh/4;
        if(w){rr(X+2,ry+2,bw-4,bh/2-4,6);x.fillStyle=r.col+'26';x.fill()}
        x.globalAlpha=l?.4:1;x.textAlign='left';F(w?700:500,14);x.fillStyle=r?r.col:'#8a7a6a';x.fillText(r?r.name:'—',X+10,mid+1);
        if(sc!=null){x.textAlign='right';F(700,14);x.fillStyle=w?'#ffc94a':'#8a7a6a';x.fillText(sc,X+bw-10,mid+1)}x.globalAlpha=1});
      if(on){x.fillStyle='#ffc94a';x.beginPath();x.arc(X+bw-2,Y+2,6,0,7);x.fill()}})});
  const X=P+R.length*(bw+gap),Y=cy[R.length-1][0]-bh/2-6,ch=R[R.length-1][0].w,r=ch!=null?ROSTER[ch]:null;
  x.textAlign='center';F(600,14);x.fillStyle='#ffc94a';x.fillText('แชมป์',X+bw/2,HD+16);
  rr(X,Y,bw,bh+12,10);x.fillStyle=r?r.col+'2e':'#221a15';x.fill();x.strokeStyle='#ffc94a';x.lineWidth=r?3:1.5;x.stroke();
  x.fillStyle=r?'#ffc94a':'#4a382c';x.beginPath();const cx0=X+bw/2-14,cy0=Y+20;x.moveTo(cx0,cy0);[[4,-12],[10,-5],[14,-14],[18,-5],[24,-12],[28,0]].forEach(([a,b])=>x.lineTo(cx0+a,cy0+b));x.closePath();x.fill();
  F(700,r?16:18);x.fillStyle=r?r.col:'#8a7a6a';x.fillText(r?r.name:'?',X+bw/2,Y+bh);
  F(500,12);x.fillStyle='#8a7a6a';x.textAlign='right';x.fillText('ศึกสติ๊กแมน',Wc-P,Hc-16);
  return c}
async function saveBracket(R,title,sub,btn,cur){
  const c=bracketPNG(R,title,sub,cur),d=new Date(),p=n=>String(n).padStart(2,'0'),name=`stickman-bracket-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.png`;
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return;
  try{const f=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
  if(btn){const t=btn.textContent;btn.textContent='บันทึกแล้ว ✓';setTimeout(()=>btn.textContent=t,1600)}}
function renderBracket(){if(!TN)return;document.getElementById('bracket').innerHTML=bracketSVG(TN.rounds,TN.r<TN.rounds.length?{r:TN.r,m:TN.m}:null);
  document.getElementById('bkTitle').textContent=TN.r<TN.rounds.length?`แผนผังทัวร์นาเมนต์ ${TN.size} คน · ${tnLabel()}`:`แผนผังทัวร์นาเมนต์ ${TN.size} คน · จบการแข่งขัน`}
