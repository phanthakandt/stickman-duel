#!/usr/bin/env node
/* ตัวจำลองการต่อสู้ของศึกสติ๊กแมน: โหลดเกมจริงใน node ด้วย DOM ปลอม แล้วให้ AI สู้กันเองแบบไม่มีหน้าจอ

   ใช้:  node tools/sim.js [จำนวนเกมต่อคู่=4] [index ตัวละคร] [ตัวเลือก]
     ไม่ใส่ index      รันทุกคู่ (22×21 คู่ สลับฝั่งซ้ายขวา) แล้วสรุปอัตราชนะของทุกตัว
     ใส่ index         รันเฉพาะคู่ที่มีตัวนั้น (ทั้งฝั่งซ้ายและขวา) แล้วสรุปผลกับคู่ต่อสู้แต่ละตัว
   ตัวเลือก:
     --html <ไฟล์>     ไฟล์เกมที่จะโหลด (ค่าเริ่มต้น index.html) ใช้ได้ทั้งแบบแยกไฟล์ (<script src>) และแบบไฟล์เดียว
     --seed <n>        seed ของการสุ่ม (ค่าเริ่มต้น 1) แต่ละแมตช์ใช้ seed ของตัวเองที่คำนวณจาก seed นี้ จึงได้ผลเดิมทุกครั้ง
     --hpm <n>         พลังชีวิต ×1 / ×1.5 / ×2 (ค่าเริ่มต้น 2 เหมือนในเกม)
     --workers <n>     จำนวน worker ที่รันพร้อมกัน (ค่าเริ่มต้น จำนวนคอร์ - 1)
     --out <ไฟล์>      บันทึกผลทุกแมตช์เป็น JSON (ผู้ชนะ จำนวนเฟรม HP สุดท้าย ฯลฯ) ไว้ใช้เป็น baseline
     --compare <ไฟล์>  เทียบผลทุกแมตช์กับไฟล์ baseline ถ้าไม่ตรงแม้แมตช์เดียว จะจบด้วย exit code 1
   แต่ละแมตช์เรียก render() ทุก 2 เฟรม (เหมือนเล่นที่ความเร็ว 2×) เพื่อให้โค้ดวาดภาพถูกรันและถูกตรวจไปด้วย */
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

// lets the harness reach the game's own variables (they are script-level let/const, not window properties)
const EXPOSE = `globalThis.__sim={
  get ROSTER(){return ROSTER},get G(){return G},get F(){return F},
  setup(a,b,hpm){HPM=hpm;picks=[a,b];G={f:0};fxs=[];GT=null;TN=null;newMatch();G.phase='intro';G.pt=0;G.locked=true},
  step(){step()},render(){render()}};`;

function loadGame(htmlFile) {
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

/* ---------- one match ---------- */
const MAX_FRAMES = 60 * 60 * 30; // half an hour of game time: anything longer is reported as a stalemate
function playMatch(game, a, b, g, seed, hpm) {
  const { sim, state } = game;
  state.rand = prng(mix(seed, a, b, g)); state.calls = 0;
  sim.setup(a, b, hpm);
  let h = 0, n = 0;
  while (sim.G.phase !== 'over' && n < MAX_FRAMES) {
    sim.step(); n++;
    if (n % 2 === 0) sim.render();
    const F = sim.F; // a running checksum of both fighters, so any drift shows even if the winner happens to stay the same
    for (const f of F) h = mix(h, Math.round(f.x * 64), Math.round(f.y * 64), Math.round(f.hp * 1e6), f.st.length, f.t);
  }
  const F = sim.F, w = F.findIndex(f => f.wins >= 2);
  return { a, b, g, w: w < 0 ? null : (w === 0 ? a : b), frames: n, rounds: sim.G.round, wins: F.map(f => f.wins), hp: F.map(f => f.hp), rnd: state.calls, sum: h >>> 0 };
}

/* ---------- worker ---------- */
if (!isMainThread) {
  const { html, jobs, seed, hpm } = workerData;
  const game = loadGame(html);
  for (const [a, b, g] of jobs) parentPort.postMessage(playMatch(game, a, b, g, seed, hpm));
  parentPort.postMessage('done');
  return;
}

/* ---------- main ---------- */
const argv = process.argv.slice(2), opt = { html: 'index.html', seed: 1, hpm: 2, workers: Math.max(1, require('os').cpus().length - 1) }, pos = [];
for (let i = 0; i < argv.length; i++) {
  const k = argv[i];
  if (k.startsWith('--')) { opt[k.slice(2)] = argv[++i]; } else pos.push(k);
}
const games = +(pos[0] ?? 4), only = pos[1] != null ? +pos[1] : null;
const root = path.join(__dirname, '..'), html = path.resolve(fs.existsSync(opt.html) ? opt.html : path.join(root, opt.html));
const seed = +opt.seed, hpm = +opt.hpm, nW = +opt.workers;

const probe = loadGame(html), ROSTER = probe.sim.ROSTER.map(r => r.name), N = ROSTER.length;
if (only != null && !(only >= 0 && only < N)) { console.error(`index ต้องอยู่ระหว่าง 0 ถึง ${N - 1}`); process.exit(2); }
const jobs = [];
for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
  if (a === b || (only != null && a !== only && b !== only)) continue;
  for (let g = 0; g < games; g++) jobs.push([a, b, g]);
}
console.log(`จำลอง ${jobs.length} แมตช์ (${games} เกมต่อคู่${only != null ? ' เฉพาะ ' + ROSTER[only] : ''}) · HP ×${hpm} · seed ${seed} · ${nW} worker · ${path.relative(process.cwd(), html) || html}`);
const t0 = Date.now(), results = [];
const chunks = Array.from({ length: nW }, () => []);
jobs.forEach((j, i) => chunks[i % nW].push(j));
let live = 0, failed = false;
const finish = () => {
  results.sort((p, q) => p.a - q.a || p.b - q.b || p.g - q.g);
  const sec = ((Date.now() - t0) / 1000).toFixed(1), stale = results.filter(r => r.w == null).length;
  console.log(`เสร็จใน ${sec} วินาที${stale ? ` · เสมอ/ค้าง ${stale} แมตช์` : ''}`);
  const wr = (x, list) => { const m = list.filter(r => r.a === x || r.b === x); return [m.filter(r => r.w === x).length, m.length]; };
  const line = (label, [w, n]) => `${label.padEnd(18)} ${String(w).padStart(4)}/${String(n).padEnd(4)} ${(100 * w / Math.max(1, n)).toFixed(1).padStart(5)}%`;
  if (only != null) {
    console.log('\n' + line(ROSTER[only] + ' (รวม)', wr(only, results)));
    for (let o = 0; o < N; o++) if (o !== only) console.log('  vs ' + line(ROSTER[o], wr(only, results.filter(r => r.a === o || r.b === o))));
  } else {
    const rows = ROSTER.map((nm, i) => ({ nm, i, v: wr(i, results) })).sort((p, q) => q.v[0] / q.v[1] - p.v[0] / p.v[1]);
    console.log(''); rows.forEach(r => console.log(line(`${String(r.i).padStart(2)} ${r.nm}`, r.v)));
  }
  if (opt.out) { fs.writeFileSync(opt.out, JSON.stringify({ html: path.basename(html), games, seed, hpm, matches: results }, null, 0).replace(/\},\{/g, '},\n{')); console.log(`\nบันทึกผล ${results.length} แมตช์ไว้ที่ ${opt.out}`); }
  if (opt.compare) {
    const base = JSON.parse(fs.readFileSync(opt.compare, 'utf8')), key = r => `${r.a},${r.b},${r.g}`, bm = new Map(base.matches.map(r => [key(r), r]));
    let same = 0, diff = [], missing = 0;
    for (const r of results) {
      const o = bm.get(key(r)); if (!o) { missing++; continue; }
      const k = ['w', 'frames', 'rounds', 'rnd', 'sum'].find(x => r[x] !== o[x]) || (JSON.stringify(r.hp) !== JSON.stringify(o.hp) ? 'hp' : JSON.stringify(r.wins) !== JSON.stringify(o.wins) ? 'wins' : null);
      if (k) diff.push({ r, o, k }); else same++;
    }
    console.log(`\nเทียบกับ ${opt.compare}: ตรงกัน ${same}/${results.length} แมตช์${missing ? ` · ไม่มีใน baseline ${missing}` : ''}`);
    diff.slice(0, 15).forEach(({ r, o, k }) => console.log(`  ไม่ตรง ${ROSTER[r.a]} vs ${ROSTER[r.b]} เกม ${r.g}: ${k} ${JSON.stringify(o[k])} → ${JSON.stringify(r[k])}`));
    if (diff.length || missing) process.exitCode = 1;
  }
  if (failed) process.exitCode = 1;
};
chunks.forEach(list => {
  if (!list.length) return; live++;
  const w = new Worker(__filename, { workerData: { html, jobs: list, seed, hpm } });
  w.on('message', m => { if (m === 'done') return; results.push(m); if (results.length % 200 === 0) process.stdout.write(`  ${results.length}/${jobs.length}\r`); });
  w.on('error', e => { failed = true; console.error('worker ผิดพลาด:', e && e.stack || e); });
  w.on('exit', () => { if (--live === 0) finish(); });
});
