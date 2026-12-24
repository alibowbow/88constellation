// 쌍둥이자리: 폴룩스와 카스토르가 두 얼굴, 와사트가 폴룩스의 허리, 알헤나가 폴룩스의 발목, λ 가 월계관 쥔 손, 메브수타·테자트·프로푸스가 카스토르의 다리와 발.
const { Figure, tube, frame, along, ellipsePoints } = require('./lib');
const { face, curly, drape, lay, flank, fuse, limb, on, armShapes, armLines, legShapes, legLines, torsoShapes, put, deg, GRIP, fingers, SOLE, footLines } = require('./_heroes');
const { stand } = require('./_women');
const { spark, pilos } = require('./_kings');

module.exports = () => {
    const g = new Figure();
    g.place(stand(-55, 500, 500, 480, 500).at, () => { // 똑바로 세워 그린 뒤 -55도 눕힌다
        const H = 102; const s = H / 110;
        // 폴룩스(왼쪽)와 카스토르(오른쪽)
        const A = { m: 1.06, N: [462, 190], P: [412, 440], SL: [374, 200], SR: [540, 200], HD: [462, 92], EL: [296, 326], WL: [250, 462], HL: [376, 444], KL: [336, 622], AL: [306, 798], HR: [446, 440], KR: [450, 616], AR: [440, 786] };
        const B = { m: 0.96, N: [646, 190], P: [642, 440], SL: [570, 200], SR: [728, 202], HD: [650, 93], ER: [814, 306], WR: [856, 196], HL: [606, 442], KL: [590, 618], AL: [592, 780], HR: [676, 440], KR: [692, 614], AR: [704, 788] };

        // 카스토르의 망토와 창
        g.shape('560,196! 540,300 534,420 540,540 528,640! 556,664 574,640! 600,668 634,646! 664,676 700,648! 742,672 770,640! 806,650 838,612! 800,500 780,380 768,280 744,190!', { w: 3.3, f: 1.1, t: 1 });
        ['740,210 752,360 780,500 806,634', '728,230 734,400 746,540 770,636', '716,260 712,440 714,560 700,644', '552,300 550,420 560,540 574,634'].forEach((l, i) => g.line(l, { w: i % 2 ? 1.7 : 2.2, t: 1 }));
        const spear = frame([874, 838], [866, -60]);
        g.tube([spear(-4, 0, 5), spear(450, 0, 5.6), spear(860, 0, 5)], { cap: 'flat', w: 3, f: 1.6 });
        g.shape([spear(846, -7, 1), spear(866, -8), spear(886, -19), spear(918, -13), spear(966, 0, 1), spear(918, 13), spear(886, 19), spear(866, 8), spear(846, 7, 1)], { w: 3.2, f: 1.8 }); g.line([spear(862, 0), spear(956, 0)], { w: 1.8 });
        [400, 412, 812, 824].forEach((u) => g.line([spear(u, -6), spear(u + 2, 0), spear(u, 6)], { w: 1.8 }));

        // 서로의 등 뒤로 두른 팔: 폴룩스의 팔은 형의 등 뒤로 사라지고, 카스토르의 팔은 동생의 목 뒤를 돌아 어깨 위로 나온다
        g.tube([[540, 212, 28], [592, 292, 25], [660, 340, 18]], { w: 3.4, f: 1.3 }); g.tube([[...B.SL, 27], [516, 166, 22], [462, 148, 18], [420, 156, 16]], { w: 3.6, f: 1.6 });

        // 다리 네 개
        [[A, 'L', true, 1], [A, 'R', false, -1], [B, 'L', false, 1], [B, 'R', false, -1]].forEach(([q, k, flip, front]) => {
            const [a, b, c] = [q[`H${k}`], q[`K${k}`], q[`A${k}`]]; const at = { x: c[0], y: c[1], s, flip };
            limb(g, [...legShapes(a, b, c, H, { m: q.m, front }), put(SOLE, at)], { root: a, next: b, soften: 9, f: q === B && k === 'L' ? 1.4 : 1.8 });
            legLines(g, a, b, c, H, { m: q.m, front, from: 0.7, shin: q === B ? 0.4 : 0.84, calf: q === A });
            if (q === A) footLines(g, at); else {
                const [u, v] = on(b, c, H, [[0.46, 0.24], [0.46, -0.24]]); const f = frame(u, v); const L = f.length_;
                g.shape([f(0, 0, 1), f(L / 2, -4), f(L, 0, 1), f(L + 1, 14), f(L / 2, 10), f(-1, 14)], { w: 2.6, f: 1.8 });
                footLines(g, at); [0.58, 0.72, 0.86].forEach((t) => { const [p1, p2] = on(b, c, H, [[t, 0.12], [t + 0.07, -0.12]]); const [p3, p4] = on(b, c, H, [[t + 0.07, 0.12], [t, -0.12]]); g.line([p1, p2], { w: 1.7 }); g.line([p3, p4], { w: 1.7 }); });
            }
        });

        // 카스토르: 짧은 키톤을 입고 창을 짚었다
        const tb = fuse(torsoShapes({ N: B.N, P: B.P, SL: B.SL, SR: B.SR, head: B.HD, H, m: B.m }), 11); const gb = { x: B.WR[0], y: B.WR[1], s, rot: -62 };
        g.shape(fuse([tb, ...armShapes(B.SR, B.ER, B.WR, H, { m: B.m }), put(GRIP, gb)], 11), { w: 4, f: 1.9 });
        armLines(g, B.SR, B.ER, B.WR, H, { m: B.m, delt: false }); fingers(g, gb);
        const bl = flank(tb, B.N, B.P, 0.3, 0.74, 1, 5, 3); const br = flank(tb, B.N, B.P, 0.3, 0.74, -1, 5, 3);
        g.shape([[562, 176, 1], [600, 174], [628, 204], [650, 212], [676, 202], [698, 174], [722, 174, 1], [744, 196], [740, 236, 1], ...br, [640, 384], ...bl.slice().reverse(), [546, 240, 1], [544, 200]], { w: 3.4, f: 1.7 });
        ['600,182 612,240 616,310 618,376', '622,206 632,270 632,376', '686,188 672,250 662,310 656,376', '664,210 652,270 646,376'].forEach((l, i) => g.line(l, { w: i % 2 ? 1.6 : 2.1, t: i % 2 }));
        const topB = [bl[4], [642, 384], br[4]]; const hemB = '556,560 612,574 668,574 728,556';
        drape(g, topB, hemB, 8, { t: 0, lt: 0, depth: 10, bow: 0.02, seed: 5 }); g.line(lay(topB, hemB).row(0.9, 7, 0.02, 0.98), { w: 1.6, t: 1 });
        g.tube([[bl[4][0], bl[4][1] - 1, 8], [642, 381, 9], [br[4][0], br[4][1] - 1, 8]], { cap: 'flat', w: 3, f: 1.9 }); g.circle(642, 381, 11, { w: 2.6, f: 1.9 }, 9);

        // 폴룩스: 웃통을 벗은 권투 선수
        const ta = fuse(torsoShapes({ N: A.N, P: A.P, SL: A.SL, SR: A.SR, head: A.HD, H, m: A.m, waist: 0.94 }), 11); const ga = { x: A.WL[0], y: A.WL[1], s, rot: deg(A.EL, A.WL), flip: false };
        const wreath = ellipsePoints(224, 558, 50, 46, 101, 16);
        g.shape(fuse([ta, ...armShapes(A.SL, A.EL, A.WL, H, { m: A.m }), ...armShapes(A.SR, [600, 262], [690, 336], H, { m: A.m }).slice(1, 2), put(GRIP, ga)], 11), { w: 4, f: 2 });
        armLines(g, A.SL, A.EL, A.WL, H, { m: A.m });
        const body = (l, o) => g.line(on(A.N, A.P, H, l), { w: 2.1, ...o });
        [1, -1].forEach((k) => { body([[0.33, 0.06 * k], [0.375, 0.28 * k], [0.33, 0.56 * k], [0.22, 0.7 * k]], { w: 2.4 }); body([[0.03, 0.1 * k], [0.01, 0.36 * k], [-0.01, 0.6 * k]], { w: 1.8 }); body([[0.46, 0.44 * k], [0.6, 0.38 * k], [0.74, 0.34 * k]], { w: 1.8 }); [0.5, 0.59, 0.68].forEach((t) => body([[t, 0.05 * k], [t + 0.014, 0.17 * k], [t, 0.28 * k]], { w: 1.6, d: 3 })); });
        body([[0.1, 0], [0.3, 0.01], [0.6, 0], [0.8, 0]], { w: 1.9 });
        // 허리 천
        const al = flank(ta, A.N, A.P, 0.8, 1, 1, 2, 4); const ar = flank(ta, A.N, A.P, 0.8, 1, -1, 2, 4); const topA = [al[0], [418, 404], ar[0]]; const hemA = '314,548 372,566 440,562 502,532';
        drape(g, topA, hemA, 7, { depth: 11, bow: 0.02, seed: 12, gather: 0.7 }); g.line(lay(topA, hemA).row(0.9, 7, 0.02, 0.98), { w: 1.6, t: 1 });
        g.shape([[al[0][0] - 3, al[0][1] - 10, 1], [418, 394], [ar[0][0] + 3, ar[0][1] - 10, 1], [ar[0][0] + 7, ar[0][1] + 10, 1], [418, 416], [al[0][0] - 6, al[0][1] + 10, 1]], { w: 3, f: 1.7, t: 1 });
        // 팔뚝에 감은 권투 끈
        for (let i = 0; i < 6; i += 1) { const t = 0.4 + i * 0.1; g.line(on(A.EL, A.WL, H, [[t, 0.16 - i * 0.008], [t + 0.05, 0], [t + 0.02, -0.17 + i * 0.008]]), { w: 2.2, t: 1 }); }
        // 월계관을 쥔 주먹
        along(wreath, 17, (p, a, t, i) => { const k = (t < 0.5 ? 1 : -1); [1, -1].forEach((e) => { const b = a + (k > 0 ? Math.PI : 0) + e * 0.5; const q = frame(p, [p[0] + Math.cos(b), p[1] + Math.sin(b)]); g.shape([q(0, 0, 1), q(12, -6), q(28, 0, 1), q(12, 6)], { w: 2.3, f: 1.4 }); }); }, true);
        g.shape(put(GRIP, ga), { w: 3.4, f: 2 }); fingers(g, ga);

        // 동생의 어깨에 얹은 카스토르의 아래팔과 손: 목 뒤에서 나와 어깨를 넘어 늘어진다
        const tips = [[[364, 206], [353, 226], [348, 244]], [[372, 210], [364, 232], [360, 256]], [[381, 211], [375, 236], [372, 260]], [[389, 208], [386, 230], [383, 251]]];
        limb(g, [tube('441,147,16 420,157,16.5 398,174,13 387,187,13', { cap: ['flat', 'round'] }), ellipsePoints(377, 199, 18, 17, 20), tube('394,186,8 405,200,6.8 406,218,5.6'), ...tips.map(([a, b, c]) => tube([[...a, 7], [...b, 6.8], [...c, 5.6]]))], { root: [441, 147], next: [398, 174], reach: 3, soften: 4, w: 3.2, f: 2.1 });
        ['368,212 359,230 354,248', '376,214 370,236 366,256', '385,213 381,234 378,254'].forEach((l) => g.line(l, { w: 2 })); g.line('430,158 412,168 399,182', { w: 1.7, t: 1 }); g.line('435,126 440,146 454,168', { w: 2.8, d: 1 });

        // 마주 보는 두 얼굴
        g.place({ x: A.HD[0], y: A.HD[1], s: s * 1.06, rot: 4 }, (h) => {
            curly(h, '-50,-30 -58,-10 -56,12 -46,32 -28,40', { close: '-18,20 -14,0 -8,-26' });
            face(h, 'boy');
            curly(h, '35,-39 19,-37 3,-30 -7,-16 -13,3 -16,20 -28,40', { bulge: 0.4, side: -1, close: '-42,20 -44,-8 -34,-36 20,-46', w: 2.4, d: 2 });
            h.place({ y: -7, rot: -5 }, pilos); spark(h, -8, -152, 32, { n: 4, inner: 0.2, short: 0.72 });
        });
        g.place({ x: B.HD[0], y: B.HD[1], s: s * 1.06, rot: -2, flip: true }, (h) => {
            h.locks('-10,-30 -40,-30 -50,-6 -36,22', '-20,66 -50,78 -78,62 -80,34', 6, { bend: -0.16, wave: 0.12, fat: 1.7, w: 2.8, f: 1.4 });
            face(h, 'boy', { ear: false });
            h.locks('22,-42 6,-42 -10,-38 -26,-30', '8,-16 -6,6 -14,28 -32,44', 4, { bend: -0.14, wave: 0.12, fat: 1.7, w: 2.5, f: 1.5, strands: 0 });
            h.place({ y: -7, rot: -5 }, pilos); spark(h, -8, -152, 32, { n: 4, inner: 0.2, short: 0.72 });
        });
    });
    return g;
};
module.exports.turn = -55;
module.exports.alt = '동생의 어깨에 팔을 두르고 마주 보는 쌍둥이 카스토르와 폴룩스';
module.exports.notes = [[5, '동생 폴룩스의 얼굴'], [4, '형 카스토르의 얼굴'], [9, '폴룩스의 발목'], [2, '카스토르의 허벅지'], [1, '카스토르의 발목'], [7, '폴룩스의 허리'], [11, '월계관을 쥔 손']];
