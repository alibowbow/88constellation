// 인디언자리: α·η·β 가 똑바로 세운 창, η 에 창을 쥔 손, θ 가 허리, δ 가 뒷손에 든 활의 아래 끝.
const { Figure, tube, along, frame, mix } = require('./lib');
const { face, feather, flank, lay, fuse, limb, on, armShapes, armLines, legShapes, legLines, torsoShapes, put, GRIP, fingers, SOLE, TOE, footLines } = require('./_heroes');

module.exports = () => {
    const g = new Figure();
    const H = 108; const m = 1.04; const s = H / 110;
    const N = [492, 268]; const P = [452, 530]; const SL = [414, 290]; const SR = [568, 298]; const HD = [534, 180];
    const EL = [308, 376]; const WL = [206, 432]; const ER = [656, 396]; const WR = [768, 438];
    const HR = [482, 542]; const KR = [588, 716]; const AR = [566, 902]; const HL = [428, 546]; const KL = [396, 742]; const AL = [268, 884];

    // 화살통: 등 뒤로 깃만 보인다
    [[352, 178, 0.1], [374, 160, 0.05], [330, 204, 0.12]].forEach(([x, y, b]) => { const q = frame([420, 300], [x, y]); const L = q.length_; g.line([q(0, 0), q(L * 0.6, 0), q(L + 10, 0)], { w: 2.6, d: 1 }); [-1, 1].forEach((k) => g.shape([q(L - 44, 0, 1), q(L - 36, k * 9), q(L - 4, k * 11), q(L + 6, k * 3, 1), q(L + 2, 0, 1)], { w: 2.2, t: 1, f: 1.2 })); });
    g.shape('382,236! 418,214! 520,404 484,430!', { w: 3.4, f: 1.4 }); g.line('388,248 408,240 426,226', { w: 2 }); g.line('395,260 414,252 432,238', { w: 2 });

    // 활과 시위
    g.line('121,166 119,420 121,676', { w: 2.4, t: 1, d: 1 });
    const bow = tube('104,146,3 122,166,5 152,250,7.5 174,350,8.5 176,432,9.5 174,510,8.5 152,600,7.5 122,678,5 104,698,3', { cap: 'round' });
    g.tube(bow, { w: 3.6, f: 1.6 });
    [0.1, 0.13, 0.3, 0.33, 0.67, 0.7, 0.87, 0.9].forEach((t) => g.line(bow.ring(t, 0.3), { w: 1.9 }));

    // 뒷다리와 앞다리
    limb(g, [...legShapes(HL, KL, AL, H, { m, front: -1 }), put(TOE, { x: AL[0], y: AL[1], s, rot: 8 })], { root: HL, next: KL, soften: 9, f: 1.3 });
    legLines(g, HL, KL, AL, H, { m, front: -1, from: 0.6 }); footLines(g, { x: AL[0], y: AL[1], s, rot: 8 }, { toe: true });
    limb(g, [...legShapes(HR, KR, AR, H, { m, front: -1 }), put(SOLE, { x: AR[0], y: AR[1], s })], { root: HR, next: KR, soften: 9 });
    legLines(g, HR, KR, AR, H, { m, front: -1, from: 0.6 }); footLines(g, { x: AR[0], y: AR[1], s });
    // 무릎 아래 끈과 발목 끈
    const cuff = (a, b, t, r, o = {}) => { const [p, q] = on(a, b, H, [[t, r], [t, -r]]); const f = frame(p, q); const L = f.length_; g.shape([f(-3, -7, 1), f(L / 2, -4), f(L + 3, -7, 1), f(L + 3, 7, 1), f(L / 2, 10), f(-3, 7, 1)], { w: 2.6, f: 1.6, ...o }); return f; };
    cuff(KL, AL, 0.17, 0.2, { f: 1.2 }); cuff(KR, AR, 0.17, 0.2); cuff(KL, AL, 0.88, 0.11, { f: 1.2 }); cuff(KR, AR, 0.88, 0.11);

    // 창: 날, 감은 끈, 깃 장식
    const q = frame([880, 153], [682, 847]); const L = q.length_;
    feather(g, q(24, -2), q(92, -44), { wide: 9, bend: 0.12 }); feather(g, q(24, 2), q(96, 40), { wide: 9, bend: -0.12 }); feather(g, q(30, 0), q(116, -8), { wide: 9, bend: 0.05 });
    g.tube([[...q(0, 0).slice(0, 2), 5.5], [...q(400, 0).slice(0, 2), 6.5], [...q(L + 78, 0).slice(0, 2), 5]], { w: 3.4, f: 1.5 });
    g.shape([q(-92, 0, 1), q(-52, 14), q(-14, 11), q(2, 5, 1), q(2, -5, 1), q(-14, -11), q(-52, -14)], { w: 3.4, f: 1.8 }); g.line([q(-80, 0), q(-40, 0), q(-4, 0)], { w: 1.8 });
    [4, 11, 18, 25].forEach((u) => g.line([q(u, -7), q(u + 3, 0), q(u, 7)], { w: 2 }));

    // 몸과 두 팔
    const torso = fuse(torsoShapes({ N, P, SL, SR, head: HD, H, m }), 11);
    g.shape(fuse([torso, ...armShapes(SL, EL, WL, H, { m }), ...armShapes(SR, ER, WR, H, { m }), put(GRIP, { x: WL[0], y: WL[1], s, rot: 0, flip: true }), put(GRIP, { x: WR[0], y: WR[1], s, rot: 14 })], 11), { w: 4, f: 2 });
    armLines(g, SL, EL, WL, H, { m, delt: false }); armLines(g, SR, ER, WR, H, { m, delt: false });
    g.line(on(SL, EL, H, [[0.08, 0.2], [0.26, 0.13], [0.36, 0.02]]), { w: 2 }); g.line(on(SR, ER, H, [[0.08, -0.2], [0.24, -0.14], [0.37, -0.03]]), { w: 2 });
    fingers(g, { x: WL[0], y: WL[1], s, rot: 0, flip: true }); fingers(g, { x: WR[0], y: WR[1], s, rot: 14 });
    ['405,308 411,336 426,350 442,357', '499,355 523,366 543,360 556,341'].forEach((l) => g.line(l, { w: 2.2 }));
    g.line('496,350 493,374 489,396', { w: 1.9, t: 1 }); g.line('476,430 473,446 472,462', { w: 1.9, t: 1 });
    ['501,384 512,402 519,424', '456,388 440,406 431,430'].forEach((l) => g.line(l, { w: 1.9 }));
    ['443,424 455,429 467,427', '441,444 453,450 466,448'].forEach((l) => g.line(l, { w: 1.6, d: 3 }));
    // 팔띠
    cuff(SL, EL, 0.5, 0.21); cuff(SR, ER, 0.5, 0.21); cuff(EL, WL, 0.82, 0.12); cuff(ER, WR, 0.82, 0.12);

    // 화살통 끈: 구슬 수를 놓았다
    g.shape('392,264! 412,256! 470,360 526,480! 508,492! 446,372', { w: 2.7, f: 1.6, d: 2 });
    along('410,276 452,356 500,456', 10, ([x, y], a) => g.place({ x, y, rot: a * 180 / Math.PI }, (h) => h.line('-6,-4 0,4 6,-4', { w: 1.5, t: 1, d: 3 })));

    // 허리옷
    const fringe = (f, n, len, o) => { // 술: 가닥마다 길이가 조금씩 다르다
        const low = []; for (let i = 0; i < n; i += 1) { const l = 1 + len * (0.82 + 0.18 * ((i * 7) % 5) / 4); low.push(f(i / n, 1 + len * 0.1, 1), f((i + 0.17) / n, 1 + (l - 1) * 0.55), f((i + 0.3) / n, l, 1), f((i + 0.64) / n, l - len * 0.05, 1), f((i + 0.83) / n, 1 + (l - 1) * 0.5)); }
        g.shape([f(0, 0.96, 1), ...low, f(1, 1 + len * 0.1, 1), f(1, 0.96, 1)], { w: 2.2, f: 1, t: 1, d: 2, ...o });
    };
    const kilt = lay('394,474 450,488 520,490', '360,622 446,642 520,634 576,602');
    fringe(kilt, 18, 0.27);
    g.shape([kilt(0, 0, 1), kilt(0.5, 0), kilt(1, 0, 1), [549, 536], kilt(1, 1, 1), kilt(0.75, 1), kilt(0.5, 1), kilt(0.25, 1), kilt(0, 1, 1), [368, 572], [378, 520]], { w: 3.4, f: 1.5, t: 1 });
    g.line(kilt.row(0.7), { w: 2 }); g.line(kilt.row(0.9), { w: 2 });
    g.line(Array.from({ length: 29 }, (_, i) => kilt((i + 0.3) / 28.6, i % 2 ? 0.74 : 0.86, 1)), { w: 1.9 });
    ['412,496 398,540 388,578', '520,498 536,540 548,572'].forEach((l) => g.line(l, { w: 1.9, t: 1 })); ['400,490 386,540 378,574', '430,498 420,540 414,570', '508,500 518,540 526,570'].forEach((l) => g.line(l, { w: 1.4, t: 1, d: 3 }));
    // 앞자락
    const flap = lay('440,488 492,490', '430,676 486,680');
    fringe(flap, 6, 0.16); g.shape([flap(0, 0, 1), flap(1, 0, 1), [496, 590], flap(1, 1, 1), flap(0.5, 1.01), flap(0, 1, 1), [430, 586]], { w: 3, f: 1.7, t: 1 });
    [0.12, 0.88].forEach((u) => g.line([flap(u, 0.1), flap(u, 0.5), flap(u, 0.95)], { w: 1.6, t: 1, d: 3 })); g.line(flap.row(0.9, 3), { w: 1.8 }); g.line(flap.row(0.84, 3), { w: 1.8 });
    [0.52, 0.71].forEach((t) => { g.shape([flap(0.5, t - 0.085, 1), flap(0.8, t, 1), flap(0.5, t + 0.085, 1), flap(0.2, t, 1)], { w: 2, f: 0.6, d: 2 }); g.shape([flap(0.5, t - 0.035, 1), flap(0.62, t, 1), flap(0.5, t + 0.035, 1), flap(0.38, t, 1)], { w: 1.5, f: 1.8, t: 1, d: 2 }); });
    // 허리띠
    const lf = flank(torso, N, P, 0.8, 0.8, 1, 2, 3)[0]; const rf = flank(torso, N, P, 0.8, 0.8, -1, 2, 3)[0]; const mid = mix(lf, rf, 0.5);
    const belt = tube([[...lf, 10], [mid[0] + 2, mid[1] + 8, 11], [...rf, 10]], { cap: 'flat' }); g.tube(belt, { w: 3, f: 1.8 });
    g.line(Array.from({ length: 15 }, (_, i) => [...belt.point((i + 0.5) / 15, i % 2 ? 0.45 : -0.45).slice(0, 2), 1]), { w: 1.6, t: 1 });

    // 목걸이: 구슬 줄과 발톱
    along('462,262 478,302 508,319 537,302 549,268', 13, ([x, y]) => g.circle(x, y, 4.6, { w: 2, f: 1.8 }, 7));
    along('476,300 508,321 541,300', 5, ([x, y], a) => g.place({ x, y, rot: a * 180 / Math.PI * 0.5 }, (h) => h.shape('-4,2! -5,14 1,28! 6,14 4,2!', { w: 2.2, f: 1.7 })));

    // 머리
    g.place({ x: HD[0], y: HD[1], s, rot: 0 }, (h) => {
        feather(h, [-30, -34], [-92, -112], { bend: -0.08, wide: 12 }); feather(h, [-22, -44], [-52, -140], { bend: -0.06, wide: 12.5 }); feather(h, [-10, -50], [-4, -144], { bend: -0.05, wide: 12.5 });
        h.shape('-20,-50! -50,-38 -64,-8 -66,30 -74,66 -92,96 -100,128! -80,120 -70,136! -56,116 -46,124! -38,100 -26,84! -20,60 -12,36 0,10', { w: 3.4, f: 1.4 });
        face(h, 'hunter');
        h.shape('34,-34! 28,-50 8,-61 -18,-62 -42,-48 -56,-20 -58,14 -52,44 -42,66! -34,50 -30,58! -22,40 -18,16 -16,-8 -6,-22 12,-28', { w: 3.2, f: 1.5 });
        ['-20,-22 -34,2 -38,34 -44,58', '-22,-8 -26,16 -28,46', '-48,-20 -54,20 -62,64 -78,104', '-40,-6 -46,36 -56,80 -66,122', '24,-50 4,-56 -18,-54'].forEach((l) => h.line(l, { w: 1.7 }));
        h.shape('33.5,-41! 14,-46.5 -14,-43 -56,-24! -59,-11! -18,-31 13,-34.5 38,-28.5!', { w: 2.8, f: 1.8 });
        along('31,-34.5 12,-40 -16,-37 -46,-22', 5, ([x, y], a) => h.place({ x, y, rot: a * 180 / Math.PI }, (k) => k.shape('-5.5,0! 0,-4.2! 5.5,0! 0,4.2!', { w: 1.5, f: 0.4, t: 1, d: 2 })));
        h.circle(-6, 20, 6, { w: 2.4, f: 1.6, d: 2 }, 9);
    });
    return g;
};
module.exports.alt = '깃털 머리띠를 두르고 창과 활을 든 사냥꾼';
module.exports.notes = [[0, '깃을 매단 창날 밑'], [2, '땅을 짚은 창 자루'], [3, '뒷손에 든 활의 아래 끝'], [4, '구슬 띠를 두른 허리'], [1, '창을 쥔 손']];
