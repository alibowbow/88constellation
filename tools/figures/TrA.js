// 남쪽삼각형자리: 아트리아와 γ 가 밑변 양 끝의 모서리, β 가 다림추를 매단 꼭대기 경첩.
const { Figure, frame, mix, polar } = require('./lib');
const { poly, seg, slab, turned, digits, spark } = require('./_instruments');
const { spiral, RAD } = require('./_treasures');

module.exports = () => {
    const g = new Figure();
    const L = [120, 773]; const T = [605, 227]; const R = [880, 765]; // 별 셋
    const D = [13, 15]; // 판의 두께가 보이는 쪽

    // 밑변: 눈금자
    const base = frame(L, R); const N = base.length_;
    const bar = [base(-62, -30, 1), base(-74, 0), base(-62, 38, 1), base(N + 62, 38, 1), base(N + 74, 0), base(N + 62, -30, 1)];
    // 다림추 뒤로 비치는 기울기 눈금판
    const O = T; const arcs = (r, a0, a1) => Array.from({ length: 19 }, (_, i) => polar(O, r, (a0 + (a1 - a0) * i / 18) * RAD));
    const ends = (l) => l.map((p, i) => (i % (l.length - 1) ? p : [...p, 1]));
    const plate = ends(arcs(388, 63, 131)).concat(ends(arcs(318, 131, 63)));

    // 두 변: 끝으로 갈수록 살짝 가늘어지는 나무 자
    const leg = (P, wide) => {
        const f = frame(T, P); const e = f.length_;
        const o = poly([f(-8, -wide), f(e + 6, -wide * 0.9), f(e + 6, wide * 0.9), f(-8, wide)]);
        return { f, e, o, wide };
    };
    const a = leg(L, 27); const b = leg(R, 27);
    [a, b].forEach((q) => slab(g, q.o, D));
    slab(g, bar, D);

    g.shape(plate, { w: 3.4, f: 1, t: 1 });
    g.line(arcs(380, 63, 128), { w: 1.6, t: 1 }); g.line(arcs(352, 63, 128), { w: 1.6, t: 1 });
    for (let i = -26; i <= 34; i += 1) { const q = (90 + i) * RAD; const big = i % 10 === 0; const five = i % 5 === 0; g.line(big ? seg(polar(O, 352, q), polar(O, 380, q)) : [polar(O, five ? 360 : 368, q), polar(O, 380, q)], { w: big ? 2.4 : 1.5, t: 1, d: big ? 2 : 3 }); }
    [-30, -20, -10, 0, 10, 20, 30].forEach((i) => { const p = polar(O, 335, (90 - i) * RAD); digits(g, Math.abs(i), p[0], p[1], 17, -i, { t: 1, w: 1.8, d: 2 }); });

    // 변의 앞면과 새김
    [a, b].forEach(({ f, e, o, wide }, k) => {
        g.shape(o, { w: 4.2, f: 1.8 }); const s = k ? 1 : -1;
        g.line(seg(f(58, -wide * 0.62), f(e - 62, -wide * 0.58)), { w: 1.8, t: 1 }); g.line(seg(f(58, wide * 0.62), f(e - 62, wide * 0.58)), { w: 1.8, t: 1 });
        // 덩굴 새김
        const n = k ? 7 : 9; const u0 = 84; const u = (e - 170) / n;
        g.line(Array.from({ length: n * 4 + 1 }, (_, i) => f(u0 + u * i / 4, -9 * Math.sin(i * Math.PI / 4))), { w: 2, t: 1 });
        for (let i = 0; i < n; i += 1) { const m = i % 2 ? -1 : 1; const c = u0 + u * (i + 0.42); g.shape([f(c - 12, -m * 8, 1), f(c - 2, m * 5), f(c + 24, m * 10, 1), f(c + 10, -m * 5)], { w: 1.8, t: 1, f: 1.6, d: 2 }); }
    });

    // 밑변의 앞면: 눈금과 숫자
    g.shape(bar, { w: 4.2, f: 1.8 });
    g.line(seg(base(-44, 6), base(N + 44, 6)), { w: 1.8, t: 1 });
    for (let i = 0; i <= 72; i += 1) { const u = 20 + i * (N - 40) / 72; const big = i % 6 === 0; g.line(big ? seg(base(u, -29), base(u, -2)) : [base(u, -29), base(u, i % 3 ? -18 : -11)], { w: big ? 2.6 : 1.5, t: 1, d: big ? 2 : 3 }); }
    for (let i = 1; i < 12; i += 1) { const p = base(20 + i * (N - 40) / 12, 22); digits(g, i, p[0], p[1], 19, -0.6, { w: 1.9, t: 1, d: 2 }); }

    // 다림추: 줄은 곧게 아래로
    g.line([[T[0], T[1]], [605, 420], [605, 594]], { w: 3, d: 1 });
    turned(g, [605, 586], [605, 724], '0,5 5,9! 12,9! 12,5! 18,5! 24,17 34,25! 40,25! 44,22! 70,18 100,9 128,1.5 134,0', { k: 0.22, w: 3.6, f: 2, rings: [47], gleam: [[-0.5, 48, 104, 2.4]] });

    // 꼭대기 경첩과 손잡이
    const cap = frame(T, mix(L, R, 0.5));
    turned(g, [T[0], T[1] - 38], [T[0], T[1] - 158], '0,20! 8,20! 8,11! 18,15 30,11! 34,19! 42,19! 42,10! 52,17 72,22 92,15 104,5', { k: 0.18, w: 3.6, rings: [70], gleam: [[-0.5, 48, 90, 2]] });
    [-1, 1].forEach((s) => g.tube([[T[0] + s * 30, T[1] - 26, 8], [T[0] + s * 58, T[1] - 50, 8], ...spiral([T[0] + s * 74, T[1] - 30], 21, 6, s > 0 ? -110 : 290, s * 1.25, 10).map((p, i) => [p[0], p[1], 7 - i * 0.45])], { w: 2.8, f: 1.7 }));
    g.circle(T[0], T[1], 46, { w: 4.2, f: 1.9 }, 16); g.circle(T[0], T[1], 37, { w: 2, f: 1.2, d: 2 }, 14); spark(g, T[0], T[1], 35, { w: 1.9, f: 1.8, short: 0.6, d: 2 }); g.circle(T[0], T[1], 9, { w: 2.6, f: 2 }, 10);

    // 두 모서리: 황동 판과 소용돌이 발
    [[L, 1], [R, -1]].forEach(([P, s]) => {
        const q = (l) => l.map(([x, y, c]) => [P[0] + s * x, P[1] + y, c]);
        g.tube(q([[-34, 30], [-62, 54], [-58, 84]]).map((p, i) => [p[0], p[1], 11 - i]).concat(spiral([P[0] - s * 36, P[1] + 84], 21, 6, s > 0 ? 170 : 10, -s * 1.2, 9).map((p, i) => [p[0], p[1], 8 - i * 0.55])), { w: 3, f: 1.7 });
        g.circle(P[0], P[1], 42, { w: 4.2, f: 1.9 }, 16); g.circle(P[0], P[1], 33, { w: 2, f: 1.2, d: 2 }, 14);
        for (let i = 0; i < 8; i += 1) { const f = frame(P, polar(P, 10, i * 45 * RAD)); g.shape([f(8, 0, 1), f(19, 7), f(30, 0, 1), f(19, -7)], { w: 1.8, t: 1, f: 1.6, d: 2 }); }
        g.circle(P[0], P[1], 8, { w: 2.6, f: 2 }, 10);
    });
    return g;
};
module.exports.alt = '다림추를 매단 삼각 수준기';
module.exports.notes = [[0, '밑변 왼쪽 모서리의 황동 장식'], [1, '다림추를 매단 꼭대기'], [2, '밑변 오른쪽 모서리의 황동 장식']];
