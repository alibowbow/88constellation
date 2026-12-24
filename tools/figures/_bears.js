/*
 * 큰곰과 작은곰이 함께 쓰는 부품. 모두 오른쪽을 본다.
 *   머리: 원점은 턱관절, 코끝은 x 165 언저리(새끼는 138).  skull(kind, at) 은 blend 재료, ear / face 는 그 위에 그린다
 *   다리: 관절 좌표 → blend 재료.  limb 앞다리·뒷다리 공용  PAWS 발바닥 전체로 딛는 넓은 발  claws 발톱
 *   furry: 매끈한 윤곽을 털끝이 삐죽한 윤곽으로 바꾼다.  pelage: 결을 따라 몸에 흩뿌린 털 뭉치
 */
const { tube, blend, ellipsePoints, mix, resample, random, dense, inside, simplify } = require('./lib');
const { put } = require('./parts');

const SKULL = {
    // 큰곰: 넓고 둥근 이마, 오목한 콧등, 길고 묵직한 주둥이
    great: '-84,-12 -66,-48 -34,-70 4,-78 36,-70 58,-52 74,-37 98,-31 124,-29 144,-25! 159,-20 169,-8 165,8! 163,21 151,30 132,30 112,29 93,32 78,39! 96,50 114,54 129,52! 138,61 133,76 112,85 80,85 46,88 8,94 -44,90',
    // 새끼: 불룩한 이마, 짧은 주둥이
    cub: '-84,-10 -74,-54 -42,-86 2,-96 40,-84 62,-60 73,-39 88,-33 103,-30 112,-27! 125,-22 132,-10 127,5! 127,19 118,29 104,34! 101,46 86,54 60,59 32,66 -8,76 -52,70'
};
const skull = (kind, at) => put(SKULL[kind], at);
const EAR = {
    great: { near: '-42,-54! -54,-70 -53,-92 -38,-106 -18,-105 -4,-91 -2,-75 -9,-60!', far: '22,-64! 19,-84 30,-101 48,-102 60,-88 57,-68 47,-54!', in: '-34,-64 -42,-78 -38,-92 -25,-95 -14,-85', hair: ['-30,-62 -31,-74 -27,-85', '-20,-62 -20,-72 -18,-80'] },
    cub: { near: '-56,-62! -70,-82 -71,-106 -54,-124 -32,-124 -15,-108 -13,-88 -20,-74!', far: '16,-84! 14,-108 28,-126 49,-126 61,-109 57,-84 46,-68!', in: '-45,-76 -57,-92 -53,-109 -38,-113 -26,-100', hair: ['-41,-74 -43,-88 -39,-101', '-32,-76 -32,-88 -30,-96'] }
};
function ear(g, at, kind, near) {
    if (!near) { g.shape(put(EAR[kind].far, at), { w: 3.4, f: 1 }); return; }
    g.patch(put(EAR[kind].near, at), { f: 1.4 }); g.contour(put(EAR[kind].near, at), { w: 3.8 });
    g.line(put(EAR[kind].in, at), { w: 2 }); EAR[kind].hair.forEach((l) => g.line(put(l, at), { w: 1.5, t: 1, d: 3 }));
}

const FACE = {
    great: {
        nose: '143,-26! 159,-20 168,-8 163,6! 152,5 146,-4 141,-15', nostril: '153,-9 160,-9 162,-2 156,0',
        eye: '36,-22! 45,-31 57,-31 68,-20! 56,-15 45,-16', lid: '27,-18 36,-25 45,-33 58,-33 72,-19', iris: [55, -25, 6.4], brow: '22,-36 38,-45 55,-41 70,-29',
        lines: [['78,39 71,43 69,51', 2], ['88,-24 102,-14 118,-9', 1.7, 1], ['68,-8 78,2 80,14', 1.6, 1], ['4,-32 24,-14 32,12 24,38', 2, 1], ['128,3 116,6', 1.3, 1, 3], ['132,10 122,12', 1.3, 1, 3], ['120,-1 110,2', 1.3, 1, 3], ['124,62 110,70 92,72', 1.5, 1, 3], ['16,-66 28,-60 36,-53', 1.5, 1, 3], ['0,-64 12,-55 20,-46', 1.5, 1, 3]]
    },
    cub: {
        nose: '109,-28! 124,-22 132,-10 127,5! 118,5 111,-4 108,-16', nostril: '119,-10 126,-10 127,-3 121,-1',
        eye: '42,-29! 50,-40 64,-40 75,-28! 64,-22 51,-22', lid: '35,-26 42,-32 50,-42 65,-42 78,-28', iris: [60, -32, 7.6], brow: '34,-52 48,-60 64,-54',
        lines: [['127,6 120,14 106,17 88,19 72,28', 2.4, 0, 1], ['72,28 67,34 71,39', 1.8], ['76,-22 86,-14 97,-11', 1.6, 1], ['12,-30 30,-16 36,6 28,26', 1.9, 1], ['99,3 89,6', 1.3, 1, 3], ['104,9 94,11', 1.3, 1, 3], ['18,-80 32,-68 40,-58', 1.5, 1, 3], ['0,-80 14,-68 22,-58', 1.5, 1, 3]]
    }
};
// 살짝 벌린 입: 몸보다 먼저 그린다(어두운 속, 혀). 이빨은 face 가 그린다
const MOUTH = '74,36! 100,24 150,26! 136,58! 100,58 80,46';
function face(g, at, kind) {
    const f = FACE[kind]; const [x, y, r] = f.iris;
    g.place(at, (h) => {
        if (kind === 'great') {
            h.shape('90,46! 104,41 122,42 133,47 134,53! 112,55', { w: 2, f: 1.3, t: 1, d: 2 });
            ['147,29! 144,45! 136,30!', '121,29! 117,37! 111,29!', '107,30! 102,37! 97,31!', '134,53! 131,40! 124,54!'].forEach((l) => h.shape(l, { w: 1.8, f: 2.4 }));
        }
        h.shape(f.nose, { w: 2.8, f: 2.3 }); h.line(f.nostril, { w: 2.2 });
        h.line(f.brow, { w: 2.2 });
        h.shape(f.eye, { w: 1.8, f: 0.4 }); h.circle(x, y, r, { w: 2, f: 2.2, d: 2 }, 10); h.circle(x + 1, y, r * 0.4, { w: 1.6, f: 0, d: 2 }, 7);
        h.line(f.lid, { w: 3.2, d: 1 });
        f.lines.forEach(([l, w, t = 0, d = 2]) => h.line(l, { w, t, d }));
    });
}

// 발: 원점이 발목(손목), 오른쪽이 발끝, 바닥은 y 34.  hind 는 발꿈치까지 땅에 닿는 긴 발
const PAWS = {
    fore: '-24,-18 -30,2 -28,20 -20,33 0,34 20,33! 34,36 52,35 66,30 72,20 68,6 54,-6 36,-14 14,-20',
    hind: '-26,-20 -38,0 -44,20 -34,34 -8,34 20,33! 38,37 58,36 74,31 81,20 76,6 58,-5 34,-12 16,-20'
};
// 발가락 사이의 골과 휘어진 발톱.  long: 발톱 길이
function claws(g, at, kind = 'fore', { long = 1, f = 2.2, t = 0, w = 2.2 } = {}) {
    const q = kind === 'hind' ? 10 : 0;
    g.place(at, (h) => {
        [[31, 19, 0.86], [45, 18, 0.95], [58, 15, 1], [67, 9, 0.92]].forEach(([x, y, k]) => { const L = long * k; const a = x + q; h.shape([[a - 5, y - 1, 1], [a + 5 * k, y - 6 * k], [a + 15 * L, y - 3], [a + 24 * L, y + 6 * L], [a + 27 * L, y + 18 * L, 1], [a + 17 * L, y + 10 * L], [a + 5, y + 8, 1]], { w, f, t }); });
        ['24,0 32,8 32,16', '38,-4 46,5 47,13', '51,-6 58,1 60,9'].forEach((l) => h.line(put(l, { x: q }), { w: 1.9 }));
    });
}

const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// 관절 [x, y, 반지름] 들과 발을 한 덩어리로
function limb(joints, foot, { soften = 18, extra = [] } = {}) {
    return blend([tube(joints, { cap: 'round' }), put(PAWS[foot.kind || 'fore'], foot), ...extra], { soften }).outline;
}

/*
 * 털 난 윤곽. rules: [[x, y, 털 길이, 눕는 쪽 dx, dy], ...] 가까운 규칙일수록 크게 따른다. 털 길이 0 이면 매끈하다.
 *   gap 털 뭉치 하나의 폭
 */
function furry(outline, rules, { gap = 34, seed = 5, wild = 0.5 } = {}) {
    const base = dense(outline, true); let span = 0; for (let i = 1; i < base.length; i += 1) span += Math.hypot(base[i][0] - base[i - 1][0], base[i][1] - base[i - 1][1]);
    const n = Math.round(span / 3); const line = resample(outline, n, true); const rnd = random(seed * 7919); const p = (i) => line[((i % n) + n) % n];
    const m = line.reduce((s, a, i) => { const b = line[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1; // 바깥쪽 부호
    const rule = (q) => { let s = 0; const v = [0, 0, 0]; rules.forEach((r) => { const k = 1 / ((q[0] - r[0]) ** 2 + (q[1] - r[1]) ** 2 + 30) ** 1.6; s += k; v[0] += r[2] * k; v[1] += r[3] * k; v[2] += r[4] * k; }); return v.map((x) => x / s); };
    const at = (i, out) => { const u = unit(p(i - 3), p(i + 3)); return [p(i)[0] + u[1] * out * m, p(i)[1] - u[0] * out * m]; };
    const list = []; let i = 0;
    while (i < n) {
        const [h0, dx, dy] = rule(p(i)); const h = h0 * (1 + wild * (rnd() - 0.5) * 1.3); let L = Math.round(gap / 3 * (0.65 + 0.7 * rnd()) * Math.min(1.15, 0.55 + h0 / 26));
        if (n - i < L * 1.6) L = n - i;
        if (h0 < 3.5) { const e = Math.min(n, i + 4); list.push(p(i)); i = e; continue; }
        const u = unit(p(i), p(i + L)); const s = u[0] * dx + u[1] * dy >= 0;
        const tip = s ? i + L * (1.02 + 0.22 * rnd()) : i - L * (0.02 + 0.22 * rnd()); const T = at(Math.round(tip), h);
        const a = s ? [i + L * 0.36, i + L * 0.76] : [i + L * 0.24, i + L * 0.64];
        list.push([...p(i), 1]);
        if (s) list.push(at(Math.round(a[0]), h * 0.3), at(Math.round(a[1]), h * 0.66), [...T, 1]); else list.push([...T, 1], at(Math.round(a[0]), h * 0.66), at(Math.round(a[1]), h * 0.3));
        i += L;
    }
    return tidy(list);
}
// 매끈한 구간의 점만 줄인다(꺾이는 점은 지킨다)
function tidy(list) {
    const out = []; let run = [];
    const flush = () => { if (run.length) out.push(...(run.length > 3 ? simplify(run, 0.7) : run)); run = []; };
    list.forEach((q) => { if (q[2]) { flush(); out.push(q); } else run.push(q); }); flush();
    return out;
}

// 털 뭉치 하나: 끝이 뾰족하게 모이는 두 획과 가운데 결(동판화의 새김)
function tuft(g, x, y, rot, s = 1, { hair = true, w = 1.9, ...o } = {}) {
    g.place({ x, y, s, rot }, (h) => { h.line('-6,-3 8,-7 26,-5 42,9! 30,4 17,3 6,6', { w, ...o }); if (hair) h.line('-2,11 10,8 24,10', { w: 1.4, ...o, d: 3 }); });
}
/*
 * 몸 전체에 털 뭉치를 흩뿌린다.  flow: [[x, y, 눕는 각(도), 크기], ...] 가까운 것을 따른다(크기 0 이면 비워 둔다)
 *   step 사이 간격  avoid: [[x, y, 반지름], ...] 별과 얼굴처럼 비울 자리  clear: 겹치지 않게 비켜 갈 선들(gap 만큼)
 */
function pelage(g, outline, flow, { step = 58, avoid = [], clear = [], gap = 26, edge = 26, seed = 7, ...o } = {}) {
    const lines = clear.map((l) => resample(l, 14)).flat(); const wall = dense(outline, true); const rnd = random(seed * 7919); const xs = wall.map((q) => q[0]); const ys = wall.map((q) => q[1]); let row = 0;
    for (let y = Math.min(...ys); y < Math.max(...ys); y += step * 0.72, row += 1) {
        for (let x = Math.min(...xs) + (row % 2) * step / 2; x < Math.max(...xs); x += step) {
            const q = [x + (rnd() - 0.5) * step * 0.4, y + (rnd() - 0.5) * step * 0.3]; const jitter = rnd();
            if (!inside(q[0], q[1], wall) || wall.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < edge) || avoid.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2]) || lines.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < gap)) continue;
            let sum = 0; let c = 0; let e = 0; let k = 0; flow.forEach((f) => { const u = 1 / ((q[0] - f[0]) ** 2 + (q[1] - f[1]) ** 2 + 200) ** 1.5; sum += u; c += u * Math.cos(f[2] * Math.PI / 180); e += u * Math.sin(f[2] * Math.PI / 180); k += u * f[3]; });
            const size = k / sum * (0.82 + 0.36 * jitter); if (size < 0.5) continue;
            const a = Math.atan2(e, c) * 180 / Math.PI + (jitter - 0.5) * 22; const m = a * Math.PI / 180;
            tuft(g, q[0] - Math.cos(m) * 18 * size, q[1] - Math.sin(m) * 18 * size, a, size, { t: 1, d: 2, ...o });
        }
    }
}

module.exports = { MOUTH, SKULL, skull, EAR, ear, FACE, face, PAWS, claws, limb, furry, tuft, pelage, unit, put, tube, blend, ellipsePoints, mix, inside };
