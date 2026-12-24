// 페가수스자리: 하늘에서 거꾸로 난다. 에니프가 코끝, θ 가 눈, 마르카브가 날개 뿌리, 셰아트가 앞가슴 아래, 알페라츠가 뒷다리 허벅지다.
const { Figure, tube, ellipsePoints } = require('./lib');
const { trunk, leg, hooves, muscles, fuse, glide, horseHead, hair, mane } = require('./_horses');

// 날개 한 장: 긴 칼깃 → 덮깃 세 줄 → 솜깃이 덮인 팔. 앞 가장자리만 금빛으로 긋는다.
function wing(g, far) {
    const lead = '610,452 594,364 608,286 650,218 718,166 802,128 858,106';
    const trail = '796,524 888,480 976,414 1054,324 1112,218 1144,106 1140,6 1092,-74';
    g.wing(lead, trail, { rows: far ? [[1, 13]] : [[1, 14], [0.66, 12], [0.44, 11], [0.25, 10]], f: far ? 0.7 : 1.1, w: far ? 2.2 : 2.7, spread: 1.25, bend: 0.07 });
    const arm = tube('626,494,40 596,404,32 602,300,25 646,222,20 714,166,16 796,121,10 860,92,3', { cap: ['round', 'point'] });
    g.patch(arm, { f: far ? 0.8 : 1.8, flat: false, soft: true });
    if (!far) g.pattern(arm, { size: 15, from: -0.96, to: 0.9, w: 1.5 });
    g.contour('664,512 640,534 608,528 586,496 566,430 566,360 578,290 628,206 702,148 790,108 862,82 930,44 1000,-10', { w: far ? 3 : 4, t: far ? 1 : 0 });
}

module.exports = () => {
    const page = new Figure(); const u = 280;
    // 똑바로 세운 좌표(1000−x, 1000−y)에서 왼쪽으로 나는 말을 그리고 180도 돌린다
    page.place({ x: 500, y: 500, ox: 500, oy: 500, rot: 180 }, (g) => {
        const front = -1; const T = trunk({ x: 533, y: 392, u, rot: 5, front });

        // 꼬리
        hair(g, '1006,490 1070,436 1146,446 1188,526 1172,622 1196,740', '1020,524 1072,492 1108,522 1116,604 1078,690 1090,790', 6, { fat: 1.75, wave: 0.8 });

        // 먼 쪽 날개
        g.place({ x: 556, y: 416, ox: 606, oy: 460, rot: -13, s: 0.95 }, (h) => wing(h, true));

        // 먼 쪽 다리
        const farFore = leg('fore', [[448, 586], [264, 616], [152, 632], [112, 658]], { u, front, hoof: 34, thin: 0.96 });
        const farHind = leg('hind', [[890, 650], [990, 790], [1080, 886], [1112, 922]], { u, front, hoof: 40, thin: 0.9 });
        [farFore, farHind].forEach((L) => { g.shape(glide(L.outline, { sigma: 5 }), { w: 3.2, f: 1 }); hooves(g, L, { far: true }); });

        // 갈기(목 뒤)
        mane(g, '350,176 408,232 460,296 510,374', '500,50 566,122 602,212 590,310', 8, { bend: 0.12, wave: -0.15, fat: 1.35, wild: 0.7, wisps: 3 });

        // 몸
        const fore = leg('fore', [[500, 662], [358, 736], [254, 792], [226, 834]], { u, front, hoof: 14 });
        const hind = leg('hind', [[906, 664], [1042, 758], [1142, 842], [1176, 880]], { u, front, hoof: 40 });
        g.shape(fuse([T, tube([[500, 470, 120], [446, 372, 86], [402, 292, 64], [346, 218, 46]]), fore, hind, tube('620,612,70 750,622,64 866,682,64')], { soften: 34, sigma: 6 }), { w: 4.4, f: 2 });
        hooves(g, fore); hooves(g, hind); muscles(g, T);

        // 머리
        horseHead(g, { x: 345, y: 174, s: 1.37, rot: -30, flip: true }, {
            over: () => mane(g, '318,146 338,152 356,170 366,196', '430,24 484,60 520,110 530,170', 4, { bend: 0.12, wave: -0.15, fat: 1.45, wild: 0.6 })
        });

        // 가까운 날개
        wing(g, false);
    });
    return page;
};
module.exports.turn = 180;
module.exports.alt = '날개를 펼치고 하늘을 나는 말 페가수스';
module.exports.notes = [[9, '코끝'], [5, '날개가 돋은 어깨'], [2, '앞가슴 아래'], [4, '등'], [3, '뒷다리'], [8, '눈'], [0, '앞다리']];
