// 그물자리: ε 과 β 가 마름모틀의 위아래 끝, α 가 마름모의 옆 변, δ 가 안쪽 그물코.
const { Figure, polar } = require('./lib');
const { RAD, seg, poly, bow, digits, screw, spark, turned, ticks } = require('./_instruments');

module.exports = () => {
    const g = new Figure();
    const O = [500, 500]; const axis = Math.atan2(720, 470) / RAD;                   // ε → β 의 방향(도)
    const at = (r, a, d = [0, 0]) => { const p = polar(O, r, a * RAD); return [p[0] + d[0], p[1] + d[1]]; };
    const D = 38; const way = (n) => [n * Math.cos(D * RAD), n * Math.sin(D * RAD)];  // 통이 뒤로 물러나는 쪽
    // 앞의 원과 뒤로 n 만큼 물러난 원을 감싼 원통의 겉모습
    const drum = (r, n0, n1, o) => { const p = []; for (let a = -90; a <= 90; a += 15) p.push([...at(r, D + a, way(n1)), Math.abs(a) === 90 ? 1 : 0]); for (let a = 90; a <= 270; a += 15) p.push([...at(r, D + a, way(n0)), a % 180 === 90 ? 1 : 0]); g.shape(p, { w: 3.8, f: 1.4, ...o }); };
    const rib = (r, n0, n1, step, reach, o) => { for (let a = -reach; a <= reach; a += step) g.line(seg(at(r, D + a, way(n0)), at(r, D + a, way(n1))), o); };

    // 옆으로 튀어나온 조절 나사 둘
    [-44, 136].forEach((a) => turned(g, at(490, a, way(16)), at(590, a, way(16)), '0,13! 36,13! 36,20! 44,20! 44,29! 76,29! 76,22 84,14', { k: 0.12, w: 3.6 }));
    [-44, 136].forEach((a) => [-20, -10, 0, 10, 20].forEach((v) => { const p = at(538, a, way(16)); const q = at(563, a, way(16)); const n = [-Math.sin(a * RAD) * v, Math.cos(a * RAD) * v]; g.line([[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]]], { w: 1.9, d: 3 }); }));

    // 접안렌즈 통: 뒤에서부터 나사산, 매끈한 몸, 깔쭉깔쭉한 앞 테
    drum(462, 140, 196, { f: 1 }); [150, 160, 170, 180, 189].forEach((n) => g.line(Array.from({ length: 13 }, (_, i) => at(462, D - 84 + i * 14, way(n))), { w: 2 }));
    drum(490, 116, 142, { f: 1.4 }); rib(490, 121, 138, 9, 78, { w: 1.8, d: 3 });
    drum(474, 44, 118, { f: 1.1 }); [58, 104].forEach((n) => g.line(Array.from({ length: 11 }, (_, i) => at(474, D - 75 + i * 15, way(n))), { t: 1, w: 2 }));
    for (let a = -60; a <= 60; a += 24) { const p = at(474, D + a, way(81)); spark(g, p[0], p[1], 13, { w: 1.6, d: 3, facets: false }); }
    drum(512, 0, 46, { f: 1.5 }); rib(512, 5, 42, 4.2, 82, { w: 1.9, d: 2 });

    // 앞 테의 얼굴과 안쪽 구멍
    const disc = (r, o, d = [0, 0], n = 24) => g.shape(Array.from({ length: n }, (_, i) => at(r, i * 360 / n, d)), o);
    disc(512, { w: 4.4, f: 1.8 }); disc(503, { w: 1.6, f: 1.7, d: 3 });
    disc(446, { w: 2.2, f: 1.4, d: 2 }); disc(436, { w: 4, f: 1 });
    ticks(g, O, 0, 360, 72, (i) => (i === 72 ? null : i % 6 ? [490, 502, 1.5, 3] : [482, 502, 2.4, 2]), { t: 1 });
    for (let a = 0; a < 360; a += 30) if (![60, 330, 150, 240].includes(a)) { const p = at(465, a - 90); digits(g, a, p[0], p[1], 18, a, { t: 1 }); }
    // 통 속: 왼쪽 위로 안벽이 보이고 그 너머가 밤하늘
    const E = way(34); const R = 428; const meet = 92.8; const hole = [];
    for (let i = 0; i <= 12; i += 1) { const a = D + 180 - meet + 2 * meet * i / 12; hole.push([...at(R, a, E), i % 12 ? 0 : 1]); } const e0 = hole[0]; const ang = (p) => Math.atan2(p[1] - O[1], p[0] - O[0]) / RAD;
    let a0 = ang(hole[12]); let a1 = ang(e0); while (a1 < a0) a1 += 360; for (let i = 1; i < 12; i += 1) hole.push(at(431, a0 + (a1 - a0) * i / 12));
    g.shape(hole, { t: 1, w: 2.4, f: 0.45, d: 2 });
    [402, 414].forEach((r, i) => g.line(Array.from({ length: 9 }, (_, j) => at(r + 12, D + 180 - 52 + 13 * j, way(i ? 10 : 22))), { t: 1, w: 1.5, d: 3 }));

    // 렌즈 너머의 별들과 희미한 성운, 별이 지나간 길
    const o = { t: 1 };
    [[424, 300, 36, 2], [610, 566, 52, 1], [742, 470, 26, 1], [236, 420, 24, 1], [470, 700, 30, 1], [590, 250, 22, 2], [330, 760, 20, 2], [806, 626, 18, 2], [200, 610, 14, 2], [690, 262, 14, 2]].forEach(([x, y, r, d], i) => spark(g, x, y, r, { d, facets: i < 5, w: 2 }));
    [[500, 180], [370, 210], [780, 370], [848, 520], [250, 330], [160, 500], [280, 690], [400, 840], [560, 850], [640, 790], [540, 640], [380, 640], [860, 440], [440, 470], [620, 330]].forEach(([x, y], i) => g.circle(x, y, 2.6 + (i % 3) * 0.9, { ...o, w: 1.6, f: 2.2, d: i % 2 ? 2 : 3 }, 6));
    for (let x = 92; x < 900; x += 30) if (Math.abs(x + 9 - 610) > 56) g.line([[x, 566], [x + 9, 566], [x + 18, 566]], { ...o, w: 2, d: 2 });

    // 마름모 그물: 변을 넷으로 나눈 가는 줄
    const u = [Math.cos(axis * RAD), Math.sin(axis * RAD)]; const v = [-u[1], u[0]];
    const N = (s, t) => { const p = (s + t) / 2 * 215; const q = (s - t) / 2 * 430; return [O[0] + v[0] * p + u[0] * q, O[1] + v[1] * p + u[1] * q]; };
    [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].forEach((k) => { const main = k * 2 % 1 === 0; const p = { t: 1, w: main ? 2.8 : 2, d: main ? 1 : 2 }; g.line(seg(N(k, -1), N(k, 1)), p); g.line(seg(N(-1, k), N(1, k)), p); });
    // 십자선과 버팀줄
    const wire = (a, b, w, q) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; g.shape(poly([[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]), q); };
    [axis, axis + 90].forEach((a) => wire(at(440, a), at(440, a + 180), 2.2, { w: 2.2, f: 2 }));
    // 마름모 놋쇠 틀
    const rim = (k) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([s, t]) => N(s * k, t * k)); const out = rim(1.035); const inn = rim(0.965);
    for (let i = 0; i < 4; i += 1) { const j = (i + 1) % 4; g.shape(poly([out[i], out[j], inn[j], inn[i]]), { w: 3, f: 2 }); }

    // 줄을 물린 네 조임쇠
    [0, 90, 180, 270].forEach((q) => g.place({ x: at(470, axis + q)[0], y: at(470, axis + q)[1], rot: axis + q }, (h) => {
        h.shape('-46,-9! -38,-20 -22,-25! 26,-25! 32,-14 32,14 26,25! -22,25! -38,20 -46,9!', { w: 3.2, f: 1.8 }); h.line('-40,0 -28,0 -16,0', { w: 2.2 }); screw(h, 6, 0, 13, 40 + q);
    }));
    // 유리에 비친 빛
    g.line(bow([500, 500], 404, 404, 196, 236), { t: 1, w: 3 }); g.line(bow([500, 500], 390, 390, 204, 224), { t: 1, w: 1.8 }); g.line(bow([500, 500], 404, 404, 18, 36), { t: 1, w: 2.4 });
    return g;
};
module.exports.alt = '접안렌즈 속에 걸린 마름모 그물눈과 그 너머의 별들';
module.exports.notes = [[0, '마름모틀의 옆 변'], [3, '마름모틀의 아래 끝'], [1, '마름모틀의 위 끝'], [2, '안쪽 그물코']];
