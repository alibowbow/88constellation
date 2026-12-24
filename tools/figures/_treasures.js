/*
 * 보물과 제기 여덟 장(Lyr · Lib · Crt · Ara · CrB · CrA · Tri · TrA)이 함께 쓰는 부품.
 * 소용돌이, 깎은 보석, 구슬 띠, 안으로 줄인 다각형, 화환 잎, 번개무늬.
 */
const { frame, polar, mix, pts, resample, tube } = require('./lib');
const RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;

// 소용돌이 선. a0 에서 시작해 turns 바퀴 돌며 r0 → r1 로 줄어든다. turns 가 음수면 반대로 돈다
const spiral = (c, r0, r1, a0, turns, n = Math.ceil(Math.abs(turns) * 11) + 1) => Array.from({ length: n }, (_, i) => polar(c, lerp(r0, r1, Math.pow(i / (n - 1), 0.85)), (a0 + 360 * turns * i / (n - 1)) * RAD));

// 다각형을 무게중심 쪽으로 줄인다
const shrink = (v, k) => { const p = pts(v); const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); return p.map((q) => [...mix(c, q, k), q[2]]); };

/*
 * 깎은 보석. kind: 'oval' 타원 브릴리언트  'cushion' 모난 돌  'drop' 물방울  'round' 카보숑
 *   (x, y) 가운데, rx·ry 반지름, rot 기운 각.  금테(난집)를 두르고 그 안에 돌을 앉힌다
 */
function gem(g, x, y, rx, ry, rot = 0, { kind = 'oval', n = 8, rim = 1.26, claws = 0, t = 1, f = 2.2, w = 2.6, d = 1 } = {}) {
    g.place({ x, y, rot }, (h) => {
        if (rim > 1) {
            const m = kind === 'cushion' ? 4 : 0;
            if (m) h.shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => (a * b > 0 ? [[a * rx * rim, b * ry * rim * 0.62], [a * rx * rim * 0.72, b * ry * rim]] : [[a * rx * rim * 0.72, b * ry * rim], [a * rx * rim, b * ry * rim * 0.62]])).map((p) => [...p, 1]), { w: w * 1.1, f: 1.5, d });
            else h.shape(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI; return [rx * rim * Math.cos(a), ry * rim * Math.sin(a)]; }), { w: w * 1.1, f: 1.5, d });
        }
        const edge = kind === 'cushion' ? [[1, -0.55], [1, 0.55], [0.62, 1], [-0.62, 1], [-1, 0.55], [-1, -0.55], [-0.62, -1], [0.62, -1]] : Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * Math.PI; return [Math.cos(a), Math.sin(a)]; });
        const girdle = edge.map(([a, b]) => [a * rx, b * ry, kind === 'round' ? 0 : 1]);
        h.shape(girdle, { w, t, f, d });
        if (kind === 'round') { h.line([[-rx * 0.6, -ry * 0.1], [-rx * 0.4, -ry * 0.5], [0, -ry * 0.66]], { w: 2, t, d: 2 }); return; }
        const table = edge.map(([a, b]) => [a * rx * 0.55, b * ry * 0.55, 1]);
        h.shape(table, { w: w * 0.7, t, f: f * 1.25, d: 2 });
        edge.forEach((e, i) => h.line([girdle[i], mix(girdle[i], table[i], 0.5), table[i]], { w: 1.6, t, d: 2 }));
const zig = table.flatMap((p, i) => [p, [...mix(girdle[i], girdle[(i + 1) % edge.length], 0.5).slice(0, 2), 1]]); h.line(zig.concat([zig[0]]), { w: 1.2, t, d: 3 });
        h.line([[-rx * 0.32, -ry * 0.18], [-rx * 0.18, -ry * 0.34], [rx * 0.06, -ry * 0.38]], { w: 1.8, t: 0, d: 3 });
    });
}

// 선을 따라 늘어놓은 구슬
function beads(g, v, n, r, o = {}) { resample(v, n).forEach((p) => g.circle(p[0], p[1], r, { w: 1.7, f: 1.5, d: 2, ...o }, 8)); }

// 번개무늬 띠: a → b 직선 위에 높이 high 로 n 칸
function meander(g, a, b, n, high, o = {}) {
    const f = frame(a, b); const u = f.length_ / n;
    for (let i = 0; i < n; i += 1) g.line([[0, 0], [0, 1], [0.84, 1], [0.84, 0.28], [0.4, 0.28], [0.4, 0.62]].map(([p, q]) => f((i + 0.08 + p) * u, -q * high, 1)), { w: 1.5, t: 1, d: 3, ...o });
}

// 리본 끈: 'x,y,반너비 ...'. 반너비가 좁아지는 곳에서 뒤집힌 듯 보이고, 끝은 제비 꼬리로 갈라진다
function ribbon(g, v, { folds = [-0.35, 0.4], notch = 0.07, w = 3, t = 1, f = 1.3, d = 1 } = {}) {
    const b = tube(v, { cap: 'flat' }); const e = (list) => list.map((p) => [p[0], p[1]]); const l = e(b.left); const r = e(b.right);
    g.shape([[...l[0], 1], ...l.slice(1, -1), [...b.point(1, -1.15), 1], [...b.point(1 - notch, 0), 1], [...b.point(1, 1.15), 1], ...r.slice(1, -1).reverse(), [...r[0], 1]], { w, t, f, d });
    folds.forEach((k, i) => g.line(b.side(k, 0.03 + i * 0.05, 0.9 - i * 0.06), { w: i ? 1.4 : 1.8, t, d: i ? 3 : 2 }));
    return b;
}

// 월계수 잎: (x, y) 에서 a 도 쪽으로 길이 l, 반너비 h. 가장자리가 살짝 물결치고 끝이 뾰족하다.  half: 옆맥을 넣을 쪽(0 이면 양쪽)
function laurel(g, x, y, a, l, h, { bend = 0.06, veins = 4, half = 0, w = 3, t = 0, f = 1.6, d = 1, vt = 1 } = {}) {
    g.place({ x, y, rot: a }, (k) => {
        const p = (u, v, c) => [l * u, bend * l * 4 * u * (1 - u) + v * h, c];
        k.shape([p(-0.03, 0, 1), p(0.14, -0.5), p(0.34, -0.97), p(0.55, -0.93), p(0.8, -0.5), p(1, 0, 1), p(0.8, 0.52), p(0.57, 0.95), p(0.33, 0.95), p(0.14, 0.5)], { w, t, f, d });
        k.line([p(0.02, 0), p(0.46, 0), p(0.92, 0)], { w: 2, t: vt, d: 2 });
        for (let i = 0; i < veins; i += 1) { const u = 0.17 + 0.56 * i / Math.max(1, veins - 1); const r = 0.88 * Math.sin(Math.PI * Math.min(0.96, u + 0.1)); [-1, 1].forEach((v) => { if (half && v !== half) return; k.line([p(u, 0), p(u + 0.12, v * r * 0.78)], { w: 1.4, t: vt, d: 3 }); }); }
    });
}

module.exports = { laurel, ribbon, RAD, lerp, spiral, shrink, gem, beads, meander };
