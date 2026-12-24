/*
 * 두루미·불사조·큰부리새·극락조가 함께 쓰는 부품: 새 눈, 발가락, 비늘 같은 잔깃.
 */
const { ellipsePoints, tube } = require('./lib');

// 새 눈: 홍채 고리, 까만 눈동자, 별빛 한 점
function eye(g, x, y, r, { t = 0, w = 2.5, f = 2.2, glint = [-0.24, -0.26] } = {}) {
    g.circle(x, y, r, { w, f, t }, 10); g.patch(ellipsePoints(x + r * 0.06, y, r * 0.62, r * 0.62, 0, 8), { f: 0 });
    g.patch(ellipsePoints(x + r * glint[0], y + r * glint[1], r * 0.2, r * 0.2, 0, 6), { f: 6, d: 2 });
}
// 발가락 하나: 점마다 [x, y, 반지름], 끝은 뾰족한 발톱
const toe = (g, list, o = {}) => g.tube(list, { cap: ['round', 'point'], w: 2.6, f: 1.7, ...o });
// 잔깃: [x, y, 끝이 향하는 각(도), 크기] 마다 깃 끝 한 획.  sharp 면 뾰족하다
const flecks = (g, list, { sharp = true, ...o } = {}) => list.forEach(([x, y, a, s]) => g.place({ x, y, rot: a, s: s / 20 }, (h) => h.line(sharp ? '-18,-10 0,-9 16,0! 0,9 -12,10' : '-14,-10 2,-9 9,0 2,9 -14,10', { w: 1.7, t: 1, d: 3, ...o })));

/*
 * 불꽃 깃: 길게 휘는 줄기를 따라 양옆이 불꽃 혀처럼 갈라진 깃.  line: 'x,y,반너비 ...'  n: 한쪽의 혀 수
 *   lick: 혀가 앞으로 뻗는 정도(줄기 길이 비율)
 */
function flamePlume(g, line, n, { lick = 0.1, w = 2.8, t = 0, f = 1.3, d = 1, sw = 1.8, st = 1, ribs = 0 } = {}) {
    const b = tube(line, { cap: 'point' }); const end = 0.9;
    const edge = (v) => Array.from({ length: n }, (_, i) => { const a = 0.04 + i / n * (end - 0.04); const c = 0.04 + (i + 1) / n * (end - 0.04); const m = (a + c) / 2; return [[...b.point(a, v * 0.62), i ? 1 : 0], b.point(m, v * 1.02), b.point(Math.min(0.985, c - 0.02), v * 1.3), [...b.point(Math.min(0.995, c + lick * (1 - 0.5 * i / n)), v * (1.5 - 0.9 * i / n)), 1], b.point(Math.min(0.99, c + 0.012), v * 0.86)]; }).flat();
    g.shape([[...b.point(0, 0), 1], ...edge(-1), [...b.point(1, 0), 1], ...edge(1).reverse()], { w, t, f, d });
    g.line(b.side(0, 0.02, 0.94), { w: sw, t: st, d: 2 });
    for (let i = 0; i < ribs; i += 1) { const u = 0.12 + 0.76 * i / ribs; [-1, 1].forEach((v) => g.line([b.point(u, v * 0.06), b.point(u + 0.05, v * 0.5), b.point(u + 0.12, v * 0.86)], { w: 1.4, t: st, d: 3 })); }
    return b;
}

// 잎 한 장: (x, y) 에서 a 도 쪽으로 길이 l, 반너비 h.  veins: 옆맥 수
function leaf(g, x, y, a, l, h, { bend = 0.08, veins = 4, w = 2.8, t = 1, f = 1.2, d = 1 } = {}) {
    g.place({ x, y, rot: a }, (k) => {
        const c = (u) => bend * l * 4 * u * (1 - u); const p = (u, v, q) => [l * u, c(u) + v * h, q];
        k.shape([p(0, 0, 1), p(0.12, -0.55), p(0.36, -1), p(0.66, -0.78), p(0.86, -0.34), p(1, 0, 1), p(0.88, 0.3), p(0.66, 0.74), p(0.36, 1), p(0.12, 0.6)], { w, t, f, d });
        k.line([p(0.02, 0), p(0.5, 0), p(0.93, 0)], { w: 1.9, t });
        for (let i = 0; i < veins; i += 1) { const u = 0.16 + 0.62 * i / veins; const r = 0.86 * Math.sin(Math.PI * Math.min(1, (u + 0.12) * 0.95)); [-1, 1].forEach((v) => k.line([p(u, 0), p(u + 0.07, v * r * 0.45), p(u + 0.15, v * r * 0.86)], { w: 1.3, t, d: 3 })); }
    });
}

module.exports = { flamePlume, leaf, eye, toe, flecks };
