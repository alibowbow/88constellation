// 외뿔소자리(유니콘): 15번 별이 뿔이 솟는 이마, 13번이 눈 밑, ε 가 코끝, δ 가 등, β 가 쳐든 앞무릎, γ 가 뻗은 발굽, α 가 뒷다리, ζ 가 꼬리다.
const { Figure, tube, ellipsePoints } = require('./lib');
const { trunk, leg, hooves, muscles, fuse, glide, horseHead, hair, mane } = require('./_horses');

module.exports = () => {
    const g = new Figure(); const u = 235;
    const T = trunk({ x: 552, y: 446, u, rot: -15 }); const P = T.at;

    // 꼬리
    hair(g, '176,614 130,566 74,590 44,690 70,800 30,880', '186,596 120,520 20,560 -20,700 6,820 -50,900', 5, { t: 1, fat: 1.7 });

    // 먼 쪽 다리
    const farFore = leg('fore', [[668, 600], [806, 624], [890, 662], [924, 688]], { u, hoof: -32, thin: 0.96 });
    const farHind = leg('hind', [[322, 690], [290, 842], [360, 942], [400, 968]], { u, thin: 0.92 });
    [farFore, farHind].forEach((L) => { g.shape(glide(L.outline, { sigma: 5 }), { w: 3.2, f: 1 }); hooves(g, L, { far: true }); });

    // 갈기(목 뒤)
    mane(g, '664,216 612,276 582,346 556,430', '520,104 440,200 396,310 366,440', 10, { t: 1, bend: -0.1, wave: 0.16, fat: 1.3, wild: 0.75, wisps: 4 });

    // 몸
    const fore = leg('fore', [[640, 622], [776, 694], [708, 772], [672, 780]], { u, hoof: 92 });
    const hind = leg('hind', [[296, 712], [216, 846], [284, 948], [324, 973]], { u });
    g.shape(fuse([T, tube([[586, 520, 106], [622, 436, 76], [638, 350, 58], [668, 270, 42]]), fore, hind, ellipsePoints(356, 706, 66, 50, -24)], { soften: 30, sigma: 6 }), { w: 4.4, f: 2 });
    hooves(g, fore); hooves(g, hind); muscles(g, T);

    // 머리와 뿔
    horseHead(g, { x: 666, y: 227, s: 1.15, rot: 51 }, {
        over: () => {
            const horn = g.tube('728,240,16 762,196,13 826,116,8 886,40,2', { cap: ['round', 'point'], w: 3.6, f: 1.9 });
            for (let i = 0; i < 9; i += 1) { const t = 0.08 + i * 0.098; const [a, b] = [horn.point(t, -1), horn.point(t + 0.075, 1)]; g.line([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 + 1], b], { w: 2 }); }
            mane(g, '702,204 676,218 652,244 636,276', '596,74 528,128 480,190 452,262', 5, { t: 1, bend: -0.12, wave: 0.15, fat: 1.45, wild: 0.6 });
            mane(g, '698,206 708,212 720,224', '706,278 736,272 770,274', 3, { t: 1, bend: 0.12, wave: 0.12, fat: 1.5, w: 2.4, strands: 0 });
        }
    });
    // 염소수염
    mane(g, '764,404 770,410 778,413', '734,470 752,500 774,480', 3, { t: 1, bend: 0.1, wave: 0.14, fat: 1.2, w: 2.6 });
    return g;
};
module.exports.alt = '앞발을 들고 뛰어오르는 유니콘';
module.exports.notes = [[8, '뿔이 솟은 이마'], [6, '코끝'], [3, '쳐든 앞다리의 무릎'], [4, '앞발'], [2, '등'], [0, '뒷다리'], [1, '꼬리']];
