/*
 * 말과 켄타우로스 묶음(Peg · Cen · Sgr · Mon · Equ)의 공통 부품. 모든 치수는 말 머리 길이 u 의 비율이다.
 *   trunk({ x, y, u, rot, front })           몸통 틀. 원점이 기갑. at(앞으로, 아래로) 로 팔꿈치·엉덩이 자리를 찾는다
 *   leg('fore' | 'hind', [위, 무릎(비절), 구절, 굽 위], { u, front, hoof })  다리 윤곽(blend 재료)과 발굽
 *   fuse([덩어리…], { soften, sigma })        blend 한 윤곽을 붓선처럼 매끈하게 고른다
 *   horseHead(g, { x, y, s, rot, flip }, …)  옆얼굴. 원점이 정수리, +x 가 코끝. s 1 이면 머리 길이 204
 *   hair(g, 안쪽 길, 바깥 길, n, …)           긴 꼬리·갈기: 두 길 사이를 따라 흐르는 털 뭉치
 *   ribbon(g, 길, 반폭, { twist, phase })     꼬이며 날리는 띠. 끝은 제비꼬리
 */
const { tube, blend, mix, resample, random } = require('./lib');

const rad = Math.PI / 180;
const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

// [x, y, 반지름] 목록 사이를 매끄럽게 채운다(굵기가 계단지지 않게)
function rounded(list, m = 4) {
    const out = []; const n = list.length;
    for (let i = 0; i < n - 1; i += 1) {
        const [p, a, b, q] = [list[Math.max(0, i - 1)], list[i], list[i + 1], list[Math.min(n - 1, i + 2)]];
        for (let j = 0; j < m; j += 1) { const t = j / m; out.push([0, 1, 2].map((k) => { const s = 0.5; const m0 = (b[k] - p[k]) * s; const m1 = (q[k] - a[k]) * s; const d = b[k] - a[k]; return a[k] + t * (m0 + t * (3 * d - 2 * m0 - m1 + t * (m0 + m1 - 2 * d))); })); }
    }
    return out.concat([list[n - 1]]);
}

// 촘촘한 윤곽 → 고르게 다듬고, 많이 휜 곳에만 점을 남긴다
function glide(list, { sigma = 7, turn = 0.3, gap = 46, closed = true } = {}) {
    const step = 3; let total = 0;
    for (let i = 0; i < list.length - (closed ? 0 : 1); i += 1) { const a = list[i]; const b = list[(i + 1) % list.length]; total += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const n = Math.max(12, Math.round(total / step)); const raw = resample(list.map((q) => [q[0], q[1]]), n, closed); const reach = Math.ceil(sigma * 2.5 / step);
    const soft = raw.map((_, i) => {
        const room = closed ? reach : Math.min(reach, i, n - 1 - i); let x = 0; let y = 0; let sum = 0;
        for (let j = -room; j <= room; j += 1) { const k = Math.exp(-((j * step) ** 2) / (2 * sigma * sigma)); const q = raw[(i + j + n) % n]; x += q[0] * k; y += q[1] * k; sum += k; }
        return [x / sum, y / sum];
    });
    const out = [soft[0]]; let bend = 0; let run = 0;
    for (let i = 1; i < n - 1; i += 1) {
        const a = unit(soft[i - 1], soft[i]); const b = unit(soft[i], soft[i + 1]);
        bend += Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])); run += step;
        if ((bend > turn && run > 6) || run > gap) { out.push(soft[i]); bend = 0; run = 0; }
    }
    if (!closed) out.push(soft[n - 1]);
    return out;
}
const fuse = (list, { soften = 28, ...o } = {}) => glide(blend(list, { soften }).outline, o);

/*
 * 말의 몸통 틀(목·다리 없이). 원점이 기갑(어깨 위 가장 높은 곳), +x 가 앞, 단위는 머리 길이 u.
 */
const TRUNK = '0,0 -.26,.045 -.62,.115 -.98,.085 -1.28,.04 -1.55,.1 -1.76,.25 -1.86,.48 -1.82,.78 -1.6,.98 -1.28,.95 -1.02,.93 -.72,1.01 -.36,1.095 0,1.08 .3,.97 .5,.8 .565,.6 .5,.36 .3,.12';
function trunk({ x, y, u = 200, rot = 0, front = 1 }) {
    const c = Math.cos(rot * rad); const s = Math.sin(rot * rad);
    const at = (px, py, ...k) => { const X = px * u * front; const Y = py * u; return [x + X * c - Y * s, y + X * s + Y * c, ...k]; };
    return { front, u, outline: TRUNK.split(' ').map((q) => at(...q.split(',').map(Number))), at, line: (v) => v.split(' ').map((q) => at(...q.split(',').map(Number))) };
}

/*
 * 다리. front 1 은 오른쪽을 보는 말, -1 은 왼쪽. hoof 는 발굽이 도는 각(0 이면 땅을 디딘다).
 * 자리마다 [구간, 비율, 앞쪽 폭, 뒤쪽 폭]. 뒷다리의 첫 점은 허벅지 가운데(무릎 높이).
 */
const STATIONS = {
    fore: [[0, 0, 0.185, 0.175], [0, 0.3, 0.158, 0.135], [0, 0.6, 0.108, 0.094], [0, 0.85, 0.074, 0.066], [1, 0, 0.082, 0.062], [1, 0.14, 0.06, 0.06], [1, 0.34, 0.045, 0.05], [1, 0.74, 0.043, 0.049], [2, 0, 0.056, 0.07], [2, 0.5, 0.044, 0.046], [2, 1, 0.05, 0.046]],
    hind: [[0, 0, 0.36, 0.34], [0, 0.25, 0.255, 0.245], [0, 0.5, 0.158, 0.16], [0, 0.75, 0.092, 0.108], [0, 0.93, 0.07, 0.1], [1, 0, 0.074, 0.098], [1, 0.16, 0.062, 0.066], [1, 0.36, 0.051, 0.052], [1, 0.74, 0.048, 0.05], [2, 0, 0.06, 0.072], [2, 0.5, 0.047, 0.048], [2, 1, 0.052, 0.048]]
};
function leg(kind, joints, { u = 200, front = 1, hoof = 0, thin = 1 } = {}) {
    const list = STATIONS[kind].map(([seg, t, f, b]) => {
        const p = seg < 3 ? mix(joints[seg], joints[seg + 1], t) : joints[3];
        const d0 = unit(joints[seg], joints[seg + 1]); let d = d0;
        if (t === 0 && seg) { const e = unit(joints[seg - 1], joints[seg]); d = unit([0, 0], [d0[0] + e[0], d0[1] + e[1]]); }
        const k = (f - b) / 2 * u * thin; // 앞쪽으로 치우친 만큼 중심을 옮긴다
        return [p[0] + d[1] * front * k, p[1] - d[0] * front * k, (f + b) / 2 * u * thin];
    });
    const last = unit(joints[2], joints[3]); const tip = joints[3]; list.push([tip[0] + last[0] * u * 0.035, tip[1] + last[1] * u * 0.035, 0.04 * u * thin]);
    const body = tube(rounded(list), { cap: 'flat' });
    const c = Math.cos(hoof * rad); const s = Math.sin(hoof * rad); const [ox, oy] = joints[3];
    const h = (x, y, corner) => { const X = x * u * front; const Y = y * u; return [ox + X * c - Y * s, oy + X * s + Y * c, corner]; };
    // 구간 seg 의 비율 t 에서 앞쪽으로 v(u 의 비율)만큼 떨어진 자리
    const at = (seg, t, v) => { const p = mix(joints[seg], joints[seg + 1], t); const d = unit(joints[seg], joints[seg + 1]); return [p[0] + d[1] * front * v * u, p[1] - d[0] * front * v * u]; };
    return {
        outline: body.outline, body, joints, front, kind, u, at,
        hoof: [h(-0.062, 0.004, 1), h(-0.004, 0.002), h(0.054, -0.026, 1), h(0.09, 0.045), h(0.124, 0.112, 1), h(0.03, 0.124), h(-0.07, 0.116, 1), h(-0.082, 0.062)],
        ring: [h(-0.074, 0.054), h(0.012, 0.05), h(0.086, 0.03)]
    };
}
// 발굽과 다리의 잔선(굽 테, 근육, 무릎·비절, 힘줄)
function hooves(g, L, { far = false, f = 1.7, t = 1 } = {}) {
    const { at } = L; const hind = L.kind === 'hind';
    g.shape(L.hoof, { w: far ? 2.8 : 3.4, f: far ? 1 : f });
    g.line(L.ring, { w: 1.5, d: 3 });
    g.line([at(1, 0.24, -0.018), at(1, 0.55, -0.014), at(1, 0.86, -0.02)], { w: 1.8, t, d: far ? 3 : 2 });
    if (far) return;
    g.line(hind ? [at(0, 0.98, 0.05), at(1, 0.07, 0.012), at(1, 0.02, -0.04)] : [at(0, 0.93, 0.03), at(1, 0.02, 0.012), at(1, 0.1, 0.03)], { w: 2 });
    g.line(hind ? [at(0, 0.42, -0.05), at(0, 0.66, -0.045), at(0, 0.88, -0.05)] : [at(0, 0.34, 0.02), at(0, 0.58, 0.014), at(0, 0.82, 0.02)], { w: 2, t });
    g.line([at(1, 0.97, -0.03), at(2, 0.18, 0.004), at(2, 0.12, 0.034)], { w: 1.6, d: 3 });
}
// 몸통의 근육 선: 어깨뼈, 위팔, 넓적다리, 엉덩이, 갈비, 등에 난 짧은 털(coat)
function muscles(g, T, { ribs = true, shoulder = true, coat = '-1.6,.135 -1.42,.085 -1.24,.052 -1.02,.092 -.78,.115', t = 1 } = {}) {
    if (coat) g.fur(T.line(coat), { gap: 0.062 * T.u, len: [0.07 * T.u, 0.066 * T.u], side: T.front, lean: 0.36, t, d: 3 });
    if (shoulder) { g.line(T.line('.1,.2 .27,.36 .4,.58 .4,.72'), { w: 2.4 }); g.line(T.line('-.1,.34 -.17,.58 -.1,.82'), { w: 2.4 }); }
    g.line(T.line('-1.1,.22 -1,.46 -1.03,.7 -1.13,.88'), { w: 2.4 });
    g.line(T.line('-1.62,.3 -1.7,.52 -1.66,.74'), { w: 2, t });
    if (ribs) ['-.42,.44 -.37,.62 -.41,.82', '-.58,.44 -.53,.62 -.57,.82', '-.74,.46 -.69,.62 -.73,.8'].forEach((l) => g.line(T.line(l), { w: 1.5, t, d: 3 }));
}

/*
 * 옆얼굴. 원점이 정수리(귀 사이), +x 가 코끝, +y 가 턱.
 *   ear: 귀의 기울기(도, + 면 앞으로)   over(): 얼굴과 앞쪽 귀 사이에 그릴 것(정수리를 덮는 갈기, 뿔)
 */
function horseHead(g, at, { ear = 0, w = 4, f = 2, farEar = true, over } = {}) {
    const oneEar = (x, y, rot, s, o) => g.place(at, (h) => h.place({ x, y, s, rot }, (e) => {
        e.patch('-10,8 -14,-14 -12,-32 1,-56! 10,-38 12,-18 10,8', { f: 1.5, flat: false, soft: true, ...o });
        e.contour('-10,8 -14,-14 -12,-32 1,-56! 10,-38 12,-18 9,8', { w: 3.2 });
        e.line('1,-49 -4,-34 -3,-18 4,-2', { w: 1.8 });
    }));
    if (farEar) oneEar(27, -40, 8 + ear, 0.92, { f: 0.9 });
    g.place(at, (h) => {
        const front = '10,-41 34,-47 58,-46 80,-40 104,-33 130,-28 152,-26 170,-27 186,-24 198,-15 205,-3 204,9 197,17! 196,24 189,30 178,32 167,28 155,24 138,24 118,29 98,39 78,51 56,59 34,59 14,49 0,32 -6,14';
        h.patch(`-12,-6 -8,-30 ${front}`, { f, flat: false, soft: true });
        h.contour(front, { w });
        // 눈: 두꺼운 윗눈꺼풀이 큰 눈동자를 덮는다
        h.shape('54,-13! 62,-21 74,-24 85,-18 93,-6! 82,-4 67,-5', { w: 1.8, f: 0.3 });
        h.shape('65,-21! 74,-23.5 83,-19! 84,-11 79,-5 70,-5 64,-12', { w: 1.6, f: 2, d: 2 });
        h.ellipse(75, -13.5, 4.6, 3.4, 10, { w: 1.4, f: 0, d: 3 }, 8);
        h.line('51,-10 61,-21 74,-25 86,-19 96,-3', { w: 3.4, d: 1 });
        h.line('52,-24 63,-33 77,-34 90,-26', { w: 2 });
        // 콧구멍과 입
        h.shape('178,-15! 190,-15 197,-6 193,5 184,6! 190,-3 187,-10', { w: 2.2, f: 0.3 });
        h.line('174,-18 166,-7 170,7', { w: 1.8, t: 1 });
        h.line('197,17 185,17 173,14 161,7', { w: 2.4 });
        // 볼과 얼굴뼈
        h.line('74,8 75,22 83,34 95,42', { w: 2, t: 1 });
        h.line('98,2 118,1 144,4', { w: 1.7, t: 1 });
        h.line('184,31 176,25 165,24', { w: 1.6, d: 3 });
    });
    if (over) over(g);
    oneEar(8, -36, -10 + ear, 1, {});
}

/*
 * 긴 털: 두 길 a, b(뿌리 → 끝) 사이에 털 뭉치 n 개를 흐르게 한다.
 *   fat 뭉치의 굵기  wave 굽이  wild 길이의 들쭉날쭉  top: 'a' | 'b' 어느 쪽이 위로 오나
 */
function hair(g, a, b, n, { fat = 1.5, wave = 0.5, wild = 0.35, top = 'a', seed = 3, strands = 1, w = 3, f = 1.4, ...o } = {}) {
    const N = 60; const A = resample(a, N + 1); const B = resample(b, N + 1); const rnd = random(seed);
    const at = (u, s) => { const q = Math.min(N, Math.max(0, s * N)); const i = Math.min(N - 1, Math.floor(q)); return mix(mix(A[i], A[i + 1], q - i), mix(B[i], B[i + 1], q - i), u); };
    const all = Array.from({ length: n }, (_, i) => ({ u: (i + 0.5) / n, end: 1 - wild * (i % 2 ? 0.55 : 0.15) * (0.5 + rnd()), p: rnd() * 1.4 + i * 1.7, k: 0.8 + 0.5 * rnd() }));
    (top === 'a' ? all.reverse() : all).forEach(({ u, end, p, k }) => {
        const mid = (s) => at(u + wave / n * Math.sin(p + s * 4.6) * s, s * end);
        const S = [0, 0.14, 0.32, 0.52, 0.72, 0.88, 1]; const fatAt = [0.62, 0.95, 1, 0.86, 0.58, 0.28, 0];
        const left = []; const right = [];
        S.forEach((s, i) => {
            const c = mid(s); const d = unit(mid(Math.max(0, s - 0.03)), mid(Math.min(1, s + 0.03)));
            const p0 = at(0, s * end); const p1 = at(1, s * end); const r = Math.max(2.2, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / n / 2 * fat * fatAt[i] * k);
            if (i === S.length - 1) { left.push([c[0], c[1], 1]); return; }
            left.push([c[0] - d[1] * r, c[1] + d[0] * r]); right.unshift([c[0] + d[1] * r, c[1] - d[0] * r]);
        });
        left[0][2] = 1; right[right.length - 1][2] = 1;
        g.shape(left.concat(right), { w, f, ...o });
        for (let j = 0; j < strands; j += 1) g.line([0.08, 0.3, 0.55, 0.8].map((s) => mid(s)), { w: 1.6, t: o.t, d: 3 });
    });
}

/*
 * 갈기·앞머리·수염: 뿌리선 → 끝선으로 휘는 털 뭉치. lib 의 locks 와 달리 뿌리도 뾰족해 살갗 위에 바로 얹을 수 있다.
 *   bend 휨  wave 굽이  fat 굵기  wild 들쭉날쭉  top 'start' | 'end'  wisps 사이로 흩날리는 가는 올의 수
 */
function mane(g, root, tip, n, { bend = 0.1, wave = 0.12, fat = 1.5, wild = 0.6, top = 'start', seed = 9, strands = 1, wisps = 0, w = 3, f = 1.4, ...o } = {}) {
    const A = resample(root, 81); const B = resample(tip, 81); const rnd = random(seed);
    const pick = (list, u) => { const q = Math.max(0, Math.min(1, u)) * 80; const i = Math.min(79, Math.floor(q)); return mix(list[i], list[i + 1], q - i); };
    const make = (u, k) => ({ u, long: k * (1 - wild * 0.45 * rnd()), b: bend * (1 + wild * (rnd() - 0.5) * 1.6), v: wave * (1 + wild * (rnd() - 0.5) * 1.6) });
    const path = ({ u, long, b, v }) => {
        const p = pick(A, u); const q = mix(p, pick(B, u), long); const d = unit(p, q); const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const at = (s, k, corner) => { const y = L * (b * Math.sin(Math.PI * s) + v * Math.sin(2 * Math.PI * s)) + k; return [p[0] + d[0] * L * s - d[1] * y, p[1] + d[1] * L * s + d[0] * y, corner]; };
        at.d = d; return at;
    };
    for (let i = 0; i < wisps; i += 1) { const at = path(make((i + 0.2 + 0.6 * rnd()) / wisps, 1.12)); g.line([at(0.1, 0), at(0.35, 0), at(0.6, 0), at(0.82, 0), at(1, 0)], { w: 2, t: o.t }); }
    const all = Array.from({ length: n }, (_, i) => make((i + 0.5) / n, i % 2 ? 0.92 : 1));
    (top === 'start' ? all.reverse() : all).forEach((q) => {
        const at = path(q); const across = (list) => { const p = pick(list, q.u - 0.5 / n); const e = pick(list, q.u + 0.5 / n); return Math.abs((e[0] - p[0]) * -at.d[1] + (e[1] - p[1]) * at.d[0]) / 2 * fat; };
        const w0 = Math.max(2.5, across(A)); const w1 = Math.max(3, across(B)); const e = (s, k, corner) => at(s, k * (w0 + (w1 - w0) * s), corner);
        g.shape([e(-0.05, 0, 1), e(0.12, -0.62), e(0.33, -0.98), e(0.56, -0.78), e(0.79, -0.36), e(1, 0, 1), e(0.82, 0.26), e(0.58, 0.68), e(0.35, 0.98), e(0.12, 0.62)], { w, f, ...o });
        for (let i = 0; i < strands; i += 1) { const k = strands > 1 ? -0.4 + 0.8 * i / (strands - 1) : 0.08; g.line([e(0.1, k), e(0.36, k), e(0.62, k * 0.8), e(0.86, k * 0.3)], { w: 1.6, t: o.t, d: 3 }); }
    });
}

/*
 * 바람에 날리는 띠: 길을 따라가며 twist 번 뒤집힌다. 뒤집힌 면은 어둡게, 끝은 제비꼬리로 자른다.
 */
function ribbon(g, path, half, { twist = 1, phase = 0.25, w = 2.6, f = 1.2, t = 1, fork = true, taper = 0.35 } = {}) {
    const N = 72; const P = resample(path, N + 1); const wide = (i) => half * Math.cos((phase + twist * i / N) * Math.PI) * Math.min(1, taper + (1 - taper) * i / N * 3);
    const edge = (i, k) => { const d = unit(P[Math.max(0, i - 2)], P[Math.min(N, i + 2)]); const r = wide(i) * k; return [P[i][0] - d[1] * r, P[i][1] + d[0] * r]; };
    let from = 0;
    for (let i = 1; i <= N; i += 1) {
        if (i < N && Math.sign(wide(i)) === Math.sign(wide(from + 1))) continue;
        const list = []; for (let j = from; j < i; j += Math.max(2, Math.round((i - from) / 7))) list.push(j); list.push(i);
        const a = list.map((j) => edge(j, 1)); const b = list.map((j) => edge(j, -1)).reverse(); const back = wide(from + 1) < 0;
        [a, b].forEach((q) => { q[0][2] = 1; q[q.length - 1][2] = 1; });
        if (i === N && fork) { const d = unit(P[N - 3], P[N]); a.push([P[N][0] - d[0] * half * 1.1, P[N][1] - d[1] * half * 1.1, 1]); }
        g.shape(a.concat(b), { w, f: back ? f * 0.6 : f, t });
        from = i;
    }
}

module.exports = { ribbon, mane, rounded, trunk, leg, hooves, muscles, fuse, glide, horseHead, hair };
