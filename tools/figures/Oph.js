// 뱀주인자리: 라스알하게가 머리, β·γ 와 κ 가 두 어깨, λ 가 팔꿈치, 두 예드와 ν 가 뱀을 쥔 두 손, 사비크가 허벅지, θ 와 45 가 디딘 다리.
const { Figure, tube } = require('./lib');
const { face, curly, drape, lay, flank, fuse, limb, on, armShapes, armLines, legShapes, legLines, torsoShapes, put, SOLE } = require('./_heroes');
const { tongue, joined, bellyBands, wavy, SNAKE, snakeFace } = require('./_snakes');
const { grasp, sandal } = require('./_kings');

module.exports = () => {
    const g = new Figure();
    const H = 106; const m = 0.98; const s = H / 110;
    const N = [440, 246]; const P = [532, 506]; const SL = [348, 288]; const SR = [530, 208]; const HD = [388, 152];
    const GL = [284, 523]; const GR = [710, 427]; const k = 0.62; const RL = 88; const RR = 47; // 두 손이 뱀을 쥔 자리와 손의 방향
    const wrist = (c, r) => [c[0] - 58 * k * Math.cos(r * Math.PI / 180), c[1] - 58 * k * Math.sin(r * Math.PI / 180)];
    const EL = [244, 398]; const WL = wrist(GL, RL); const ER = [642, 308]; const WR = wrist(GR, RR);
    const HL = [494, 520]; const KL = [460, 700]; const AL = [428, 870]; const HR = [566, 508]; const KR = [668, 680]; const AR = [664, 862];

    // 두 다리
    [[HL, KL, AL, true, 1], [HR, KR, AR, false, -1]].forEach(([a, b, c, flip, front]) => {
        const at = { x: c[0], y: c[1], s, flip };
        limb(g, [...legShapes(a, b, c, H, { m, front }), put(SOLE, at)], { root: a, next: b, soften: 10 });
        legLines(g, a, b, c, H, { m, front, from: 0.8, shin: 0.6 }); sandal(g, at, { K: b, A: c, H });
    });

    // 몸통과 두 팔
    const torso = fuse(torsoShapes({ N, P, SL, SR, head: HD, H, m, waist: 0.95 }), 12);
    g.shape(fuse([torso, ...armShapes(SL, EL, WL, H, { m }), ...armShapes(SR, ER, WR, H, { m })], 12), { w: 4, f: 2 });
    armLines(g, SL, EL, WL, H, { m }); armLines(g, SR, ER, WR, H, { m, delt: false });
    const body = (l, o) => g.line(on(N, P, H, l), { w: 2.1, ...o });
    body([[0.2, 0.72], [0.31, 0.62], [0.36, 0.38], [0.34, 0.12]], { w: 2.5 }); body([[0.02, 0.1], [0.0, 0.36], [-0.02, 0.62]], { w: 1.9 });
    body([[0.1, 0.02], [0.22, 0.04], [0.33, 0.02]], { w: 1.8 }); [0.44, 0.51, 0.58].forEach((t) => body([[t, 0.7 - t * 0.2], [t + 0.03, 0.54 - t * 0.2], [t + 0.05, 0.42 - t * 0.2]], { w: 1.7, t: 1 })); body([[0.44, 0.1], [0.5, 0.2], [0.6, 0.22]], { w: 1.8 });

    // 히마티온: 오른쪽 어깨에 걸쳐 가슴을 비스듬히 덮고 허리를 감아 무릎 아래로 떨어진다
    const right = flank(torso, N, P, 0.25, 0.86, -1, 5, 3); const left = flank(torso, N, P, 0.76, 0.92, 1, 3, 4);
    // 치마폭: 주름이 오른쪽 허리에서 부챗살로 퍼져 왼쪽 정강이까지 비스듬히 흐른다
    const hem = '366,800 404,822 458,826 520,806 590,768 656,734 722,698';
    drape(g, [left[1], [500, 506], [right[3][0] + 46, right[3][1] + 74]], hem, 9, { t: 0, lt: 0, depth: 14, bow: 0.05, gather: 0.42, seed: 8 });
    g.line(lay([left[1], [500, 506], [right[3][0] + 46, right[3][1] + 74]], hem).row(0.9, 9, 0.02, 0.98), { w: 1.6, t: 1 });
    // 어깨에서 내려온 자락이 허리를 감아 왼쪽 골반으로 모인다
    const [x, y] = left[0]; const [u, v] = right[3];
    g.shape([[472, 216, 1], [506, 191], [546, 180], [564, 198], [566, 226, 1], [right[0][0], right[0][1], 1], ...right.slice(1, 4), [u + 14, v + 22], [u + 42, v + 62, 1], [566, 534], [510, 560], [456, 552], [x - 14, y + 38, 1], [x - 14, y + 10], [x - 4, y - 12, 1], [x + 30, y - 6], [472, 424], [490, 380], [490, 310], [480, 256]], { w: 3.4, f: 1.8 });
    [['486,208 504,290 508,370 488,428 456,462', 2.3, 0], ['500,200 520,290 528,380 502,444 452,478', 1.6, 1], ['516,194 532,280 544,380 520,460 448,494', 2.3, 0], ['546,190 536,232 532,270', 1.8, 0], ['534,192 536,280 546,380 536,470 486,510 450,510', 1.6, 1], ['540,330 556,410 554,476 510,520 464,530', 2.2, 0]].forEach(([l, w, t]) => g.line(l, { w, t }));
    g.circle(550, 199, 10, { w: 2.8, f: 1.9 }, 9); g.circle(550, 199, 4, { w: 1.6, f: 0.5, d: 2 }, 7);

    // 뱀: 오른손에서 머리를 치켜들고, 허리 앞을 가로질러 왼손을 지나 꼬리를 만다
    const at = { x: 866, y: 206, rot: 6, flip: true, s: 0.62 };
    const snake = tube('858,205,22 882,212,22 904,232,21 912,262,21 902,294,21 876,322,22 842,346,22 800,364,23 754,390,23 710,427,23 676,474,24 646,522,26 604,558,28 552,572,29 498,566,29 446,548,28 396,540,26 340,538,24 284,523,22 230,496,20 184,458,17 150,410,14 130,356,11 124,300,8.5 134,254,7 160,230,5.5 188,236,4.4 200,260,3.2 188,278,2 172,272,0.9', { cap: ['flat', 'point'] });
    const twist = (t) => Math.min(1, Math.max(0, (t - 0.05) / 0.22));
    g.patch(snake, { f: 1.9, t: 1, flat: false, soft: true });
    g.pattern(snake, { kind: 'scale', size: 13, d: 3 });
    wavy(g, snake, 0.07, 0.88, { gap: 74, centre: (t) => -0.72 * (1 - twist(t)) });
    g.place(at, (h) => tongue(h, [[150, 18], [180, 18], [204, 24], [226, 20]], { fork: 34, w: 2.6 }));
    joined(g, [snake.slice(0, 0.05), put(SNAKE, at)], snake.point(0.05), 26, { soften: 12, t: 1 });
    [snake.side(-1, 0.02, 1), snake.side(1, 0.03, 1)].forEach((l) => g.contour(l, { w: 3.6, t: 1 }));
    bellyBands(g, snake, 1, 0.022, 0.26, (t) => 0.34 + 0.66 * twist(t) ** 1.6, { gap: 10 });
    g.place(at, snakeFace);

    grasp(g, { x: WL[0], y: WL[1], s: k, rot: RL }); grasp(g, { x: WR[0], y: WR[1], s: k, rot: RR });

    // 머리: 띠를 두른 물결 머리와 곱슬한 수염
    g.place({ x: HD[0], y: HD[1], s: s * 1.1, rot: 6 }, (h) => {
        curly(h, '24,-52 4,-64 -22,-62 -44,-46 -57,-22 -60,4 -58,28 -50,50 -34,64', { close: '-18,40 -14,0 0,-30' });
        face(h, 'man', { mouth: false });
        h.shape('-3,-6! 2,10 11,20 22,24 31,21 39,16! 46,18 50,23 47,27! 50,32 52,42! 57,50 52,60! 52,70 42,74! 36,84 24,80! 12,82 6,70! -4,66 -6,52! -14,44 -12,30 -12,14', { w: 3, f: 1.5 });
        h.line('46,27 39,28 32,26', { w: 2 });
        ['43,17 36,24 27,29 21,38', '46,35 38,42 44,52 38,66', '36,32 28,42 34,54 26,70', '25,33 16,44 22,56 14,68', '14,26 6,38 10,50 2,60', '4,14 -3,28 0,42'].forEach((l) => h.line(l, { w: 1.7 }));
        curly(h, '37,-37 22,-34 6,-27 -5,-16 -12,2 -14,20 -24,40', { side: -1, bulge: 0.4, close: '-44,30 -46,-8 -34,-34 -6,-48 20,-46', w: 2.4, d: 2 });
        ['-10,-32 -30,-18 -40,6 -40,30', '0,-28 -18,-14 -28,8 -30,32', '10,-28 -6,-20 -18,0'].forEach((l) => h.line(l, { w: 1.7 })); ['26,-52 4,-58 -20,-54 -38,-40', '14,-62 -8,-62 -30,-52'].forEach((l) => h.line(l, { w: 1.6 }));
        h.line('20,-29 28,-31 34,-29', { w: 1.4, d: 3 }); h.line('14,2 22,6 30,4', { w: 1.4, t: 1, d: 3 }); h.line('38,14 32,18 28,23', { w: 1.5, d: 3 });
        h.shape('35,-41! 14,-48 -14,-43 -46,-22! -50,-12! -17,-33 13,-38 37,-32!', { w: 2.4, f: 1.5, t: 1 });
    });
    return g;
};
module.exports.alt = '큰 뱀을 두 손으로 붙든 의술의 신 아스클레피오스';
module.exports.notes = [[3, '머리'], [9, '허벅지를 덮은 옷자락'], [2, '어깨'], [6, '뱀을 쥔 손'], [0, '뱀의 꼬리 쪽을 쥔 손'], [5, '팔꿈치'], [14, '정강이를 덮은 옷단']];
