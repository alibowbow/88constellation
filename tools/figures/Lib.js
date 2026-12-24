// 천칭자리: 주벤엘게누비와 γ 가 가로대 양 끝의 고리, 주벤에스카말리가 꼭대기 손잡이 고리, σ 가 오른쪽 사슬, υ·τ 가 왼쪽 접시.
const { Figure, frame, mix, polar } = require('./lib');
const { turned, bow, spark, plume } = require('./_instruments');
const { palmette } = require('./_women');
const { leaf } = require('./_birds2');
const { spiral, beads, RAD } = require('./_treasures');

// 사슬: 넓은 고리와 옆으로 선 고리가 번갈아 걸린다. 카드에서는 한 줄로만 보인다
function links(g, a, b, step = 21) {
    const f = frame(a, b); const n = Math.round(f.length_ / step); const u = f.length_ / n; const rot = Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;
    g.line([a, mix(a, b, 0.5), b], { w: 3, d: 1 });
    for (let i = 0; i < n; i += 1) { const [x, y] = f((i + 0.5) * u, 0); if (i % 2) g.line([f((i - 0.12) * u, 0), f((i + 0.5) * u, 0), f((i + 1.12) * u, 0)], { w: 4 }); else g.ellipse(x, y, u * 0.68, 5.6, rot, { w: 2, f: 0.7, d: 2 }, 8); }
}

module.exports = () => {
    const g = new Figure();
    const L = [316, 332]; const R = [694, 379]; const beam = frame(L, R); const half = beam.length_ / 2; const O = beam(half, 0).slice(0, 2);

    // 접시 하나: 매다는 고리(가로대 끝)에서 곧게 내려온다
    const pan = ([X, Y], tilt, load) => {
        const cap = [X, Y + 62]; const rim = Y + 430; const W = 164; const H = 31;
        g.place({ x: X, y: rim, rot: tilt }, (h) => {
            h.ellipse(0, 0, W, H, 0, { w: 3.6, f: 0.8 }, 20);
            h.line(bow([0, 5], W * 0.84, H * 0.66, 195, 345), { w: 1.8, t: 1 }); h.line(bow([0, 9], W * 0.6, H * 0.42, 200, 340), { w: 1.5, t: 1, d: 3 });
            load(h);
        });
        const at = (x, y) => { const c = Math.cos(tilt * RAD); const s = Math.sin(tilt * RAD); return [X + x * c - y * s, rim + x * s + y * c]; };
        g.place({ x: X, y: rim, rot: tilt }, (h) => {
            const low = bow([0, 0], W, H, 180, 0, 0, 11); const lip = bow([0, 11], W + 3, H + 1, 180, 0, 0, 11);
            const ends = (l) => l.map((p, i) => (i % 10 ? p : [...p, 1]));
            h.shape([[-W + 4, 8, 1], [-W + 14, 36], [-118, 70], [-70, 91], [-34, 98, 1], [0, 101], [34, 98, 1], [70, 91], [118, 70], [W - 14, 36], [W - 4, 8, 1], ...bow([0, 4], W - 4, H, 0, 180, 0, 9).slice(1, -1)], { w: 4.2, f: 1.8 });
            // 접시의 골: 굽에서 부챗살처럼 올라온다
            for (let i = -6; i <= 6; i += 1) { const a = i / 7 * 90 * RAD; h.line([[30 * Math.sin(a), 95 + 3 * Math.cos(a)], [92 * Math.sin(a), 66 + 14 * Math.cos(a)], [138 * Math.sin(a), 30 + 27 * Math.cos(a)]], { w: i % 2 ? 1.5 : 2, t: 1, d: i % 2 ? 3 : 2 }); }
            h.line(bow([0, 24], W - 13, H + 1, 176, 4, 0, 11), { w: 2, t: 1 });
            h.shape(ends(low).concat(ends(lip).reverse()), { w: 3.4, f: 2 });
            beads(h, bow([0, 5.5], W - 2, H + 0.5, 168, 12, 0, 11), 19, 3, { w: 1.5, d: 3 });
            // 굽
            h.shape([[-46, 95, 1], [-34, 103], [-40, 114, 1], [0, 119], [40, 114, 1], [34, 103], [46, 95, 1], [0, 101]], { w: 3.2, f: 1.8 });
        });
        [[-W + 4, 3], [W - 4, 3], [40, H + 3]].forEach(([x, y], i) => { const q = at(x, y); links(g, [cap[0] + [-13, 13, 2][i], cap[1] + 6], [q[0], q[1] - 10]); g.circle(q[0], q[1] - 4, 8, { w: 2.6, f: 1.6 }, 8); });
        // 갈고리와 사슬을 모으는 종 모양 꼭지
        g.line([[X, Y + 10], [X + 9, Y + 22], [X + 2, Y + 36], [X, Y + 44]], { w: 5, d: 1 });
        turned(g, [X, Y + 36], [X, Y + 76], '0,5 6,9 12,7! 18,10 28,20 34,25! 40,25!', { k: 0.22, w: 3 });
    };
    // 가벼운 쪽에는 깃털 한 장, 무거운 쪽에는 청동 추
    pan(L, -2.5, (h) => plume(h, '66,24 20,2 -34,-46 -66,-116 -62,-196', 27, { from: 0.16, n: 20, notch: [[1, 0.46], [-1, 0.66]], f: 1.4 }));
    pan(R, 3, (h) => [[-62, 16, 30, 46], [78, 14, 24, 34], [4, 22, 37, 62]].forEach(([x, y, r, high]) => turned(h, [x, y], [x, y - high - 30], `0,${r}! ${high},${r}! ${high},${r * 0.6}! ${high + 5},${r * 0.3} ${high + 14},${r * 0.42} ${high + 24},${r * 0.3} ${high + 27},4`, { k: 0.2, w: 3, rings: [7, high - 7], gleam: [[-0.6, 12, high - 11, 2]] })));

    // 손잡이 쪽 틀: 꼭대기 고리에서 곧게 내려와 가로대의 축을 품는다
    g.circle(505, 140, 38, { w: 4, f: 1.8 }, 14); g.circle(505, 140, 23, { w: 3, f: 0 }, 12);
    g.line(bow([505, 140], 31, 31, 190, 300), { w: 1.8, t: 1 });
    turned(g, [505, 176], [505, 232], '0,12! 7,17 14,12! 20,10 32,20 42,16! 48,24! 56,24!', { k: 0.2, w: 3.2, rings: [20] });
    [-1, 1].forEach((s) => {
        g.shape([[505, 226, 1], [505 + s * 26, 228], [505 + s * 48, 252], [505 + s * 50, 300], [505 + s * 36, 352], [505 + s * 34, 372, 1], [505 + s * 20, 372, 1], [505 + s * 21, 350], [505 + s * 33, 300], [505 + s * 31, 262], [505 + s * 16, 246], [505, 246, 1]], { w: 3.4, f: 1.6 });
        g.line([[505 + s * 20, 237], [505 + s * 40, 260], [505 + s * 42, 300], [505 + s * 30, 350]], { w: 1.7, t: 1 });
    });
    // 기운 정도를 읽는 눈금
    for (let i = -4; i <= 4; i += 1) { const a = -90 + i * 5.6; g.line([polar(O, 101, a * RAD), polar(O, i % 2 ? 107 : 111, a * RAD)], { w: 1.7, t: 1, d: 3 }); }

    // 가로대: 가운데가 굵고 양 끝으로 가늘어지다 소용돌이로 말린다
    const b = (u, v, c) => beam(half + u, v, c); const arms = [1, -1];
    arms.forEach((s) => {
        const q = (l) => l.map(([u, v, c]) => b(s * u, v, c));
        g.shape(q([[20, -24, 1], [52, -23], [80, -13], [120, -10], [half - 30, -7], [half, -11], [half + 13, 0], [half, 11], [half - 30, 7], [120, 10], [80, 14], [52, 24], [20, 25, 1]]), { w: 4.2, f: 1.9 });
        g.line(q([[60, 0], [110, 0], [half - 26, 0]]), { w: 1.8, t: 1 });
        // 위아래로 말려 나온 덩굴 장식
        const thick = (l, r0, r1) => q(l).map((p, i) => [p[0], p[1], r0 + (r1 - r0) * i / (l.length - 1)]);
        const a = b(s * 88, -32); leaf(g, a[0], a[1], s > 0 ? -58 : 252, 62, 14, { bend: s * 0.12, veins: 3, w: 2.6, f: 1.5 });
        g.tube(thick([[50, -20], [84, -36], [118, -27], [half - 52, -20], ...spiral([half - 34, -38], 21, 6, 66, -1.2, 10)], 9, 2.6), { w: 2.6, f: 1.8 });
        g.tube(thick([[48, 22], [72, 34], [98, 29], ...spiral([106, 40], 13, 4, -60, 1, 8)], 8, 2.4), { w: 2.6, f: 1.8 });
        const e = b(s * half, 0); g.circle(e[0], e[1], 16, { w: 3.6, f: 1.9 }, 12); g.circle(e[0], e[1], 7, { w: 2, f: 0.4, d: 2 }, 8);
        const t = b(s * (half + 14), 0); g.circle(...b(s * (half + 24), 0).slice(0, 2), 8, { w: 3, f: 1.8 }, 8); g.line([b(s * (half + 16), -8), t, b(s * (half + 16), 8)], { w: 2 });
    });
    // 가운데 바늘: 가로대에 곧게 선다
    g.shape([b(-7, -30, 1), b(-4, -64), b(-9, -76), b(0, -98, 1), b(9, -76), b(4, -64), b(7, -30, 1)], { w: 3, f: 2 });
    g.circle(O[0], O[1], 43, { w: 4.2, f: 1.9 }, 16); g.circle(O[0], O[1], 34, { w: 2, f: 1.3, d: 2 }, 14);
    spark(g, O[0], O[1], 31, { w: 2, f: 2, rot: 7, short: 0.62, d: 1 });
    g.circle(O[0], O[1], 6.5, { w: 2, f: 1, d: 2 }, 8);
    // 가운데 아래의 종려 장식
    g.place({ x: O[0], y: O[1], rot: 187 }, (h) => { palmette(h, 0, -39, 50, 5, { w: 2.6, f: 1.5 }); });
    return g;
};
module.exports.alt = '두 접시를 사슬로 매단 정의의 천칭';
module.exports.notes = [[1, '가로대의 오른쪽 끝'], [2, '꼭대기 손잡이 고리'], [3, '가로대의 왼쪽 끝'], [0, '오른쪽 접시를 매단 사슬'], [4, '왼쪽 접시'], [5, '왼쪽 접시의 굽']];
