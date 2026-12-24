// 직각자자리: ε 이 직각자의 모서리 장식, δ 와 γ² 이 두 팔의 끝, η 가 곧은 자의 구멍.
const { Figure, frame, polar } = require('./lib');
const { RAD, seg, band, turned, slab, digits, screw, ticks, spark } = require('./_instruments');
const { grain } = require('./_atelier');

module.exports = () => {
    const g = new Figure();
    const K = [138.6, 468.8]; const tilt = -31; const Q = frame(K, [K[0] + Math.cos(tilt * RAD), K[1] + Math.sin(tilt * RAD)]);
    const W = 80; const C = Q(W, W);                                  // 안쪽 모서리
    const deg = (a) => tilt + a;

    // 제도 선: 직각을 재는 각도 호와 큰 호, 보조선, 두 선이 만나는 별
    g.arc(C[0], C[1], 596, deg(14) * RAD, deg(84) * RAD, { t: 1, w: 3, d: 1 });
    [22.5, 45, 67.5].forEach((a) => g.line([polar(C, a === 45 ? 112 : 384, deg(a) * RAD), polar(C, 520, deg(a) * RAD), polar(C, 650, deg(a) * RAD)], { t: 1, w: a === 45 ? 2.4 : 1.8, d: 2 }));
    g.shape(band(C, 318, 362, deg(0), deg(90)), { w: 3, t: 1, f: 0.7 });
    ticks(g, C, deg(0), deg(90), 45, (i) => (i % 5 === 0 ? [318, 342, 2.4, 2] : [318, 330, 1.6, 3]), { t: 1 });
    [10, 20, 30, 40, 50, 80].forEach((a) => { const p = polar(C, 378, deg(a) * RAD); digits(g, a, p[0], p[1], 19, deg(a) + 90, { t: 1 }); });
    const X = polar(C, 596, deg(45) * RAD); spark(g, X[0], X[1], 44, { rot: 14 });

    // 직각 표시
    g.place({ x: C[0], y: C[1], rot: tilt }, (h) => h.line([[0, 68], [34, 68], [68, 68, 1], [68, 34], [68, 0]], { w: 2.4, t: 1 }));

    // 직각자: 두께, 앞면, 모서리의 사선 이음과 놋쇠 판
    const L = 764; const S = 566;
    const end = (n, at) => [[n - 44, 0, 1], [n - 38, 9], [n - 24, 11, 1], [n - 8, 4], [n + 8, 14], [n + 12, 32], [n + 2, 47], [n - 14, 50, 1], [n - 24, 56], [n - 26, 68], [n - 34, W, 1]].map(([a, b, c]) => [...at(a, b), c]);
    const LL = end(L, (a, b) => [a, b]); const SS = end(S, (a, b) => [b, a]);
    const face = [[0, 0, 1], [L / 2, 0], ...LL, [L / 2, W], [W, W, 1], [W, S / 2], ...SS.reverse(), [0, S / 2]];
    const D = [20, 13]; const rad = -tilt * RAD; const local = [D[0] * Math.cos(rad) - D[1] * Math.sin(rad), D[0] * Math.sin(rad) + D[1] * Math.cos(rad)];
    g.place({ x: K[0], y: K[1], rot: tilt }, (h) => {
        slab(h, face, local, { w: 3, f: 0.8 });
        h.shape(face, { w: 4.2, f: 1.8 });
        const f = (u, v, c) => [u, v, c]; const s = (u, v, c) => [v, u, c];
        // 놋쇠로 두른 바깥 눈금 띠
        h.line(seg([34, 24], [L - 50, 24]), { w: 2, t: 1 }); h.line(seg([24, 34], [24, S - 50]), { w: 2, t: 1 });
        for (let i = 9; i <= 70; i += 1) { const u = i * 10; h.line(i % 5 ? [[u, 2], [u, 11]] : seg([u, 2], [u, 20]), { w: i % 5 ? 1.5 : 2.2, d: i % 5 ? 3 : 2 }); }
        for (let i = 9; i <= 50; i += 1) { const u = i * 10; h.line(i % 5 ? [[2, u], [11, u]] : seg([2, u], [20, u]), { w: i % 5 ? 1.5 : 2.2, d: i % 5 ? 3 : 2 }); }
        [1, 2, 3, 4, 5, 6].forEach((n) => digits(h, n, n * 100 + 12, 38, 17, 0, { t: 1 })); [2, 3, 4].forEach((n) => digits(h, n, 38, n * 100 + 14, 17, 0, { t: 1 }));
        grain(h, f, [150, L - 130], [52, 76], 2, { seed: 5, o: { t: 0 } }); grain(h, s, [160, S - 130], [52, 76], 2, { seed: 9, o: { t: 0 } });
        // 모서리 판: 새긴 장미와 나사
        h.shape([[8, 8, 1], [64, 8], [120, 8, 1], [128, 22], [120, 34, 1], [134, 42], [132, 58], [112, 62, 1], [92, 60], [74, 74], [60, 92], [62, 112, 1], [58, 132], [42, 134], [34, 120, 1], [22, 128], [8, 120, 1], [8, 64]], { w: 3, f: 1.4 });
        const R = [52, 56]; h.circle(R[0], R[1], 27, { w: 2.6, f: 1.7, d: 2 }, 12);
        for (let i = 0; i < 8; i += 1) { const a = i * 45 * RAD; const p = (r, b) => polar(R, r, a + b * RAD); h.shape([[...p(7, 0), 1], p(15, -17), [...p(24, 0), 1], p(15, 17)], { w: 1.6, t: 1, f: 1.2, d: 3 }); }
        [[104, 24], [24, 104]].forEach(([x, y]) => screw(h, x, y, 7, 20)); [[120, 49], [49, 120]].forEach(([x, y]) => screw(h, x, y, 4.5, 80));
        h.line([[W, W], [73, 73]], { w: 2 });
        // 팔 끝의 새김: 잎 두 장과 걸이 구멍
        [f, s].forEach((q, k) => {
            const n = k ? S : L; const P = (u, v, c) => q(n + u, v, c);
            h.shape([P(-58, 62, 1), P(-74, 50), P(-98, 48), P(-118, 60, 1), P(-98, 70), P(-76, 70)], { w: 1.8, t: 1, f: 1, d: 2 }); h.line([P(-60, 62), P(-86, 59), P(-112, 60)], { w: 1.4, t: 1, d: 3 });
            h.shape([P(-58, 48, 1), P(-70, 37), P(-88, 34), P(-104, 42, 1), P(-88, 46), P(-72, 49)], { w: 1.7, t: 1, f: 0.8, d: 2 }); h.line([P(-50, 55), P(-42, 44), P(-46, 34), P(-55, 37), P(-52, 43)], { w: 1.8, t: 1 });
            const o = P(-13, 28); h.circle(o[0], o[1], 9, { w: 2.6, f: 0.2, d: 2 }, 10); h.circle(o[0], o[1], 14, { w: 1.6, f: 0, t: 1, d: 3 }, 10);
        });
    });

    // 곧은 자: 비스듬히 깎은 모서리의 눈금, 양끝 놋쇠 물림쇠
    const turn = 9; const A = [788 - 746 * Math.cos(turn * RAD), 727 - 746 * Math.sin(turn * RAD)]; const H = 32; const N = 824; const e = 746;  // e 는 η 까지의 거리
    const mouth = (a, k) => [[a - 40 * k, -H, 1], [a - 34 * k, -H + 9], [a - 20 * k, -H + 11, 1], [a - 8 * k, -H + 9], [a + 4 * k, -12], [a + 8 * k, 0], [a + 4 * k, 12], [a - 8 * k, H - 9], [a - 20 * k, H - 11, 1], [a - 34 * k, H - 9], [a - 40 * k, H, 1]];
    g.place({ x: A[0], y: A[1], rot: turn }, (h) => {
        const rule = [[N / 2, -H], ...mouth(N, 1), [N / 2, H], ...mouth(0, -1).reverse()];
        slab(h, rule, [9, 18], { w: 3, f: 0.8 }); h.shape(rule, { w: 4.2, f: 1.8 });
        h.line(seg([74, -8], [N - 124, -8]), { w: 2, t: 1 });
        for (let i = 8; i <= 70; i += 1) { const u = i * 10; h.line(i % 5 ? [[u, -H + 2], [u, -H + 10]] : seg([u, -H + 2], [u, -H + 19]), { w: i % 5 ? 1.5 : 2.2, d: i % 5 ? 3 : 2 }); }
        grain(h, (u, v) => [u, v], [70, N - 130], [-2, 28], 3, { seed: 14, knots: [[430, 12, 9]] });
        [[0, 66], [N - 116, N]].forEach(([a, b], i) => {
            h.line(seg([i ? a : b, -H + 2], [i ? a : b, H - 2]), { w: 2.8, d: 1 }); h.line(seg([i ? a + 7 : b - 7, -H + 2], [i ? a + 7 : b - 7, H - 2]), { w: 1.6, t: 1 });
        });
        [-1, 1].forEach((q) => { screw(h, 46, q * 17, 5.5, 30 * q); screw(h, N - 24, q * 13, 5, 50 * q); });
        h.circle(14, 0, 9, { w: 2.6, f: 0.2, d: 2 }, 10);
        h.circle(e, 0, 20, { w: 1.8, f: 0, t: 1, d: 2 }, 12); h.circle(e, 0, 13, { w: 3, f: 0.3 }, 12);
    });

    // 까마귀 부리 펜: 자의 모서리를 따라 선을 긋는다
    const on = (u) => { const c = Math.cos(turn * RAD); const s = Math.sin(turn * RAD); return [A[0] + u * c + (H + 3) * s, A[1] + u * s - (H + 3) * c]; };
    const tip = on(566); const up = [tip[0] + 262, tip[1] - 356];
    g.line([on(330), on(450), tip], { w: 3, t: 1, d: 1 });
    const pen = turned(g, tip, up, '0,1 26,7 62,11 104,9! 104,14! 114,14! 114,10! 128,10! 128,15! 142,15! 142,9! 176,8 250,12 318,13 366,8! 366,13! 376,13! 376,8! 392,12 410,9 424,3', { k: 0.18, gleam: [[-0.45, 186, 356, 2.4]] });
    g.line(pen.line(0, 4, 100), { w: 2.2 }); const v = pen.at(78, 0); g.circle(v[0], v[1], 7, { w: 2.2, f: 1.9, d: 2 }, 8);
    return g;
};
module.exports.alt = '각도를 재고 곧은 선을 긋는 직각자와 자';
module.exports.notes = [[2, '직각자의 짧은 팔 끝'], [1, '직각자의 모서리에 새긴 장미'], [0, '직각자의 긴 팔 끝'], [3, '곧은 자를 거는 구멍']];
