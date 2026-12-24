// 화실과 작업실의 도구 여섯 장(Nor · Cae · Pic · Scl · For · Ret)이 함께 쓰는 부품: 나뭇결, 끈의 고리, 돌조각.
const { random, mix } = require('./lib');

// 나뭇결. f(u, v) 는 판 위의 자리, u0~u1 은 결의 방향, v0~v1 은 폭.  knots: [[u, v, 크기], ...] 옹이를 피해 결이 휜다
function grain(g, f, [u0, u1], [v0, v1], n = 4, { knots = [], seed = 3, wave = 0.05, o = {}, short = 0.35 } = {}) {
    const rnd = random(seed); const wide = Math.abs(v1 - v0); const sway = rnd() * 6;
    knots.forEach(([u, v, s]) => { g.shape([f(u - s * 1.5, v), f(u - s * 0.5, v - s * 0.55), f(u + s * 0.7, v - s * 0.45), f(u + s * 1.6, v), f(u + s * 0.6, v + s * 0.5), f(u - s * 0.6, v + s * 0.5)], { w: 1.6, f: 0.9, t: 0, d: 3, ...o }); });
    for (let i = 0; i < n; i += 1) {
        const v = v0 + (v1 - v0) * (i + 0.5) / n; const a = u0 + (u1 - u0) * short * rnd() * (i % 2 ? 1 : 0.3); const b = u1 - (u1 - u0) * short * rnd() * (i % 2 ? 0.3 : 1);
        const m = Math.max(5, Math.round(Math.abs(b - a) / 70) + 2); const list = [];
        for (let j = 0; j <= m; j += 1) {
            const u = a + (b - a) * j / m; let w = v + wide * wave * Math.sin(u * 0.013 + sway + i * 0.5);
            knots.forEach(([ku, kv, s]) => { const d = (u - ku) / (s * 2.6); const side = Math.sign(v - kv) || 1; const near = Math.max(0, 1 - Math.abs(v - kv) / (s * 2.4)); w += side * s * 0.95 * near * Math.exp(-d * d); });
            list.push(f(u, w));
        }
        g.line(list, { w: 1.5, d: 3, ...o });
    }
}

// 각진 돌조각: 앞면과 어두운 옆면
function chip(g, x, y, r, rot = 0, o = {}) {
    const P = (a, k, c = 1) => [x + r * k * Math.cos((a + rot) * Math.PI / 180), y + r * k * Math.sin((a + rot) * Math.PI / 180), c];
    const p = [P(-150, 1), P(-80, 0.85), P(-20, 1.05), P(35, 0.8), P(110, 1), P(165, 0.7)];
    g.shape(p.flatMap((q, i) => [q, mix(q, p[(i + 1) % p.length], 0.5)]), { w: 2.6, f: 1.5, ...o });
    const c = P(10, 0.18, 0); g.line([p[1], c, p[4]], { w: 1.6, d: 3, ...o, f: 0 }); g.line([c, mix(c, p[3], 0.5), p[3]], { w: 1.6, d: 3, ...o, f: 0 });
}

module.exports = { grain, chip };
