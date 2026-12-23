// 공작새자리: 가장 밝은 별 피코크가 눈, 꼬리의 별 여섯 개가 깃털 눈무늬가 된다.
const { Figure, frame, random, inside, pts } = require('./lib');
module.exports = () => {
    const g = new Figure(); const rnd = random(11);
    const root = [292, 588];
    const stars = [[666, 412], [783, 414], [815, 502], [880, 566], [638, 723], [436, 762]];
    // 꼬리 눈무늬 자리: 별을 먼저 놓고, 부채꼴의 빈자리를 채운다
    const eyes = stars.map((p) => ({ x: p[0], y: p[1], s: 1 }));
    const edge = (a) => 640 - 150 * Math.pow(Math.abs(a + 0.12) / 1.25, 2.2);
    [[1, 13], [0.8, 11], [0.6, 9], [0.42, 6]].forEach(([ring, count], row) => {
        for (let i = 0; i < count; i += 1) {
            const a = -1.36 + (i + (row % 2 ? 0.5 : 0)) / (count - (row % 2 ? 0 : 1)) * 2.42;
            if (a > 1.1) continue;
            const r = edge(a) * ring; const x = root[0] + r * Math.cos(a); const y = root[1] + r * Math.sin(a);
            if (eyes.every((e) => Math.hypot(e.x - x, e.y - y) > (e.s ? 66 : 58))) eyes.push({ x, y, s: 0 });
        }
    });
    eyes.sort((p, q) => Math.hypot(q.x - root[0], q.y - root[1]) - Math.hypot(p.x - root[0], p.y - root[1]));
    eyes.forEach((e) => {
        const dx = e.x - root[0]; const dy = e.y - root[1]; const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx);
        const bend = (a + 0.1) * 0.13 * d; // 깃대는 바깥쪽으로 휜다
        const nx = -dy / d; const ny = dx / d;
        const at = (t, o = 0) => { const b = Math.sin(t * Math.PI) * -bend * 0.55; return [root[0] + dx * t + nx * (b + o), root[1] + dy * t + ny * (b + o)]; };
        const f = frame(at(0.93), [e.x, e.y]); const L = f.length_; const S = (e.s ? 1.22 : 1.06) * (0.62 + 0.42 * d / 620);
        const tip = L + 42 * S;
        g.line([at(0.1), at(0.35), at(0.6), at(0.8), f(L - 24 * S, 0)], { w: 2, t: 1, d: 1 });
        g.barbs([at(0.36), at(0.55), at(0.75), f(L - 34 * S, 0)], Math.round(9 + d / 38), [0, 13 * S, 34 * S], { t: 1 });
        const drop = (k, back) => [f(L - back * S, 0, 1), f(L - 8 * k * S, 21 * k * S), f(L + 16 * k * S, 22 * k * S), f(L + 42 * k * S, 0), f(L + 16 * k * S, -22 * k * S), f(L - 8 * k * S, -21 * k * S)];
        g.shape(drop(1, 40), { w: e.s ? 3.8 : 2.9, t: 1, f: e.s ? 1.7 : 1.1 });
        for (let i = -3; i <= 3; i += 1) g.line([f(L + 30 * S - Math.abs(i) * 5 * S, i * 6.6 * S), f(tip + (6 - Math.abs(i) * 4) * S, i * 9.5 * S)], { w: 1.4, t: 1, d: 3 });
        g.shape(drop(0.6, 20), { w: e.s ? 3.6 : 2.8, t: 0, f: 0.9, d: 2 });
        g.shape([f(L - 3 * S, 0), f(L + 5 * S, 8 * S), f(L + 14 * S, 0), f(L + 5 * S, -8 * S)], { w: 2, t: 0, f: 1.6, d: 2 });
    });
    // 다리
    [[[232, 690], [236, 752], [222, 822]], [[272, 694], [290, 748], [288, 814]]].forEach(([p, q, r]) => {
        g.shape([[p[0] - 13, p[1]], [q[0] - 8, q[1], 0], [r[0] - 5, r[1], 1], [r[0] + 5, r[1], 1], [q[0] + 7, q[1]], [p[0] + 15, p[1]]], { w: 3.6, f: 0.8 });
        [[-48, 15], [-34, 27], [-6, 32], [24, 14]].forEach(([x, y]) => g.line([[r[0], r[1] - 3], [r[0] + x * 0.55, r[1] + y * 0.4], [r[0] + x, r[1] + y]], { w: 4.2, d: 1 }));
        [0.35, 0.55, 0.75].forEach((t) => g.line([[q[0] + (r[0] - q[0]) * t - 6, q[1] + (r[1] - q[1]) * t], [q[0] + (r[0] - q[0]) * t + 6, q[1] + (r[1] - q[1]) * t + 3]], { w: 1.6, d: 3 }));
    });
    // 꼬리 뿌리를 덮는 짧은 깃
    for (let r = 216; r >= 96; r -= 20) { const n = Math.round(r * 2.3 / 26); for (let i = 0; i < n; i += 1) { const a = -1.3 + (i + (r / 20 % 2 ? 0.5 : 0)) / n * 2.34; const p = [root[0] + r * Math.cos(a), root[1] + r * Math.sin(a)]; if (eyes.some((e) => e.s && Math.hypot(e.x - p[0], e.y - p[1]) < 62)) continue; const f = frame(root, p); const z = 11; g.shape([f(r - 26, 0, 1), f(r - 8, z), f(r + 8, 0), f(r - 8, -z)], { w: 1.9, t: 1, f: 0.5, d: 2 }); } }
    // 몸과 목: 부리 → 정수리 → 목 뒤 → 등 → 꼬리 뿌리 → 배 → 가슴(γ) → 목 앞
    const body = '203,252! 224,238 238,218 262,207 287,215 301,238 303,272 299,318 298,362 303,408 318,450 346,492 378,534 396,584 370,634 316,676 250,696 186,686 138,650 119,592 128,540 158,492 200,452 232,412 246,368 246,322 238,286 226,266 214,262';
    g.shape(body, { w: 4.6, f: 2 });
    // 목과 가슴의 비늘깃
    const wall = pts(body);
    for (let y = 292, row = 0; y < 690; row += 1) { const z = 8 + Math.min(1, (y - 292) / 250) * 8; for (let x = 110 + (row % 2 ? z : 0); x < 400; x += z * 2) { const c = [[x - z, y - z * 0.45], [x - z * 0.55, y + z * 0.5], [x, y + z * 0.85], [x + z * 0.55, y + z * 0.5], [x + z, y - z * 0.45]]; if (c.every((q) => inside(q[0], q[1], wall))) g.line(c, { w: 1.8, t: 1, d: y < 330 ? 3 : 2 }); } y += z * 1.15; }
    // 접은 날개
    g.shape('196,556 236,520 292,508 346,522 384,548 420,600 446,664! 392,646 346,652 298,650 246,628 208,596', { w: 4, f: 2 });
    [[[214, 566], [262, 546], [316, 548], [362, 566]], [[222, 588], [272, 572], [326, 576], [376, 600]], [[246, 612], [292, 602], [344, 608], [400, 634]]].forEach((l) => g.line(l, { w: 3, d: 2 }));
    for (let i = 0; i < 7; i += 1) { const x = 236 + i * 23; const y = 541 + Math.pow(i - 2, 2) * 0.7; g.line([[x, y], [x + 7, y + 13], [x + 20, y + 14]], { w: 1.8, d: 3, t: 1 }); }
    for (let i = 0; i < 6; i += 1) { const x = 306 + i * 18; const y = 584 + i * 5; g.line([[x, y], [x + 26, y + 20], [x + 48, y + 50 - i * 3]], { w: 1.8, d: 3, t: 1 }); }
    // 얼굴
    g.line([[207, 252], [224, 252], [238, 250]], { w: 2.6 }); g.line([[238, 226], [230, 240], [238, 254], [232, 268]], { w: 2.6 });
    g.line([[240, 228], [262, 218], [284, 228]], { w: 2.2, t: 1 }); g.line([[244, 252], [264, 260], [286, 250]], { w: 2.2, t: 1 });
    g.circle(264, 238, 10, { w: 3, f: 1 }, 8);
    // 볏
    for (let i = 0; i < 6; i += 1) { const a = -2.02 + i * 0.25; const x = 270 + i * 2.6; const y = 208 + i * 1.5; const l = 74 + 7 * Math.sin(i / 5 * 3.14); const q = [x + l * Math.cos(a), y + l * Math.sin(a)]; g.line([[x, y], [x + l * 0.5 * Math.cos(a) + 2, y + l * 0.5 * Math.sin(a)], q], { w: 2.4, t: 1, d: 2 }); const f = frame([x, y], q); g.shape([f(l - 4, 0, 1), f(l + 7, 7), f(l + 19, 0), f(l + 7, -7)], { w: 2.8, f: 1.4 }); }
    return g;
};
module.exports.alt = '꽁지깃을 부채처럼 펼친 공작새';
module.exports.notes = [[0, '공작새의 눈'], [1, '날개'], [9, '가슴'], [2, '꽁지가 시작되는 곳'], [3, '꽁지깃의 눈무늬'], [5, '꽁지깃의 눈무늬']];
