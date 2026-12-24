// 육분의자리: β 가 지시막대의 목, γ 가 지시막대 끝의 손나사, α 가 망원경 받침, δ 가 지평 거울. 60도로 펼친 놋쇠 틀.
const { Figure, frame, polar, mix } = require('./lib');
const { RAD, poly, seg, bow, band, turned, slab, ticks, digits, screw, spark } = require('./_instruments');

module.exports = () => {
    const g = new Figure();
    const A = [42, 146]; const deg = (q) => 36 + q;                              // 축과, 부채꼴 가운데에서 q 도 벌어진 쪽의 캔버스 각도
    const P = (r, q, c) => { const p = polar(A, r, deg(q) * RAD); return [p[0], p[1], c]; };
    const leg = (q) => frame(A, P(100, q));                                      // (다리를 따라 u, 옆으로 v). v 는 + 가 q 가 커지는 쪽
    const D = [-3, 14]; const H = [13, -70];
    const up = (p, s = 1) => [p[0] + H[0] * s, p[1] + H[1] * s, p[2]];
    const L = leg(30); const R = leg(-30); const I = leg(2.56);

    // 등 뒤의 나무 손잡이
    turned(g, R(400, 118), R(820, 118), '0,10! 26,10! 26,20! 38,20! 44,24 90,36 200,33 300,38 372,25 382,20! 394,20! 394,10! 420,10!', { k: 0.15, w: 3, f: 1 });

    // 놋쇠 틀: 다리 둘, 맞닿은 고리 넷, 눈금 호
    const beam = (f, u0, u1, w) => poly([f(u0, -w), f(u1, -w), f(u1, w), f(u0, w)]);
    const legs = [beam(L, 0, 920, 16), beam(R, 0, 920, 16)];
    const rings = [[603, 0, 290, 314], [200, 0, 91, 109], [828, 24.4, 68, 84], [828, -24.4, 68, 84]].map(([d, q, a, b]) => band(P(d, q), a, b, deg(q) + 90, deg(q) + 450));
    const limb = band(A, 905, 1003, deg(-32.6), deg(32.6));
    [...rings, ...legs, limb].forEach((v) => slab(g, v, D));
    rings.forEach((v) => g.shape(v, { w: 3.4, f: 1.7 }));
    legs.forEach((v) => g.shape(v, { w: 3.8, f: 1.8 }));
    g.shape(limb, { w: 4, f: 1.8 });
    g.shape(band(A, 922, 992, deg(-31.4), deg(31.4)), { w: 2.2, t: 1, f: 1.4, d: 2 });
    ticks(g, A, deg(-30), deg(30), 120, (i) => [i % 10 ? 966 : 958, 988, i % 5 ? 1.5 : 2.2, i % 5 ? 3 : 2], { t: 1 });

    // 지시막대
    g.circle(A[0], A[1], 46, { w: 3.6, f: 1.8 }, 12);
    g.shape([I(0, -15, 1), I(860, -15), I(884, -22), I(900, -46), I(1008, -50, 1), I(1008, 50, 1), I(900, 46), I(884, 22), I(860, 15), I(0, 15, 1)], { w: 3.8, f: 2 });
    turned(g, I(1006, 0), I(1096, 0), '0,14! 30,14! 30,10! 44,10! 44,26! 80,26! 90,14!', { k: 0.15, w: 3.2 });

    // 망원경
    const a = [572, 186]; const d = [137, 378]; const T = frame(up(a, 0.62), up(d, 0.62));
    turned(g, a, up(a, 0.5), '0,16! 8,16! 8,9! 40,9', { k: 0.3, w: 3 });
    turned(g, T(140, 0), T(-230, 0), '0,34! 30,34! 30,29! 150,29! 150,37! 176,37! 176,29! 270,27! 270,22! 330,22! 330,26! 356,26! 370,20!', { k: -0.25, w: 3.8 });

    // 거울
    const plate = (p, dir, half, s, o = {}) => { const e = [Math.cos(dir * RAD) * half, Math.sin(dir * RAD) * half]; const x = [p[0] - e[0], p[1] - e[1]]; const y = [p[0] + e[0], p[1] + e[1]]; g.shape(poly([x, y, up(y, s), up(x, s)]), { w: 3.6, f: 1.7, ...o }); };
    plate(A, 54.6, 52, 1.2); plate(d, 22, 42, 1.15);

    spark(g, -46, 420, 42); spark(g, -58, 8, 28);
    return g;
};
module.exports.alt = '별과 별 사이의 각도를 재는 놋쇠 육분의';
module.exports.notes = [[0, '망원경'], [3, '지시막대의 목'], [1, '지시막대 끝의 손나사'], [2, '작은 거울']];
module.exports.turn = -54;
