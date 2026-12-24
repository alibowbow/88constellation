/*
 * 갯과 동물의 공통 부품. 모두 오른쪽을 본다(왼쪽을 보는 이리는 place 의 flip 으로 뒤집는다).
 *   머리: 원점은 턱관절(귀 아래), 코끝은 x 165 언저리, 정수리 y -60.  skull(kind, at) 은 blend 재료, face(g, at, kind) 는 그 위의 이목구비
 *   다리: 관절 좌표를 주면 blend 재료가 된다.  hind 뒷다리(무릎은 앞으로, 뒤꿈치는 뒤로)  fore 앞다리  paw 발
 *   k 는 몸 크기(1 이면 가슴에서 엉덩이까지 460 쯤)
 */
const { tube, blend, ellipsePoints, frame, mix, resample, random, dense, inside } = require('./lib');
const { put } = require('./parts');

// 옆머리 윤곽. 종마다 이마–콧등–주둥이–턱의 꺾임이 다르다.
const SKULL = {
    // 큰 사냥개: 뚜렷한 이마 꺾임, 늘어진 윗입술의 네모난 주둥이, 벌린 입
    hound: '-72,-4 -50,-40 -16,-57 20,-59 44,-52 60,-37 86,-30 118,-27 146,-23! 160,-18 169,-7 165,6! 162,20 154,35 138,42 116,38 94,29 74,25 56,30! 80,48 104,62 124,70 138,68! 145,80 137,95 112,100 78,94 38,80 -4,68 -46,58',
    // 이리: 곧고 긴 주둥이, 완만한 이마, 말려 올라간 윗입술
    wolf: '-72,-18 -42,-46 0,-56 30,-52 54,-40 82,-33 114,-29 144,-25! 159,-20 168,-10 162,1! 159,14 144,19 118,14 90,15 64,21 48,31! 72,44 98,56 122,63 136,60! 143,71 135,86 108,92 74,88 34,78 -8,70 -50,62',
    // 여우: 넓은 머리에서 뾰족하게 좁아지는 가는 주둥이
    fox: '-62,-16 -36,-43 0,-55 28,-50 50,-35 76,-21 108,-10 136,-4! 149,0 156,8 150,17! 130,24 102,29 74,34! 98,42 118,43! 113,54 88,60 54,64 18,66 -20,66 -48,54',
    // 그레이하운드: 이마 꺾임이 거의 없는 길고 가는 머리, 다문 입
    grey: '-74,-6 -46,-30 -10,-42 28,-42 58,-34 92,-26 126,-19 150,-14! 161,-9 168,1 161,10! 158,18 140,26 128,33 100,40 62,48 26,53 -14,48 -56,44',
    // 스패니얼: 둥근 이마, 깊은 이마 꺾임, 짧고 뭉툭한 주둥이
    spaniel: '-72,-18 -56,-56 -22,-80 18,-81 46,-67 60,-45! 78,-35 100,-33 118,-31! 131,-25 137,-13 130,-2! 132,14 121,28 102,33 82,31! 102,41 113,46! 108,58 84,65 46,64 4,58 -40,50'
};
const skull = (kind, at) => put(SKULL[kind], at);

// 귀. near 는 가까운 귀, far 는 머리보다 먼저 그리는 먼 귀
const EAR = {
    hound: { near: '2,-50! -22,-66 -58,-86 -96,-92 -128,-78 -122,-58 -96,-50 -66,-34 -40,-10 -16,-10 -2,-28', far: '20,-58 0,-82 -26,-108 -58,-122 -84,-116 -78,-98 -50,-80 -24,-52' },
    wolf: { near: '14,-50! 5,-78 -16,-104 -46,-126! -58,-100 -60,-70 -54,-34! -32,-26 -4,-32', far: '42,-48 51,-74 53,-98 44,-122! 22,-102 8,-76 0,-52' },
    fox: { near: '18,-48! 15,-82 2,-116 -18,-146! -42,-114 -54,-78 -54,-34! -30,-24 2,-32', far: '44,-42 48,-78 42,-110 28,-138! 6,-110 -6,-80 -6,-50' },
    grey: { near: '-6,-34! -26,-48 -56,-52 -84,-42 -102,-24! -78,-24 -54,-16 -32,-6 -14,-14', far: '8,-42 -14,-60 -44,-68 -76,-60! -50,-50 -26,-36' },
    spaniel: { near: '', far: '' }
};

/*
 * 이목구비. eye 는 [바깥 눈초리, 위 눈꺼풀…, 안 눈초리, 아래 눈꺼풀…], lid 는 위 눈꺼풀의 굵은 선, iris 는 [x, y, r]
 * lines 는 [점, 굵기, 색, 자세함]
 */
const FACE = {
    hound: {
        eye: '18,-25! 28,-36 41,-37 55,-23! 42,-17 28,-18', lid: '12,-21 19,-26 29,-37 42,-38 56,-23 63,-17', iris: [39, -27, 8.4], brow: '8,-38 24,-48 42,-47 57,-35',
        nose: '145,-23! 160,-18 169,-7 165,6! 155,3 148,-8',
        lines: [['157,-7 162,-4 160,1', 1.8], ['165,6 158,10 152,8', 1.8], ['74,-18 98,-12 124,-8 142,-6', 1.7, 1], ['60,22 84,20 112,29 136,33 153,22', 1.9], ['0,4 20,26 26,54 14,72', 2, 1], ['122,10 134,17', 1.4, 1, 3], ['106,8 118,16', 1.4, 1, 3], ['116,1 128,8', 1.4, 1, 3], ['84,54 104,66 124,74', 1.6, 1, 3]]
    },
    wolf: {
        eye: '20,-35! 34,-39 50,-34 63,-22! 47,-19 32,-24', lid: '10,-37 22,-39 36,-41 52,-35 70,-17', iris: [45, -29, 7], brow: '8,-46 30,-49 54,-41 74,-24',
        nose: '143,-25! 159,-20 168,-10 162,1! 153,-1 146,-12',
        lines: [['155,-10 160,-7 158,-2', 1.8], ['96,-21 104,-12 101,-2', 1.8], ['111,-19 119,-10 116,0', 1.8], ['126,-17 133,-9 131,1', 1.8], ['70,-14 86,-6 92,4', 1.6, 1], ['6,-4 28,16 36,44 26,64', 2, 1], ['88,7 72,10 58,18', 1.5, 1, 3]]
    },
    fox: {
        eye: '16,-28! 28,-37 42,-33 54,-18! 40,-17 27,-20', lid: '9,-27 16,-29 28,-38 43,-34 58,-15 66,-9', iris: [35, -26, 6.4], slit: 1, brow: '10,-40 26,-46 44,-41 58,-29',
        nose: '135,-4! 149,0 156,8 150,17! 142,13 137,5',
        lines: [['146,4 150,7 148,11', 1.6], ['62,-14 88,0 116,8', 1.6, 1], ['104,14 92,6 74,2', 1.3, 1, 3], ['110,18 98,14 82,14', 1.3, 1, 3]]
    },
    grey: {
        eye: '18,-22! 27,-32 40,-33 52,-21! 40,-15 27,-15', lid: '11,-19 18,-23 28,-33 41,-34 54,-20 62,-14', iris: [36, -24, 8], brow: '14,-34 28,-40 44,-38',
        nose: '149,-14! 161,-9 168,1 161,10! 153,6 149,-3',
        lines: [['158,-1 162,2 159,6', 1.7], ['160,11 146,17 120,20 92,22 70,30', 2.2], ['-2,2 18,14 26,34 16,50', 1.9, 1], ['66,-20 98,-12 134,-6', 1.6, 1]]
    },
    spaniel: {
        eye: '20,-36! 32,-50 47,-49 57,-36! 45,-29 30,-29', lid: '15,-34 21,-37 32,-51 48,-50 60,-34', iris: [40, -39, 9], brow: '18,-58 34,-66 51,-58',
        nose: '116,-31! 131,-25 137,-13 130,-2! 120,-5 114,-17',
        lines: [['125,-13 130,-17 133,-10', 1.8], ['129,-2 124,8 125,18', 1.8], ['66,-34 74,-24 75,-12', 1.7, 1], ['30,8 48,22 56,38 50,52', 2, 1]]
    }
};
function face(g, at, kind) {
    const f = FACE[kind]; const [x, y, r] = f.iris;
    g.place(at, (h) => {
        h.shape(f.nose, { w: 2.6, f: 2.2, d: 1 });
        h.line(f.brow, { w: 2.4 });
        h.shape(f.eye, { w: 1.8, f: 0.4 }); h.circle(x, y, r, { w: 2, f: 2.2, d: 2 }, 10); if (f.slit) h.ellipse(x + 0.5, y, r * 0.24, r * 0.72, 12, { w: 1.6, f: 0, d: 2 }, 8); else h.circle(x + 1, y, r * 0.42, { w: 1.6, f: 0, d: 2 }, 8);
        h.line(f.lid, { w: 3.2, d: 1 });
        f.lines.forEach(([l, w, t = 0, d = 2]) => h.line(l, { w, t, d }));
    });
}

// 발: 원점이 발목, 오른쪽이 발끝, 바닥은 y 23. 뒤꿈치 살과 발가락 사이가 살짝 파인다.
const PAW = '-12,-10 -15,3 -15,15 -6,23 7,22 15,18! 25,24 41,23 53,18 56,9 49,-2 38,-8 24,-11 12,-14';
function toes(g, at, o = {}) {
    g.place(at, (h) => {
        h.line('20,-5 31,3 30,21', { w: 1.8, ...o }); h.line('35,-5 45,3 44,20', { w: 1.8, ...o });
        h.line('55,8 62,12 60,19', { w: 2, ...o }); h.line('-12,8 -4,14 8,14', { w: 1.5, ...o, d: 3 });
    });
}

const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// a→b 의 t 자리에서 등쪽(뒤)으로 v 만큼
const off = (a, b, t, v) => { const u = unit(a, b); const p = mix(a, b, t); return [p[0] - u[1] * v, p[1] + u[0] * v]; };

function hind({ hip, knee, hock, foot, rot = 0 }, { k = 1, fat = 1, paw = 1, ham = 1 } = {}) {
    const r = (v) => v * k * fat; const m = unit(hock, foot);
    const heel = off(knee, hock, 1, 15 * k).map((v, i) => v - m[i] * 17 * k);
    return blend([
        tube([[...hip, r(62)], [...off(hip, knee, 0.5, 9 * k), r(53)], [...knee, r(30)]]),
        // 엉덩이에서 정강이 뒤로 이어지는 근육: 오금이 사람처럼 파이지 않게 한다
        tube([[...off(hip, knee, 0.12, 34 * k), r(36)], [...off(hip, knee, 0.74, 36 * k * ham), r(27)], [...off(knee, hock, 0.42, 12 * k), r(15)]]),
        tube([[...knee, r(29)], [...off(knee, hock, 0.3, 7 * k), r(25)], [...off(knee, hock, 0.72, 3 * k), r(14)], [...hock, r(12.5)]]),
        tube([[...off(knee, hock, 0.5, 12 * k), r(8)], [...heel, r(6)], [...mix(heel, hock, 0.7), r(9.5)]]),
        tube([[...hock, r(13)], [...mix(hock, foot, 0.5), r(10.5)], [...foot, r(11.5)]]),
        put(PAW, { x: foot[0], y: foot[1], s: k * paw, rot })
    ], { soften: 12 * k }).outline;
}
function fore({ shoulder, elbow, wrist, foot, rot = 0 }, { k = 1, fat = 1, paw = 1 } = {}) {
    const r = (v) => v * k * fat; const u = unit(elbow, wrist);
    const point = off(elbow, wrist, 0, 12 * k).map((v, i) => v - u[i] * 12 * k);
    const pad = off(elbow, wrist, 1, 10 * k);
    return blend([
        tube([[...shoulder, r(48)], [...mix(shoulder, elbow, 0.5), r(40)], [...elbow, r(27)]]),
        ellipsePoints(point[0], point[1], r(14), r(14), 0, 8), ellipsePoints(pad[0], pad[1], r(8), r(8), 0, 8),
        tube([[...elbow, r(26)], [...off(elbow, wrist, 0.28, -2 * k), r(23)], [...off(elbow, wrist, 0.75, 0), r(14.5)], [...wrist, r(14.5)]]),
        tube([[...wrist, r(14.5)], [...mix(wrist, foot, 0.5), r(11.5)], [...foot, r(12)]]),
        put(PAW, { x: foot[0], y: foot[1], s: k * paw, rot })
    ], { soften: 12 * k }).outline;
}

/*
 * 북슬북슬한 꼬리: tube 의 양옆을 털끝이 삐죽한 윤곽으로 바꾼 닫힌 점 목록.
 *   n 한쪽 털 뭉치 수  deep 털끝이 튀어나온 정도  from 털이 시작되는 자리(그 앞은 매끈하다)
 */
function shaggy(body, { n = 5, deep = 0.3, from = 0.14, tip = 1, seed = 3 } = {}) {
    let q = seed; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    const side = (v, shift) => {
        const out = [[...body.point(0, v), 1], body.point(from * 0.5, v)]; const cut = [from + shift * (1 - from) / n * 0.5];
        for (let i = 1; i <= n; i += 1) cut.push(from + (1 - from) * Math.min(0.97, (i + shift * 0.5 + (rnd() - 0.5) * 0.45) / (n + 0.35)));
        for (let i = 0; i < n; i += 1) {
            const a = cut[i]; const L = cut[i + 1] - a; const d = deep * (0.6 + 0.8 * rnd());
            out.push(body.point(a + L * 0.4, v * (1 + d * 0.3)), body.point(a + L * 0.85, v * (1.02 + d * 0.62)));
            out.push([...body.point(Math.min(1, a + L * (1.3 + 0.2 * rnd())), v * (1 + d)), 1]);
            out.push([...body.point(a + L, v * (0.98 - d * 0.12)), 1]);
        }
        return out;
    };
    const end = body.at(1); const far = [end.x + end.tx * end.r * 2.6 * tip, end.y + end.ty * end.r * 2.6 * tip, 1];
    return side(-1, 0).concat([far], side(1, 1).reverse());
}

/*
 * 털가죽 한 겹: 뿌리선에서 끝선까지 덮고, 끝만 삐죽삐죽 갈라진다. 뿌리 쪽에는 윤곽을 긋지 않아 몸과 이어진다.
 *   n 털 뭉치 수  deep 갈라진 깊이(0~1)  lean 털끝이 선의 끝 쪽으로 쏠리는 정도(-0.5~0.5)  wild 들쭉날쭉  hairs 뭉치마다 넣는 결
 *   rim: [시작 쪽, 끝 쪽] 옆 가장자리에도 윤곽을 그을지
 * tufts(...).outline 은 닫힌 모양이라 blend 재료로도 쓴다(배·팔꿈치처럼 몸 윤곽에서 돋는 털).
 */
function tufts(root, tip, n, { deep = 0.4, lean = 0.2, wild = 0.6, hairs = 1, seed = 5 } = {}) {
    const A = resample(root, 81); const B = resample(tip, 81); const rnd = random(seed * 7919);
    const pick = (list, u) => { const q = Math.max(0, Math.min(1, u)) * 80; const i = Math.min(79, Math.floor(q)); return mix(list[i], list[i + 1], q - i); };
    const at = (u, s) => mix(pick(A, u), pick(B, u), s);
    const cut = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : i === n ? 1 : (i + (rnd() - 0.5) * 0.5 * wild) / n));
    const edge = [[...at(0, 1 - deep), 1]]; const inner = [];
    for (let i = 0; i < n; i += 1) {
        const a = cut[i]; const b = cut[i + 1]; const L = b - a; const long = 1 + wild * 0.3 * (rnd() - 0.6); const low = 1 - deep * (0.8 + 0.4 * rnd());
        const m = a + L * (0.5 + lean); const s = lean < 0 ? -1 : 1;
        const near = [a + L * (0.5 - 0.4 * s), low + (long - low) * 0.46]; const back = [m + L * 0.06 * s, low + (long - low) * 0.4];
        edge.push(at(...(s > 0 ? near : back)), [...at(m, long), 1], at(...(s > 0 ? back : near)), [...at(b, i === n - 1 ? 1 - deep : 1 - deep * (0.8 + 0.4 * rnd())), 1]);
        for (let j = 0; j < hairs; j += 1) { const k = a + L * (hairs > 1 ? 0.3 + 0.4 * j / (hairs - 1) : 0.45); const from = 0.25 + 0.3 * rnd(); inner.push([at(k, from), at(k + L * lean * 0.3, from + (0.86 - from) * 0.5), at(k + L * lean * 0.8, 0.84)]); }
    }
    return { edge, inner, outline: A.filter((_, i) => i % 8 === 0).map((q, i, l) => (i === 0 || i === l.length - 1 ? [...q, 1] : q)).concat(edge.slice().reverse()), ends: [at(0, 0), at(1, 0)] };
}
function pelt(g, root, tip, n, { w = 3.2, f = 1.8, t = 0, d = 1, ht = t, hw = 1.5, rim = [0, 0], ...o } = {}) {
    const q = tufts(root, tip, n, o);
    if (f) g.patch(q.outline, { f, t, d, flat: false, soft: true });
    g.contour((rim[0] ? [q.ends[0]] : []).concat(q.edge, rim[1] ? [q.ends[1]] : []), { w, t, d });
    q.inner.forEach((l) => g.line(l, { w: hw, t: ht, d: 3 }));
}

// 몸 윤곽(blend 결과나 닫힌 점 목록)의 a 근처에서 b 근처까지를 잘라 낸 선. 짧은 쪽으로 돈다.
function stretch(body, a, b) {
    const line = dense(body, true).slice(0, -1); const n = line.length;
    const near = (p) => line.reduce((best, q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d < best[0] ? [d, i] : best; }, [1e9, 0])[1];
    const i = near(a); const j = near(b); const go = (j - i + n) % n; const step = go <= n / 2 ? 1 : -1; const count = step > 0 ? go : n - go;
    return Array.from({ length: count + 1 }, (_, k) => line[(i + k * step + n * 2) % n]);
}
/*
 * 몸 윤곽을 따라 돋는 털: a 에서 b 까지 윤곽을 덮고 털끝을 len 만큼 내민다. 양 끝으로 갈수록 짧아진다.
 *   sweep 털끝이 b 쪽으로 눕는 거리(음수면 a 쪽)
 */
function fringe(g, body, a, b, n, { len = 30, sweep = 0, deep = 0.9, taper = 0.55, ...o } = {}) {
    const wall = dense(body, true); const line = resample(stretch(body, a, b), 25, false);
    const normal = (i) => { const u = unit(line[Math.max(0, i - 1)], line[Math.min(24, i + 1)]); return [-u[1], u[0]]; };
    const m = normal(12); const out = inside(line[12][0] + m[0] * 4, line[12][1] + m[1] * 4, wall) ? -1 : 1;
    const shift = (i, v, along2) => { const k = normal(i); const u = [k[1], -k[0]]; return [line[i][0] + k[0] * out * v + u[0] * along2, line[i][1] + k[1] * out * v + u[1] * along2]; };
    const grow = (i) => Math.pow(Math.sin(Math.PI * Math.min(0.94, Math.max(0.06, i / 24))), taper);
    pelt(g, line.map((_, i) => shift(i, -5, 0)), line.map((_, i) => shift(i, len * grow(i), sweep * grow(i))), n, { deep, lean: sweep < 0 ? -0.28 : 0.28, hairs: 0, ...o });
}

/*
 * 끝만 다른 색(여우의 검은 발목, 흰 꼬리 끝): 윤곽 v 에서 at 을 지나는 선보다 end 쪽만 다시 칠하고, 경계를 털처럼 삐죽하게 긋는다.
 *   n 경계의 털 뭉치 수  deep 털이 몸 쪽으로 파고든 길이
 */
function cuff(g, v, at, end, n, { w = 3.6, f = 0.5, t = 0, deep = 14, hw = 2, ht = t, d = 1 } = {}) {
    const list = v.outline || v; const m = list.length; const u = unit(at, end); const pick = (i) => list[((i % m) + m) % m];
    const deepAt = (p) => (p[0] - at[0]) * u[0] + (p[1] - at[1]) * u[1];
    let i = 0; list.forEach((p, k) => { if (Math.hypot(p[0] - end[0], p[1] - end[1]) < Math.hypot(list[i][0] - end[0], list[i][1] - end[1])) i = k; });
    let a = i; let b = i; while (i - a < m && deepAt(pick(a - 1)) > 0) a -= 1; while (b - i < m && deepAt(pick(b + 1)) > 0) b += 1;
    const cross = (p, q) => { const x = deepAt(p); const y = deepAt(q); return [...mix(p, q, x / (x - y)), 1]; };
    const from = cross(pick(a - 1), pick(a)); const to = cross(pick(b), pick(b + 1));
    const run = [from].concat(Array.from({ length: b - a + 1 }, (_, k) => pick(a + k)), [to]);
    const zig = [to];
    for (let j = 0; j < n; j += 1) {
        const up = deep * (0.75 + 0.5 * ((j * 7 + 3) % 5) / 4); const p = mix(to, from, (j + 0.5) / n); const q = mix(to, from, (j + 1) / n);
        zig.push([p[0] - u[0] * up, p[1] - u[1] * up, 1], j === n - 1 ? from : [q[0] + u[0] * deep * 0.25, q[1] + u[1] * deep * 0.25, 1]);
    }
    g.patch(run.concat(zig.slice(1, -1)), { f, t, d, flat: false }); g.contour(run, { w, t, d }); if (hw) g.line(zig, { w: hw, t: ht, d: 2 });
}

module.exports = { SKULL, skull, EAR, face, PAW, toes, hind, fore, shaggy, tufts, pelt, fringe, stretch, cuff, unit, off, frame };
