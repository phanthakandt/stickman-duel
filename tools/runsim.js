#!/usr/bin/env node
/* ตัวจำลองเส้นทางนักดาบ: เล่นทั้งรอบ (12 ด่าน) แบบ headless ด้วยโค้ดเกมจริง ใช้จูนความยากของโหมดนี้

   ใช้:  node tools/runsim.js [จำนวนรอบต่อตัว=50] [ตัวเลือก]
   ตัวเลือก:
     --items 0         ไม่ซื้อไอเทม (ค่าเริ่มต้น หลังชนะซื้อทุกชิ้นที่ซื้อไหว ลำดับสุ่ม)
     --pick rand       วิธีเลือกการ์ด: rand = สุ่ม 1 ใน 3 (ค่าเริ่มต้น) · <เลขการ์ด> = เลือกใบนั้นทุกครั้งที่โผล่ ไม่โผล่ก็สุ่ม
     --hero <index>    เฉพาะตัวนี้ (ค่าเริ่มต้น ทุกตัว)
     --html <ไฟล์>     ไฟล์เกม (ค่าเริ่มต้น index.html)
     --seed <n>        seed (ค่าเริ่มต้น 1) รอบที่ s ของตัว h ใช้ seed ของตัวเองเสมอ ผลจึงเหมือนเดิมทุกครั้ง
     --workers <n>     จำนวน worker (ค่าเริ่มต้น จำนวนคอร์ − 1)
     --out <ไฟล์>      บันทึกทุกรอบเป็น JSON
   พิมพ์: อัตราชนะแต่ละด่าน (บอส B) · อัตราผ่านครบ 12 ด่าน · ของแต่ละตัว · อัตราชนะด่านเมื่อถือการ์ดแต่ละใบ 0 / 1 / 2+ ใบ (ไม่นับด่านแรก)
   ความแม่น: 1100 รอบ (50 ต่อตัว) อัตราผ่านครบคลาดราว ±1.7% แต่ของแต่ละตัว (50 รอบ) คลาดราว ±8% */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

/* ---------- loading the game into a sandbox ---------- */
function gameScripts(htmlFile) { // [{code, file}] in page order; inline scripts and <script src> alike
  const html = fs.readFileSync(htmlFile, 'utf8'), dir = path.dirname(htmlFile), out = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
  while ((m = re.exec(html))) {
    const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(m[1]);
    if (src) { const f = path.join(dir, src[1]); out.push({ code: fs.readFileSync(f, 'utf8'), file: f }); }
    else if (m[2].trim()) out.push({ code: m[2], file: htmlFile + '#inline' + out.length });
  }
  return out.filter(s => !/[\\/]js[\\/]lib[\\/]/.test(s.file) && !/^\/\* js\/lib\//.test(s.code)); // skip third-party libraries (PixiJS): drawing only, no game logic
}
// a stand-in for every DOM object: any property gives back the same object, calling or constructing it does too
function domProxy() {
  const target = function () {};
  const P = new Proxy(target, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return hint => (hint === 'string' ? '' : 0);
      if (k === Symbol.iterator) return function* () {};
      if (typeof k === 'symbol') return undefined;
      return P;
    },
    set() { return true; }, apply() { return P; }, construct() { return P; },
    has() { return true; }, deleteProperty() { return true; },
  });
  return P;
}
// mulberry32: a small seeded PRNG that stands in for Math.random
function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mix = (...n) => { let h = 2166136261 >>> 0; for (const x of n) { h ^= x >>> 0; h = Math.imul(h, 16777619) >>> 0; h ^= h >>> 13; } return h >>> 0; };

function loadGame(htmlFile, EXPOSE) {
  const P = domProxy(), state = { rand: Math.random, calls: 0 };
  const sb = {
    document: P, navigator: P, location: P, MutationObserver: P, Image: P,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800,
    addEventListener() {}, removeEventListener() {}, requestAnimationFrame() { return 0; }, cancelAnimationFrame() {},
    setTimeout() { return 0; }, clearTimeout() {}, setInterval() { return 0; }, clearInterval() {},
    performance, console, URL,
    __rand: () => { state.calls++; return state.rand(); },
  };
  sb.window = sb; sb.self = sb; sb.globalThis = sb;
  const ctx = vm.createContext(sb);
  vm.runInContext('Math.random=function(){return __rand()};', ctx);
  const scripts = gameScripts(htmlFile);
  if (!scripts.length) throw new Error('ไม่พบ <script> ใน ' + htmlFile);
  if (scripts.length === 1 && /^\s*\{[\s\S]*\}\s*$/.test(scripts[0].code)) { // the old single-file game: everything sits inside one { } block
    const c = scripts[0].code, i = c.lastIndexOf('}');
    scripts[0].code = c.slice(0, i) + '\n' + EXPOSE + '\n' + c.slice(i);
  } else scripts.push({ code: EXPOSE, file: 'sim-expose.js' });
  for (const s of scripts) vm.runInContext(s.code, ctx, { filename: s.file });
  return { sim: sb.__sim, state };
}

/* ---------- one run ---------- */
const RUN_EXPOSE = `globalThis.__sim={
  get ROSTER(){return ROSTER},get G(){return G},get RUN(){return RUN},get OPTS(){return RUN_OPTS},
  begin(h){HPM=2;G={f:0};fxs=[];GT=null;TN=null;runStart(h)},
  draw(h,n){return runDraw(h,n)},
  buy(k){return runBuy(k)},
  itemKeys(){return RUN_ITEMS.map(t=>t[0])},
  stage(){runStage();G.phase='intro';G.pt=0;G.locked=true},
  step(){step()}};`;
const MAX_FRAMES = 60 * 60 * 30;
function playRun(game, hero, s, seed, pick, items) {
  const R = game.sim, st = game.state;
  st.rand = prng(mix(seed + s, hero, 7919));
  R.begin(hero);
  const stages = [];
  for (;;) { // the starting card, then a card after every win (the same order of draws as the game: offer, then the foe's cards)
    if (items && R.RUN.idx > 0) { const order = R.itemKeys().sort(() => st.rand() - .5); for (const k of order) R.buy(k); } // the shop: after each win, buy whatever can be afforded, in random order
    const offer = R.draw(hero, 3);
    let k = offer.indexOf(pick); if (k < 0) k = Math.floor(st.rand() * offer.length);
    R.RUN.picks.push(offer[k]);
    R.stage();
    let n = 0; while (R.G.phase !== 'runnext' && R.G.phase !== 'runend' && n < MAX_FRAMES) { R.step(); n++; }
    const won = R.G.phase === 'runnext' || (R.G.phase === 'runend' && !!R.RUN.clear);
    stages.push({ foe: R.RUN.foe ? R.RUN.queue[R.RUN.foe.i] : null, won, picks: R.RUN.picks.slice(), items: R.RUN.items.slice(), frames: n });
    if (!won || R.G.phase === 'runend') break;
  }
  return { hero, s, cleared: stages.filter(x => x.won).length, stages };
}

/* ---------- worker ---------- */
if (!isMainThread) {
  const { html, jobs, seed, pick, items } = workerData;
  const game = loadGame(html, RUN_EXPOSE);
  for (const [h, s] of jobs) parentPort.postMessage(playRun(game, h, s, seed, pick, items));
  parentPort.postMessage('done');
  return;
}

/* ---------- main ---------- */
const argv = process.argv.slice(2), opt = { html: 'index.html', seed: 1, pick: 'rand', workers: Math.max(1, require('os').cpus().length - 1) }, pos = [];
for (let i = 0; i < argv.length; i++) { const k = argv[i]; if (k.startsWith('--')) opt[k.slice(2)] = argv[++i]; else pos.push(k); }
const items = opt.items !== '0', runs = +(pos[0] ?? 50), seed = +opt.seed, nW = +opt.workers, pick = opt.pick === 'rand' ? -1 : +opt.pick;
const root = path.join(__dirname, '..'), html = path.resolve(fs.existsSync(opt.html) ? opt.html : path.join(root, opt.html));
const probe = loadGame(html, RUN_EXPOSE), NAMES = probe.sim.ROSTER.map(r => r.name), OPTS = probe.sim.OPTS.map(o => [o[0], o[1], o[2]]);
const heroes = opt.hero != null ? [+opt.hero] : NAMES.map((_, i) => i);
const jobs = []; for (const h of heroes) for (let s = 0; s < runs; s++) jobs.push([h, s]);
console.log(`จำลอง ${jobs.length} รอบ (${runs} รอบต่อตัว) · เลือกการ์ด ${pick < 0 ? 'สุ่ม' : OPTS[pick][0]} · ${items ? 'ซื้อไอเทมที่ซื้อไหว' : 'ไม่ซื้อไอเทม'} · seed ${seed} · ${nW} worker`);
const t0 = Date.now(), res = [], chunks = Array.from({ length: nW }, () => []);
jobs.forEach((j, i) => chunks[i % nW].push(j));
let live = 0;
const pct = (a, b) => (100 * a / Math.max(1, b)).toFixed(1).padStart(5) + '%';
const finish = () => {
  res.sort((p, q) => p.hero - q.hero || p.s - q.s);
  console.log(`เสร็จใน ${((Date.now() - t0) / 1000).toFixed(0)} วินาที\n\nด่าน   ไปถึง  ชนะ`);
  for (let i = 0; i < 12; i++) {
    const at = res.map(r => r.stages[i]).filter(Boolean);
    console.log(`${String(i + 1).padStart(3)}${(i + 1) % 4 ? '  ' : ' B'} ${String(at.length).padStart(6)} ${pct(at.filter(x => x.won).length, at.length)}`);
  }
  console.log(`\nผ่านครบ 12 ด่าน ${pct(res.filter(r => r.cleared === 12).length, res.length)} ของ ${res.length} รอบ\n\nตัวละคร            ผ่านครบ  ผ่านเฉลี่ย`);
  heroes.map(h => { const rr = res.filter(r => r.hero === h); return [h, rr.filter(r => r.cleared === 12).length / rr.length, rr.reduce((a, r) => a + r.cleared, 0) / rr.length]; })
    .sort((p, q) => q[1] - p[1] || q[2] - p[2])
    .forEach(([h, c, a]) => console.log(`${String(h).padStart(2)} ${NAMES[h].padEnd(16)} ${pct(c * 100, 100)} ${a.toFixed(2).padStart(6)}`));
  console.log('\nการ์ด (ชนะด่านเมื่อถือ 0 / 1 / 2+ ใบ, จำนวนด่าน)');
  OPTS.forEach(([nm, rare, mg], k) => {
    const b = [[0, 0], [0, 0], [0, 0]];
    for (const r of res) r.stages.forEach((x, i) => { if (i) { const c = Math.min(2, x.picks.filter(p => p === k).length); b[c][0] += x.won; b[c][1]++; } });
    console.log(`${String(k).padStart(2)} ${nm.padEnd(16)}${rare ? 'R' : ' '}${mg ? 'M' : ' '} ` + b.map(([w, n]) => n ? `${pct(w, n)} (${n})`.padEnd(15) : '  —'.padEnd(15)).join(''));
  });
  if (opt.out) { fs.writeFileSync(opt.out, JSON.stringify({ html: path.basename(html), runs, seed, pick, names: NAMES, res })); console.log(`\nบันทึกไว้ที่ ${opt.out}`); }
};
chunks.forEach(list => {
  if (!list.length) return; live++;
  const w = new Worker(__filename, { workerData: { html, jobs: list, seed, pick, items } });
  w.on('message', m => { if (m === 'done') return; res.push(m); if (res.length % 100 === 0) process.stderr.write(`  ${res.length}/${jobs.length}\r`); });
  w.on('error', e => { console.error('worker ผิดพลาด:', e && e.stack || e); process.exitCode = 1; });
  w.on('exit', () => { if (--live === 0) finish(); });
});
