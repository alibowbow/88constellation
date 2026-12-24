// 극락조자리: β 가 머리, γ·δ¹ 이 가슴과 등, α 가 옆구리에서 폭포처럼 쏟아지는 장식깃의 끝.
const { Figure, tube, resample, mix, random, pts } = require('./lib');
const { layout, lay, hem, shingle, lighten } = require('./_birds');
const { leaf, eye, toe, flecks } = require('./_birds2');

// 장식깃이 지나는 길: 맨 위 길과 맨 아래 길 사이를 u(0 위 ~ 1 아래) 로 섞는다
const HIGH = resample('262,500 330,342 492,222 690,206 850,300 940,470 984,640 1056,790', 61); const LOW = resample('286,590 376,626 474,684 560,764 626,860 690,940 790,986', 61);
const path = (u, long, sway) => Array.from({ length: 7 }, (_, i) => { const t = i / 6 * long; const k = Math.min(60, Math.round(t * 60)); const p = mix(HIGH[k], LOW[k], u); const e = sway * Math.sin(t * 5.4) * t; return [p[0] + e, p[1] - e * 0.8]; });
// 실깃 하나: 옅은 면, 가는 깃대, 깃대와 나란히 흐르다 끝에서 풀어지는 비단실
const STAR = [880, 637];
function veil(g, line, wide, { t = 1, f = 0.7, k = 0 } = {}) {
    const r = [3, wide * 0.42, wide * 0.72, wide * 0.86, wide * 0.8, wide * 0.55, 0.5]; const b = tube(line.map((p, i) => [p[0], p[1], r[i]]), { cap: 'point' });
    g.patch(b, { f, t: 1, flat: false, soft: true });
    const q = resample(line, 41); const near = (list) => list.some((p) => Math.hypot(p[0] - STAR[0], p[1] - STAR[1]) < 52); // 밝은 별 곁은 성글게
    const hair = (from, to, o) => { const l = q.slice(from, to + 1).filter((_, i) => i % 4 === 0); g.fur(l, { side: 0, wild: 1, t: 1, ...o, ...(near(l) ? { gap: 22, w: 1.1, d: 3 } : {}) }); };
    hair(6, 22, { gap: 11, len: [wide * 1.8, wide * 2.4], lean: 0.17, w: 1.2, d: 3 });
    hair(20, 32, { gap: 9, len: [wide * 2.4, wide * 2.9], lean: 0.17, w: 1.3, d: 2 });
    hair(30, 40, { gap: 9, len: [wide * 2.7, wide * 2.2], lean: 0.2, w: 1.3, d: 2 });
    [[-1, 0.2, 0.78], [1, 0.3, 0.9]].forEach(([v, p, e], i) => g.line([b.point(p, v * 0.1), b.point(p + 0.18, v * 0.62), b.point((p + e) / 2 + 0.1, v * 1.05), b.point(e, v * 1.7)], { w: 1.6, t: (i + k) % 2, d: 2 }));
    g.line(line, { w: 2.6, t, d: 1 });
}

module.exports = () => {
    const g = new Figure(); const rnd = random(23);
    // 짧은 진짜 꽁지와 철사처럼 가는 꽁지깃 두 가닥
    const wire = (l, x, y, a) => { g.line(l, { w: 3.2, d: 1 }); g.place({ x, y, rot: a }, (h) => h.shape('0,0! 10,-8 24,-7 32,0 24,7 10,8', { w: 2.6, f: 1.8 })); };
    wire('300,610 330,744 414,872 548,970 716,1026 872,1010 954,936 934,868 884,872', 886, 872, 170);
    wire('292,612 282,770 322,916 420,1024 548,1078 660,1070 706,1010 668,966', 670, 968, 215);
    lay(g, layout([[0, 306, 584, 47, 150], [0.5, 296, 596, 60, 168], [1, 280, 604, 74, 140]], 5, { wide: [13, 20], spread: 1.4, bend: 0.02 }), { kind: 'blunt', d: 1, w: 2.8, f: 1.1 });
    // 뒤에서 앞으로 겹치는 장식깃
    const n = 15; const list = Array.from({ length: n }, (_, i) => ({ i, u: i / (n - 1), long: i % 2 ? 0.8 + 0.12 * rnd() : 0.93 + 0.07 * rnd(), sway: (rnd() - 0.5) * 60 }));
    list.filter((q) => q.i % 2 === 0).concat(list.filter((q) => q.i % 2)).forEach((q, k) => veil(g, path(q.u, q.long, q.sway), 25, { t: q.i % 2 ? 0 : 1, f: k < 8 ? 0.5 : 0.8, k: q.i }));
    // 앉은 가지와 잎
    leaf(g, 40, 668, 112, 150, 34, { f: 0.8 }); leaf(g, 120, 684, 78, 158, 34, { f: 0.8, bend: -0.08 }); leaf(g, -6, 656, 186, 130, 30, { f: 0.8 });
    g.tube('240,600,30 244,650,14 246,686,8', { open: 'start', w: 2.8, f: 0.8 });
    g.tube('206,590,34 200,640,15 190,672,8.5', { open: 'start', w: 3, f: 1 });
    const branch = tube('-40,642,6 40,662,10 140,680,13 240,696,14 340,728,12 420,772,9', { cap: ['point', 'flat'] });
    g.shape(branch, { w: 3.4, f: 1.4 }); [[-0.3, 0.1, 0.4], [0.35, 0.3, 0.7], [-0.35, 0.6, 0.92]].forEach(([v, p, q]) => g.line(branch.side(v, p, q), { w: 1.6, t: 1, d: 3 }));
    // 몸과 머리
    const body = pts('84,338 96,314 124,303 153,312 172,340 192,376 230,410 274,454 306,506 320,556 312,600 286,622 248,620 204,602 168,566 146,518 137,468 126,428 104,400 86,372').map((q) => [q[0], q[1]]);
    g.shape(body, { w: 4.4, f: 2 });
    // 멱의 비늘빛 깃
    g.scales('92,372 116,366 146,376 168,402 176,440 166,474 146,482 138,452 128,424 106,398', { size: 11, angle: 62, w: 1.5 }); g.line('86,366 112,362 146,372 170,400 178,440 168,476 146,488', { w: 2.4, t: 1 });
    // 접은 날개
    lay(g, layout([[0, 262, 470, 44, 216], [0.4, 246, 502, 48, 226], [1, 222, 548, 57, 172]], 6, { wide: [13, 24], spread: 1.4, bend: 0.05 }), (q) => ({ kind: 'round', d: 1, w: 2.3, f: 1.5 }), 'root');
    shingle(g, '262,456 226,494 186,528', '322,520 284,566 226,594', 7, { f: 1.6, sag: 0.34, w: 2.1, shaft: 3 });
    shingle(g, '240,436 208,470 176,498', '290,480 252,526 204,554', 6, { f: 1.7, sag: 0.36, w: 2 });
    g.contour(body.slice(3, 9), { w: 4.4 });
    const cape = hem('212,398 188,430 164,456', '252,440 218,484 176,508', 5, 0.36);
    g.patch([[190, 376, 1], ...cape, [164, 470, 1], [180, 420]], { f: 2, flat: false, soft: true }); g.line(cape, { w: 2.1, t: 1 });
    g.contour('176,424 164,460 166,504 184,550 214,584', { w: 3.4 });
    // 부리와 얼굴
    g.shape('88,364! 62,352 34,336 6,314! 34,326 64,336 86,344!', { w: 2.6, f: 1.4 }); g.shape('86,330! 58,312 30,304 0,308! 28,324 58,338 88,348!', { w: 3.4, f: 2.1 });
    g.line('70,326 58,322 48,320', { w: 1.7 }); g.contour('98,312 85,334 85,362 92,382', { w: 3.4 });
    eye(g, 114, 342, 9); g.line('96,332 108,327 122,330 132,338', { w: 2.4 });
    // 발가락
    [[246, 694], [188, 682]].forEach(([x, y]) => [[-20, -26], [-3, -6], [14, 17]].forEach(([m, q]) => toe(g, [[x + m * 0.2, y - 10, 6], [x + m, y - 2, 7], [x + q, y + 12, 5], [x + q * 0.92, y + 26, 1]], { w: 2.5, f: 1.9 })));
    return lighten(g);
};
module.exports.alt = '긴 장식깃을 폭포처럼 늘어뜨린 극락조';
module.exports.notes = [[0, '폭포처럼 쏟아지는 장식깃의 끝'], [3, '가슴'], [2, '머리'], [1, '등']];
