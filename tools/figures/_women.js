// 네 여인(And·Cas·Vir·Com)의 공통 손질: 세운 좌표, 옆얼굴, 손과 발, 옷 주름.
const { resample, mix, random, frame, polar, pts, tube } = require('./lib');

// 세운 그림의 (ox, oy)를 성도의 (x, y)에 놓고 rot 도 돌린다.  sky: 세운 좌표 → 성도   up: 성도 → 세운 좌표
const stand = (rot, ox, oy, x, y) => {
    const c = Math.cos(rot * Math.PI / 180); const q = Math.sin(rot * Math.PI / 180);
    return {
        at: { rot, ox, oy, x, y }, matrix: [c, q, -q, c, x - (c * ox - q * oy), y - (q * ox + c * oy)],
        sky: ([u, v]) => [x + c * (u - ox) - q * (v - oy), y + q * (u - ox) + c * (v - oy)],
        up: ([a, b]) => [ox + c * (a - x) + q * (b - y), oy - q * (a - x) + c * (b - y)]
    };
};
const STAND = { Cas: stand(180, 500, 500, 500, 500), Vir: stand(90, 500, 500, 500, 500), And: stand(125, 300, 950, 0, 0) };

/*
 * 옆얼굴(머리 높이 110, 오른쪽을 본다). 원점은 귀 앞, 정수리 y=-58, 턱끝 y=50. 머리카락은 따로 그린다.
 *   eye: 'open' 앞을 본다 | 'down' 눈을 내리깐다   ring: 귀걸이
 */
const FACE = '-38,-36 -12,-55 14,-52 28,-42 34,-30 36,-19 38,-11 42,-2 46,5.5 46,9 42.5,11.5! 39,12.5 40,16.5 43.5,20 42.5,22.5! 39.5,23.5! 42,26 41,29.5 37,32 38.5,37 37.5,43.5 32,48.5 24,49.5 11,45 -2,37 -10,28 -14,18 -34,18 -48,-4';
function face(g, at, { eye = 'open', ear = true, ring = true, w = 3.2 } = {}) {
    g.place(at, (h) => {
        h.shape(FACE, { w, f: 2 });
        h.line('13,-19 21,-25 33,-22', { w: 2 });
        if (eye === 'open') {
            h.line('12,-6 17,-9.5 23,-13 29,-12 32,-8', { w: 2.5 }); h.line('18,-4 24,-3 30,-5', { w: 1.4, d: 3 }); h.line('26.5,-12.5 28.5,-8.5 26.5,-4', { w: 2.8 });
        } else {
            h.line('11,-9 17,-6.5 24,-5.5 31,-9', { w: 2.6 }); h.line('15,-15 23,-17 31,-14', { w: 1.4, d: 3 }); ['15,-7 12,-3.5', '20,-5.5 18,-1.5', '25,-5.5 25,-1.5'].forEach((l) => h.line(l, { w: 1.3, d: 3 }));
        }
        h.line('38,10.5 35,7 37.5,2.5', { w: 1.5 }); h.line('40,23.5 34.5,23.5 29.5,21', { w: 1.9 }); h.line('36,32.5 32,33', { w: 1.2, d: 3 });
        if (ear) { h.line('-4,-9 -10,-12 -14,-4 -10,6 -5,9', { w: 1.9 }); h.line('-6,-6 -9,-1 -7,4', { w: 1.3, d: 3 }); }
        if (ring) { h.circle(-6, 14, 2.6, { w: 1.6, f: 1.4, d: 2 }, 8); h.shape('-6,17! -2.5,25 -6,29 -9.5,25', { w: 1.6, f: 1.6, d: 2 }); }
    });
}

// 손: 원점이 손목, +x 가 손끝(머리 높이 110 비율).  hold 막대를 가볍게 쥔 손(막대는 x=30 을 위아래로 지난다)
//   rest 무릎에 얹은 손   limp 힘없이 늘어진 손   open 우아하게 편 손
const PALM = {
    hold: '-8,-11 6,-13 18,-21 32,-26 45,-24 53,-18 56,-8 56,4 53,15 46,22 34,24 20,21 8,13 -8,11',
    rest: '-8,-11 12,-15 32,-17 52,-12 70,-2 82,10 85,18 79,19 69,11 59,6! 70,15 77,24 72,28 62,21 51,13! 59,22 63,30 57,32 45,22 34,15 18,13 -8,11',
    limp: '-8,-11 8,-13 24,-16 40,-14 58,-8 74,-2 83,4 80,9 66,6 52,3! 64,10 74,17 71,22 58,17 46,10! 53,18 58,26 53,29 43,22 32,13! 30,20 33,29 28,33 21,25 14,12 2,11 -8,11',
    open: '-8,-11 8,-12 20,-20 30,-31 37,-35 41,-31 36,-22 34,-13! 48,-17 66,-19 82,-17 85,-12 72,-10 54,-7! 70,-6 88,-2 90,4 76,5 56,3! 70,8 82,15 79,21 66,16 50,10! 58,17 65,25 60,29 47,21 32,14 14,12 -8,11'
};
const CREASE = {
    hold: ['22,-13 38,-15 54,-12', '20,-2 38,-4 56,-1', '22,9 38,8 54,10', '24,-22 18,-17 22,-13 17,-7 20,-2 16,4 22,9 19,15 24,21'],
    rest: ['34,-13 46,-6 58,5', '28,-6 40,3 50,12', '22,1 32,8 42,18'],
    limp: ['34,-11 44,-5 52,2', '28,-6 38,1 46,9', '22,0 28,6 32,13'],
    open: ['30,-9 42,-8 52,-7', '28,-2 42,0 54,3', '26,5 38,7 49,10']
};
function hand(g, kind, at, { stick, w = 3.2, f = 1.8, t } = {}) {
    g.place(at, (h) => {
        h.shape(PALM[kind], { w, f, t }); if (stick) { stick(h); h.shape('24,-22! 38,-25 48,-22 55,-14 57,-3 56,8 52,17 44,22 24,21! 19,15 22,9! 16,4 20,-2! 17,-7 22,-13! 18,-17', { w: 2.4, f }); }
        CREASE[kind].slice(0, stick ? 3 : 4).forEach((l) => h.line(l, { w: 1.6 }));
        if (kind === 'hold') h.shape('4,-11 12,-21 24,-29 36,-32 41,-28 36,-24 27,-19 20,-9', { w: 2.2, f });
    });
}

// 샌들 신은 발: 원점이 발목, 오른쪽이 발끝, 바닥은 y=27.  toe: 발끝으로 선 발
const SOLE = {
    flat: '-11,-14 -13,2 -17,14 -14,25! 6,26 26,23 48,27 62,27! 65,20 58,14 44,9 30,1 18,-6 11,-14',
    toe: '-11,-14 -15,0 -20,8 -15,16 0,20 14,30 24,42 40,48 50,44 48,36 38,28 30,14 20,0 11,-14'
};
function foot(g, at, { toe = false, straps = true, w = 3.2, f = 1.7 } = {}) {
    g.place(at, (h) => {
        h.shape(SOLE[toe ? 'toe' : 'flat'], { w, f });
        if (toe) { ['34,45 37,38', '41,47 43,40'].forEach((l) => h.line(l, { w: 1.4, d: 3 })); if (straps) ['-14,4 2,2 18,-3', '-6,18 12,10 28,12', '18,34 28,24 38,28'].forEach((l) => h.line(l, { w: 1.8 })); return; }
        ['48,26 50,19', '55,26 57,20'].forEach((l) => h.line(l, { w: 1.4, d: 3 }));
        if (straps) { h.line('-16,20 8,21 28,18 48,22 64,23', { w: 1.6 }); ['-13,0 2,3 17,-6', '6,21 14,8 30,1', '24,19 32,10 45,10'].forEach((l) => h.line(l, { w: 1.8 })); }
    });
}

// 나는 이의 발끝을 뻗은 발: 원점이 발목, 정강이는 -x 에서 들어오고 +x 가 발끝, 위(-y)가 발등
function pointed(g, at, { strap = true, w = 3.2, f = 1.7 } = {}) {
    g.place(at, (h) => {
        const edge = '-52,-15 -30,-12 -12,-10 4,-11 22,-13 40,-11 56,-6 68,-1 77,4 79,9 74,12 66,11! 60,13 50,12 38,7 26,7 17,13 9,18 0,18 -6,13 -14,11 -32,14 -52,18';
        h.patch(edge, { f, flat: false, soft: true }); h.contour(edge, { w });
        ['64,-3 70,2 74,7', '58,-4 63,2 66,8'].forEach((l) => h.line(l, { w: 1.4, d: 3 }));
        if (strap) { ['-10,-10 -6,-1 -8,12', '2,-11 10,0 14,14', '26,-13 27,-3 34,7', '-6,-2 10,0 27,-4 44,-9'].forEach((l) => h.line(l, { w: 1.8 })); h.line('6,18 22,10 40,10 58,15', { w: 1.6 }); }
    });
}

// 점 목록 이어 붙이기: 문자열과 배열을 섞어 쓴다
const join = (...v) => v.flatMap((q) => pts(q));

// 옷단: 적은 점마다 날카롭게 접히고 그 사이는 둥글게 늘어진다.  deep 깊이   side 1 이면 진행 방향의 오른쪽(왼→오른쪽이면 아래)
function hem(v, deep, { side = 1, seed = 3, wild = 0.5 } = {}) {
    const q = pts(v); const rnd = random(seed); const out = [];
    q.forEach((a, i) => {
        out.push([a[0], a[1], 1]); const b = q[i + 1]; if (!b) return;
        const f = frame(a, b); const l = f.length_; const k = side * deep * (1 + wild * (rnd() - 0.5)); const s = 0.16 * wild * (rnd() - 0.5);
        out.push(f(l * (0.24 + s), k * 0.84), f(l * (0.66 + s), k));
    });
    return out;
}

// 두 가장자리 사이의 주름.  us: 자리(0~1) 목록   굵은 주름과 가는 결이 번갈아 나온다
function pleats(g, a, b, us, { w = 2.1, t = 0, fine = 1, from = 0, to = 1, wild = 0.3, seed = 9, points = 5, d = 2 } = {}) {
    const A = resample(a, 41); const B = resample(b, 41); const rnd = random(seed);
    us.forEach((u, i) => {
        const s0 = from + wild * 0.5 * rnd() * (i % 2 ? 1 : 0.3); const s1 = to - wild * 0.4 * rnd() * (i % 2 ? 1 : 0.2);
        const line = Array.from({ length: points }, (_, j) => { const k = Math.round(Math.max(0, Math.min(1, s0 + (s1 - s0) * j / (points - 1))) * 40); return mix(A[k], B[k], u); });
        g.line(line, i % 2 ? { w: w * 0.7, t: fine, d: 3 } : { w, t, d });
    });
}

// 팔찌·쇠고랑: tube 를 감는 고리
function cuff(g, body, t0, t1, o = {}, lines = 0) {
    const e = 1.22; const f = (t, v, c) => { const s = body.at(t); const push = (1 - v * v) * s.r * 0.35; return [s.x + s.nx * v * s.r + s.tx * push, s.y + s.ny * v * s.r + s.ty * push, c]; };
    const q = [-1, -0.5, 0, 0.5, 1];
    g.shape(q.map((v) => f(t0, v * e, Math.abs(v) === 1 ? 1 : 0)).concat(q.slice().reverse().map((v) => f(t1, v * e, Math.abs(v) === 1 ? 1 : 0))), { w: 2.6, f: 1.7, ...o });
    for (let i = 1; i <= lines; i += 1) g.line(q.map((v) => f(t0 + (t1 - t0) * i / (lines + 1), v * e * 0.96)), { w: 1.5, d: 3 });
}

// 네모난 판 위의 마름모 격자.  quad: 왼위 오른위 오른아래 왼아래
function lattice(g, quad, nu, nv, o = {}) {
    const [a, b, c, d] = pts(quad); const at = (u, v) => mix(mix(a, b, u), mix(d, c, u), v);
    for (let i = 1 - nu; i < nv; i += 1) {
        [0, 1].forEach((m) => { const p = []; for (let j = 0; j <= nu; j += 1) { const k = i + j; if (k >= 0 && k <= nv) p.push([j, k]); } if (p.length < 2) return; const e = [p[0], p[p.length - 1]].map(([j, k]) => at(m ? 1 - j / nu : j / nu, k / nv)); g.line(e, { w: 1.3, t: 1, d: 3, ...o }); });
    }
}

// 부채꼴 잎 장식(왕좌, 관, 거울)
function palmette(g, x, y, r, n, { up = -Math.PI / 2, step = 0.46, ...o } = {}) {
    const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.abs(q - (n - 1) / 2) - Math.abs(p - (n - 1) / 2));
    order.forEach((i) => { const f = frame([x, y], polar([x, y], 10, up + (i - (n - 1) / 2) * step)); const l = r * (1 - 0.3 * Math.abs(i / (n - 1) * 2 - 1) ** 2); g.shape([f(2, 0, 1), f(l * 0.55, r * 0.15), f(l * 0.86, r * 0.14), f(l, 0), f(l * 0.86, -r * 0.14), f(l * 0.55, -r * 0.15)], { w: 2.4, f: 1.5, ...o }); });
}

// 사슬: 선을 따라 앞모습 고리와 옆모습 고리가 번갈아 걸린다.  r 고리 반지름
function chain(g, v, r, o = {}) {
    const span = resample(v, 60).reduce((sum, q, i, l) => (i ? sum + Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) : 0), 0);
    const n = Math.max(3, Math.round(span / (r * 1.55))) | 1; const list = resample(v, n);
    const at = (i) => { const a = list[Math.max(0, i - 1)]; const b = list[Math.min(n - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };
    for (let i = 1; i < n; i += 2) g.ellipse(...list[i], r * 1.15, r * 0.3, at(i), { w: 1.8, f: 1.5, ...o }, 8);
    for (let i = 0; i < n; i += 2) { g.ellipse(...list[i], r * 1.2, r * 0.78, at(i), { w: 2.4, f: 1.6, ...o }, 8); g.ellipse(...list[i], r * 0.66, r * 0.32, at(i), { w: 1.4, f: 0, ...o, d: 2 }, 8); }
}

// 머리 타래: 'x,y,반지름 …' 을 따라 굽이치다 끝이 뾰족해지는 머리카락 다발.  뿌리 쪽에는 윤곽을 긋지 않는다.
//   strands: 다발 안의 결   cross: 결이 다발 속에서 엇갈리는 정도   fine: 가는 결의 색
//   tip: 끝에서부터 가늘어지는 구간의 비율
function tress(g, v, { strands = 4, cross = 0.25, tip = 0.5, w = 3, f = 1.5, t = 0, fine = 0, seed = 3, d = 1, root = false } = {}) {
    const raw = tube(v, { cap: 'flat' }); const n = Math.max(6, Math.ceil(raw.length / 24)); const rnd = random(seed * 97 + 5);
    const b = tube(Array.from({ length: n + 1 }, (_, i) => { const s = raw.at(i / n); const k = (1 - i / n) / tip; return [s.x, s.y, Math.max(0.4, s.r * (k < 1 ? Math.pow(k, 0.8) : 1))]; }), { cap: ['flat', 'point'] });
    g.patch(b, { f, t, d, flat: false, soft: true }); g.contour(root ? b.outline.concat([b.outline[0]]) : b.shell('start'), { w, t, d });
    const m = Math.max(6, Math.ceil(b.length / 42));
    for (let i = 0; i < strands; i += 1) {
        const v0 = -0.78 + 1.56 * (i + 0.5) / strands; const turn = rnd() * 6.28; const t0 = 0.02 + 0.16 * rnd(); const t1 = 0.93 - 0.2 * rnd();
        g.line(Array.from({ length: m }, (_, j) => { const s = t0 + (t1 - t0) * j / (m - 1); return b.point(s, v0 * (1 - 0.25 * s) + cross * Math.sin(turn + s * 5) * (0.4 + s * 0.6)); }), i % 2 ? { w: 1.4, t: fine, d: 3 } : { w: 1.8, t, d: 2 });
    }
    return b;
}

// 보리 이삭: (x, y)가 밑동, angle(도) 쪽으로 자란다.  n 낟알 쌍   awn 까락 길이
function wheat(g, x, y, len, angle, { n = 6, awn = 0.7, w = 2.4, bend = 0.05, ...o } = {}) {
    const a = angle * Math.PI / 180; const f = frame([x, y], polar([x, y], 10, a)); const mid = (s) => bend * len * Math.sin(Math.PI * s * 0.5) ** 2;
    const grain = (s, side, k) => { const u = s * len; const v = mid(s) + side * len * 0.035; const lean = side * (0.5 - 0.2 * s); const l = len * 0.27 * k; const e = len * 0.062 * k; const c = Math.cos(lean); const q = Math.sin(lean); const at = (p, r, z) => f(u + p * c - r * q, v + p * q + r * c, z);
        g.line([at(l * 0.8, 0), at(l + len * awn * 0.4, side * len * 0.02), at(l + len * awn * (1.05 - 0.45 * s), side * len * -0.02)], { w: 1.5, d: 2, ...o });
        g.shape([at(0, 0, 1), at(l * 0.3, e), at(l * 0.68, e * 0.9), at(l, 0, 1), at(l * 0.68, -e * 0.9), at(l * 0.3, -e)], { w, f: 1.9, ...o }); };
    grain(0.9, 0, 0.95);
    for (let i = n - 1; i >= 0; i -= 1) { const s = 0.04 + 0.8 * i / (n - 1); const k = 0.82 + 0.3 * Math.sin(Math.PI * (0.25 + 0.6 * s)); grain(s + 0.05, -1, k); grain(s, 1, k); }
}

// 종려나무 가지: 줄기를 따라 좁은 잎이 두 줄로 난다.  size 가장 긴 잎
function palm(g, v, n, size, { w = 2, seed = 4, ...o } = {}) {
    const b = tube(v, { cap: ['round', 'point'] }); const rnd = random(seed);
    for (let i = n - 1; i >= 0; i -= 1) {
        const t = 0.2 + 0.78 * i / (n - 1); const l = size * (0.42 + 0.62 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.7 * t))) * (0.92 + 0.16 * rnd());
        [-1, 1].forEach((side) => { const s = b.at(Math.min(1, t + (side > 0 ? 0.012 : 0))); const lean = side * (0.98 - 0.62 * t); const c = Math.cos(lean); const q = Math.sin(lean); const dir = [s.tx * c - s.ty * q, s.ty * c + s.tx * q]; const f = frame([s.x, s.y], [s.x + dir[0], s.y + dir[1]]); const k = -side * l * 0.08;
            g.shape([f(0, 0, 1), f(l * 0.3, l * 0.05 + k), f(l * 0.65, l * 0.04 + k * 1.3), f(l, 0, 1), f(l * 0.65, -l * 0.045 + k * 1.3), f(l * 0.3, -l * 0.055 + k)], { w, f: 1.4, ...o }); });
    }
    g.tube(b, { w: w + 0.6, f: 1.6, ...o });
    return b;
}

module.exports = { pointed, wheat, palm, tress, chain, stand, STAND, FACE, face, PALM, hand, foot, join, hem, pleats, cuff, lattice, palmette };
