// 팔분의자리: δ 가 지시막대와 거울이 도는 축, β 가 지시막대, ν 가 눈금 호. 45도로 펼친 나무 부채꼴.
const { Figure, frame, polar, mix } = require('./lib');
const { RAD, poly, seg, bow, band, turned, slab, ticks, digits, screw, spark } = require('./_instruments');

module.exports = () => {
    const g = new Figure();
    const A = [880, 796]; const axis = 27.5;                                     // 축과, 부채꼴 가운데가 향하는 쪽(왼쪽 수평에서 위로 잰 각)
    const deg = (q) => 180 + axis + q;                                           // 가운데에서 q 도 벌어진 쪽(+ 가 위쪽 다리) → 캔버스 각도
    const P = (r, q, c) => { const p = polar(A, r, deg(q) * RAD); return [p[0], p[1], c]; };
    const leg = (q) => frame(A, P(100, q));                                      // (다리를 따라 u, 옆으로 v). v 는 + 가 위쪽
    const D = [-3, 15]; const H = [13, -70];                                     // 판의 두께, 판에서 일어선 것의 높이
    const up = (p, s = 1) => [p[0] + H[0] * s, p[1] + H[1] * s, p[2]];
    const grain = (f, u0, u1, list) => list.forEach(([v, a, b, w = 1.4], i) => { const n = 5; const l = u1 - u0; g.line(Array.from({ length: n }, (_, j) => { const s = a + (b - a) * j / (n - 1); return f(u0 + l * s, v + 1.6 * Math.sin(j * 1.9 + i * 2.3)).slice(0, 2); }), { w, t: 1, d: 3 }); });

    // 나무틀: 다리 둘, 가로대, 눈금 호
    const L = leg(22.5); const R = leg(-22.5);
    const beam = (f, u0, u1, a, b) => poly([f(u0, -a), f(u1, -b), f(u1, b), f(u0, a)]);
    const legs = [beam(L, 0, 900, 27, 31), beam(R, 0, 900, 27, 31)];
    const X = frame(L(520, 0), R(520, 0)); const w = X.length_;
    const brace = [X(0, -46, 1), X(46, -32), X(110, -25), X(w / 2, -24), X(w - 110, -25), X(w - 46, -32), X(w, -46, 1), X(w, 46, 1), X(w - 46, 32), X(w - 110, 25), X(w / 2, 24), X(110, 25), X(46, 32), X(0, 46, 1)];
    const limb = band(A, 868, 992, deg(-25.2), deg(25.2));
    const crown = Array.from({ length: 14 }, (_, i) => polar(A, 66, i / 14 * 360 * RAD));
    [brace, ...legs, limb, crown].forEach((v) => slab(g, v, D));
    g.shape(brace, { w: 3.6, f: 1.6 });
    grain(X, 40, w - 40, [[-13, 0, 0.3], [14, 0.05, 0.5], [16, 0.7, 1], [-14, 0.74, 1]]);
    legs.forEach((v) => g.shape(v, { w: 4, f: 1.7 }));
    [[L, 1], [R, -1]].forEach(([f, s]) => {
        g.line(seg(f(120, s * 20), f(866, s * 23)), { w: 2, d: 2 }); g.line(seg(f(120, -s * 20), f(866, -s * 23)), { w: 1.6, d: 3 });
        grain(f, 90, 860, [[9 * s, 0.02, 0.36], [2 * s, 0.1, 0.55], [-9 * s, 0.24, 0.7], [7 * s, 0.6, 0.97], [-6 * s, 0.76, 1], [-12 * s, 0.02, 0.2]]);
        [505, 535].forEach((u) => screw(g, ...f(u, 0).slice(0, 2), 6, 20 + u, { d: 2 }));
    });
    // 상아판에 새긴 닻
    const N = X(132, 0); g.shape(poly([X(84, -16), X(180, -16), X(180, 16), X(84, 16)]), { w: 2.2, t: 1, f: 1.5, d: 2 });
    g.place({ x: N[0], y: N[1], rot: 90 + deg(0) - 180 }, (h) => { h.line(seg([0, -8], [0, 10]), { w: 2, d: 3 }); h.line([[-9, 3], [-6, 9], [0, 11], [6, 9], [9, 3]], { w: 1.9, d: 3 }); h.line(seg([-6, -5], [6, -5]), { w: 1.6, d: 3 }); h.circle(0, -11, 3, { w: 1.5, f: 0.4, d: 3 }, 6); });

    g.shape(limb, { w: 4.2, f: 1.8 });
    g.shape(band(A, 882, 982, deg(-23.9), deg(23.9)), { w: 2.4, t: 1, f: 1.4, d: 2 });
    g.line(Array.from({ length: 13 }, (_, i) => P(934, -23.6 + 47.2 * i / 12).slice(0, 2)), { w: 1.6, t: 1, d: 3 });
    ticks(g, A, deg(-22.5), deg(22.5), 90, (i) => [i % 5 ? 956 : 946, i % 10 ? 976 : 978, i % 10 ? i % 5 ? 1.5 : 1.9 : 2.4, i % 10 ? 3 : 2], { t: 1 });
    for (let i = 0; i < 10; i += 1) if (i !== 3) { const q = -22.5 + i * 5; const p = P(909, q); digits(g, i * 10, p[0], p[1], 25, 90 + axis + q, { t: 1, w: 2.2, d: 2 }); }
    [-24.55, 24.55].forEach((q) => [900, 965].forEach((r) => screw(g, ...P(r, q).slice(0, 2), 5, q * 3, { d: 2 })));

    // 꼭지: 두 다리가 모이는 나무 머리와 놋쇠 축
    g.shape(crown, { w: 4, f: 1.8 }); g.circle(A[0], A[1], 57, { w: 1.8, f: 1.6, d: 2 }, 14);

    // 지시막대: 끝판의 창으로 눈금을 읽는다
    const I = leg(-6.5); const plateEnd = [I(842, -18, 1), I(858, -21), I(872, -33), I(890, -39, 1), P(990, -6.5 - 2.55, 1), P(992, -6.5), P(990, -6.5 + 2.55, 1), I(890, 39, 1), I(872, 33), I(858, 21), I(842, 18, 1)];
    turned(g, I(986, 0), I(1034, 0), '0,9! 12,9! 12,17! 34,17! 40,9', { k: 0.15, w: 3, rings: [18, 23, 28] });
    g.shape([I(0, 15, 1), I(420, 16.5), ...plateEnd.slice().reverse(), I(420, -16.5), I(0, -15, 1)], { w: 3.8, f: 2 });
    g.line(seg(I(70, 8), I(780, 9)), { w: 1.8, t: 1 }); g.line(seg(I(70, -8), I(780, -9)), { w: 1.8, t: 1 });
    g.shape(band(A, 938, 980, deg(-6.5 - 1.95), deg(-6.5 + 1.95)), { w: 2.6, t: 1, f: 1.9, d: 2 });
    ticks(g, A, deg(-6.5 - 1.6), deg(-6.5 + 1.6), 14, (i) => [i % 7 ? 952 : 944, 977, i % 7 ? 1.5 : 2.4, i % 7 ? 3 : 2]);
    [-26, 26].forEach((v) => screw(g, ...I(907, v).slice(0, 2), 7, v)); g.line([I(882, 0), I(902, 9), I(924, 0), I(902, -9), I(882, 0)], { w: 1.8, t: 1, d: 3 });
    g.shape(poly([I(788, -26), I(832, -26), I(832, 26), I(788, 26)]), { w: 3, f: 2 }); screw(g, ...I(810, 0).slice(0, 2), 11, 0);
    g.circle(A[0], A[1], 43, { w: 3.4, f: 2 }, 12); g.circle(A[0], A[1], 34, { w: 1.7, f: 1.7, d: 2 }, 12);

    // 별빛 길: 한 별은 유리를 지나 곧장, 다른 별은 거울에 두 번 비쳐 눈으로 온다
    const G = L(340, 4); const S = R(482, 4); const [a1, g1, s1] = [up(A, 0.62), up(G, 0.62), up(S, 0.66)].map((p) => p.slice(0, 2));
    const star = mix(s1, g1, 1.98); const star2 = [994, 738];
    g.line(seg(star, g1), { w: 2.4, t: 1 }); g.line(seg(g1, s1), { w: 2.6, t: 1 }); g.line(seg(a1, g1), { w: 2.2, t: 1 }); g.line(seg(star2, a1), { w: 2.2, t: 1 });

    // 판 위에 선 것들. face(발 가운데, 방향, 너비의 절반, 높이) → (가로 -1~1, 높이 0~1) 자리표
    const face = (p, dir, half, s) => (x, y, c) => { const q = up([p[0] + Math.cos(dir * RAD) * half * x, p[1] + Math.sin(dir * RAD) * half * x], s * y); return [q[0], q[1], c]; };
    const pane = (F, x0, x1, y0, y1) => poly([F(x0, y0), F(x1, y0), F(x1, y1), F(x0, y1)]);
    const mirror = (p, dir, half, s, back, foot) => {
        const F = face(p, dir, half, s); const B = (x, y, c) => { const q = F(x, y, c); return [q[0] + back[0], q[1] + back[1], c]; };
        if (foot) g.shape(poly([F(-0.8, -0.16), F(0.8, -0.16), F(0.8, 0.1), F(-0.8, 0.1)]), { w: 2.8, f: 1.5, d: 2 });
        g.shape(poly([F(-1, 1), B(-1, 1), B(1, 1), B(1, 0), F(1, 0), F(1, 1)]), { w: 2.8, f: 0.9 });
        g.shape(pane(F, -1, 1, 0, 1), { w: 3.6, f: 1.8 });
        g.shape(pane(F, -0.8, 0.8, 0.13, 0.87), { w: 2.4, t: 1, f: 2, d: 2 });
        return F;
    };
    // 빛을 가리는 색유리 석 장
    [232, 196, 160].forEach((u, i) => { const F = face(L(u, 6), deg(-26), 27, 0.98); g.shape(pane(F, -1, 1, 0, 1), { w: 3, t: 1, f: 1.3 }); g.shape(pane(F, -0.72, 0.72, 0.16, 0.84), { w: 1.6, t: 1, f: 1.8 - i * 0.5, d: 3 }); screw(g, ...F(0, 0.02).slice(0, 2), 5, 40, { d: 2 }); });

    const M = mirror(A, deg(-6.5), 50, 1.16, [7, -9]);
    [[-0.55, 0.25, -0.25, 0.76], [-0.28, 0.25, 0.02, 0.76], [0.36, 0.36, 0.56, 0.7]].forEach(([a, b, c, d]) => g.line(seg(M(a, b), M(c, d)).map((p) => p.slice(0, 2)), { w: 1.8, t: 1, d: 3 }));
    const Z = mirror(G, deg(-22.5), 44, 1.12, [6, -8], true);
    g.line(seg(Z(-0.8, 0.5), Z(0.8, 0.5)).map((p) => p.slice(0, 2)), { w: 2, t: 1, d: 2 });
    for (let i = 0; i < 6; i += 1) g.line(seg(Z(-0.66 + i * 0.25, 0.17), Z(-0.56 + i * 0.25, 0.46)).map((p) => p.slice(0, 2)), { w: 1.4, t: 1, d: 3 });

    // 가늠구멍
    const E = face(S, 24, 30, 1.25); const back = [6, -5];
    g.shape(poly([E(-1.15, -0.13), E(1.15, -0.13), E(1.15, 0.06), E(-1.15, 0.06)]), { w: 3, f: 1.7 });
    const vane = [E(-0.6, 0.02, 1), E(-0.6, 0.26), E(-0.98, 0.42, 1), E(-0.98, 0.86, 1), E(-0.56, 0.9), E(-0.34, 1.08), E(0, 1.16), E(0.34, 1.08), E(0.56, 0.9), E(0.98, 0.86, 1), E(0.98, 0.42, 1), E(0.6, 0.26), E(0.6, 0.02, 1)];
    g.shape(vane.map((q) => [q[0] + back[0], q[1] + back[1], q[2]]), { w: 2.8, f: 0.8 }); g.shape(vane, { w: 3.4, f: 1.9 });
    [[-0.46, 0.64], [0.46, 0.64]].forEach(([x, y]) => { const q = E(x, y); g.circle(q[0], q[1], 6, { w: 2, f: 1.4, d: 2 }, 8); g.circle(q[0], q[1], 2.4, { w: 1.6, f: 0.3, t: 1, d: 3 }, 6); });
    g.line([E(-0.3, 0.92), E(0, 1), E(0.3, 0.92)].map((q) => q.slice(0, 2)), { w: 1.6, t: 1, d: 3 });

    spark(g, star[0], star[1], 46, { f: 1.7 }); spark(g, star2[0], star2[1], 26, { f: 1.7, w: 2 });
    return g;
};
module.exports.alt = '배에서 별의 높이를 재던 부채꼴 나무 팔분의';
module.exports.notes = [[2, '눈금이 새겨진 둥근 호'], [1, '눈금을 가리키는 지시막대'], [0, '거울과 지시막대가 도는 축']];
module.exports.turn = 117.5;
