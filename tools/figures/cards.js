/*
 * 도감 카드용 그림을 미리 그려 둔다.  node tools/figures/cards.js [약어 ...] [--out 폴더] [--sheet 파일.png]
 *   assets/cards/<약어>.webp    등록한 뒤(그림이 켜진 모습)
 *   assets/cards/<약어>-0.webp  등록하기 전(별자리선과 희미한 윤곽)
 *   assets/cards/<약어>-m.webp  전체 지도에 얹는 작은 그림(배경 없음). 그림의 범위에서 사방 24 만큼 넓게 잡는다.
 * 카드 열두 장을 휴대폰에서 매번 그리면 스크롤이 끊긴다. 카드만 그림 파일로 두고, 큰 성도는 그 자리에서 그린다.
 */
const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const { skeleton, value, abbreviations } = require('./sky');
const { compile } = require('./build');
const root = path.join(__dirname, '..', '..');
const args = process.argv.slice(2);
const take = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : null; };
const out = take('--out') || path.join(root, 'assets', 'cards'); const sheet = take('--sheet');
const wanted = args.length ? args : abbreviations.filter((a) => fs.existsSync(path.join(__dirname, `${a}.js`)));
const W = 480; const H = 400;
// 전체 지도에서 차지하는 크기에 맞춘 픽셀 수: 넓은 별자리일수록 크게
const SKY_LINES = value('SKY_LINES'); const rad = Math.PI / 180;
const apart = (p, q) => Math.acos(Math.min(1, Math.sin(p[1] * rad) * Math.sin(q[1] * rad) + Math.cos(p[1] * rad) * Math.cos(q[1] * rad) * Math.cos((p[0] - q[0]) * rad))) / rad;
const mapSide = (abbr) => { const points = SKY_LINES[abbr].flat(); let wide = 0; points.forEach((p) => points.forEach((q) => { wide = Math.max(wide, apart(p, q)); })); return Math.max(90, Math.min(520, Math.round(wide * 6.6))); };

(async () => {
    fs.mkdirSync(out, { recursive: true });
    const skies = value('SKY_STARS'); const browser = await chromium.launch(); const page = await browser.newPage();
    page.on('pageerror', (e) => { console.error('오류', e.message); process.exitCode = 1; });
    await page.setContent('<body style="margin:0;background:#04111b"></body>');
    await page.addScriptTag({ path: path.join(root, 'figures.js') });
    let total = 0; const made = [];
    for (const abbr of wanted) {
        const figure = compile(abbr); const bones = skeleton(abbr);
        const sky = skies.map((s) => { const p = bones.place(s[0], s[1]); return p && Math.abs(p[0] - 500) < 1100 && Math.abs(p[1] - 500) < 1100 && !bones.stars.some((b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < 3) ? [Math.round(p[0]), Math.round(p[1]), s[2]] : null; }).filter(Boolean);
        const shots = await page.evaluate(({ figure: f, lines, sky: back, W: w, H: h }) => [0, 1].map((lit) => {
            const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
            const g = x.createRadialGradient(w * 0.5, h * 0.42, 10, w / 2, h / 2, w * 0.66);
            g.addColorStop(0, lit ? '#13294a' : '#0c2136'); g.addColorStop(0.6, lit ? '#0a1a33' : '#081726'); g.addColorStop(1, '#05101c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
            const m = SkyFigure.fit(f, w, h, 0.07); const P = (s) => [m.x + s[0] * m.k, m.y + s[1] * m.k];
            back.forEach((s) => { if (s[2] > 5.1) return; const [a, b] = P(s); if (a < 0 || b < 0 || a > w || b > h) return; x.globalAlpha = lit ? 0.5 : 0.34; x.fillStyle = '#dce8ff'; x.beginPath(); x.arc(a, b, 0.7 + (5.1 - s[2]) * 0.36, 0, 7); x.fill(); }); x.globalAlpha = 1;
            SkyFigure.draw(x, f, { width: w, height: h, map: m, progress: lit, detail: 1, dpr: 2 });
            x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = lit ? 'rgba(150,226,246,.5)' : 'rgba(117,214,239,.95)'; x.lineWidth = lit ? 2 : 2.6;
            lines.forEach((l) => { x.beginPath(); l.forEach((i, j) => x[j ? 'lineTo' : 'moveTo'](...P(f.stars[i]))); x.stroke(); });
            f.stars.forEach((s) => { const [a, b] = P(s); const r = Math.max(2.6, 5.2 - s[2] * 0.62); const q = x.createRadialGradient(a, b, 0, a, b, r * 3.4); q.addColorStop(0, 'rgba(214,236,255,.62)'); q.addColorStop(1, 'rgba(214,236,255,0)'); x.fillStyle = q; x.fillRect(a - r * 4, b - r * 4, r * 8, r * 8); x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, r * 0.72, 0, 7); x.fill(); });
            return c.toDataURL('image/webp', 0.82);
        }), { figure, lines: bones.lines, sky, W, H });
        const small = await page.evaluate(({ figure: f, side }) => {
            const [x0, y0, x1, y1] = SkyFigure.prepare(f).bounds.map((v, i) => (i < 2 ? Math.floor(v) - 24 : Math.ceil(v) + 24)); const k = side / Math.max(x1 - x0, y1 - y0);
            const c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * k); c.height = Math.round((y1 - y0) * k);
            SkyFigure.draw(c.getContext('2d'), f, { width: c.width, height: c.height, map: { k, x: -x0 * k, y: -y0 * k }, progress: 1, detail: 1, dpr: 1.7 });
            // 뒤에 놓인 이웃 그림이 비치지 않게, 그림이 있는 자리 밑에 어두운 하늘색을 깐다
            const q = c.getContext('2d'); const data = q.getImageData(0, 0, c.width, c.height); const v = data.data; const base = [6, 20, 36];
            for (let i = 0; i < v.length; i += 4) {
                const a = v[i + 3] / 255; const under = 0.86 * Math.min(1, Math.max(0, a - 0.1) * 3.2); const all = a + under * (1 - a); if (!all) continue;
                for (let j = 0; j < 3; j += 1) v[i + j] = (v[i + j] * a + base[j] * under * (1 - a)) / all;
                v[i + 3] = all * 255;
            }
            q.putImageData(data, 0, 0);
            return c.toDataURL("image/webp", 0.72);
        }, { figure, side: mapSide(abbr) });
        { const bytes = Buffer.from(small.split(',')[1], 'base64'); total += bytes.length; fs.writeFileSync(path.join(out, `${abbr}-m.webp`), bytes); }
        shots.forEach((data, lit) => { const bytes = Buffer.from(data.split(',')[1], 'base64'); total += bytes.length; fs.writeFileSync(path.join(out, `${abbr}${lit ? '' : '-0'}.webp`), bytes); });
        made.push([abbr, ...shots]);
    }
    console.log(`${made.length}장 × 3, 모두 ${(total / 1024).toFixed(0)}KB, 한 장 평균 ${(total / 3072 / made.length).toFixed(1)}KB`);
    if (sheet) {
        await page.setViewportSize({ width: 1290, height: 900 });
        await page.evaluate((list) => { document.body.style.cssText = 'margin:0;padding:10px;background:#0a1d2c;display:flex;flex-wrap:wrap;gap:10px;color:#fff;font:12px sans-serif'; document.body.innerHTML = list.map(([a, x, y]) => `<div>${a}<br><img src="${x}" width="150"><img src="${y}" width="150" style="margin-left:4px"></div>`).join(''); }, made);
        await page.waitForTimeout(400); await page.screenshot({ path: sheet, fullPage: true });
    }
    await browser.close();
})().catch((e) => { console.error(e.stack.split('\n').slice(0, 6).join('\n')); process.exit(1); });
