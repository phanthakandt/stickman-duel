#!/usr/bin/env node
/* วัดเวลาวาด (render) ต่อเฟรมระหว่างท่าไม้ตาย ใน Chrome headless (step 0 ของแผนย้ายไป GPU ใน docs/design.md)
   NODE_PATH=<playwright-core>/node_modules node tools/perf.js [key ...] [--html ไฟล์] [--scale 2] [--nogpu 1] [--out ไฟล์.json]
   --nogpu 1 = ปิดเลเยอร์ GPU และรูปที่วาดไว้ก่อน (GFX.ok=false, IMG_ON=false) ให้ทุกอย่างวาดแบบ 2D เดิม ใช้เทียบก่อน/หลังย้ายไป GPU
   ไม่ใส่ key = วัดทุกตัวที่มีเวท · ผลเป็น ms ต่อเฟรม (เฉลี่ย / p95 / สูงสุด) เฉพาะเฟรมที่ท่าไม้ตายของตัวนั้นกำลังทำงาน
   ตัวเลขเป็นค่าเปรียบเทียบในเครื่องเดียวกัน (headless วาดด้วย CPU) ใช้เทียบก่อน/หลังแก้ ไม่ใช่ fps จริงบนมือถือ
   หลัง render() อ่านพิกเซล 1 จุด (getImageData) เพื่อรอให้วาดเสร็จจริง ไม่อย่างนั้นจะจับได้แค่เวลาจดคำสั่งวาด */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright-core');
const ROOT = path.join(__dirname, '..');
const argv = process.argv.slice(2), opt = { html: 'index.html', scale: 2, out: null }, keys = [];
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) opt[a.slice(2)] = argv[++i]; else keys.push(a); }

const RUN = `((i,j)=>{paused=true;picks=[i,j];G={f:0};fxs=[];GT=null;TN=null;newMatch();G.phase='intro';G.pt=0;G.locked=true;
  const ms=[];let got=0;
  for(let t=0;t<4000;t++){const f=F[0],o=F[1];
    if(!got&&G.phase==='fight'){f.en=100;f.ultCd=0;if(f.hp>35)f.hp=35;o.hp=100}
    const on=G.ult&&G.ult.f===f;if(on)got=1;else if(got&&!G.ult)break;
    step();const t0=performance.now();render();ctx.getImageData(0,0,1,1);if(on)ms.push(performance.now()-t0)}
  ms.sort((a,b)=>a-b);const avg=ms.reduce((a,b)=>a+b,0)/(ms.length||1);
  return {n:ms.length,avg,p95:ms[Math.floor(ms.length*.95)]||0,max:ms[ms.length-1]||0}})`;

(async () => {
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +opt.scale });
  await page.goto('file:///' + path.resolve(ROOT, opt.html).replace(/\\/g, '/')); await page.waitForTimeout(1500);
  if (opt.nogpu) await page.evaluate('GFX.ok=false;if(typeof IMG_ON!=="undefined")IMG_ON=false');
  const kits = await page.evaluate(() => ROSTER.map(r => ({ k: r.ult, magic: KITS[r.ult].magic !== false })));
  const want = keys.length ? keys : kits.filter(k => k.magic).map(k => k.k), res = {};
  console.log(`ผืนวาด ${await page.evaluate('cv.width+"×"+cv.height')} · GPU layer: ${await page.evaluate('typeof GFX!=="undefined"&&GFX.ok')}`);
  for (const k of want) {
    const i = kits.findIndex(x => x.k === k); if (i < 0) { console.log('ไม่รู้จัก ' + k); continue; }
    const j = (i + 3) % kits.length, r = await page.evaluate(`${RUN}(${i},${j})`); res[k] = r;
    console.log(`  ${k.padEnd(8)} vs ${kits[j].k.padEnd(8)} เฉลี่ย ${r.avg.toFixed(2).padStart(6)} ms · p95 ${r.p95.toFixed(2).padStart(6)} · สูงสุด ${r.max.toFixed(2).padStart(6)} (${r.n} เฟรม)`);
  }
  if (opt.out) fs.writeFileSync(opt.out, JSON.stringify(res, null, 1));
  await browser.close();
})();
