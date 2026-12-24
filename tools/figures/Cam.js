// 기린자리: HIP 33694 가 턱 밑, HIP 29997 이 목, α 가 어깨, β 가 앞다리 무릎, 7번이 앞발목, γ 가 등, HIP 17884 가 엉덩이, HIP 16228 이 뒷다리의 비절이다.
const { Figure, blend, ellipsePoints, mix, random, along, inside, dense, resample } = require('./lib');
const { put } = require('./parts');
const { leg, hooves, fuse, glide } = require('./_horses');
const { fringe } = require('./_dogs');

// 그물무늬: area 안에 씨앗을 뿌리고 서로의 가운데 선으로 잘라 다각형 얼룩을 만든다
function net(area, { gap, line, seed = 1, room = 12 }) {
    const rnd = random(seed * 977); const wall = dense(area, true); const seeds = [];
    const edge = resample(area, 260, true); const near = (p) => edge.reduce((m, q) => Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1])), 1e9);
    const xs = wall.map((q) => q[0]); const ys = wall.map((q) => q[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (let i = 0; i < 6000; i += 1) { const p = [x0 + (x1 - x0) * rnd(), y0 + (y1 - y0) * rnd()]; const s = gap(p); if (inside(p[0], p[1], wall) && near(p) > s * 0.24 && seeds.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > (s + gap(q)) / 2)) seeds.push(p); }
    return seeds.map((c) => {
        let cell = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; const R = gap(c) * 0.86; return [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]; });
        const cut = (m, n) => { const out = []; cell.forEach((p, i) => { const q = cell[(i + 1) % cell.length]; const a = (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]; const b = (q[0] - m[0]) * n[0] + (q[1] - m[1]) * n[1]; if (a <= 0) out.push(p); if ((a < 0) !== (b < 0)) out.push(mix(p, q, a / (a - b))); }); cell = out; };
        seeds.forEach((q) => { if (q === c) return; const l = Math.hypot(q[0] - c[0], q[1] - c[1]); if (l > 260) return; const n = [(q[0] - c[0]) / l, (q[1] - c[1]) / l]; const m = mix(c, q, 0.5); cut([m[0] - n[0] * line / 2, m[1] - n[1] * line / 2], n); });
        // 몸 가장자리에서 room 만큼 물러난다
        edge.forEach((q, i) => { if (Math.hypot(q[0] - c[0], q[1] - c[1]) > gap(c) * 1.3) return; const a = edge[(i + 258) % 260]; const b = edge[(i + 2) % 260]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; if (inside(q[0] + n[0] * 5, q[1] + n[1] * 5, wall)) n = [-n[0], -n[1]]; cut([q[0] - n[0] * room, q[1] - n[1] * room], n); });
        if (cell.length < 3) return null;
        const size = Math.abs(cell.reduce((s, p, i) => { const q = cell[(i + 1) % cell.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
        const round = cell.reduce((s, p, i) => { const q = cell[(i + 1) % cell.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
        if (size < gap(c) * gap(c) * 0.13 || size * 12.57 / round / round < 0.6) return null;
        // 짧은 변을 합치고 모서리를 조금 깎는다
        let p = cell.filter((q, i) => { const o = cell[(i + 1) % cell.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > gap(c) * 0.13; }); if (p.length < 3) return null;
        // 바늘처럼 가는 조각은 버린다
        const L = p.reduce((s, q, i) => { const o = p[(i + 1) % p.length]; return [s[0] + q[0] * o[1] - o[0] * q[1], s[1] + Math.hypot(o[0] - q[0], o[1] - q[1])]; }, [0, 0]); if (Math.abs(L[0]) * 6.28 / L[1] / L[1] < 0.5) return null;
        p = p.flatMap((q, i) => { const a = p[(i + p.length - 1) % p.length]; const b = p[(i + 1) % p.length]; return [mix(q, a, 0.12), mix(q, b, 0.12)].map((k) => [k[0] + (rnd() - 0.5) * 2, k[1] + (rnd() - 0.5) * 2]); });
        return p;
    }).filter(Boolean);
}

module.exports = () => {
    const g = new Figure(); const u = 196; const front = -1;
    const at = { x: 266, y: 34, s: 1.08, rot: -22, flip: true };
    // 땅
    g.contour('190,908 330,914 520,908 700,916 880,908', { w: 2.6, t: 1 });
    // 뜯어 먹는 아카시아 가지
    const sprig = (v, n, size, d) => { g.contour(v, { w: 2.6, t: 1, d }); along(v, n, ([x, y], a, k, i) => { if (i < 2) return; (i === n - 1 ? [0] : [-1, 1]).forEach((q) => g.shape(put('0,0! 14,-8 30,-8 42,0! 30,7 14,6', { x, y, s: size * (1 - 0.35 * k), rot: a * 57.3 + q * 58 }), { w: 2, f: 0.8, t: 1, d })); }); };
    sprig('-46,-34 -28,-66 4,-92 48,-104 84,-98', 8, 0.86, 2);
    sprig('-46,-34 -58,6 -54,50 -34,92 -8,116', 8, 0.86, 2);
    sprig('-110,-30 -46,-34 14,-12 62,26 104,84', 11, 0.9, 1);
    // 꼬리: 가는 꼬리 끝에 긴 술
    g.locks('824,612 832,608 842,612', '800,740 846,772 884,730', 5, { fat: 2.2, wave: 0.12, bend: 0.06, wild: 0.5, w: 3 });
    g.tube('716,430,14 776,456,9 816,524,7 832,616,6.5', { open: 'start', w: 3.4 });
    // 먼 쪽 다리: 성큼 내딛는 걸음
    const farFore = leg('fore', [[404, 530], [338, 672], [318, 836], [300, 872]], { u, front, thin: 0.95 });
    const farHind = leg('hind', [[632, 540], [668, 690], [630, 842], [608, 874]], { u, front, thin: 0.92 });
    [farFore, farHind].forEach((L) => { g.shape(glide(L.outline, { sigma: 5 }), { w: 3.2, f: 1 }); hooves(g, L, { far: true }); });
    // 먼 쪽 귀와 뿔
    const horn = (dx, dy, o) => {
        const p = put(`${-4 + dx},${-48 + dy} ${-12 + dx},${-80 + dy} ${-17 + dx},${-104 + dy}`, at);
        g.tube(p.map((q, i) => [q[0], q[1], [10.5, 8, 7.5][i]]), { open: 'start', w: 3.4, f: 1.7, ...o });
        const [x, y] = put(`${-18 + dx},${-112 + dy}`, at)[0]; g.ellipse(x, y, 12.5, 10.5, 0, { w: 3.2, f: 1.3, ...o }, 10);
        g.fur([[x - 10, y - 5], [x, y - 10], [x + 10, y - 5]], { n: 6, len: [9, 9], side: -1, lean: 1.4, w: 1.8 });
    };
    horn(25, 1, { w: 2.8, f: 1 });
    // 몸: 뒤로 갈수록 낮아지는 등, 깊은 가슴, 긴 목
    const fore = leg('fore', [[448, 540], [420, 672], [434, 838], [418, 874]], { u, front });
    const hind = leg('hind', [[676, 548], [752, 662], [752, 836], [730, 872]], { u, front });
    const neck = '300,0 320,30 334,90 352,176 402,256 498,310 570,420 450,560 352,516 276,424 238,344 230,266 240,180 250,100 256,30';
    const trunk = '470,306 540,322 610,346 680,382 724,430 738,490 716,548 650,578 580,578 510,590 440,588 384,552 372,470 400,360';
    const skull = put('-44,20 -44,-26 -26,-50 2,-62 28,-55 50,-38 80,-24 112,-15 138,-12 156,-2 163,14 158,27! 150,33 142,32! 148,42 140,52 122,52 100,44 70,38 44,42 18,48 -16,46', at);
    g.shape(blend([fuse([neck, trunk, fore, hind], { soften: 26, sigma: 6 }), skull], { soften: 6 }), { w: 4.4, f: 2 }); const body = g.parts[g.parts.length - 1];
    hooves(g, fore); hooves(g, hind);
    // 그물무늬
    const area = fuse([neck, trunk, ellipsePoints(686, 560, 44, 62, 30), ellipsePoints(446, 580, 34, 60, -6)], { soften: 26, sigma: 6 });
    net(area, { line: 13, seed: 33, room: 13, gap: ([x, y]) => (x < 400 && y < 400 ? 42 + Math.max(0, y - 100) * 0.09 : 74) }).filter((c) => !c.some((q) => inside(q[0], q[1], dense(skull, true)))).forEach((c) => g.shape(c, { w: 2, f: 0.7, t: 1 }));
    // 목덜미의 짧고 빳빳한 갈기
    const line = []; for (let i = 0; i < body.p.length; i += 2) line.push([body.p[i], body.p[i + 1]]);
    fringe(g, line, [328, 40], [488, 306], 19, { len: 24, sweep: 10, seed: 4, w: 3, taper: 0.3 });
    // 머리
    g.shape(put('-34,-38! -58,-62 -94,-74 -122,-64! -106,-44 -72,-26 -38,-20', at), { w: 3.6, f: 1.7 });
    g.line(put('-46,-38 -76,-52 -108,-60', at), { w: 1.8, t: 1 });
    g.contour(skull.slice(4), { w: 3.6 });
    horn(0, 0, {});
    g.place(at, (h) => {
        h.shape('12,-26! 24,-38 40,-36 50,-22! 36,-15 22,-17', { w: 1.8, f: 0.4 }); h.circle(32, -26, 8.4, { w: 2, f: 2.1, d: 2 }, 10); h.circle(33, -26, 5.2, { w: 1.5, f: 0, d: 2 }, 8);
        h.line('4,-24 12,-27 24,-40 41,-38 53,-20', { w: 3.2, d: 1 }); h.line('8,-40 24,-49 42,-44', { w: 2 });
        ['22,-40 18,-48', '30,-42 29,-50', '38,-40 41,-47'].forEach((l) => h.line(l, { w: 1.6, d: 3 }));
        h.line('142,-2 150,-4 153,4 146,8', { w: 2.4 }); h.line('144,32 128,30 110,24', { w: 2.2 });
        h.line('0,-8 18,14 18,38', { w: 2, t: 1 }); h.line('58,-22 84,-8 112,-2', { w: 1.7, t: 1 });
        ['70,14 82,18', '92,18 102,22', '60,2 70,6'].forEach((l) => h.line(l, { w: 1.4, t: 1, d: 3 }));
    });
    return g;
};
module.exports.alt = '긴 목을 세우고 성큼성큼 걷는 기린';
module.exports.notes = [[2, '어깨'], [1, '앞다리의 무릎'], [7, '턱 밑'], [6, '긴 목'], [3, '등'], [4, '엉덩이'], [5, '뒷다리의 비절']];
