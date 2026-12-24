// 뱀자리: 네 별이 치켜든 머리, 우누칼하이가 목, 예드 프리어와 ν·τ 가 뱀주인의 두 손이 쥔 자리, 알리아가 꼬리.
const { Figure, tube } = require('./lib');
const { put } = require('./parts');
const { coil, tongue, joined, bellyBands, wavy, hold, SNAKE, snakeFace } = require('./_snakes');

module.exports = () => {
    const g = new Figure();
    const at = { x: 868, y: 268, rot: 5, flip: true };
    const body = tube('852,266,37 886,274,36 914,300,34 924,342,33 910,386,33 878,424,34 836,456,35 796,490,36 764,532,37 746,582,37 738,638,38 714,688,38 676,714,38 636,712,38 596,701,38 556,707,38 520,732,38 488,764,38 450,784,38 412,778,37 376,750,36 350,708,35 324,656,33 288,608,31 242,576,27 196,548,21 154,508,15 122,458,10 104,410,7.5 112,372,6 138,352,5 166,360,4 178,384,3.2 168,406,2.4 148,408,1.6 138,394,0.8', { cap: ['flat', 'point'] });
    // 목에서는 배가 보이다가 몸이 비틀리며 등만 보인다
    const twist = (t) => Math.min(1, Math.max(0, (t - 0.05) / 0.3));
    coil(g, body, [[0.03, 1]], { belly: 0, scale: { d: 3 } });
    wavy(g, body, 0.08, 0.87, { centre: (t) => -0.72 * (1 - Math.pow(twist(t), 1.1)) });
    g.place(at, (h) => tongue(h, [[150, 18], [180, 18], [204, 24], [226, 20]], { fork: 34 }));
    joined(g, [body.slice(0, 0.05), put(SNAKE, at)], body.point(0.05), 40, { soften: 18 });
    g.contour(body.side(-1, 0.024, 0.12), { w: 4 }); g.contour(body.side(1, 0.031, 0.12), { w: 4 });
    g.pattern(body.slice(0.012, 0.055), { kind: 'scale', size: 15, d: 3 });
    bellyBands(g, body, 1, 0.022, 0.35, (t) => 0.34 + 0.66 * Math.pow(twist(t), 1.6));
    g.place(at, snakeFace);
    // 뱀주인의 두 손
    const hand = (t, rot, flip, o) => { const c = body.at(t); const a = rot * Math.PI / 180; const k = flip ? -1 : 1; hold(g, { x: c.x - 58 * k * Math.cos(a), y: c.y - 58 * k * Math.sin(a), rot, flip }, o); };
    hand(0.268, 24, false, { bend: 26 }); hand(0.62, -34, true, { bend: 26 });
    return g;
};
module.exports.alt = '고개를 치켜들고 굽이치는 큰 뱀';
module.exports.notes = [[5, '뱀의 목'], [0, '머리'], [7, '뱀주인이 쥔 자리'], [13, '꼬리']];
