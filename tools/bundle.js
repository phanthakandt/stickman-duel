#!/usr/bin/env node
/* รวมเกมเป็นไฟล์เดียว: node tools/bundle.js [ไฟล์ปลายทาง]
   อ่าน index.html แล้วแทน <script src="..."> แต่ละอันด้วยโค้ดของไฟล์นั้นแบบ inline (ยังเป็นคนละ <script> ตามลำดับเดิม)
   ผลลัพธ์ค่าเริ่มต้น: dist/stickman-duel.html เปิดได้ทันทีโดยไม่ต้องมีโฟลเดอร์ js/ */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(ROOT, 'dist', 'stickman-duel.html'));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let n = 0;
const bundled = html.replace(/<script\s+src="([^"]+)"\s*><\/script>/g, (_, src) => {
  const code = fs.readFileSync(path.join(ROOT, src), 'utf8').replace(/\r\n/g, '\n');
  if (/<!--|<script/i.test(code)) throw new Error(src + ': มี <!-- หรือ <script ในโค้ด ซึ่งทำให้ HTML ตีความผิดเมื่อ inline');
  n++;
  return `<script>/* ${src} */\n${code.replace(/<\/script/gi, '<\\/script')}</script>`;
});
if (!n) throw new Error('ไม่พบ <script src> ใน index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, bundled);
console.log(`รวม ${n} ไฟล์ → ${path.relative(ROOT, out)} (${(Buffer.byteLength(bundled) / 1024).toFixed(0)} KB)`);
