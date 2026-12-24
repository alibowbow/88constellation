// 목동자리: 네카르가 머리, 세기누스와 δ 가 두 어깨, 이자르가 허리띠, 아르크투루스가 튜닉 자락, 무프리드가 앞무릎.
const { Figure, tube, frame } = require('./lib');
const { face, curly, drape, lay, flank, fuse, limb, on, armShapes, armLines, legShapes, legLines, torsoShapes, put, GRIP, fingers, REACH, SOLE, TOE } = require('./_heroes');

module.exports = () => {
    const g = new Figure();
    const H = 96; const m = 1.02; const s = H / 110;
    const N = [400, 434]; const P = [462, 648]; const SL = [324, 474]; const SR = [480, 424]; const HD = [410, 350];
    const EL = [250, 586]; const WL = [174, 528]; const ER = [560, 318]; const WR = [536, 212];
    const HR = [498, 662]; const KR = [664, 768]; const AR = [650, 942]; const HL = [440, 664]; const KL = [454, 826]; const AL = [386, 934];

    // 끝이 굽은 지팡이: 고리는 안으로 감기고 끝이 도톰하다
    const hook = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 + 1.62 * i / 12); const q = 49 - 15 * i / 12; return [186 + q * Math.cos(a), 204 + q * 1.04 * Math.sin(a), 7.4 - 2.2 * i / 12 + (i > 10 ? (i - 10) * 1.3 : 0)]; });
    const crook = tube([[209, 1004, 6], [198, 890, 6.4], [186, 770, 6.6], [176, 660, 7.2], [165, 550, 7], [154, 440, 7.4], [146, 350, 7.2], [139, 270, 7.6], ...hook], { cap: 'round' });
    g.tube(crook, { w: 3.7, f: 1.6 });
    [0.36, 0.375, 0.6, 0.612, 0.624].forEach((t) => g.line(crook.ring(t, 0.35), { w: 2 }));
    [[0.15, 0.03, 0.2], [-0.25, 0.12, 0.34], [0.2, 0.43, 0.58], [-0.1, 0.65, 0.82], [0.1, 0.84, 0.95]].forEach(([v, t0, t1]) => g.line(crook.side(v, t0, t1), { w: 1.5, d: 3 }));

    // 뒷다리와 앞다리, 끈으로 묶은 장화
    const boot = (K, A, o) => {
        const top = on(K, A, H, [[0.42, 0.26], [0.42, -0.25]]); const f = frame(top[0], top[1]); const L = f.length_;
        g.shape([f(0, 0, 1), f(L / 2, -5), f(L, 0, 1), f(L + 3, 13), f(L * 0.78, 9, 1), f(L * 0.55, 18), f(L * 0.3, 9, 1), f(-3, 14)], { w: 2.8, f: 1.7, ...o });
        [0.56, 0.68, 0.8].forEach((t) => { const [a, b] = on(K, A, H, [[t, 0.12], [t + 0.07, -0.13]]); const [c, d] = on(K, A, H, [[t + 0.07, 0.12], [t, -0.13]]); g.line([a, b], { w: 1.8 }); g.line([c, d], { w: 1.8 }); });
    };
    limb(g, [...legShapes(HL, KL, AL, H, { m, front: -1 }), put(TOE, { x: AL[0], y: AL[1], s })], { root: HL, next: KL, soften: 9, f: 1.3 });
    legLines(g, HL, KL, AL, H, { m, front: -1, from: 0.7, calf: false, shin: 0.38 }); boot(KL, AL, { f: 1.2 });
    g.place({ x: AL[0], y: AL[1], s }, (h) => { h.line('-24,9 -14,13 0,18 16,31 27,43 40,50 60,51 74,51', { w: 1.8 }); h.line('48,38 45,44 48,51', { w: 1.6 }); });
    limb(g, [...legShapes(HR, KR, AR, H, { m, front: -1 }), put(SOLE, { x: AR[0], y: AR[1], s })], { root: HR, next: KR, soften: 9 });
    legLines(g, HR, KR, AR, H, { m, front: -1, from: 0.75, calf: false, shin: 0.38 }); boot(KR, AR);
    g.place({ x: AR[0], y: AR[1], s }, (h) => { h.line('-20,28 0,29 16,26 30,26 48,30 74,30', { w: 1.8 }); h.line('46,17 43,23 47,30', { w: 1.6 }); });

    // 몸과 두 팔
    const torso = fuse(torsoShapes({ N, P, SL, SR, head: HD, H, m }), 11);
    g.shape(fuse([torso, ...armShapes(SL, EL, WL, H, { m }), ...armShapes(SR, ER, WR, H, { m }), put(GRIP, { x: WL[0], y: WL[1], s, rot: 12, flip: true })], 11), { w: 4, f: 2 });
    armLines(g, SL, EL, WL, H, { m, delt: false }); armLines(g, SR, ER, WR, H, { m, delt: false });
    g.line(on(SL, EL, H, [[0.1, 0.19], [0.28, 0.12], [0.4, 0.0]]), { w: 2 }); g.line('499,430 511,406 514,380', { w: 2 });
    fingers(g, { x: WL[0], y: WL[1], s, rot: 12, flip: true });
    // 하늘을 향해 편 손과 팔찌
    g.place({ x: WR[0], y: WR[1], s: s * 1.06, rot: -95 }, (h) => { h.shape(REACH, { w: 2.8, f: 1.9 }); h.line('14,-12 24,-6 28,6', { w: 1.6 }); h.line('32,-14 34,2 30,14', { w: 1.5, d: 3 }); h.shape('-14,-13! -1,-14! -1,14! -14,13!', { w: 2.6, f: 1.7 }); });
    g.line(on(N, P, H, [[0.02, -0.1], [-0.01, -0.4], [-0.06, -0.62]]), { w: 2 }); g.line(on(N, P, H, [[0.2, -0.3], [0.25, -0.5], [0.2, -0.68]]), { w: 2 });

    // 튜닉 윗도리: 왼 어깨에 걸치고 오른 어깨는 드러낸다
    const left = flank(torso, N, P, 0.3, 0.72, 1, 5, 3); const right = flank(torso, N, P, 0.27, 0.72, -1, 5, 2);
    g.shape([[334, 440, 1], [352, 437], [376, 452], [430, 484], [right[0][0], right[0][1], 1], ...right.slice(1, 4), [...right[4], 1], [450, 614], [...left[4], 1], ...left.slice(1, 4).reverse(), [328, 496]], { w: 3.4, f: 1.7, t: 1 });
    ['344,446 352,500 388,580 402,616', '356,446 380,510 418,570 430,612', '372,456 410,510 448,560 462,606', '404,474 440,512 476,550 488,596', '446,490 474,516 496,540'].forEach((l, i) => g.line(l, { w: i % 2 ? 1.6 : 2, t: 1 }));
    g.circle(343, 447, 10, { w: 2.8, f: 1.8 }, 9); g.circle(343, 447, 4, { w: 1.6, f: 0.4, d: 2 }, 7);

    // 치맛자락과 허리띠
    const top = [left[4], [450, 616], right[4]]; const hem = '360,768 440,796 545,772 630,702'; const skirt = lay(top, hem);
    drape(g, top, hem, 8, { depth: 11, bow: 0.02 });
    g.line(skirt.row(0.85, 7, 0.01, 0.99), { w: 1.9 }); g.line(skirt.row(0.89, 7, 0.01, 0.99), { w: 1.5, d: 3 });
    g.tube([[left[4][0] - 1, left[4][1], 9], [450, 614, 11], [right[4][0] + 1, right[4][1], 9]], { cap: 'flat', w: 3, f: 1.8 });
    // 허리에 감아 건 사냥개 끈
    [[398, 662, 15, 40, 10], [418, 664, 16, 42, -8], [407, 666, 17, 45, 1]].forEach(([x, y, rx, ry, r], i) => { g.ellipse(x, y, rx, ry, r, { w: 2.1, f: i < 2 ? 1.4 : 1.7, d: 2 }, 12); g.ellipse(x, y, rx - 5, ry - 6, r, { w: 1.6, f: 1.2, d: 2 }, 12); });
    g.shape('396,618! 419,619! 418,642 397,641!', { w: 2.4, f: 1.8, d: 2 }); [625, 631, 637].forEach((y) => g.line([[398, y], [407, y + 1.5], [417, y]], { w: 1.5, d: 3 }));
    // 가죽 주머니
    g.shape('470,612! 512,596! 530,624 526,656 502,668 478,656!', { w: 3, f: 1.7 }); g.line('474,628 500,626 524,618', { w: 2 }); g.circle(500, 632, 3.6, { w: 1.8, f: 0.4, d: 2 }, 7);

    // 머리: 수염과 챙 넓은 모자
    g.place({ x: HD[0], y: HD[1], s, rot: -14 }, (h) => {
        curly(h, '-28,-38 -50,-24 -56,-2 -50,20 -38,38 -20,46', { close: '-14,28 -14,0 0,-30' });
        face(h, 'man', { mouth: false });
        h.shape('-3,-6! 2,10 11,20 22,24 31,21 39,16! 46,18 50,23 47,27! 48,32 50,42 48,56 42,70 40,86! 32,76 26,80 22,92! 15,76 8,72 2,78! 0,62 -8,54 -12,36 -12,14', { w: 3, f: 1.5 });
        h.line('46,27 39,28 32,26', { w: 2 });
        ['43,17 36,24 26,30 18,40', '47,33 40,44 38,60 40,78', '36,31 30,46 28,62 25,82', '26,32 20,46 17,60 14,72', '14,26 9,42 8,58 5,70', '4,16 -1,32 0,48'].forEach((l) => h.line(l, { w: 1.7 }));
        curly(h, '10,-34 -2,-22 -12,-14 -18,2 -22,20 -36,36', { side: -1, close: '-46,16 -46,-14 -30,-40', w: 2.4, d: 2 });
        h.shape('-50,-34! -46,-54 -28,-70 -4,-74 18,-68 32,-54 36,-40! 0,-44', { w: 3.4, f: 1.8 }); h.line('-42,-46 -14,-56 14,-55 32,-46', { w: 1.8 });
        h.shape('-86,-14 -70,-32 -42,-45 -6,-51 34,-50 64,-44 84,-33 87,-28 80,-26 56,-30 24,-33.5 -12,-31.5 -46,-22 -72,-7 -86,-2 -91,-6', { w: 3.4, f: 1.6 }); h.line('-76,-15 -46,-34 -4,-42 38,-42 68,-37', { w: 1.6, d: 3 });
    });
    return g;
};
module.exports.alt = '지팡이를 짚고 하늘을 가리키는 목동';
module.exports.notes = [[2, '튜닉 자락에 달린 가장 밝은 별'], [7, '허리띠'], [5, '모자를 쓴 머리'], [4, '치켜든 팔의 어깨'], [1, '앞으로 디딘 무릎'], [11, '하늘을 가리키는 손끝']];
