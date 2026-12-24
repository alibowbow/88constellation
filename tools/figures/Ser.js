// 뱀자리: 네 별이 치켜든 머리, 우누칼하이가 목, 예드 프리어가 굽이쳐 내려온 몸, 사비크가 고리를 튼 자리, 알리아가 꼬리.
const { Figure, tube } = require('./lib');
const { put } = require('./parts');
const { coil, tongue, joined, bellyBands, SNAKE, snakeFace } = require('./_snakes');

module.exports = () => {
    const g = new Figure();
    const at = { x: 868, y: 268, rot: 5, flip: true };
    // 목에서 내려와 가운데에서 크게 한 바퀴 감고, 제 몸 위를 넘어 꼬리로 흘러간다
    const body = tube('852,266,37 886,274,36 914,300,34 924,342,33 910,386,33 878,424,34 836,456,35 796,490,36 762,532,37 746,582,37 756,640,38 773,702,38 768,768,38 730,826,38 662,858,38 592,864,38 526,838,38 482,784,38 470,716,38 496,650,38 554,612,38 618,622,38 658,672,38 646,734,38 594,772,38 527,780,38 460,778,37 402,752,36 358,704,35 330,648,33 290,606,31 240,580,28 198,548,24 168,504,20 130,470,15 104,430,11 98,386,8 116,350,6 148,340,4.8 172,358,3.6 172,384,2.5 152,394,1.6 138,382,0.8', { cap: ['flat', 'point'] });
    const T = (v) => v / body.length; // 머리에서부터 잰 길이 → 비율
    // 목에서는 배가 보이다가 몸이 비틀리며 등만 보인다
    const twist = (t) => Math.min(1, Math.max(0, (t * body.length - 75) / 420)); const centre = (t) => -0.72 * (1 - Math.pow(twist(t), 1.1));
    // 등줄기의 물결무늬.  몸이 겹치는 곳에서 나눠 그려도 이음매가 보이지 않는다
    const [w0, w1] = [T(120), T(body.length - 175)]; const waves = Math.round(body.length * (w1 - w0) / 86);
    const stripe = (t0, t1) => {
        const a = []; const b = []; const n = Math.round((t1 - t0) / (w1 - w0) * waves * 7); const lim = (v) => Math.max(-0.92, Math.min(0.92, v));
        for (let i = 0; i <= n; i += 1) {
            const t = t0 + (t1 - t0) * i / n; const u = (t - w0) / (w1 - w0); const c = centre(t); const end = Math.min(1, 9 * u, 9 * (1 - u)); const k = 1 - 0.6 * Math.min(1, Math.abs(c)); const q = Math.sin(u * waves * 2 * Math.PI);
            const m = c + q * 0.34 * k * end; const h = 0.21 * k * (0.06 + 0.94 * end) * (0.8 + 0.45 * Math.abs(q)); a.push(body.point(t, lim(m - h))); b.push(body.point(t, lim(m + h)));
        }
        g.patch(a.concat(b.slice().reverse()), { f: 1.2, t: 1, flat: false, soft: true }); [a, b].forEach((l) => g.contour(l, { w: 2.4, t: 1 }));
    };
    const cut = T(1090); // 고리의 꼭대기: 이 앞쪽이 아래에, 뒤쪽이 위에 놓인다
    coil(g, body, [[T(45), cut + T(26)]], { belly: 0, scale: { d: 3 } }); stripe(w0, cut + T(8));
    coil(g, body, [[cut, 1]], { belly: 0, scale: { d: 3 } }); stripe(cut, w1);
    [-1, 1].forEach((v) => g.contour(body.side(v, cut - T(58), cut + T(95)), { w: 4 })); // 나눠 그린 자리의 윤곽을 잇는다
    g.place(at, (h) => tongue(h, [[150, 18], [180, 18], [204, 24], [226, 20]], { fork: 34 }));
    joined(g, [body.slice(0, T(75)), put(SNAKE, at)], body.point(T(75)), 40, { soften: 18 });
    g.contour(body.side(-1, T(36), T(180)), { w: 4 }); g.contour(body.side(1, T(46), T(180)), { w: 4 });
    g.pattern(body.slice(T(18), T(82)), { kind: 'scale', size: 15, d: 3 });
    bellyBands(g, body, 1, T(33), T(520), (t) => 0.34 + 0.66 * Math.pow(twist(t), 1.6));
    g.place(at, snakeFace);
    return g;
};
module.exports.alt = '고개를 치켜들고 몸을 한 바퀴 감은 큰 뱀';
module.exports.notes = [[5, '뱀의 목'], [0, '머리'], [7, '굽이쳐 내려온 몸'], [8, '한 바퀴 감은 고리'], [13, '꼬리']];
