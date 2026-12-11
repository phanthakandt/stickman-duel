#!/usr/bin/env node
/* ทดสอบเกมในเบราว์เซอร์จริง (Chrome headless ผ่าน playwright-core)
   node tools/browser-test.js [--ui] [ไฟล์ html ...]      ค่าเริ่มต้น: index.html และ dist/stickman-duel.html
   --ui  ตรวจแค่หน้าจอ + เล่นจริงผ่านปุ่ม ข้ามการไล่ใช้ไม้ตายทุกตัว (ใช้กับงานที่แก้แค่ UI/HTML/CSS ราว 1–2 นาที)
   ต้องมี playwright-core (ไม่ได้อยู่ใน repo): ติดตั้งไว้ที่ไหนก็ได้ แล้วชี้ NODE_PATH ไปที่ node_modules นั้น เช่น
     npm i --prefix /tmp/pw playwright-core   แล้ว   NODE_PATH=/tmp/pw/node_modules node tools/browser-test.js
   ใช้ Chrome ที่ติดตั้งในเครื่อง (channel 'chrome'); ตั้ง PW_CHANNEL=msedge เพื่อใช้ Edge แทน
   ตรวจ: ไม่มี pageerror/console error, ชื่อตัวแปรระดับบนไม่ชนกับ property ของ window,
         หน้าจอ (เดสก์ท็อป และ iPhone แนวนอน): กดจากหน้าแรก → เลือกนักดาบ (แถวละ 6) → ต่อสู้ได้, เมนูหยุด (ความเร็ว ตั้งค่า เล่นต่อ),
         ตารางทัวร์นาเมนต์, ปุ่มสูงอย่างน้อย 44px และอยู่ในจอ, ไม่มีเลื่อนแนวนอน,
         หน้าตั้งค่าบันทึกค่าได้และอ่านค่าเก่าที่ผู้เล่นเคยบันทึกไว้, iPhone แนวตั้งแสดงหน้าหมุนจอ,
         ทุกตัวที่มีเวทใช้ท่าไม้ตายได้อย่างน้อยหนึ่งครั้ง, ตัวยืมท่า (mirror) ยืมสกิลและท่าไม้ตายได้และของที่ยืมถูกวาดขาวดำ
   ภาพหน้าจอเก็บไว้ที่ SHOTS (ค่าเริ่มต้น โฟลเดอร์ tmp ของระบบ) */
const path = require('path'), os = require('os'), fs = require('fs');
const { chromium } = require('playwright-core');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), UI = args.includes('--ui'), named = args.filter(a => a !== '--ui');
const files = named.length ? named : ['index.html', 'dist/stickman-duel.html'];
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

const IPHONE = { deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' };
const shown = (page, id) => page.evaluate(id => { const e = document.getElementById(id); return !!e && !e.hidden && !!e.getClientRects().length }, id);
// buttons on the screen shorter than 44px, or poking out of the window (those inside a scrolling box are fine)
const layout = page => page.evaluate(() => {
  const vis = [...document.querySelectorAll('button,a.btn,select')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  const nm = e => (e.id || e.textContent.trim()).slice(0, 24);
  const small = vis.filter(e => e.getBoundingClientRect().height < 43.5).map(nm);
  const out = vis.filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1 })
    .filter(e => !e.closest('.roster,.sideScroll,.setGrid,.bracket')).map(nm);
  return { small, out, sw: document.documentElement.scrollWidth, iw: innerWidth };
});

// every screen, driven through its buttons: หน้าแรก → เลือกนักดาบ → ต่อสู้ → เมนูหยุด → ตั้งค่า → กลับ → เล่นต่อ → หน้าแรก,
// then a tournament: its draw, a match settled at once, the match-end buttons and the bracket page between matches
async function screens(browser, file, tag, opts, perRow) {
  const ctx = await browser.newContext(opts), page = await ctx.newPage(), errs = await watch(page);
  const check = async n => {
    const l = await layout(page), p = path.join(SHOTS, `${path.basename(file, '.html')}-${tag}-${n}.png`);
    ok(!l.small.length, `${tag} ${n}: ปุ่มสูงอย่างน้อย 44px` + (l.small.length ? ' ไม่ถึง: ' + l.small.join(', ') : ''));
    ok(!l.out.length, `${tag} ${n}: ทุกปุ่มอยู่ในจอ` + (l.out.length ? ' ล้น: ' + l.out.join(', ') : ''));
    ok(l.sw <= l.iw, `${tag} ${n}: ไม่มีเลื่อนแนวนอน (กว้าง ${l.sw} / จอ ${l.iw})`);
    await page.screenshot({ path: p }); console.log('    ภาพ: ' + p);
  };
  await page.goto(url(file)); await page.waitForTimeout(900);
  ok(await shown(page, 'home') && !(await shown(page, 'rotate')), `${tag}: เปิดมาที่หน้าแรก`);
  await check('home');
  await page.click('[data-mode="duel"]'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const cs = [...document.querySelectorAll('.roster .ch')].filter(e => e.offsetParent), top = cs.length ? cs[0].getBoundingClientRect().top : 0;
    return { n: cs.length, all: ROSTER.length, row: cs.filter(e => Math.abs(e.getBoundingClientRect().top - top) < 2).length };
  });
  ok(await shown(page, 'sel'), `${tag}: กด ดวลอิสระ แล้วไปหน้าเลือกนักดาบ`);
  ok(r.n === r.all, `${tag}: การ์ดนักดาบ ${r.n} ใบ (ครบทุกตัวใน ROSTER)`);
  ok(r.row === perRow, `${tag}: แถวละ ${r.row} ใบ (ต้องการ ${perRow})`);
  await page.click('.roster [data-ch="9"]'); await page.click('.roster [data-ch="3"]'); // left, then right
  ok(await page.evaluate('picks.join()') === '9,3', `${tag}: แตะเลือกฝั่งซ้ายและขวาได้`);
  await page.click('#infoSk [data-sk]'); await page.waitForTimeout(150);
  ok(await shown(page, 'skpop'), `${tag}: แตะชื่อสกิลแล้วเห็นคำอธิบาย`);
  await check('select');
  await page.keyboard.press('Escape');
  await page.click('#start'); await page.waitForTimeout(400);
  ok(await shown(page, 'fight') && await shown(page, 'act') && await page.evaluate('G.phase') === 'ready', `${tag}: กดขึ้นสังเวียนแล้วเข้าสนาม รอกดเริ่มสู้`);
  await page.click('#go'); await page.waitForTimeout(4500);
  const ph = await page.evaluate('G.phase');
  ok(['intro', 'fight', 'ult', 'ko'].includes(ph), `${tag}: กดเริ่มสู้แล้วการต่อสู้เดินต่อ (phase=${ph})`);
  await check('fight');
  await page.click('#pause'); await page.waitForTimeout(200);
  ok(await shown(page, 'pm') && await page.evaluate('paused'), `${tag}: ไอคอนหยุดเปิดเมนูหยุดและเกมหยุดจริง`);
  const f0 = await page.evaluate('G.f'); await page.waitForTimeout(400);
  ok(await page.evaluate('G.f') === f0, `${tag}: ระหว่างหยุดเฟรมไม่เดิน`);
  await page.click('[data-sp="0.5"]');
  ok(await page.evaluate('speed') === 0.5, `${tag}: ปุ่มความเร็วในเมนูหยุดเปลี่ยนความเร็ว`);
  await check('pause');
  await page.click('#pmSet'); await page.waitForTimeout(200);
  ok(await shown(page, 'set'), `${tag}: เมนูหยุด → ตั้งค่า`);
  await check('settings');
  await page.click('#set [data-back]'); await page.waitForTimeout(200);
  ok(await shown(page, 'fight') && await shown(page, 'pm'), `${tag}: ย้อนกลับจากตั้งค่าแล้วกลับมาที่เมนูหยุด`);
  await page.click('#pmGo'); await page.waitForTimeout(300);
  ok(!(await shown(page, 'pm')) && !(await page.evaluate('paused')) && await page.evaluate('G.f') > f0, `${tag}: เล่นต่อแล้วเกมเดินต่อ`);
  await page.click('#pause'); await page.click('#pmHome'); await page.waitForTimeout(200);
  ok(await shown(page, 'home'), `${tag}: ออกไปหน้าแรกได้`);
  await page.click('[data-mode="tourney"]'); await page.waitForTimeout(300);
  await check('tourney');
  await page.click('#start'); await page.waitForTimeout(300);
  await page.evaluate('tnResult(F[0])'); await page.waitForTimeout(600);
  ok(await shown(page, 'tnView') && await shown(page, 'new'), `${tag}: จบคู่แล้วมีปุ่มสู้ต่อ ดูตารางแข่งขัน และเลือกนักดาบใหม่`);
  await check('match-end');
  await page.click('#tnView'); await page.waitForTimeout(300);
  ok(await shown(page, 'bk') && await page.evaluate(() => !!document.querySelector('#bracket svg')), `${tag}: หน้าตารางทัวร์นาเมนต์แสดงแผนผัง`);
  ok(await page.evaluate(() => document.querySelectorAll('#bkSave').length === 1 && !document.getElementById('tnSave')), `${tag}: ปุ่มบันทึกรูปตารางมีที่เดียว`);
  await check('bracket');
  await page.click('#bkGo'); await page.waitForTimeout(300);
  ok(await shown(page, 'fight') && await page.evaluate('G.phase') === 'ready', `${tag}: หน้าตาราง กดสู้ต่อแล้วไปคู่ต่อไป`);
  ok(!errs.length, `${tag}: ไม่มี error` + (errs.length ? '\n    ' + errs.join('\n    ') : ''));
  await ctx.close();
}

// the settings page saves what it changes, and still reads what an older version of the game saved (sd-snd on/off, sd-hpm2, sd-mode)
async function settings(browser, file) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), page = await ctx.newPage(), errs = await watch(page);
  await page.goto(url(file)); await page.waitForTimeout(300);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('sd-snd', '{"on":false,"music":true}'); localStorage.setItem('sd-hpm2', '1.5'); localStorage.setItem('sd-mode', 'gauntlet') });
  await page.reload(); await page.waitForTimeout(500);
  const old = await page.evaluate(() => ({ hpm: HPM, focus: document.activeElement && document.activeElement.dataset.mode, sv: SND.sv, mv: SND.mv, on: SND.on }));
  ok(old.sv === 0 && old.mv === 100 && !old.on, `ค่าเสียงแบบเก่า (เอฟเฟกต์ปิด เพลงเปิด) ยังใช้ได้: เอฟเฟกต์ ${old.sv}% เพลง ${old.mv}%`);
  ok(old.hpm === 1.5, `ค่าพลังชีวิตเก่ายังใช้ได้ (×${old.hpm})`);
  ok(old.focus === 'gauntlet', `โหมดที่เล่นล่าสุดถูกเลือกไว้ที่หน้าแรก (${old.focus})`);
  await page.click('#toSet'); await page.waitForTimeout(200);
  ok(await page.inputValue('#sfxVol') === '0' && await page.inputValue('#musVol') === '100', 'หน้าตั้งค่าแสดงระดับเสียงที่บันทึกไว้');
  await page.evaluate(() => { const r = document.getElementById('sfxVol'); r.value = 40; r.dispatchEvent(new Event('input', { bubbles: true })) });
  await page.selectOption('#spDef', '1');
  await page.reload(); await page.waitForTimeout(500);
  const now = await page.evaluate(() => ({ s: JSON.parse(localStorage.getItem('sd-snd')), speed, sv: SND.sv, on: SND.on }));
  ok(now.sv === 40 && now.on && now.s.sv === 40 && now.s.on === true, `ระดับเสียงเอฟเฟกต์บันทึกแล้วโหลดกลับมาได้ (${now.sv}%)`);
  ok(now.speed === 1, `ความเร็วเริ่มต้นบันทึกแล้วโหลดกลับมาได้ (${now.speed}×)`);
  await page.click('#toSet'); await page.waitForTimeout(150);
  ok(await page.inputValue('#spDef') === '1', 'หน้าตั้งค่าแสดงความเร็วเริ่มต้นที่บันทึกไว้');
  await page.click('#set [data-back]'); await page.waitForTimeout(150);
  ok(await shown(page, 'home'), 'ย้อนกลับจากตั้งค่าไปหน้าแรก');
  ok(!errs.length, 'ตั้งค่า: ไม่มี error' + (errs.length ? '\n    ' + errs.join('\n    ') : ''));
  await ctx.close();
}

// a phone held upright sees only the turn-your-phone screen; turned sideways the game shows again
async function rotate(browser, file) {
  const ctx = await browser.newContext({ ...IPHONE, viewport: { width: 390, height: 844 } }), page = await ctx.newPage(), errs = await watch(page);
  await page.goto(url(file)); await page.waitForTimeout(600);
  const r = await page.evaluate(() => { const e = document.getElementById('rotate'), b = e.getBoundingClientRect(), mid = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return { on: getComputedStyle(e).display !== 'none', full: b.width >= innerWidth && b.height >= innerHeight, cover: e.contains(mid) } });
  const p = path.join(SHOTS, `${path.basename(file, '.html')}-iphone-portrait.png`); await page.screenshot({ path: p });
  ok(r.on && r.full && r.cover, 'iPhone แนวตั้ง: แสดงหน้าหมุนจอบังทั้งจอ'); console.log('    ภาพ: ' + p);
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(200);
  ok(!(await shown(page, 'rotate')), 'iPhone แนวนอน: ไม่มีหน้าหมุนจอ');
  ok(!errs.length, 'หมุนจอ: ไม่มี error' + (errs.length ? '\n    ' + errs.join('\n    ') : ''));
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
  // a real match through the buttons: หน้าแรก → ดวลอิสระ → ขึ้นสังเวียน → เริ่มสู้
  await page.click('[data-mode="duel"]'); await page.click('#start'); await page.waitForTimeout(300);
  await page.click('#go');
  await page.waitForTimeout(6000);
  const ph = await page.evaluate('G.phase');
  ok(ph === 'fight' || ph === 'ult' || ph === 'ko', `เล่นจริงผ่านปุ่ม เริ่มสู้ ได้ (phase=${ph})`);
  await page.screenshot({ path: path.join(SHOTS, `${path.basename(file, '.html')}-fight.png`) });
  if (UI) { // --ui: the ultimate sweep below only matters when game code changed
    ok(!errs.length, 'ไม่มี pageerror / console error ตลอดการเล่น' + (errs.length ? '\n    ' + errs.slice(0, 10).join('\n    ') : ''));
    await page.close(); return;
  }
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
    await screens(browser, f, 'desktop', { viewport: { width: 1280, height: 720 } }, 6);
    await screens(browser, f, 'iphone', { ...IPHONE, viewport: { width: 844, height: 390 } }, 6);
    await settings(browser, f);
    await rotate(browser, f);
    await gameplay(browser, f, names);
  }
  await browser.close();
  console.log(failed ? `\nไม่ผ่าน ${failed} ข้อ` : '\nผ่านทั้งหมด');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
