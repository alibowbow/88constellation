// 나침반자리: γ 가 열린 뚜껑의 모서리, α 가 짐벌 고리와 바늘 끝, β 가 방위 장미의 서쪽, ζ Pup 이 나무 함의 앞면. 배에서 쓰는 상자 나침반.
const { Figure, resample } = require('./lib');
const { RAD, poly, seg, view, screw } = require('./_instruments');
const { studs, rope } = require('./_ship');

module.exports = () => {
    const g = new Figure();
    const V = view([500, 590], 11, 55); const B = 280; const H = 200;
    const P = (r, a, y = 0, c) => { const q = V(r * Math.cos(a * RAD), y, r * Math.sin(a * RAD)); return c ? [q[0], q[1], 1] : q; }; // 판 위의 극좌표(-90 이 뒤쪽)
    const ring = (r, o, y = 0, n = 20) => g.shape(Array.from({ length: n }, (_, i) => P(r, i * 360 / n, y)), o);
    const arc = (r, a0, a1, o, y = 0) => { const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 18) + 1); g.line(Array.from({ length: n }, (_, i) => P(r, a0 + (a1 - a0) * i / (n - 1), y)), o); };
    const face = (F, x0, x1, y0, y1, o) => g.shape(poly([F(x0, y0), F(x1, y0), F(x1, y1), F(x0, y1)]), o);

    // 뚜껑: 두께, 안쪽 판, 돋을새김한 배
    const tip = 3 * RAD; const L = (x, t, z = 0) => V(x, t * Math.cos(tip) + z * Math.sin(tip), -B - t * Math.sin(tip) + z * Math.cos(tip));
    g.shape(poly([L(-B, 0, -34), L(-B, 560, -34), L(-B, 560, 0), L(-B, 0, 0)]), { w: 3, f: 0.8 });
    g.shape(poly([L(-B, 560, -34), L(B, 560, -34), L(B, 560, 0), L(-B, 560, 0)]), { w: 3, f: 1.2 });
    face((x, t) => L(x, t), -B, B, 0, 560, { w: 4, f: 1.6 });
    face((x, t) => L(x, t), -B + 34, B - 34, 40, 526, { w: 3, f: 0.7 });
    face((x, t) => L(x, t), -B + 48, B - 48, 58, 508, { w: 1.7, t: 1, f: 0.6, d: 2 });
    const E = (r, a, k = 0.98) => L(r * Math.cos(a * RAD), 290 + r * k * Math.sin(a * RAD));
    g.shape(Array.from({ length: 18 }, (_, i) => E(196, i * 20)), { w: 2.6, t: 1, f: 1 }); g.shape(Array.from({ length: 18 }, (_, i) => E(182, i * 20)), { w: 1.6, t: 1, f: 0.8, d: 3 });
    [45, 135, 225, 315].forEach((a) => { const s = [Math.sign(Math.cos(a * RAD)), Math.sign(Math.sin(a * RAD))]; const c = (x, y, k) => { const q = L(s[0] * (216 - x), 290 + s[1] * (210 - y)); return k ? [...q, 1] : q; }; g.shape([c(0, 0, 1), c(30, 8), c(58, 30), c(74, 8, 1), c(40, -2)], { w: 1.8, t: 1, f: 1.3, d: 2 }); g.shape([c(0, 0, 1), c(8, 30), c(30, 58), c(8, 74, 1), c(-2, 40)], { w: 1.8, t: 1, f: 1.3, d: 2 }); });
    const K = (v) => v.trim().split(/\s+/).map((t) => { const [x, y] = t.replace('!', '').split(',').map(Number); return [...L(x, 290 + y), t.endsWith('!') ? 1 : 0]; });
    g.line(K('0,-70 0,30 0,150'), { w: 3, t: 1, d: 2 });
    g.shape(K('-92,112! 0,122 92,112! 112,60 112,10 92,-42! 40,-22 -40,-22 -92,-42! -112,10 -112,60'), { w: 2.8, t: 1, f: 1.3 });
    g.line(K('-112,113 0,124 112,113'), { w: 3, t: 1, d: 2 }); [-0.5, 0, 0.5].forEach((u) => g.line(K(`${u * 172},112 ${u * 216},44 ${u * 170},-22`), { w: 1.5, t: 1, d: 3 }));
    g.shape(K('-132,-34! -128,-66 -96,-92 0,-100 92,-92 126,-62 134,-20! 112,-48 80,-62 0,-68 -84,-62 -114,-52'), { w: 2.8, t: 1, f: 1.5 });
    g.line(K('0,150! -24,158 -48,146 -74,156'), { w: 2.4, t: 1, d: 2 });
    [[-108, 0], [-122, 24]].forEach(([y, m]) => g.line(Array.from({ length: 9 }, (_, i) => L(-140 + m + (280 - 2 * m) * i / 8, 290 + y + (i % 2 ? 7 : -5))), { w: 2, t: 1, d: 2 }));

    // 나무 함: 받침, 옆면, 앞면, 윗면
    const side = (x) => (z, y) => V(x, y, z); const front = (z) => (x, y) => V(x, y, z);
    face(side(-B - 16), -B - 16, B + 16, -H - 26, -H + 14, { w: 3.2, f: 0.8 }); face(front(B + 16), -B - 16, B + 16, -H - 26, -H + 14, { w: 3.6, f: 1.7 });
    g.shape(poly([V(-B - 16, -H + 14, -B - 16), V(B + 16, -H + 14, -B - 16), V(B + 16, -H + 14, B + 16), V(-B - 16, -H + 14, B + 16)]), { w: 3, f: 1.3 });
    face(side(-B), -B, B, -H + 14, 0, { w: 3.4, f: 0.8 }); face(side(-B), -B + 34, B - 34, -H + 42, -30, { w: 2, f: 0.7, d: 2 });
    face(front(B), -B, B, -H + 14, 0, { w: 3.8, f: 1.5 });
    face(front(B), -B + 40, B - 40, -H + 42, -30, { w: 2.4, f: 1, d: 2 });
    [-108, -78].forEach((y, i) => g.line(seg(V(-B + 56 + i * 20, y, B), V(-64 - i * 14, y + 4, B)), { w: 1.5, t: 1, d: 3 })); [-120, -92, -58].forEach((y, i) => g.line(seg(V(64 + i * 16, y, B), V(B - 60 - i * 24, y - 3, B)), { w: 1.5, t: 1, d: 3 }));
    // 놋쇠 귀싸개
    [[-B, 1], [B, -1]].forEach(([x, s]) => [[0, -1], [-H + 14, 1]].forEach(([y, v]) => { g.shape([[...V(x, y, B), 1], [...V(x + s * 74, y, B), 1], V(x + s * 58, y + v * 16, B), V(x + s * 30, y + v * 24, B), V(x + s * 18, y + v * 48, B), [...V(x, y + v * 66, B), 1]], { w: 2.6, f: 2 }); const p = V(x + s * 16, y + v * 18, B); g.circle(p[0], p[1], 4, { w: 1.6, d: 2 }, 7); }));
    g.shape(poly([V(-B, 0, -B), V(B, 0, -B), V(B, 0, B), V(-B, 0, B)]), { w: 4, f: 1.7 });
    g.line(poly([V(-B + 13, 0, -B + 13), V(B - 13, 0, -B + 13), V(B - 13, 0, B - 13), V(-B + 13, 0, B - 13), V(-B + 13, 0, -B + 13)], false), { w: 1.7, t: 1 });
    [45, 135, 225, 315].forEach((a) => { const p = P(338, a); screw(g, p[0], p[1], 8, a); [1, -1].filter((k) => !(a === 225 && k > 0) && !(a === 315 && k < 0)).forEach((k) => { const c = (r, d, e) => P(r, a + k * d, 0, e); g.shape([c(322, 5, 1), c(314, 12), c(304, 19), c(281, 25, 1), c(286, 16), c(300, 7)], { w: 2, t: 1, f: 1.6, d: 2 }); g.line([c(318, 6), c(301, 14), c(287, 22)], { w: 1.4, t: 1, d: 3 }); }); });
    // 걸쇠
    g.shape([[...V(-30, -4, B), 1], V(-32, -34, B), V(-16, -62, B), V(0, -74, B), V(16, -62, B), V(32, -34, B), [...V(30, -4, B), 1]], { w: 3, f: 2 });
    { const p = V(0, -34, B); g.circle(p[0], p[1], 7, { w: 2.2, f: 0.4, d: 2 }, 8); g.line([[p[0], p[1] + 5], [p[0] + 1, p[1] + 11], [p[0], p[1] + 17]], { w: 3, d: 2 }); }

    // 우물과 짐벌 고리
    ring(262, { w: 3.6, f: 0.5 }); arc(256, 190, 368, { w: 1.6, t: 1, d: 2 }, -34);
    [0, 180].forEach((a) => g.shape(poly([P(238, a - 3.4), P(272, a - 3), P(272, a + 3), P(238, a + 3.4)]), { w: 2.6, f: 2 }));
    ring(251, { w: 3.6, f: 1.9 }); ring(232, { w: 2.6, f: 0.4 });
    studs(g, resample(Array.from({ length: 36 }, (_, i) => P(241.5, i * 10 + 5)), 36), 36, 2.4, { w: 1.3, d: 3 });
    [90, 270].forEach((a) => g.shape(poly([P(206, a - 4), P(240, a - 3.4), P(240, a + 3.4), P(206, a + 4)]), { w: 2.6, f: 2 }));

    // 놋쇠 그릇과 눈금
    ring(220, { w: 4.2, f: 2 }); ring(203, { w: 2.6, f: 1.2 });
    for (let i = 0; i < 72; i += 1) { const a = i * 5; const l = i % 9 === 0 ? 180 : i % 3 === 0 ? 185 : 191; g.line([P(l, a), P((l + 200) / 2, a), P(200, a)], { w: i % 3 ? 1.6 : 2.6, d: i % 3 ? 3 : 2 }); }
    ring(178, { w: 2, f: 1.1, d: 2 });

    // 방위 장미: 작은 빛살부터 큰 빛살로, 반쪽은 밝고 반쪽은 어둡게
    const N = -90; const ray = (a, r, root, wide, o, half = true) => { const q = [P(0, a), P(root, a + wide), P(r, a), P(root, a - wide)].map((p) => [p[0], p[1], 1]); g.shape(q, o); if (half) g.shape([q[0], q[1], q[2]], { ...o, w: Math.min(1.6, o.w), f: 0.25, d: 2 }); };
    arc(122, 0, 360, { w: 1.6, t: 1, d: 2 });
    for (let i = 0; i < 16; i += 1) ray(N + 11.25 + i * 22.5, 100, 62, 6, { w: 1.6, t: 1, f: 0.9, d: 3 }, false);
    for (let i = 0; i < 8; i += 1) ray(N + 22.5 + i * 45, 120, 56, 13, { w: 2, t: 1, f: 1.5, d: 2 });
    for (let i = 0; i < 4; i += 1) ray(N + 45 + i * 90, 138, 50, 21, { w: 2.8, t: 1, f: 1.9 });
    for (let i = 0; i < 4; i += 1) ray(N + i * 90, i ? 140 : 118, 44, 40, { w: 3.2, f: 2 });
    // 글자 E S W 와 북쪽의 백합
    const mark = (a, list) => list.forEach((l) => g.line(l.map(([x, y, c]) => { const p = V(Math.cos(a * RAD) * 160 + x, 0, Math.sin(a * RAD) * 160 + y); return c ? [...p, 1] : p; }), { w: 3, d: 2 }));
    mark(0, [[[8, -11, 1], [0, -11], [-7, -11, 1], [-7, 0], [-7, 11, 1], [0, 11], [8, 11, 1]], [[-7, 0], [0, 0], [6, 0]]]);
    mark(180, [[[-13, -11, 1], [-10, 0], [-7, 11, 1], [-3, 0], [0, -9, 1], [3, 0], [7, 11, 1], [10, 0], [13, -11, 1]]]);
    mark(90, [[[7, -8], [0, -12], [-7, -7], [-5, -1], [5, 2], [8, 7], [0, 12], [-8, 8]]]);
    const F = (v) => v.trim().split(/\s+/).map((t) => { const [x, y] = t.replace('!', '').split(',').map(Number); return [...V(x, 0, -122 + y), t.endsWith('!') ? 1 : 0]; });
    [1, -1].forEach((s) => g.shape(F('5,2! 14,-10 26,-20 37,-16 36,-4 27,-2 29,8 40,8 47,-4 45,-22 32,-32 16,-26 6,-10'.replace(/(-?\d+),(-?\d+)/g, (_, x, y) => `${s * x},${y}`)), { w: 2.4, f: 1.9 }));
    g.shape(F('0,-54! 12,-34 11,-16 5,2 0,8 -5,2 -11,-16 -12,-34'), { w: 2.8, f: 2 }); g.shape(F('-15,0! 15,0! 15,8! -15,8!'), { w: 2.2, f: 2 });

    // 바늘과 축
    const aim = 180 + 24 + 18; const D = (u, v, c) => { const q = V(Math.cos(aim * RAD) * u - Math.sin(aim * RAD) * v, 14, Math.sin(aim * RAD) * u + Math.cos(aim * RAD) * v); return c ? [...q, 1] : q; };
    g.shape([D(0, 13, 1), D(60, 11), D(118, 7), D(124, 16), D(172, 0, 1), D(124, -16), D(118, -7), D(60, -11), D(0, -13, 1)], { w: 3.4, f: 2 });
    g.shape([D(0, 13, 1), D(-70, 9), D(-118, 5), D(-134, 13), D(-150, 0, 1), D(-134, -13), D(-118, -5), D(-70, -9), D(0, -13, 1)], { w: 3.2, t: 1, f: 0.5 });
    g.line([D(14, 0), D(80, 0), D(160, 0)], { w: 1.7, d: 2 });
    ring(19, { w: 3.2, f: 2 }, 16, 12); ring(8, { w: 2, f: 0.9, d: 2 }, 22, 8);
    // 유리에 비친 빛
    arc(166, -72, -28, { w: 2.6, t: 1, d: 2 }, 10); arc(154, -64, -44, { w: 2, t: 1, d: 3 }, 10); arc(166, 118, 142, { w: 2.2, t: 1, d: 2 }, 10);

    // 뚜껑을 붙드는 사슬과 경첩
    rope(g, [L(B - 14, 250, 4), V(B - 4, 118, -210), V(B - 6, 30, -130), V(B - 14, 2, -60)], { w: 2.8, twist: 12 });
    [-170, 170].forEach((x) => { g.shape(poly([V(x - 34, 0, -B + 4), V(x + 34, 0, -B + 4), V(x + 34, 0, -B + 26), V(x - 34, 0, -B + 26)]), { w: 2.4, f: 2 }); [-20, 0, 20].forEach((e) => { const p = V(x + e, 0, -B + 15); g.circle(p[0], p[1], 3, { w: 1.3, d: 3 }, 6); }); });
    return g;
};
module.exports.alt = '뚜껑을 연 나무 함 속에서 북쪽을 가리키는 뱃사람의 나침반';
module.exports.notes = [[2, '북쪽을 가리키는 바늘 끝의 고리'], [1, '방위 장미의 서쪽 빛살'], [3, '열린 뚜껑의 모서리'], [0, '나침반을 담은 함의 앞면']];
