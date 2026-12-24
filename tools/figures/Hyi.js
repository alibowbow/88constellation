// 물뱀자리: α가 물 위로 치켜든 머리, η²·δ·ε 이 목과 첫 굽이, γ가 큰 굽이, β가 꼬리 끝.
const { Figure, tube, ellipsePoints } = require('./lib');
const { put } = require('./parts');
const { coil, tongue, joined, bellyBands, marks } = require('./_snakes');

const at = { x: 552, y: 152, rot: -7, s: 0.62 };
// 물뱀의 머리: 날렵한 주둥이, 둥근 눈, 목 뒤의 금빛 목도리. 오른쪽을 본다
const HEAD = '-26,-24 -8,-29 10,-35 30,-43 56,-49 84,-47 110,-41 136,-30 158,-19 175,-8 181,3 173,13! 178,20 166,29 142,36 112,41 80,45 48,44 18,38 -8,31 -26,26';
function face(g) {
    g.line('177,13 152,14 126,14 100,18 76,26 54,26', { w: 3, d: 1 });
    // 눈: 위 눈꺼풀이 살짝 덮는다
    g.shape('95,-14! 100,-24 112,-28 124,-23 129,-12! 121,-3 109,-1 99,-5', { w: 2.6, f: 0.4 }); g.circle(113, -14, 11, { w: 2, f: 2.4, d: 2 }, 12); g.patch(ellipsePoints(114, -14, 5.6, 6.6, 0, 8), { f: 0, d: 2 }); g.circle(110.5, -17.5, 1.5, { w: 1.8, f: 2.4, d: 2 }, 6);
    g.line('86,-16 97,-29 113,-34 128,-29 139,-17', { w: 2.6 }); g.line('97,-2 108,5 122,3', { w: 1.6, d: 3 });
    g.line('164,-8 170,-4 167,1', { w: 2.2 });
    ['152,3 150,13', '134,4 132,13', '88,8 85,21', '72,10 68,25'].forEach((l) => g.line(l, { w: 1.5, t: 1, d: 3 }));
    g.line('166,2 144,1 126,7 104,9 84,8 60,10', { w: 1.6, t: 1 }); g.line('82,-47 72,-32 54,-26 36,-29', { w: 1.7, t: 1 }); g.line('62,-27 58,-12 64,4', { w: 1.6, t: 1, d: 3 });
    // 목도리
    g.shape('32,-44! 23,-26 21,0 27,26 34,42! 18,39 5,24 1,-2 5,-24 14,-38', { w: 2.4, f: 2 });
    ['25,-40 17,-22 15,0 19,22 26,38', '19,-38 11,-20 8,0 12,20 21,37'].forEach((l) => g.line(l, { w: 2, d: 2 }));
}

module.exports = () => {
    const g = new Figure();
    const body = tube('552,152,18 527,173,16.5 515,222,16 532,280,16.5 566,332,17.5 588,384,19 566,430,20 520,445,20.5 478,441,21 440,430,21 404,429,21.5 362,452,22 326,508,22 292,580,22.5 260,656,23 246,727,23 268,798,23 334,846,23 426,852,22.5 516,822,22 578,762,21.5 574,694,21 512,656,20.5 444,678,20 424,744,19 464,816,17.5 544,868,15.5 640,890,12.5 712,881,9.5 762,853,6.5 790,814,4 794,780,1', { cap: ['flat', 'point'] });
    // 물결 고리
    const ring = (x, y, rx, ry, a0, a1, o) => { const n = Math.max(5, Math.round(Math.abs(a1 - a0) / 14)); g.line(Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; }), { t: 1, w: 2.2, ...o }); };
    ring(590, 446, 100, 24, -70, 120, { w: 2.8, d: 1 }); ring(590, 450, 170, 44, -64, 104, { w: 2.6, d: 1 }); ring(590, 454, 250, 70, -52, 40, {}); ring(590, 454, 250, 70, 52, 88, {}); ring(590, 458, 330, 98, -30, 24, { w: 1.8 });
    ring(796, 846, 50, 13, -60, 235, { w: 2.6, d: 1 }); ring(796, 850, 100, 27, -40, 200, {}); ring(796, 854, 152, 43, 10, 120, { w: 1.8 });
    // 등의 마름모 사슬. 앞뒤 조각의 이음매는 마름모 한가운데에 숨긴다
    const [first, end, n, near] = [0.028, 0.955, 46, 32]; const step = (end - first) / n; const seam = first + (near - 0.5) * step;
    const twist = (t) => Math.min(1, Math.max(0, (t - 0.02) / 0.2)); const chain = { kind: 'diamond', wide: 0.62, long: 0.47, w: 2.2 };
    coil(g, body, [[seam - 0.02, 1], [0.018, seam]], {
        belly: 0, scale: { d: 3, size: 11 },
        after: (s, t0) => (t0 > 0.5 ? marks(g, body, first + near * step, end, { ...chain, gap: step * body.length }) : marks(g, body, first, first + near * step, { ...chain, gap: step * body.length, centre: (t) => 0.5 * (1 - twist(t)) }))
    });
    g.place(at, (h) => tongue(h, [[150, 16], [184, 17], [210, 22], [236, 18]], { fork: 40, r: 5 }));
    joined(g, [body.slice(0, 0.028), put(HEAD, at)], body.point(0.028), 19, { soften: 12 });
    g.pattern(body.slice(0.01, 0.032), { kind: 'scale', size: 11, d: 3 });
    bellyBands(g, body, -1, 0.014, 0.21, (t) => 0.3 + 0.7 * Math.pow(twist(t), 1.6), { gap: 9 });
    g.place(at, face);
    return g;
};
module.exports.alt = '물 위로 고개를 든 날렵한 물뱀';
module.exports.notes = [[5, '치켜든 머리'], [0, '꼬리 끝'], [1, '크게 휜 등'], [4, '목']];
