# ศึกสติ๊กแมน — คู่มือสำหรับ Claude

เกมดวลดาบคาตานะสติ๊กแมน AI สู้ AI ผู้ใช้นั่งดูและอัดคลิป เล่นบน iPhone ผ่าน GitHub Pages
(https://phanthakandt.github.io/stickman-duel/ ซึ่ง deploy จาก branch `gh-pages`)

## ดีไซน์เกมและไอเดีย
- ทิศทางเกม โหมด "เส้นทางนักดาบ" การปลดล็อกตัวละคร ฉายาปรมาจารย์ และการเซฟ อยู่ใน **`docs/design.md`** อ่านก่อนทำงานที่เกี่ยวกับเรื่องเหล่านี้
- ในไฟล์นั้น "ตัดสินใจแล้ว" ใช้เป็นข้อกำหนดได้ "ข้อเสนอ" ยังไม่ใช่ข้อกำหนด และ "คำถามเปิด" ต้องถามผู้ใช้ก่อน ห้ามเสนอทิศทางที่อยู่ในรายการ "ปฏิเสธแล้ว" ซ้ำ
- เมื่อผู้ใช้ตัดสินใจเรื่องใหม่ ให้อัปเดต `docs/design.md` ด้วย

## กติกาการทำงาน
- **ตอบเป็นภาษาไทยเสมอ**
- ถ้าผู้ใช้แค่ถามความเห็นหรือขอคำแนะนำ ให้ตอบก่อน และ**ห้ามแก้โค้ดจนกว่าผู้ใช้จะสั่ง**
- ห้ามเปลี่ยนค่าในเกม (ค่าพลัง ดาเมจ ภาพ เสียง AI) ถ้าผู้ใช้ไม่ได้สั่ง ถ้างานเป็นการจัดโครงสร้างโค้ดหรือแตะเอนจินโดยไม่ตั้งใจเปลี่ยนผลเกม ต้องพิสูจน์ด้วย `node tools/sim.js 1 --compare tools/baseline/134c2da.json` ว่าผลเหมือนเดิมทุกแมตช์ (552 แมตช์ = ทุกคู่ของ 24 ตัวครบทั้งสองฝั่ง ไม่ตรงแม้แมตช์เดียวคือมีอะไรเปลี่ยน ไม่ต้องรันเกมต่อคู่มากกว่านี้) งานที่แก้แค่หน้าจอไม่ต้องรัน

### ขั้นตอนหลังแก้โค้ดทุกครั้ง
1. แก้โค้ด
2. ตรวจ syntax: `for f in js/engine/*.js js/fighters/*.js js/main.js; do node --check $f; done`
3. ทดสอบในเบราว์เซอร์ (Playwright) ต้องไม่มี pageerror: `NODE_PATH=<ที่ติดตั้ง playwright-core>/node_modules node tools/browser-test.js`
   (ติดตั้งครั้งเดียวนอก repo: `npm i --prefix <โฟลเดอร์ชั่วคราว> playwright-core` ใช้ Chrome ที่มีในเครื่อง)
   - งานที่แก้แค่ UI (index.html, CSS, ui.js ส่วนหน้าจอ, SVG) ใช้ `--ui` พอ: ตรวจหน้าจอและเล่นจริงผ่านปุ่ม ข้ามการไล่ใช้ไม้ตายทุกตัว (ราว 1–2 นาที)
   - งานที่แตะโค้ดเกม (engine/fighters) ต้องรันเต็มชุด ไม่ใส่ `--ui`
4. รวมไฟล์เดียว: `node tools/bundle.js` → `dist/stickman-duel.html`
5. commit แล้ว push ทั้ง main และ gh-pages: `git push origin main main:gh-pages`
6. รอ workflow **pages build and deployment** ของ commit นั้นให้เสร็จ (`gh run list --workflow pages-build-deployment` แล้ว `gh run watch <id>`)
7. สรุปสั้นๆ ให้ผู้ใช้ พร้อม hash ของ commit

## โครงสร้างไฟล์
```
index.html               HTML + CSS ของทุกหน้าจอ (ตาม docs/mockup/) + <script src> ตามลำดับ (ลำดับสำคัญ ห้ามสลับ)
js/lib/pixi.min.js       PixiJS v8 (WebGL) ห่อในฟังก์ชันไว้ไม่ให้ตัวแปรรั่ว มีแค่ window.PIXI · ห้ามแก้มือ · sim.js ข้ามโฟลเดอร์ js/lib/
js/engine/core.js        ค่าคงที่ ผืนผ้าใบ ฉากหลัง ระบบลงทะเบียน (defineFighter, addHook, defineState) resetF ท่าทาง ท่าฟันพื้นฐาน (ATK) และ forms
js/engine/audio.js       Web Audio: ตัวช่วยสังเคราะห์เสียง เสียงกลางใน SFX ดนตรี และ sfx()
js/engine/fx.js          อนุภาค ตัวเลขเด้ง ข้อความ เส้นแสง เอฟเฟกต์ที่ใช้ร่วมกัน ระบบวาดขาวดำของท่าที่ถูกยืม (monoRun, monoLayer, monoBuffed)
js/engine/gfx.js         `lowGlow(x0,y0,x1,y1,blur,col,shape)`: แสงเรืองของรูปที่เปลี่ยนทุกเฟรม (วงคลื่น รอยฟัน สายฟ้า) วาดเฉพาะแสงลงผืนเล็กแล้วขยายกลับ ใช้แทน shadowBlur ได้ทุกที่ (คืน false เมื่อปิด ให้วาดแบบเดิม) · `IMG.get(key,w,h,fn)` + `IMG.put/putM`: รูปพร้อมแสงเรืองวาดครั้งเดียวด้วย 2D แล้ว drawImage ทุกเฟรม (ใช้กับของชิ้นเล็กที่วาดทุกเฟรมในชั้นของตัวเอง เช่น แสงดาบ ตา รัศมี เพดานแรม 48 MB สวิตช์ `IMG_ON`) · ห้ามใช้ `GFX.nowDraw` ทีละชิ้นกับของที่วาดทุกเฟรม (ช้ากว่า shadowBlur) · เลเยอร์ WebGL (GFX): `GFX.bake(key,w,h,fn)` วาดรูปครั้งเดียว `GFX.spr(tex,x,y,rot,alpha,add)` วางทุกเฟรมใน draw() (พิกัด W×H) render() เรียก GFX.flush() หลัง ufx/fxs · เช็ก `GFX.ok` ก่อน ถ้าไม่มี WebGL ให้วาด 2D แบบเดิม · ของที่ยืม (`this.mono`) ใช้สี gray() · `GFX.gray(canvas)` ทำขาวดำทั้งชั้นให้ `monoLayer` · `GFX.nowSpr(...)` + `GFX.nowDraw(x0,y0,x1,y1)` วาดแบบบวกแสงทันทีตรงจุดนั้น (รักษาลำดับชั้น ใช้ใน monoLayer ได้ พารามิเตอร์สุดท้ายของ nowSpr คือสี tint: bake รูปสีขาวครั้งเดียวแล้วย้อมได้ทุกสี) · key ของ bake ต้องมีจำนวนจำกัด (ห้ามผูกกับของที่สุ่มใหม่ทุกครั้ง) ไม่อย่างนั้นรูปสะสมจนแรมเต็ม
js/engine/status.js      สถานะกลาง: พิษ ช้า สับสน ผนึกสกิล ตรึง หายจากสนาม ล่องหน ifr dashing
js/engine/combat.js      strike ปัด คริ ko เลือด (hurtHp/healHp) ท่าไม้ตาย (startUlt/runUlt/ultHit) resist สกิล (castSkill/skillHit) การยืมท่า (KIT) ร่างแยก
js/engine/ai.js          DODGE incoming tryDodge brain
js/engine/physics.js     update() ของนักดาบต่อเฟรม step() ของทั้งสนาม เริ่ม/จบยก เวลาช้า (timeWarp)
js/engine/draw.js        drawFighter (วาดเป็นชั้น) HUD ป้ายท่าไม้ตาย render()
js/engine/tournament.js  โหมดไล่ล้มทุกตัวและทัวร์นาเมนต์
js/engine/run.js         เส้นทางนักดาบ (โหมดหลัก): `RUN` 12 ด่าน บอสทุก 4 ด่าน แพ้แล้วจบรอบ หน้าระหว่างด่าน (`#rw`, renderRoute) สถิติใน localStorage `sd-run`
js/fighters/<key>.js     หนึ่งตัวละครหนึ่งไฟล์ ชื่อไฟล์ = key ของท่าไม้ตาย โหลดตามลำดับ id
js/engine/ui.js          หน้าจอทั้งหมด (หน้าแรก เลือกนักดาบ ต่อสู้ เมนูหยุด ตั้งค่า ตารางทัวร์) คำอธิบายสกิล ระดับเสียง เต็มจอ อัดคลิป game loop
js/main.js               ตรวจว่า ROSTER ครบทุก id เริ่มเกม และห่อ strike/skillHit/ultHit ให้รู้ผู้ตี (HITBY) — ต้องโหลดเป็นไฟล์สุดท้าย
tools/sim.js             จำลองการแข่งแบบ headless (ใช้วัดอัตราชนะ และเทียบผลกับ baseline)
tools/runsim.js          จำลองเส้นทางนักดาบทั้งรอบ (12 ด่าน) ใช้จูนความยากของโหมดนี้
tools/baseline/*.json    ผลจำลองอ้างอิง (6775c06 = ก่อนแยกไฟล์ · c8c47a2 = หลังย้อนพฤกษา 22 ตัว · ebcfa63 = หลังเพิ่มภูผาสะท้าน 23 ตัว · 7f6be6f = หลังเพิ่มธุลีมรุ 24 ตัว · 5568ba6 = หลังแส้ทรายแบบใบดาบยืด · 2115710 = หลังไม้ตายก้อนทราย · d1a3e89 = หลังแส้ทรายแบบหวดตามและไม้ตายฟันทั่วสนาม · 134c2da = หลังภูผาสะท้านท่ารอสวน ใช้เทียบงานที่ไม่ควรเปลี่ยนผลเกม · เพิ่มตัวละครแล้วผลของจันทราสะท้อนเปลี่ยนเสมอเพราะสุ่มยืมท่าจากทุกตัว ให้ทำ baseline ใหม่)
tools/bundle.js          รวมทุกไฟล์เป็น dist/stickman-duel.html ไฟล์เดียว
tools/browser-test.js    ทดสอบใน Chrome headless
tools/perf.js            วัดเวลาวาดต่อเฟรมระหว่างอัลติ (`--nogpu 1` เทียบกับการวาด 2D เดิม) ใช้เทียบก่อน/หลังย้ายไป GPU
```
- ทุกไฟล์เป็น **classic script** (ไม่ใช่ ES module) เพื่อให้เปิดจาก `file://` ได้ ตัวแปร `const/let/function` ระดับบนแชร์กันทุกไฟล์
- ชื่อระดับบนใหม่ต้องไม่ชนกับ property ของ `window` (เช่น `top`, `name`, `status`, `parent`, `location`, `open`, `close`) — browser-test ตรวจให้
- ไฟล์ตัวละครโหลดหลังเอนจินแต่ก่อน ui.js: โค้ดระดับบนของไฟล์ตัวละครเรียกได้แค่ของจาก engine (ห้ามเรียก ui ตอนโหลด)
- ผืนวาดปรับขนาดตามจอจริง (`RS` = พิกเซลต่อหน่วยเกม ใน core.js, `render()` ตั้ง transform ทุกเฟรม): วาดทุกอย่างในพิกัด W×H เสมอ ห้ามอ้าง `cv.width`/`dpr` เป็นขนาดสนาม ส่วนผืนวาดชั่วคราวให้ใช้ขนาดเท่า `cv`
- ลำดับการเรียก `Math.random` คือผลของเกม: ย้ายโค้ดได้ แต่ห้ามเปลี่ยนลำดับการสุ่ม ถ้าตั้งใจไม่เปลี่ยนพฤติกรรม

## ระบบตัวละคร: `defineFighter({...})`
เอนจินไม่อ้างชื่อตัวละครเลย ทุกอย่างเฉพาะตัวอยู่ในไฟล์ของตัวนั้น เอนจินอ่านผ่านตาราง (ROSTER, KITS, SKILL, SKILL2, ULT, DODGE, ICON, SKTXT, ACC, FORMS, SFX) และ hook

### ฟิลด์
| ฟิลด์ | ความหมาย |
|---|---|
| `id` | ลำดับใน ROSTER (เลขต่อจากตัวสุดท้าย ห้ามซ้ำ ห้ามเว้น) และต้องเพิ่ม `<script src>` ใน index.html ตามลำดับ id ก่อน ui.js |
| `key` | key ของท่าไม้ตาย = ชื่อไฟล์ = `f.ult` |
| `name stance alt col dark acc style desc agg pb agi jumpy spd pow` | ข้อมูล ROSTER ครบทุกตัว (`alt` = สีร่างแฝด [col, dark]) |
| `pose` | ท่าตั้งดาบ `[lean,gx,gy,sw,t1,s1,t2,s2]` ลงทะเบียนเป็น `ST[stance]` |
| `icon` | SVG ใน viewBox 24×24 (เส้น ไม่ระบายสี) |
| `sktxt` | `[[ชื่อ,คำอธิบาย] ×3]` สกิล 1, สกิล 2, ท่าไม้ตาย (แสดงที่หน้าเลือกตัว) |
| `skill`, `skill2` | `{name, lead, eager?, want(d,f)→0..1, run(f,o,t)→true เมื่อจบ}` ใช้มานา 1/3 และ 2/3 |
| `ult(f,o,e)` | ท่าไม้ตาย `e` = เฟรมหลังฉากเปิด คืน true เมื่อจบ |
| `dodge` | หลบของที่บินมาด้วยการพุ่ง `{wind, skip?, mana:1}` (ใช้สกิล 1) หรือ `{wind, form}` (ใช้ท่า form) |
| `sfx` | เสียงของตัวเอง `{ชื่อ(...){...}}` รวมเข้า SFX เรียกด้วย `sfx('ชื่อ')` ชื่อต้องไม่ซ้ำกับใคร |
| `drawAcc` | ของบนหัว `{back(D)?, head(D)?, noEye?}` — `back` วาดหลังตัว (ผมหาง ผ้าพันคอ) `head` วาดบนหัว `noEye` ไม่วาดตา |
| `state` | ฟิลด์สถานะต่อตัว `{ชื่อ:ค่าเริ่ม}` resetF/spawnClone ตั้งค่าใหม่ทุกยก (array ได้ array ใหม่) ชื่อห้ามซ้ำ |
| `ghost` | บัฟที่มองเห็นได้ซึ่งต้องลบออกตอนวาดเงา/ภาพติดตา เช่น `{fireBody:0}` |
| `hooks` | ดูตารางด้านล่าง |
| `forms` | ท่าฟันแบบคีย์เฟรม `{ชื่อท่า:{name,end,k,keys,hits,lunge?,flip?,fx?,threat?,dk?,keepDash?(t)}}` |
| `magic:false` | ไม่มีสกิล/ไม้ตาย/มานา และไม่ถูกยืมท่า ใช้คู่กับ `hudLabel`, `skLabels`, `skNote` |
| `trail` | ความยาวรอยดาบ (ค่าปกติ 7) |
| `beforeThink(f,o)` | ทำก่อน AI คิดในแต่ละเฟรม |
| `ai:{mid, far, attack}` | AI เฉพาะตัว: `mid(f,o,d,r,atk)` ก่อนเดินเข้า, `far(f,o,d,r)` ตอนอยู่ไกล, `attack(f,o,d,r,atk)` แทนท่าฟันปกติ คืน true ถ้าทำแล้ว |
| `mirror:true` | ตัวยืมท่า (จันทราสะท้อน) พร้อม `kitOf`, `pickSkill`, `castBegin`, `castEnd`, `ultBegin`, `skillPow`, `ultSub` |

### Hook (ทำงานกับ**ทุกตัว**ในสนาม ไม่ใช่แค่เจ้าของ — ต้องเช็กฟิลด์เอง เพราะตัวยืมท่าหรือเป้าหมายก็มีสถานะนั้นได้)
รูปแบบ: `ชื่อ: fn` หรือ `ชื่อ: [ลำดับ, fn]` หรือ `ชื่อ: [[ลำดับ,fn],...]` ทำจากลำดับน้อยไปมาก

| hook | เรียกเมื่อ / คืนค่า | ผู้ใช้ปัจจุบัน (ลำดับ) |
|---|---|---|
| `tick(f,o)` | ทุกเฟรมของนักดาบแต่ละคน (ไม่ทำซ้ำในจังหวะเร็วของเวลาช้า) | 100 breath ไฟ · 200 status พิษ/ช้า · 300 glacier น้ำแข็ง · 400 status banished · 500 status vanish · 600 holy ฟื้นเลือด · 700 chrono · 800 status ifr · 900 holy ม่าน/พันธสัญญา · 950 mist · 1000 status สับสน/ผนึก/หมอก · 1100 status dashing · 1200 status ตรึง · 1300 roar · 1400 quake ล้างท่ารอสวนเมื่อหลุดจากท่า · 1500 sand ดาบทราย (นับเวลาและฟาดแส้จากระยะไกลเอง จึงใช้ได้ทั้งเจ้าของและตัวยืมท่า) |
| `hurt(o,d,magic)` | ก่อนหักเลือด คืนดาเมจที่เหลือ หรือ `null` = ไม่หักเลย | 100 pure · 200 holy · 300 breath · 400 roar |
| `heal(o,h)` | ก่อนเพิ่มเลือด คืนค่าที่เหลือ หรือ `null` | 100 holy |
| `resist(o,d,x,y)` | ดาเมจเวท (สกิล/ไม้ตาย) ตัวแรกที่คืนค่าไม่ใช่ undefined ชนะ | 100 holy · 200 pure |
| `evade(f,o,kind)` | ก่อนฟัน/สกิลโดน (`kind` = 'strike' / 'skill') คืน true = พลาด | mist · quake (ท่ารอสวน: พลาดแล้วตั้ง `o.qTrig` ให้สวนกลับ) |
| `cutMul(f)` | ตัวคูณดาเมจฟัน | glacier |
| `heavy(f)` | true = ฟันทะลวงการ์ด | roar |
| `sureCrit(f)` | true = คริแน่นอน (ทุกตัวถูกเรียก) | roar |
| `dmgText(o,dd,crit)` | ข้อความตัวเลขดาเมจ คืน string หรือ null | breath |
| `onCut(f,o)` | หลังฟันโดน | 100 breath · 200 glacier · 300 chrono |
| `unseen(f,o)` | true = AI ของ f มองไม่เห็นท่าของ o | mist |
| `timeWarp()` | คืน `{f, div}` = f เร็ว 2 เท่า คู่ต่อสู้ขยับ 1 ใน div เฟรม | chrono |
| `afterMove()` | หลังทั้งสองฝั่งขยับในเฟรม | chrono |
| `buffed(f)` | true = ตัวยืมท่ากำลังถือบัฟที่ยืมมา (วาดขาวดำ) | breath roar holy chrono quake sand |
| `tint(f)` | สีตัว `{body,rim}` หรือ null | roar |
| `alpha(f)` | ความโปร่งใสของตัว หรือ null | mist |
| `drawAura/drawGlow/drawCrown/drawOver/drawFront(D)` | ชั้นวาดใน drawFighter: หลังสุด → รอบตัว → เหนือหัว → ทับตัว → หน้าสุด | breath / roar / roar / glacier(100) roar(200) / glacier |
| `hudBar(f,i,x,y,w)` | วาดเพิ่มบนหลอดเลือด | roar |
| `bladeHide(f)` | true = ไม่วาดใบดาบเหล็ก (แสง แกนขาว และรอยดาบ) ให้ `drawBlade` วาดแทน | — (ตอนนี้ยังไม่มีตัวไหนใช้) |
| `drawBlade({f,s,g,tip,at,q0,q1})` | วาดใบดาบเองเมื่อ `bladeHide` เป็น true (พิกัดของตัว `at(len)` = จุดบนใบดาบห่างด้าม len) | — |

`D` = `{f,s,hip,neck,head,hx,hy,flash,body,rim,wv,shape}` (ตำแหน่งในพิกัดของตัว `shape(pts,fill)` วาดรูปหลายเหลี่ยมมีขอบ)

ตัวช่วยที่ใช้บ่อย: `isMirror(f)`, `monoRun(on,fn)`, `hiddenFx(o)`, `foeOf(f)`, `skillHit`, `ultHit`, `cut`, `hurtHp`, `healHp`, `afflict`, `spawnClone`, `pop`, `burst`, `sparks`, `flashFx`, `slashFx`, `streak`, `marker`, `afterimages`

## เพิ่มตัวละครใหม่ (ใช้ `js/fighters/chrono.js` เป็นต้นแบบ)
- [ ] สร้าง `js/fighters/<key>.js` เรียก `defineFighter` ครบทุกฟิลด์ id ต่อจากตัวสุดท้าย
- [ ] เพิ่ม `<script src="js/fighters/<key>.js">` ใน index.html ต่อจากตัวสุดท้าย (ก่อน ui.js)
- [ ] **ผู้ชาย** ชื่อไทยเท่ๆ (ชื่อนี้คือ**ชื่อดาบ** ไม่ใช่ชื่อคน) สี (`col`/`dark`/`alt`) ไม่ซ้ำใคร มีของบนหัวของตัวเอง (`acc` + `drawAcc`) **ห้ามใช้ดอกไม้**
- [ ] สกิล 1, สกิล 2, ท่าไม้ตาย ภาพสวย มีเสียง Web Audio ครบ (`sfx`) มี `icon` และ `sktxt`
- [ ] ตัวยืมท่าต้องยืมสกิลได้: ทุกอย่างที่สร้างใน skill/ult ใช้ `f` (ไม่อ้างชื่อตัวเอง) อนุภาคใน tick ของบัฟให้ห่อ `monoRun(isMirror(f),...)` และเพิ่ม `buffed` ถ้ามีบัฟที่มองเห็น — ของที่ยืมต้องเป็นขาวดำ
- [ ] เมื่อเป้าหมายหายตัว/ถูกเนรเทศ/เป็นร่างแยก ต้องไม่มีเอฟเฟกต์ค้าง (เช็ก `hiddenFx(o)` ใน upd/draw ของ ufx/props)
- [ ] สถานะใหม่ใส่ใน `state` hook ใหม่ใส่ลำดับที่ไม่ชนกับตาราง
- [ ] อัตราชนะราว 50%: ระหว่างจูนใช้ `node tools/sim.js 2 <id>` (84 เกม คลาดได้ราว ±11% พอบอกทิศทาง) แล้วยืนยันครั้งเดียวตอนจบด้วย `node tools/sim.js 4 <id>` (168 เกม ±7.5%) · ภาพรวมทุกตัว: `node tools/sim.js 2`
- [ ] แก้จำนวนนักดาบใน README
- [ ] ตรวจหน้าเลือกนักดาบบนเดสก์ท็อปและ iPhone แนวนอน (แถวละ 6) ด้วย `tools/browser-test.js` แล้วดูภาพ

## การตัดสินใจของผู้ใช้ที่ต้องเคารพ
- ไม่ nerf **นทีสมุทร**, **เทวาพิพากษ์**, **วัชระไร้เวท**, **จันทราสะท้อน**
- สายพลังกายแรงกว่าสายเวทนิดหน่อย
- ไม่ต้องบาลานซ์รายคู่ให้เป๊ะ ดูอัตราชนะรวมของแต่ละตัว
- พฤกษาพนาลี (`grove.js`) ย้อนกลับเป็นเวอร์ชันเดิมแล้ว (ต้นไม้ใหญ่ฮีล ต้นกล้าไม่ฮีล เถาวัลย์ไม่ดูดเลือด) ผู้ใช้เห็นว่าสมดุลกว่าเวอร์ชันฮีลแรง

## เครื่องมือ
- `node tools/sim.js [เกมต่อคู่=4] [index ตัวละคร] [--html ไฟล์] [--seed 1] [--hpm 2] [--workers n] [--out ไฟล์] [--compare ไฟล์]`
  จำลองแบบ headless (PRNG มี seed ทุกแมตช์) พิมพ์อัตราชนะ `--compare` เทียบทีละแมตช์กับ baseline (ไม่ตรงแม้แมตช์เดียว = exit 1)
  - เกมต่อคู่นับแยกฝั่ง (a,b) กับ (b,a) จึง `1` = ครบทุกคู่ทั้งสองฝั่ง เทียบกับ baseline ที่ทำไว้ด้วยจำนวนเกมมากกว่าได้ (เทียบเฉพาะแมตช์ที่มี)
  - ความแม่นของอัตราชนะต่อตัว (95%): 42 เกม ±15% · 84 เกม ±11% · 168 เกม ±7.5% · 400 เกม ±5%
- `node tools/runsim.js [รอบต่อตัว=50] [--pick rand|<เลขการ์ด>] [--hero i] [--seed 1] [--workers n] [--out ไฟล์]`
  จำลองเส้นทางนักดาบทั้งรอบ พิมพ์อัตราชนะแต่ละด่าน อัตราผ่านครบ ผลต่อตัว และผลของการ์ดแต่ละใบ · 50 รอบต่อตัว (1100 รอบ) ใช้เวลาราว 3 นาทีบน 2 คอร์ อัตราผ่านครบคลาดราว ±1.7%
- `node tools/bundle.js` → `dist/stickman-duel.html`
- `node tools/browser-test.js [ไฟล์ html ...]`
