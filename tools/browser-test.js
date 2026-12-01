#!/usr/bin/env node
/* ทดสอบเกมในเบราว์เซอร์จริง (Chrome headless ผ่าน playwright-core)
   node tools/browser-test.js [ไฟล์ html ...]      ค่าเริ่มต้น: index.html และ dist/stickman-duel.html
   ต้องมี playwright-core (ไม่ได้อยู่ใน repo): ติดตั้งไว้ที่ไหนก็ได้ แล้วชี้ NODE_PATH ไปที่ node_modules นั้น เช่น
     npm i --prefix /tmp/pw playwright-core   แล้ว   NODE_PATH=/tmp/pw/node_modules node tools/browser-test.js
   ใช้ Chrome ที่ติดตั้งในเครื่อง (channel 'chrome'); ตั้ง PW_CHANNEL=msedge เพื่อใช้ Edge แทน
   ตรวจ: ไม่มี pageerror/console error, ชื่อตัวแปรระดับบนไม่ชนกับ property ของ window, หน้าเลือกตัวละคร (เดสก์ท็อป 5 ต่อแถว / iPhone),
         ทุกตัวที่มีเวทใช้ท่าไม้ตายได้อย่างน้อยหนึ่งครั้ง, ตัวยืมท่า (mirror) ยืมสกิลและท่าไม้ตายได้และของที่ยืมถูกวาดขาวดำ, เล่นจริงผ่านปุ่มได้
   ภาพหน้าจอเก็บไว้ที่ SHOTS (ค่าเริ่มต้น โฟลเดอร์ tmp ของระบบ) */
const path = require('path'), os = require('os'), fs = require('fs');
const { chromium } = require('playwright-core');
const ROOT = path.join(__dirname, '..');
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['index.html', 'dist/stickman-duel.html'];
const SHOTS = process.env.SHOTS || path.join(os.tmpdir(), 'stickman-shots');
fs.mkdirSync(SHOTS, { recursive: true });
const url = f => 'file:///' + path.resolve(ROOT, f).replace(/\\/g, '/');
let failed = 0;
const ok = (c, msg) => { console.log((c ? '  ✓ ' : '  ✗ ') + msg); if (!c) failed++; };

// every property name a blank page's window has (own and inherited)
async function windowNames(browser) {
  const p = await browser.newPage(); await p.goto('about:blank');
  const names = await p.evaluate(() => { const s = new Set(); for (let o = window; o; o = Object.getPrototypeOf(o)) Object.getOwnPropertyNames(o).forEach(n => s.add(n)); return [...s]; });
  await p.close(); return names;
}

async function watch(page) {
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  return errs;
}

async function selectScreen(browser, file, tag, opts, perRow) {
  const ctx = await browser.newContext(opts), page = await ctx.newPage(), errs = await watch(page);
  await page.goto(url(file)); await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const cs = [...document.querySelectorAll('.roster .ch')].filter(e => e.offsetParent), top = cs.length ? cs[0].getBoundingClientRect().top : 0;
    return { n: cs.length, row: cs.filter(e => Math.abs(e.getBoundingClientRect().top - top) < 2).length, sw: document.documentElement.scrollWidth, iw: innerWidth };
  });
  const shot = path.join(SHOTS, `${path.basename(file, '.html')}-${tag}.png`);
  await page.screenshot({ path: shot, fullPage: true });
  ok(r.n === 22, `${tag}: การ์ดตัวละคร ${r.n} ใบ`);
  ok(r.row === perRow, `${tag}: แถวละ ${r.row} ใบ (ต้องการ ${perRow})`);
  ok(r.sw <= r.iw, `${tag}: ไม่มีเลื่อนแนวนอน (กว้าง ${r.sw} / จอ ${r.iw})`);
  ok(!errs.length, `${tag}: ไม่มี error` + (errs.length ? '\n    ' + errs.join('\n    ') : ''));
  console.log('    ภาพ: ' + shot);
  await ctx.close();
}

// drives the engine directly (the game's own loop paused), one call per fight so progress shows:
// a fighter is pushed to the edge of losing with full mana until the AI calls its ultimate, which then has to run to its end;
// render() runs every 4th frame so the drawing code runs too
const INSTALL = `(()=>{paused=true;
  const T=window.__T={res:{ult:{},borrowSkill:[],borrowUlt:[],mono:0}},res=T.res;
  const S0=startUlt,C0=castSkill;
  startUlt=function(f,o){const r=S0.apply(this,arguments);if(!f.clone){res.ult[f.ult]=(res.ult[f.ult]||0)+1;if(KITS[f.ult].mirror)res.borrowUlt.push(f.borrow)}return r};
  castSkill=function(f,o,big){const r=C0.apply(this,arguments);if(!f.clone&&KITS[f.ult].mirror)res.borrowSkill.push(f.borrow);return r};
  T.restore=()=>{startUlt=S0;castSkill=C0;return res};
  const setup=(a,b)=>{picks=[a,b];G={f:0};fxs=[];GT=null;TN=null;newMatch();G.phase='intro';G.pt=0;G.locked=true};
  const mono=()=>{res.mono=Math.max(res.mono,parts.filter(p=>p.mono).length+fxs.filter(p=>p.mono).length+ufx.filter(p=>p.mono).length)};
  T.ult=(i,j)=>{setup(i,j);let got=0,t=0;
    for(;t<4000;t++){const f=F[0],o=F[1];
      if(!got&&G.phase==='fight'){f.en=100;f.ultCd=0;if(f.hp>35)f.hp=35;o.hp=100}
      if(G.ult&&G.ult.f===f)got=1;else if(got&&!G.ult)return {done:1,t};
      step();if(t%4===0){render();mono()}}
    return {done:0,got,t}};
  T.skills=i=>{setup(i,0);for(let t=0;t<4000;t++){const f=F[0];if(G.phase==='fight'){f.en=Math.max(f.en,70);f.ultCd=99}step();if(t%4===0){render();mono()}}};
  return ROSTER.map(r=>({k:r.ult,mirror:!!KITS[r.ult].mirror,magic:KITS[r.ult].magic!==false}))})()`;

async function gameplay(browser, file, names) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } }), errs = await watch(page);
  await page.goto(url(file)); await page.waitForTimeout(500);
  // global lexical names that shadow a window property, and functions that replaced a native one
  const clash = await page.evaluate(names => {
    const out = [];
    for (const n of names) {
      if (!/^[A-Za-z_$][\w$]*$/.test(n)) continue;
      let v, has = true; try { v = (0, eval)(n) } catch (e) { has = false }
      let w; try { w = window[n] } catch (e) { continue }
      if (has && !Object.is(v, w) && typeof w !== 'object') out.push(n + ' (let/const)');
      else if (typeof w === 'function' && !/\[native code\]/.test(Function.prototype.toString.call(w)) && /^[a-z]/.test(n)) out.push(n + ' (function)');
    }
    return out;
  }, names);
  ok(!clash.length, 'ชื่อระดับบนไม่ชนกับ window' + (clash.length ? ': ' + clash.join(', ') : ''));
  // a real match through the buttons
  await page.click('#start'); await page.waitForTimeout(300);
  let pressed = false;
  for (const s of ['#go', '#goBar']) if (!pressed && await page.isVisible(s)) { await page.click(s); pressed = true; }
  if (!pressed) await page.evaluate('goPress()'); // the canvas itself is the button on some layouts
  await page.waitForTimeout(6000);
  const ph = await page.evaluate('G.phase');
  ok(ph === 'fight' || ph === 'ult' || ph === 'ko', `เล่นจริงผ่านปุ่ม เริ่มสู้ ได้ (phase=${ph})`);
  await page.screenshot({ path: path.join(SHOTS, `${path.basename(file, '.html')}-fight.png`) });
  // then the engine driven fast
  const kits = await page.evaluate(INSTALL), noUlt = [];
  for (let i = 0; i < kits.length; i++) {
    if (!kits[i].magic) continue;
    for (let n = 0; n < (kits[i].mirror ? 4 : 1); n++) {
      const j = (i + 5 + n) % kits.length, t0 = Date.now(), u = await page.evaluate(`__T.ult(${i},${j})`);
      console.log(`    ${kits[i].k} vs ${kits[j].k}: ${u.done ? 'ไม้ตายจบที่เฟรม ' + u.t : 'ไม่จบ'} (${Date.now() - t0} ms)`);
      if (!u.done) noUlt.push(kits[i].k + ' vs ' + kits[j].k);
    }
    if (kits[i].mirror) await page.evaluate(`__T.skills(${i})`);
  }
  const r = await page.evaluate('__T.restore()'), magic = kits.filter(k => k.magic).map(k => k.k);
  const missing = magic.filter(k => !r.ult[k]);
  ok(!missing.length, `ทุกตัวที่มีเวท (${magic.length} ตัว) ใช้ท่าไม้ตายได้` + (missing.length ? ' ขาด: ' + missing.join(', ') : ''));
  ok(!noUlt.length, 'ท่าไม้ตายทุกครั้งเล่นจนจบ' + (noUlt.length ? ': ไม่จบ ' + noUlt.join(', ') : ''));
  ok(r.borrowSkill.length > 0 && r.borrowUlt.length > 0, `ตัวยืมท่ายืมสกิล ${r.borrowSkill.length} ครั้ง (${[...new Set(r.borrowSkill)].length} แบบ) และท่าไม้ตาย ${r.borrowUlt.length} ครั้ง (${[...new Set(r.borrowUlt)].join(', ')})`);
  ok(r.mono > 0, `ของที่ยืมมาถูกวาดขาวดำ (สูงสุด ${r.mono} ชิ้นพร้อมกัน)`);
  await page.waitForTimeout(300);
  ok(!errs.length, 'ไม่มี pageerror / console error ตลอดการเล่น' + (errs.length ? '\n    ' + errs.slice(0, 10).join('\n    ') : ''));
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome', headless: true });
  const names = await windowNames(browser);
  for (const f of files) {
    console.log('\n' + f);
    await selectScreen(browser, f, 'desktop', { viewport: { width: 1280, height: 860 } }, 5);
    await selectScreen(browser, f, 'iphone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' }, 2);
    await gameplay(browser, f, names);
  }
  await browser.close();
  console.log(failed ? `\nไม่ผ่าน ${failed} ข้อ` : '\nผ่านทั้งหมด');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
