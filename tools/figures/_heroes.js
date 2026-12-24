/*
 * 남자 인물 네 장(Her·Boo·Ind·Aqr)이 함께 쓰는 부품. 길이의 단위는 머리 높이 H(= 110·s).
 * parts.js 의 인형보다 근육의 굴곡과 손발·얼굴을 더 자세히 그린다.
 */
const { tube, blend, dense, resample, random, simplify, mix, ellipsePoints, frame, pts } = require('./lib');
const { put } = require('./parts');

const deg = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;

// 뼈 a→b 를 따라 누운 타원. t: 뼈 위의 자리(0~1)  v: 옆으로 비킨 거리(+ 가 진행 방향의 오른쪽)  rx, ry: 길이와 두께의 반
const lump = (a, b, t, v, rx, ry, tilt = 0) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const p = mix(a, b, t);
    return ellipsePoints(p[0] - (b[1] - a[1]) / l * v, p[1] + (b[0] - a[0]) / l * v, rx, ry, deg(a, b) + tilt, 14);
};
// 뼈 a→b 위의 선: [[t, v], ...] (v 는 H 단위)
const on = (a, b, H, list) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = -(b[1] - a[1]) / l; const ny = (b[0] - a[0]) / l;
    return list.map(([t, v]) => [a[0] + (b[0] - a[0]) * t + nx * v * H, a[1] + (b[1] - a[1]) * t + ny * v * H]);
};

// 손가락까지 살아 있게 크게 키워 합친 뒤 줄인다(blend 의 눈금이 4 까지만 커지므로)
function fuse(shapes, soften = 12, k = 2.4) {
    const big = shapes.map((v) => pts(v).map((q) => [q[0] * k, q[1] * k, q[2]]));
    return blend(big, { soften: soften * k }).outline.map((q) => [q[0] / k, q[1] / k, q[2]]);
}

/*
 * 몸에 붙는 팔다리: 덩어리를 합치되 뿌리 쪽(root 에서 next 쪽으로 reach 안)은 윤곽을 긋지 않는다.
 */
function limb(g, shapes, { root, next, reach = 0, soften = 10, w = 3.8, f = 1.8, t = 0, d = 1 }) {
    const outline = fuse(shapes, soften);
    g.patch(outline, { f, t, d, flat: false, soft: true });
    const line = dense(outline, true); const l = Math.hypot(next[0] - root[0], next[1] - root[1]) || 1;
    const u = [(next[0] - root[0]) / l, (next[1] - root[1]) / l];
    const near = line.map((q) => (q[0] - root[0]) * u[0] + (q[1] - root[1]) * u[1] < reach);
    const from = near.findIndex((v, i) => v && !near[(i + 1) % line.length]);
    const open = [];
    for (let i = 1; i < line.length; i += 1) { const j = (Math.max(0, from) + i) % line.length; if (from >= 0 && near[j]) break; open.push(line[j]); }
    g.contour(simplify(open, 0.6), { w, t, d });
    return outline;
}

// 팔의 덩어리. m: 근육(1 보통, 1.2 장사, 0.8 소년)  bend: 팔꿈치가 굽는 쪽(+1 이면 어깨→팔꿈치의 오른쪽으로 굽는다)
const bendOf = (S, E, W) => Math.sign((E[0] - S[0]) * (W[1] - E[1]) - (E[1] - S[1]) * (W[0] - E[0])) || 1;
function armShapes(S, E, W, H, { m = 1, bend } = {}) {
    const b = bend || bendOf(S, E, W);
    const r = (v) => v * H * m; const L = Math.hypot(E[0] - S[0], E[1] - S[1]); const K = Math.hypot(W[0] - E[0], W[1] - E[1]);
    return [
        tube([[...S, r(0.215)], [...mix(S, E, 0.5), r(0.175)], [...E, r(0.145)]]),
        lump(S, E, 0.1, 0, r(0.31), r(0.235)),                                   // 어깨 삼각근
        lump(S, E, 0.56, b * r(0.075), L * 0.27, r(0.15), b * 5),                 // 위팔 앞쪽
        lump(S, E, 0.5, -b * r(0.06), L * 0.31, r(0.145), -b * 4),                // 위팔 뒤쪽
        tube([[...E, r(0.142)], [...mix(E, W, 0.3), r(0.155)], [...mix(E, W, 0.72), r(0.112)], [...W, r(0.092)]], { cap: ['round', 'flat'] }),
        lump(E, W, 0.24, b * r(0.045), K * 0.27, r(0.13), b * 4),                 // 아래팔 안쪽
        lump(E, W, 0.27, -b * r(0.05), K * 0.29, r(0.125), -b * 4),               // 아래팔 바깥쪽
        ellipsePoints(E[0], E[1], r(0.15), r(0.15))
    ];
}
// 팔의 근육 선: 어깨 V, 위팔 갈림, 아래팔 힘줄
function armLines(g, S, E, W, H, { m = 1, bend, delt = true, f = 1 } = {}) {
    const b = bend || bendOf(S, E, W); const k = H * m; const a = (list, o) => g.line(on(S, E, k, list), { w: 2, ...o }); const c = (list, o) => g.line(on(E, W, k, list), { w: 1.9, ...o });
    if (delt) { a([[0.06, -b * 0.2], [0.24, -b * 0.13], [0.42, -b * 0.01]]); a([[0.12, b * 0.19], [0.28, b * 0.1], [0.42, b * 0.01]]); }
    a([[0.46, -b * 0.02], [0.68, -b * 0.01], [0.92, b * 0.04]], { t: 1 });
    c([[0, b * 0.09], [0.06, b * 0.02], [0.05, -b * 0.03]], { w: 1.7 });
    c([[0.1, -b * 0.02], [0.36, -b * 0.04], [0.68, -b * 0.03]], { t: 1 });
    if (f > 1) c([[0.16, b * 0.08], [0.42, b * 0.04], [0.7, b * 0.02]], { t: 1, w: 1.4, d: 3 });
}

// 다리의 덩어리. front: 엉덩이→무릎으로 볼 때 허벅지 앞쪽이 오른쪽이면 1, 왼쪽이면 -1
function legShapes(P, K, A, H, { m = 1, front = -1 } = {}) {
    const r = (v) => v * H * m; const L = Math.hypot(K[0] - P[0], K[1] - P[1]); const M = Math.hypot(A[0] - K[0], A[1] - K[1]);
    return [
        tube([[...P, r(0.36)], [...mix(P, K, 0.45), r(0.29)], [...mix(P, K, 0.82), r(0.2)], [...K, r(0.18)]]),
        lump(P, K, 0.46, front * r(0.085), L * 0.36, r(0.235), front * 3),
        lump(P, K, 0.4, -front * r(0.1), L * 0.34, r(0.21), -front * 4),
        lump(P, K, 0.985, front * r(0.03), r(0.21), r(0.185)),
        tube([[...K, r(0.17)], [...mix(K, A, 0.3), r(0.17)], [...mix(K, A, 0.72), r(0.115)], [...A, r(0.092)]], { cap: ['round', 'flat'] }),
        lump(K, A, 0.31, -front * r(0.085), M * 0.25, r(0.15), -front * 4),
        lump(K, A, 0.4, front * r(0.03), M * 0.32, r(0.115), front * 2)
    ];
}
// 다리의 근육 선: 허벅지 갈림, 무릎뼈, 정강이, 종아리.  from: 허벅지 선이 시작되는 자리(치마에 가리는 만큼)
function legLines(g, P, K, A, H, { m = 1, front = -1, from = 0.3, calf = true, shin = 0.84 } = {}) {
    const k = H * m; const q = front; const a = (list, o) => g.line(on(P, K, k, list), { w: 2, ...o }); const c = (list, o) => g.line(on(K, A, k, list), { w: 1.9, ...o });
    a([[from, q * 0.1], [(from + 0.86) / 2, q * 0.1], [0.86, q * 0.06]], { t: 1 });
    a([[0.7, -q * 0.05], [0.82, -q * 0.1], [0.92, -q * 0.06]]);
    a([[0.9, q * 0.13], [0.93, q * 0.02], [1.0, -q * 0.03]]); c([[0.0, -q * 0.04], [0.07, q * 0.0], [0.09, q * 0.12]]);
    c([[0.16, q * 0.05], [0.13 + shin * 0.38, q * 0.055], [shin, q * 0.055 - q * 0.045 * shin / 0.84]], { t: 1 });
    if (calf) c([[0.14, -q * 0.1], [0.34, -q * 0.03], [0.52, -q * 0.09]]);
}

/*
 * 앞을 보는 몸통. N 목 아래 오목한 곳, P 골반 가운데, SL·SR 화면 왼쪽·오른쪽 어깨 관절, head 목이 닿는 머리 자리
 */
function torsoShapes({ N, P, SL, SR, head, H, m = 1, waist = 1, neck = 1 }) {
    const at = (t, v = 0) => on(N, P, H, [[t, v]])[0]; const L = Math.hypot(P[0] - N[0], P[1] - N[1]); const r = (v) => v * H * m;
    const list = [
        lump(N, P, 0.36, 0, L * 0.38, r(0.74)),                                              // 가슴통
        tube([[...at(0.3), r(0.62)], [...at(0.72), r(0.54) * waist], [...at(1), r(0.56)]]),   // 허리
        lump(N, P, 0.98, 0, r(0.4), r(0.63)),                                                // 골반
        tube([[...SL, r(0.25)], [...at(0.04), r(0.27)], [...SR, r(0.25)]]),                  // 어깨
        tube([[...mix(SL, N, 0.12), r(0.2)], [...mix(mix(SL, N, 0.5), at(0.7), 0.42), r(0.3)], [...at(0.72, 0.2 * m), r(0.28) * waist]]), // 넓은등근
        tube([[...mix(SR, N, 0.12), r(0.2)], [...mix(mix(SR, N, 0.5), at(0.7), 0.42), r(0.3)], [...at(0.72, -0.2 * m), r(0.28) * waist]])
    ];
    if (head) {
        const c = at(0.04);
        list.push(tube([[...head, H * 0.19 * neck], [...mix(head, c, 0.55), H * 0.19 * neck], [...c, H * 0.27 * neck]], { cap: 'flat' }));
        [SL, SR].forEach((S) => list.push(tube([[...mix(head, c, 0.42), H * 0.1], [...mix(mix(head, c, 0.75), S, 0.42), r(0.12)], [...mix(c, S, 0.82), r(0.17)]])));
    }
    return list;
}

// 손목이 원점, +x 가 손끝. 막대는 (30, 0)을 위아래로 지난다.
const GRIP = '-9,-10 3,-13 12,-20 22,-27 34,-27 42,-21! 47,-19 50,-13 48,-9! 52,-6 53,0 49,3! 52,7 51,13 46,15! 47,20 42,25 30,25 16,20 4,13 -9,10';
// 막대를 쥔 손가락 네 개와 엄지. at 은 손목 { x, y, s, rot, flip }
function fingers(g, at, o = {}) {
    g.place(at, (h) => {
        [[17, 44, -14.5], [15, 50, -4], [15, 50, 6.5], [18, 45, 16.5]].forEach(([a, b, y]) => h.shape([[a, y], [a + 3, y - 4.6], [b - 9, y - 5.4], [b - 1, y - 3.6], [b + 1, y], [b - 1, y + 3.6], [b - 9, y + 5.4], [a + 3, y + 4.6]], { w: 1.9, f: 1.7, d: 2, ...o }));
        h.shape('2,-9 9,-18 20,-26 33,-28 41,-24 39,-18 28,-17 19,-11 10,-3', { w: 2.1, f: 1.9, d: 2, ...o });
    });
}
// 펴 든 손: 손가락을 가볍게 벌렸다. 손목 이음매는 팔찌로 덮는다.
const REACH = '-9,-10! 4,-14 14,-21 22,-29 32,-39 41,-46 47,-46 49,-41 44,-34 37,-26 34,-19! 44,-18 58,-22 73,-26 78,-24 77,-19 70,-15 58,-12 46,-9! 60,-10 79,-12 87,-9 86,-4 78,-2 60,-1 47,0! 60,1 77,3 84,7 82,11 74,11 58,9 44,10! 54,13 67,17 72,21 69,25 61,23 50,20 38,19 24,20 10,15 -9,10!';
// 축 N→P 의 비율 t 자리에서 옆으로 나가 몸 윤곽과 만나는 점들.  side: 1 화면 왼쪽 -1 오른쪽   pad: 바깥으로 띄우는 거리
function flank(outline, N, P, t0, t1, side, n = 5, pad = 2) {
    const line = dense(outline, true); const l = Math.hypot(P[0] - N[0], P[1] - N[1]); const u = [(P[0] - N[0]) / l, (P[1] - N[1]) / l]; const v = [-u[1] * side, u[0] * side];
    return Array.from({ length: n }, (_, i) => {
        const t = t0 + (t1 - t0) * i / (n - 1); const c = mix(N, P, t); let best = 1e9;
        for (let j = 0; j < line.length - 1; j += 1) {
            const a = line[j]; const b = line[j + 1]; const p = (a[0] - c[0]) * u[0] + (a[1] - c[1]) * u[1]; const q = (b[0] - c[0]) * u[0] + (b[1] - c[1]) * u[1];
            if ((p > 0) === (q > 0)) continue;
            const e = mix(a, b, p / (p - q)); const s = (e[0] - c[0]) * v[0] + (e[1] - c[1]) * v[1]; if (s > 0 && s < best) best = s;
        }
        return [c[0] + v[0] * (best + pad), c[1] + v[1] * (best + pad)];
    });
}
// 발. 발목이 원점, 발끝이 +x.  SOLE 디딘 발, TOE 뒤꿈치를 든 발
const SOLE = '-10,-12 -12,4 -19,16 -24,27 -20,35! 0,36 16,33 30,33 46,37 64,38 76,36! 79,31 73,26 58,21 40,14 24,5 13,-4 10,-12';
const TOE = '-10,-12 -18,-4 -27,4 -27,13 -18,18 -4,22 10,34 22,48 36,57! 58,58 74,57! 78,52 73,47 60,44 47,37 34,21 20,3 10,-12';
// 복사뼈와 발가락
function footLines(g, at, { toe = false } = {}) {
    g.place(at, (h) => { h.line('-4,3 1,-2 6,4', { w: 1.8 }); (toe ? ['58,46 55,51 57,57', '66,47 63,52 65,57'] : ['60,23 56,29 59,37', '68,26 64,31 67,37']).forEach((l) => h.line(l, { w: 1.6 })); });
}

/*
 * 옆얼굴의 바탕선. head() 와 같은 자리(원점은 귀, 정수리 -58, 턱끝 52)에 오른쪽을 본다.
 */
const FACE = {
    man: '-46,-20 -30,-44 0,-54 22,-49 33,-38 37,-27 38.5,-19 42,-9 47,1 51,8 51.5,11.5 48,14.5 42.5,15.5! 43,19 47,22.5 46,25 42,26! 46,29 45,32 41,34.5 42.5,39 42.5,44 38,49.5 29,51 14,46 0,38 -9,29 -13,16 -30,20 -44,4',
    boy: '-46,-20 -30,-44 0,-54 22,-49 33,-39 37,-28 37.5,-19 40,-10 44,-1 48.5,6 48.5,9.5 45,12.5 40.5,13.5! 41.5,17 46,20.5 45,23.5 40.5,24.5! 44.5,27.5 43.5,31 39,33 40.5,37 40,42.5 35,48 26,49 12,44 0,36 -9,27 -13,16 -30,20 -44,4',
    hunter: '-46,-20 -30,-44 0,-54 20,-49 31,-40 36,-29 38,-20 45,-11 51,-2 54,7 52.5,11.5 48,14 43,15.5! 43.5,19 48,22.5 47,25.5 42.5,26.5! 46.5,30 45.5,33 41.5,35.5 43,40 43,45 38,50 28,51 13,46 0,38 -9,29 -13,16 -30,20 -44,4'
};
function face(h, kind, { ear = true, mouth = true, gaze = 0, w = 3.3 } = {}) {
    const young = kind === 'boy';
    h.shape(FACE[kind], { w, f: 2 });
    h.line(young ? '17,-19 25,-24.5 34.5,-22.5' : '15,-19 25,-25.5 36,-22.5', { w: young ? 2.3 : 2.9 });
    h.shape('16,-9! 22.5,-14.5 30,-14.8 35.5,-10! 33,-5.5 26,-4.2 20,-6', { w: 1.5, f: 0.4, d: 2 });
    h.ellipse(30.3, -9.7 + gaze, 2.9, 3.9, 0, { w: 1.5, f: 1.7, d: 2 }, 8);
    h.line('15,-8.4 22.5,-14.8 30,-15.2 36.5,-9.8', { w: 2.7 });
    h.line(young ? '40.8,12.8 36.8,11.6 36.2,7.4 39,4.6' : '43,14.4 38.8,13 38,8.5 41,5.6', { w: 1.7 });
    if (mouth) h.line(young ? '40.5,24.2 35,24.8 30.5,22.8' : '42.3,25.6 36.5,26.2 31.5,24.4', { w: 2.1 });
    if (ear) { h.shape('-1,-9 -7,-14 -14,-11 -16,-2 -13,7 -8,14 -3,13 -3,6 1,-1', { w: 2.1, f: 1.5, d: 2 }); h.line('-4,-6 -9,-9 -12,-3 -9,4 -5,6', { w: 1.4, d: 3 }); }
}

// 곱슬머리: 오목한 점들을 이어 부푼 테두리를 만들고 칸마다 소용돌이를 넣는다.  side: 부푸는 쪽(진행 방향의 오른쪽 1)  close: 안쪽을 닫는 점들
function curly(g, v, { bulge = 0.42, side = 1, close = '', spiral = true, sw = 1.6, sd = 2, ...o } = {}) {
    const p = pts(v); const out = []; const rings = [];
    for (let i = 0; i < p.length - 1; i += 1) {
        const f = frame(p[i], p[i + 1]); const L = f.length_; const u = f(0, 0);
        out.push([p[i][0], p[i][1], 1], f(L * 0.22, side * L * bulge * 0.8), f(L * 0.55, side * L * bulge), f(L * 0.88, side * L * bulge * 0.55));
        const c = f(L * 0.52, side * L * bulge * 0.28);
        rings.push(Array.from({ length: 8 }, (_, k) => { const a = (-0.1 + k / 7 * 1.35) * Math.PI; const q = L * 0.3 * (1 - 0.72 * k / 7); const x = f(Math.cos(a) * q, side * Math.sin(a) * q); return [c[0] + x[0] - u[0], c[1] + x[1] - u[1]]; }));
    }
    out.push([p[p.length - 1][0], p[p.length - 1][1], 1]);
    g.shape(out.concat(close ? pts(close) : []), { w: 3.2, f: 1.5, ...o });
    if (spiral) rings.forEach((q) => g.line(q, { w: sw, d: sd, t: o.t }));
}

/*
 * 위 선(top)에서 아랫단(hem)까지 n 폭으로 떨어지는 옷자락. 둘 다 왼쪽→오른쪽으로 준다.
 *   depth: 아랫단 물결의 깊이   bow: 주름이 휘는 정도   gather: 1 보다 크면 주름이 위 선의 왼쪽으로, 작으면 오른쪽으로 모인다   fine: 주름 사이의 잔선
 */
function drape(g, top, hem, n, { depth = 10, bow = 0, gather = 1, fine = true, lines = 2, seed = 3, lt, t = 1, ...o } = {}) {
    const rnd = random(seed); const cut = [0]; for (let i = 1; i < n; i += 1) cut.push((i + (rnd() - 0.5) * 0.5) / n); cut.push(1);
    const A = resample(top, 61); const B = resample(hem, 61);
    const pick = (list, u) => { const q = Math.max(0, Math.min(1, u)) * 60; const i = Math.min(59, Math.floor(q)); return mix(list[i], list[i + 1], q - i); };
    const down = (u) => { const a = pick(A, u); const b = pick(B, u); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const low = []; const plus = (p, e, k) => [p[0] + e[0] * k, p[1] + e[1] * k];
    cut.forEach((u, i) => {
        const p = plus(pick(B, u), down(u), i && i < n ? -depth * (0.3 + 0.4 * rnd()) : 0); low.push([p[0], p[1], 1]);
        if (i < n) { const w = cut[i + 1] - u; low.push(plus(pick(B, u + w * 0.3), down(u), depth * 0.5), plus(pick(B, u + w * 0.68), down(u), depth * (0.55 + 0.35 * rnd()))); }
    });
    const upper = Array.from({ length: 7 }, (_, i) => pick(A, i / 6)); upper[0] = [...upper[0], 1]; upper[6] = [...upper[6], 1];
    const edge = (u) => { const f = frame(pick(A, u), pick(B, u)); return [0.33, 0.66].map((s) => f(f.length_ * s, bow * f.length_ * Math.sin(Math.PI * s))); };
    g.shape(upper.concat(edge(1), low.slice().reverse(), edge(0).reverse()), { w: 3.4, f: 1.5, t, ...o });
    const fold = (u, s0, s1, style) => { const f = frame(pick(A, gather > 1 ? u ** gather : 1 - (1 - u) ** (1 / gather)), pick(B, u)); g.line([0, 0.35, 0.7, 1].map((k) => { const s = s0 + (s1 - s0) * k; return f(f.length_ * s, bow * f.length_ * Math.sin(Math.PI * s)); }), { t: lt === undefined ? t : lt, ...style }); };
    cut.slice(1, -1).forEach((u, i) => fold(u, i % 2 ? 0.04 + 0.2 * rnd() : 0.02, 0.95, { w: lines, d: 2 }));
    if (fine) cut.slice(0, -1).forEach((u, i) => { if (i % 2 === 0) fold(u + (cut[i + 1] - u) * 0.5, 0.3 + 0.2 * rnd(), 0.9, { w: 1.4, d: 3 }); });
}

// 천 위의 자리: 위 선 A 와 아랫단 B 사이 (u 왼쪽→오른쪽, t 위→아래, 1 을 넘으면 아랫단 밑)
function lay(A, B) {
    const a = resample(A, 41); const b = resample(B, 41);
    const pick = (v, u) => { const q = Math.max(0, Math.min(1, u)) * 40; const i = Math.min(39, Math.floor(q)); return mix(v[i], v[i + 1], q - i); };
    const f = (u, t, k) => { const p = mix(pick(a, u), pick(b, u), t); return [p[0], p[1], k]; };
    f.row = (t, n = 7, u0 = 0, u1 = 1) => Array.from({ length: n }, (_, i) => f(u0 + (u1 - u0) * i / (n - 1), t)); // 아랫단과 나란한 선
    return f;
}

// 소용돌이: 가운데 c 둘레를 반지름 R→r 로 감아 드는 점들. a0 시작 각도(도), turns 바퀴 수(음수면 반시계)
const spiral = (c, R, r, a0, turns, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + 360 * turns * i / n) * Math.PI / 180; const q = R + (r - R) * i / n; return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)]; });

// 깃털 한 장: 깃대 a→b, 가장자리에 벤 자국, 짙은 끝
function feather(g, a, b, { wide = 11, bend = 0.1, t = 1, w = 2.4, f = 1.1, tip = 0.24, d = 1, barb = true } = {}) {
    const q = frame(a, b); const L = q.length_; const at = (s, v, k) => q(L * s, bend * L * Math.sin(Math.PI * s * 0.9) + v * wide, k);
    g.shape([at(0.1, -0.12, 1), at(0.2, -0.62), at(0.45, -0.95), at(0.62, -1, 1), at(0.655, -0.72, 1), at(0.7, -1), at(0.88, -0.8), at(1, 0, 1), at(0.9, 0.72), at(0.7, 0.95), at(0.52, 0.98, 1), at(0.485, 0.68, 1), at(0.44, 0.92), at(0.22, 0.6), at(0.1, 0.12, 1)], { w, t, f, d });
    g.line([at(-0.02, 0), at(0.3, 0), at(0.65, 0), at(0.97, 0)], { w: 2, t, d: 2 });
    if (barb) g.barbs([at(0.22, 0), at(0.5, 0), at(0.8, 0)], Math.round(L / 8), [0, wide * 0.66, wide * 0.6], { t });
    if (tip) g.shape([at(1 - tip, -0.93), at(0.9, -0.74), at(1, 0, 1), at(0.9, 0.7), at(1 - tip, 0.94), at(1 - tip + 0.03, 0)], { w: 1.6, t, f: 0.3, d: 2 });
}

module.exports = { FACE, face, curly, drape, lay, spiral, feather, flank, fuse, limb, lump, on, armShapes, armLines, legShapes, legLines, torsoShapes, deg, GRIP, fingers, REACH, SOLE, TOE, footLines, put };
