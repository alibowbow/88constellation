/*
 * 그림 확인용.  node tools/figures/render.js Leo [Tau ...] [--out 폴더] [--zoom x,y,폭]
 *   <약어>.png       왼쪽 큰 그림 = 등록한 뒤 성도 / 오른쪽 위 = 별과 선 없이 그림만 / 오른쪽 아래 = 도감 카드 크기(등록 전·후)
 *                    거꾸로 서거나 누운 그림(module.exports.turn 이 있을 때)은 오른쪽 위에 똑바로 돌려서 보여 준다.
 *   <약어>-grid.png  좌표 눈금과 별 번호. 그림 파일이 아직 없으면 별만 나온다.
 *   <약어>-zoom.png  --zoom 800,280,220 처럼 주면 그 자리(왼쪽 위 x, y 와 폭)를 크게 본다. 얼굴·손을 다듬을 때 쓴다.
 * 별이 그림 위에 있는지, 크기와 범위가 알맞은지도 검사해 글로 알려 준다.
 */
const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const { skeleton, value } = require('./sky');
const { compile } = require('./build');
const { engine, inside } = require('./lib');
const args = process.argv.slice(2); const k = args.indexOf('--out');
const out = k >= 0 ? args.splice(k, 2)[1] : path.join(require('os').tmpdir(), 'figures');
const z = args.indexOf('--zoom'); const zoom = z >= 0 ? args.splice(z, 2)[1].split(',').map(Number) : null;
const root = path.join(__dirname, '..', '..');
process.stdout.on('error', () => {});

function check(abbr, figure, names) {
    const ready = engine.prepare(JSON.parse(JSON.stringify(figure)));
    const faces = ready.parts.filter((p) => p.part.k === 's' && p.part.f); const drawn = ready.parts.filter((p) => p.line);
    const loose = figure.stars.map((s, i) => {
        if (faces.some((p) => inside(s[0], s[1], p.line))) return null;
        let d = 1e9; drawn.forEach((p) => p.line.forEach((q) => { d = Math.min(d, Math.hypot(q[0] - s[0], q[1] - s[1])); }));
        return d > 12 ? `${i}번 ${names[i]}(${s[0]},${s[1]}) ${Math.round(d)}만큼 벗어남` : null;
    }).filter(Boolean);
    const [x0, y0, x1, y1] = ready.bounds.map(Math.round); const size = JSON.stringify(figure).length / 1024;
    const notes = [];
    if (loose.length) notes.push(`별이 그림 밖에 있음: ${loose.join(' / ')}`);
    if (Math.min(x0, y0) < -200 || Math.max(x1, y1) > 1200) notes.push('범위가 넓음(-200~1200 안을 권함)');
    if (size > 30) notes.push('데이터가 큼(30KB 이하를 권함): 비늘·털은 scales·pattern·fur 로');
    if (!figure.alt) notes.push('alt 없음'); if (!(figure.notes || []).length) notes.push('notes 없음');
    if ((figure.notes || []).some((n) => !figure.stars[n[0]] || !n[1])) notes.push('notes 의 별 번호가 잘못됨');
    console.log(`${abbr}: 별 ${figure.stars.length}개, 조각 ${figure.parts.length}, ${size.toFixed(1)}KB, 범위 x ${x0}~${x1} y ${y0}~${y1}${notes.length ? `\n  ⚠ ${notes.join('\n  ⚠ ')}` : '  ✓ 검사 통과'}`);
}

(async () => {
    fs.mkdirSync(out, { recursive: true });
    const skies = value('SKY_STARS');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1560, height: 1000 } });
    page.on('pageerror', (e) => console.log('오류', e.message));
    await page.setContent('<style>*{margin:0}body{background:#050b18}canvas{display:block}</style><canvas id="c"></canvas>');
    await page.addScriptTag({ path: path.join(root, 'figures.js') });
    for (const abbr of args) {
        const bones = skeleton(abbr); const file = path.join(__dirname, `${abbr}.js`); let figure = null;
        if (fs.existsSync(file)) { figure = compile(abbr); check(abbr, figure, bones.names); }
        console.log(bones.stars.map((s, i) => `  ${i}: ${s[0]},${s[1]} 등급 ${s[2]} ${bones.names[i]}`).join('\n')); console.log(`  선: ${JSON.stringify(bones.lines)}`);
        const sky = skies.map((s) => { const p = bones.place(s[0], s[1]); return p && Math.abs(p[0] - 500) < 720 && Math.abs(p[1] - 500) < 720 && !bones.stars.some((b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < 3) ? [p[0], p[1], s[2]] : null; }).filter(Boolean);
        const turn = figure ? require(file).turn || 0 : 0;
        await page.evaluate(({ figure: f, bones: b, sky: back, abbr: name, turn }) => {
            const canvas = document.getElementById('c'); const x = canvas.getContext('2d');
            const night = (X, Y, w, h) => { const g = x.createRadialGradient(X + w * 0.48, Y + h * 0.42, 8, X + w / 2, Y + h / 2, w * 0.75); g.addColorStop(0, '#101d3a'); g.addColorStop(1, '#040a17'); x.fillStyle = g; x.fillRect(X, Y, w, h); };
            window.bounds = f ? SkyFigure.prepare(f).bounds : [100, 100, 900, 900];
            const panel = (X, Y, w, h, options) => {
                const layer = document.createElement('canvas'); layer.width = w; layer.height = h; const y = layer.getContext('2d');
                const m = f ? SkyFigure.fit(f, w, h, options.card ? 0.05 : 0.06) : { k: w / 1000, x: 0, y: 0 };
                if (options.sky) back.forEach((s) => { if (s[2] > 5.6) return; y.globalAlpha = 0.45; y.fillStyle = '#dce8ff'; y.beginPath(); y.arc(m.x + s[0] * m.k, m.y + s[1] * m.k, Math.max(0.6, 0.5 + (5.4 - s[2]) * 0.42), 0, 7); y.fill(); }); y.globalAlpha = 1;
                if (f) SkyFigure.draw(y, f, { width: w, height: h, map: m, progress: options.progress, detail: options.card ? 1 : 3, dpr: options.card ? 2 : 1 });
                if (options.lines) {
                    const P = (s) => [m.x + s[0] * m.k, m.y + s[1] * m.k];
                    y.strokeStyle = `rgba(117,211,239,${0.85 - 0.5 * options.progress})`; y.lineWidth = options.card ? 2.4 : 1.5;
                    b.lines.forEach((l) => { y.beginPath(); l.forEach((i, j) => y[j ? 'lineTo' : 'moveTo'](...P(b.stars[i]))); y.stroke(); });
                    b.stars.forEach((s) => { const [A, B] = P(s); const r = options.card ? 2.6 : Math.max(2, 5.4 - s[2] * 0.75); if (!options.card) { const g = y.createRadialGradient(A, B, 0, A, B, r * 4); g.addColorStop(0, 'rgba(220,236,255,.7)'); g.addColorStop(1, 'rgba(220,236,255,0)'); y.fillStyle = g; y.fillRect(A - r * 4, B - r * 4, r * 8, r * 8); } y.fillStyle = '#fff'; y.beginPath(); y.arc(A, B, r, 0, 7); y.fill(); });
                }
                x.drawImage(layer, X, Y);
            };
            canvas.width = 1560; canvas.height = 1000; x.fillStyle = '#071022'; x.fillRect(0, 0, 1560, 1000);
            night(0, 0, 1000, 1000); panel(0, 0, 1000, 1000, { progress: 1, sky: true, lines: true });
            night(1010, 0, 550, 550); x.save(); x.beginPath(); x.rect(1010, 0, 550, 550); x.clip(); x.translate(1285, 275); x.rotate(-turn * Math.PI / 180); const near = turn % 90 ? 0.86 : 1; x.scale(near, near); panel(-275, -275, 550, 550, { progress: 1 }); x.restore();
            [0, 1].forEach((p) => { x.fillStyle = '#0d1b33'; x.fillRect(1010 + p * 280, 562, 270, 210); panel(1010 + p * 280, 562, 270, 210, { progress: p, lines: true, card: true }); });
            [0, 1].forEach((p) => { x.save(); x.fillStyle = '#0d1b33'; x.fillRect(1010 + p * 280, 784, 270, 210); x.restore(); panel(1050 + p * 280, 804, 190, 170, { progress: p ? 0.45 : 1, card: true }); });
            x.fillStyle = '#a9bad4'; x.font = '15px sans-serif'; x.fillText(name, 12, 988);
        }, { figure, bones: { stars: bones.stars, lines: bones.lines }, sky, abbr, turn });
        if (figure) await page.screenshot({ path: path.join(out, `${abbr}.png`) });
        await page.evaluate(({ figure: f, bones: b, names }) => {
            const canvas = document.getElementById('c'); const x = canvas.getContext('2d'); const B = window.bounds;
            const x0 = Math.min(0, Math.floor(B[0] / 100) * 100); const y0 = Math.min(0, Math.floor(B[1] / 100) * 100); const x1 = Math.max(1000, Math.ceil(B[2] / 100) * 100); const y1 = Math.max(1000, Math.ceil(B[3] / 100) * 100);
            const S = 1000 / Math.max(x1 - x0, y1 - y0) * 1.0; const m = { k: S, x: 40 - x0 * S, y: 24 - y0 * S };
            canvas.width = 1060; canvas.height = 1040; x.fillStyle = '#060d1c'; x.fillRect(0, 0, 1060, 1040);
            if (f) { const layer = document.createElement('canvas'); layer.width = 1060; layer.height = 1040; SkyFigure.draw(layer.getContext('2d'), f, { width: 1060, height: 1040, map: m, progress: 1, detail: 3, dpr: 1 }); x.globalAlpha = 0.8; x.drawImage(layer, 0, 0); x.globalAlpha = 1; }
            x.font = '12px sans-serif';
            for (let v = Math.ceil(x0 / 50) * 50; v <= x1; v += 50) { const X = m.x + v * S; x.strokeStyle = v % 100 ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.24)'; x.beginPath(); x.moveTo(X, m.y + y0 * S); x.lineTo(X, m.y + y1 * S); x.stroke(); if (v % 100 === 0) { x.fillStyle = '#ffb3a7'; x.fillText(v, X - 10, 16); } }
            for (let v = Math.ceil(y0 / 50) * 50; v <= y1; v += 50) { const Y = m.y + v * S; x.strokeStyle = v % 100 ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.24)'; x.beginPath(); x.moveTo(m.x + x0 * S, Y); x.lineTo(m.x + x1 * S, Y); x.stroke(); if (v % 100 === 0) { x.fillStyle = '#ffb3a7'; x.fillText(v, 4, Y + 4); } }
            x.strokeStyle = 'rgba(255,120,120,.75)'; x.lineWidth = 1.4; b.lines.forEach((l) => { x.beginPath(); l.forEach((i, j) => x[j ? 'lineTo' : 'moveTo'](m.x + b.stars[i][0] * S, m.y + b.stars[i][1] * S)); x.stroke(); });
            b.stars.forEach((s, i) => { const X = m.x + s[0] * S; const Y = m.y + s[1] * S; x.fillStyle = '#ff6b6b'; x.beginPath(); x.arc(X, Y, Math.max(3, 8 - s[2]), 0, 7); x.fill(); x.font = 'bold 14px sans-serif'; const text = `${i} ${names[i]}`; x.lineWidth = 3; x.strokeStyle = '#060d1c'; x.strokeText(text, X + 9, Y - 6); x.fillStyle = '#fff'; x.fillText(text, X + 9, Y - 6); });
        }, { figure, bones: { stars: bones.stars, lines: bones.lines }, names: bones.names });
        await page.setViewportSize({ width: 1060, height: 1040 }); await page.screenshot({ path: path.join(out, `${abbr}-grid.png`) }); await page.setViewportSize({ width: 1560, height: 1000 });
        if (figure && zoom) {
            await page.evaluate(({ figure: f, zoom: [zx, zy, zw] }) => {
                const canvas = document.getElementById('c'); const x = canvas.getContext('2d'); canvas.width = 900; canvas.height = 900; x.fillStyle = '#0a1430'; x.fillRect(0, 0, 900, 900); const k = 900 / zw;
                SkyFigure.draw(x, f, { width: 900, height: 900, map: { k, x: -zx * k, y: -zy * k }, progress: 1, detail: 3, dpr: 1 });
                x.font = '12px sans-serif'; const step = zw > 300 ? 50 : 20;
                for (let v = Math.ceil(zx / step) * step; v < zx + zw; v += step) { x.strokeStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.moveTo((v - zx) * k, 0); x.lineTo((v - zx) * k, 900); x.stroke(); x.fillStyle = '#ffb3a7'; x.fillText(v, (v - zx) * k + 2, 11); }
                for (let v = Math.ceil(zy / step) * step; v < zy + zw; v += step) { x.strokeStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.moveTo(0, (v - zy) * k); x.lineTo(900, (v - zy) * k); x.stroke(); x.fillStyle = '#ffb3a7'; x.fillText(v, 2, (v - zy) * k - 2); }
            }, { figure, zoom });
            await page.setViewportSize({ width: 900, height: 900 }); await page.screenshot({ path: path.join(out, `${abbr}-zoom.png`) }); await page.setViewportSize({ width: 1560, height: 1000 });
        }
        console.log(`  → ${figure ? `${path.join(out, `${abbr}.png`)}  ` : ''}${path.join(out, `${abbr}-grid.png`)}${figure && zoom ? `  ${path.join(out, `${abbr}-zoom.png`)}` : ''}`);
    }
    await browser.close();
})().catch((e) => { console.error(e.stack.split('\n').slice(0, 6).join('\n')); process.exit(1); });
