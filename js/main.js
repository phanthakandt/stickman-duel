/* ศึกสติ๊กแมน · main: ตรวจว่าตัวละครครบทุก id แล้วเริ่มเกม (ไฟล์นี้ต้องโหลดเป็นไฟล์สุดท้าย) */
for(let i=0;i<ROSTER.length;i++)if(!ROSTER[i])throw new Error('ROSTER ขาดตัวละคร id '+i);
drawBg();openSelect();
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{last=performance.now();requestAnimationFrame(loop)});
// every blow knows who struck it while it lands (a blood shell hurts the striker back): wrapped once, after everything is defined
{const S=strike,K=skillHit,U=ultHit;strike=(f,...a)=>{HITBY=f;try{return S(f,...a)}finally{HITBY=null}};skillHit=(f,...a)=>{HITBY=f;try{return K(f,...a)}finally{HITBY=null}};ultHit=(f,...a)=>{HITBY=f;try{return U(f,...a)}finally{HITBY=null}}}
