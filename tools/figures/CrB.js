// 북쪽왕관자리: 별 일곱이 모두 관 띠에 박힌 보석이다. 알페카가 앞의 가장 큰 보석, 양 끝의 θ·ι 는 뒤쪽 띠로 돌아간 보석.
const { Figure } = require('./lib');
const { spark } = require('./_instruments');
const { lighten } = require('./_birds');
const { gem, spiral, RAD } = require('./_treasures');

module.exports = (sky) => {
    const g = new Figure();
    const C = [489, 467]; const RX = 399; const RY = 304; const UP = 0.647; const H = 56; // 별 일곱을 지나는 타원과 띠 높이의 절반
    g.place({ x: C[0], y: C[1], rot: -7.3 }, (h) => {
        const P = (a, up = 0, k = 1, c) => [RX * k * Math.cos(a * RAD), RY * k * Math.sin(a * RAD) - up * UP, c];
        const run = (a0, a1, up, k = 1) => { const n = Math.ceil(Math.abs(a1 - a0) / 11); return Array.from({ length: n + 1 }, (_, i) => P(a0 + (a1 - a0) * i / n, up, k, i % n ? 0 : 1)); };
        const slope = (a) => { const p = P(a - 1); const q = P(a + 1); return Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; };
        const IN = 0.945;

        // 꼭지 장식 하나: 백합 모양 잎 셋과 끝의 진주. 각 a 자리의 띠 위에 선다
        const lily = (a, s, dim) => {
            const turn = 1 / Math.hypot(Math.sin(a * RAD), Math.cos(a * RAD) * 0.76); const k = 0.97;
            const q = (l) => l.map(([x, y, c]) => P(a - x * s * 0.145 * turn, H + y * s, k + y * s * 0.00016, c)); const o = dim ? { f: 0.9, w: 2.8 } : { f: 1.9, w: 3.6 };
            [-1, 1].forEach((m) => {
                h.shape(q([[m * 4, 0, 1], [m * 14, 26], [m * 34, 46], [m * 58, 40], [m * 64, 20], [m * 52, 10, 1], [m * 46, 22], [m * 34, 20], [m * 26, 0, 1]]), { ...o, w: o.w * 0.86 });
                h.line(q([[m * 14, 10], [m * 28, 34], [m * 48, 36]]), { w: 1.6, t: 1, d: dim ? 3 : 2 });
            });
            h.shape(q([[-15, 0, 1], [-14, 24], [-31, 62], [-27, 94], [0, 140, 1], [27, 94], [31, 62], [14, 24], [15, 0, 1]]), o);
            h.line(q([[-7, 14], [-20, 64], [-14, 94], [0, 122]]), { w: 1.6, d: dim ? 3 : 2 }); h.line(q([[7, 14], [20, 64], [14, 94], [0, 122]]), { w: 1.6, d: dim ? 3 : 2 });
            const m = q([[0, 70]])[0]; h.ellipse(m[0], m[1], (dim ? 9 : 10.5) * s, (dim ? 11 : 14) * s, 0, { t: 1, w: 2.2, f: dim ? 1.2 : 2.6, d: 2 }, 6); if (!dim) h.line([[m[0] - 7 * s, m[1] - 2], [m[0], m[1] + 3], [m[0] + 7 * s, m[1] - 2]], { w: 1.4, t: 1, d: 3 });
            const t = q([[0, 152]])[0]; h.circle(t[0], t[1], 11 * s, { w: dim ? 2.4 : 3, f: dim ? 1.4 : 2.2 }, 10); if (!dim) h.line([[t[0] - 5 * s, t[1] - 1], [t[0] - 3 * s, t[1] - 5 * s], [t[0] + 2 * s, t[1] - 6 * s]], { w: 1.6, t: 1, d: 3 });
        };
        // 낮은 꼭지: 구슬을 인 작은 대
        const bud = (a, dim) => { const p = P(a, H, 0.97); const q = P(a, H + 52, 0.977); h.line([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q], { w: dim ? 3 : 4, d: 1 }); h.circle(q[0], q[1] - 3, dim ? 9 : 11, { w: dim ? 2.4 : 3, t: 1, f: dim ? 1.2 : 2 }, 10); };

        // 뒤쪽 띠: 안쪽 벽이 보인다
        h.shape(run(180, 360, -H, IN).concat(run(360, 180, H, IN)), { w: 3.4, f: 0.7 });
        h.line(run(186, 354, -H + 14, IN), { w: 1.6, t: 1 }); h.line(run(186, 354, H - 14, IN), { w: 1.6, t: 1 });
for (let i = 0; i < 26; i += 1) { const a = 204 + i * 5.5; h.line([P(a, H - 18, IN), P(a, H - 34 - 9 * (i % 2), IN)], { w: 1.4, t: 1, d: 3 }); }
        [0, 1, 2, 3, 4].forEach((i) => lily(209 + i * 30, 1.1, true)); [0, 1, 2, 3, 4, 5].forEach((i) => bud(194 + i * 30, true));
        // 테두리 윗면
        h.shape(run(180, 360, H, 1).concat(run(360, 180, H, IN)), { w: 2.8, f: 1.6 });

        // 앞쪽 띠: 바깥벽
        h.shape(run(180, 0, -H).concat(run(0, 180, H)), { w: 4.4, f: 1.7 });
        h.shape(run(180, 0, H).concat(run(0, 180, H, IN)), { w: 2.8, f: 1.9 });
        [H - 13, -H + 13].forEach((u) => h.line(run(177, 3, u, 1.001), { w: 2.2 }));

        // 보석 사이에 새긴 덩굴 소용돌이
        const jewels = [7, 59, 87, 110, 142, 180];
        jewels.slice(0, -1).forEach((a, i) => {
            const b = jewels[i + 1]; const mid = (a + b) / 2; const wide = (b - a) / 2; const p = P(mid); const L = Math.min(62, wide * 5.4 - 34) * (Math.abs(Math.cos(mid * RAD)) > 0.8 ? 0.72 : 1);
            h.place({ x: p[0], y: p[1], rot: slope(mid) }, (k) => {
                [1, -1].forEach((s) => { k.line([[0, 0], [-s * L * 0.3, -s * 13], [-s * L * 0.62, -s * 11], ...spiral([-s * L * 0.72, s * 2], 12, 3, s > 0 ? -80 : 100, -1.15)], { w: 2.2, t: 1 }); });
                k.ellipse(0, 0, 9, 13, 24, { w: 2, t: 1, f: 1.8, d: 2 }, 8);
            });
        });

        // 앞쪽 꼭지 장식: 바깥쪽부터 가운데로
        [15, 165, 44, 134, 74, 104].forEach((a) => bud(a)); [2, 178, 29, 149, 119, 89].forEach((a) => lily(a, a === 2 || a === 178 ? 1.1 : 1.26)); lily(59, 1.5);
    });
    // 별 일곱: 난집에 앉힌 보석. 알페카가 가장 크다
    const cut = [[24, 20, 'oval'], [22, 25, 'oval'], [45, 35, 'oval'], [29, 23, 'cushion'], [23, 23, 'oval'], [29, 23, 'cushion'], [18, 24, 'oval']];
    const D = 57.3; [0, 1, 3, 4, 5, 6, 2].forEach((i) => {
        const [x, y] = sky.stars[i]; const a = Math.atan2((y - C[1]) / RY, (x - C[0]) / RX); const rot = Math.atan2(RY * Math.cos(a), -RX * Math.sin(a)) * D;
        gem(g, x, y, cut[i][0], cut[i][1], i === 1 || i === 6 ? 0 : (rot + 270) % 180 - 90, { kind: cut[i][2], n: i === 2 ? 10 : 8, w: 3 });
        if (i === 2) for (let k = 0; k < 14; k += 1) { const t = k / 14 * 2 * Math.PI; const r = (rot + 180) / D; const u = 63 * Math.cos(t); const v = 50 * Math.sin(t); g.circle(x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r), 5, { w: 2, f: 2, d: 2 }, 6); }
    });
    [[838, 806, 30], [902, 756, 17]].forEach(([x, y, r]) => spark(g, x, y, r, { w: 2.2, f: 1.8, waist: 0.16, facets: false }));
    return lighten(g, (p) => { const x = p.p.filter((_, i) => i % 2 === 0); return Math.max(...x) - Math.min(...x) < 14; });
};
module.exports.alt = '일곱 보석이 박힌 아리아드네의 왕관';
module.exports.notes = [[2, '관 앞쪽의 가장 큰 보석'], [3, '앞쪽 띠의 보석'], [1, '오른쪽 끝의 보석'], [5, '왼쪽 띠의 보석'], [0, '뒤쪽 띠의 보석'], [6, '왼쪽 끝의 보석'], [4, '앞쪽 띠의 보석']];
