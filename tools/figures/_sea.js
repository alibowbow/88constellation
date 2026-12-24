// 바다 동물 묶음(Cet·Del·Dor·Vol·PsA·Psc)의 공통 부품: 휘는 자리표, 지느러미, 비늘 줄, 눈, 물결, 물방울, 끈.
const { pts, resample, mix, random } = require('./lib');

const pick = (list, u) => { const q = Math.max(0, Math.min(1, u)) * (list.length - 1); const i = Math.min(list.length - 2, Math.floor(q)); return mix(list[i], list[i + 1], q - i); };

/*
 * 등뼈를 따라 휘는 자리표. 곧은 옆모습(s 주둥이에서 뒤로, n 등 쪽으로)을 그리면 등뼈대로 휜 자리를 돌려준다.
 *   const f = rail('주둥이 → 꼬리 점들', { up: 등이 있는 쪽 1|-1, k: 배율 });  f(s, n) 한 점   f.map('s,n s,n! ...') 여러 점
 */
function rail(spine, { up = 1, k = 1 } = {}) {
    const N = 240; const line = resample(spine, N + 1); let total = 0;
    for (let i = 1; i <= N; i += 1) total += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    const f = (s0, n0, corner) => {
        const s = s0 * k; const n = n0 * k * up;
        const q = Math.max(0, Math.min(1, s / total)) * N; const i = Math.min(N - 1, Math.floor(q)); const p = mix(line[i], line[i + 1], q - i);
        const a = line[Math.max(0, i - 5)]; const b = line[Math.min(N, i + 6)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const tx = (b[0] - a[0]) / l; const ty = (b[1] - a[1]) / l;
        const over = s < 0 ? s : s > total ? s - total : 0;
        const out = [p[0] + tx * over + ty * n, p[1] + ty * over - tx * n]; if (corner) out.push(1); return out;
    };
    f.map = (v) => pts(v).map((q) => f(q[0], q[1], q[2])); f.length_ = total / k; f.up = up; f.k = k;
    return f;
}

// 등선과 배선 사이의 자리표: at(u 머리 0 → 꼬리 1, v 등 0 → 배 1)
function skin(back, belly) {
    const A = resample(back, 121); const B = resample(belly, 121);
    return (u, v, corner) => { const p = mix(pick(A, u), pick(B, u), v); return corner ? [p[0], p[1], 1] : p; };
}

/*
 * 지느러미: 뿌리선(root)에서 끝선(tip)으로 살 n 개가 뻗고 그 사이를 막이 잇는다.
 *   notch 살 사이가 파인 깊이   bend 살이 휘는 정도(수 또는 s 의 함수)   rays 살을 그릴지   t 윤곽 색   rt 살 색   fork 살 끝이 갈라지는 폭
 */
function fin(g, root, tip, n, { notch = 0.08, bend = 0, w = 3.4, f = 1.1, t = 0, rt = 1, ray = 1.8, d = 1, from = 0.05, to = 0.96, fork = 0, rays = true, rd = 2 } = {}) {
    const R = resample(root, 81); const T = resample(tip, 81);
    const at = (s, r, c) => { const a = pick(R, s); const b = pick(T, s); const p = mix(a, b, r); const k = (typeof bend === 'function' ? bend(s) : bend) * Math.sin(Math.PI * Math.min(1, r)); const q = [p[0] - (b[1] - a[1]) * k, p[1] + (b[0] - a[0]) * k]; if (c) q.push(1); return q; };
    const edge = [];
    for (let i = 0; i <= n; i += 1) { edge.push(at(i / n, 1, notch > 0 || i === 0 || i === n)); if (i < n && notch > 0) edge.push(at((i + 0.5) / n, 1 - notch)); }
    g.shape([at(0, 0, 1), at(0, 0.3), at(0, 0.65), ...edge, at(1, 0.65), at(1, 0.3), at(1, 0, 1), at(0.8, 0), at(0.6, 0), at(0.4, 0), at(0.2, 0)], { w, f, t, d });
    if (rays) for (let i = 1; i < n; i += 1) {
        const s = i / n; g.line([at(s, from), at(s, 0.35), at(s, 0.68), at(s, to)], { w: ray, t: rt, d: rd });
        if (fork) [-1, 1].forEach((k) => g.line([at(s, 0.5), at(s + k * fork / n * 0.5, 0.76), at(s + k * fork / n, 0.95)], { w: ray * 0.75, t: rt, d: 3 }));
    }
    return at;
}

/*
 * 비늘 줄: at(u, v) 자리표 위에 엇갈린 반달을 줄마다 한 선으로 긋는다. 비늘 끝은 꼬리(u 큰 쪽)를 향한다.
 *   u [시작, 끝]  v [등 쪽, 배 쪽]  rows 줄 수  cols 줄마다 비늘 수  round 가장자리로 갈수록 좁아지는 정도  soft 이보다 배 쪽은 여리게
 */
function scales(g, at, { u = [0.2, 0.9], v = [0.06, 0.94], rows = 16, cols = 8, round = 0.5, w = 1.8, t = 1, d = 2, soft = 1, trim } = {}) {
    const step = (u[1] - u[0]) / rows; const across = (k) => { const x = k / cols * 2 - 1; const y = x * (1 - round) + Math.sin(x * Math.PI / 2) * round; return v[0] + (v[1] - v[0]) * (y + 1) / 2; };
    for (let i = 0; i < rows; i += 1) {
        const u0 = u[0] + step * i; const odd = i % 2 ? 0.5 : 0; let run = []; let pale = false;
        const flush = () => { if (run.length > 2) g.line(run, { w: pale ? w * 0.8 : w, t, d: pale ? 3 : d }); run = []; };
        for (let j = 0; j < cols; j += 1) {
            const a = j + odd; const b = a + 1; if (b > cols + 0.01) break;
            const m = across(a + 0.5); const mid = at(u0 + step * 1.02, m);
            if (trim && trim(mid, u0, m)) { flush(); continue; }
            if ((m > soft) !== pale) { flush(); pale = m > soft; }
            if (!run.length) run.push(at(u0, across(a), 1));
            run.push(at(u0 + step * 0.72, across(a + 0.17)), mid, at(u0 + step * 0.72, across(b - 0.17)), at(u0, across(b), 1));
        }
        flush();
    }
}

// 물고기 눈: 테, 눈동자, 빛점.  look 눈동자가 쏠리는 쪽
function eye(g, x, y, r, { t = 0, f = 1.9, look = [0, 0], w = 3 } = {}) {
    g.circle(x, y, r, { w, f, t }, 12);
    g.circle(x + look[0] * r, y + look[1] * r, r * 0.56, { w: Math.max(1.8, w * 0.7), f: 0.25, t: 1, d: 2 }, 10);
    g.circle(x + look[0] * r - r * 0.18, y + look[1] * r - r * 0.2, r * 0.07, { w: Math.max(2, r * 0.17), f: 2, t: 0, d: 2 }, 6);
}

// 물방울: 뾰족한 끝이 angle(도, 0 오른쪽 90 아래)을 향한다
function drop(g, x, y, r, angle = -90, o = {}) {
    const a = angle * Math.PI / 180; const c = Math.cos(a); const s = Math.sin(a); const p = (u, v, k) => { const q = [x + (c * u - s * v) * r, y + (s * u + c * v) * r]; if (k) q.push(1); return q; };
    g.shape([p(2.1, 0, 1), p(0.7, 0.72), p(-0.4, 0.95), p(-1, 0), p(-0.4, -0.95), p(0.7, -0.72)], { w: 2, t: 1, f: 1.2, d: 1, ...o });
}

/*
 * 비단 끈: 길을 따라 뒤집히며 흐르는 띠. 앞면과 뒷면의 밝기가 다르다.
 *   flips 뒤집히는 자리(길이 비율) 목록   wide 폭의 절반   ends [시작, 끝] 양끝의 폭 비율   split 제비 꼬리처럼 갈라진 끝
 */
function ribbon(g, path, { flips = [0.33, 0.66], wide = 9, w = 2.8, t = 1, f = [1.5, 0.7], ends = [1, 1], split = false, line = true } = {}) {
    const P = resample(path, 161); const cuts = [0, ...flips, 1]; let sign = 1;
    const at = (u, v, c) => { const i = Math.max(1, Math.min(159, Math.round(u * 160))); const p = pick(P, u); const a = P[i - 1]; const b = P[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const q = [p[0] - (b[1] - a[1]) / l * v, p[1] + (b[0] - a[0]) / l * v]; if (c) q.push(1); return q; };
    for (let k = 0; k + 1 < cuts.length; k += 1) {
        const a = cuts[k]; const b = cuts[k + 1]; const m = Math.max(4, Math.round((b - a) * 26)); const s = sign;
        const width = (x) => { const y = Math.pow(Math.sin(Math.PI * x), 0.7); const e = x < 0.5 ? (k ? 0 : ends[0]) : (k < cuts.length - 2 ? 0 : ends[1]); return wide * (e + (1 - e) * y); };
        const edge = (side) => Array.from({ length: m + 1 }, (_, i) => at(a + (b - a) * i / m, side * s * width(i / m), i === 0 || i === m));
        const last = split && k === cuts.length - 2 ? [at(b - 0.075, 0, 1)] : [];
        g.shape(edge(1).concat(last, edge(-1).reverse()), { w, t, f: f[k % 2] });
        if (line && k % 2 === 0) g.line(Array.from({ length: m + 1 }, (_, i) => { const x = 0.12 + 0.76 * i / m; return at(a + (b - a) * x, s * width(x) * 0.3); }), { w: 1.4, t, d: 3 });
        sign = -sign;
    }
    return at;
}

/*
 * 흐르는 물: 왼쪽 가장자리와 오른쪽 가장자리(같은 방향) 사이를 굽이치는 가닥 n 개가 채운다.
 *   sway 굽이의 폭   turns 굽이 수   cut [시작, 끝] 가닥의 양끝을 들쭉날쭉하게 자르는 정도   body 물빛 면
 */
function stream(g, left, right, n, { sway = 8, turns = 2, cut = [0.2, 0.05], seed = 3, w = 3, body = 0.7, points = 11 } = {}) {
    const A = resample(left, 101); const B = resample(right, 101); const rnd = random(seed);
    const at = (t, u) => { const a = pick(A, t); const b = pick(B, t); const p = mix(a, b, u); const q = pick(A, Math.min(1, t + 0.02)); const o = pick(A, Math.max(0, t - 0.02)); const l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; const k = sway * Math.min(1, Math.hypot(b[0] - a[0], b[1] - a[1]) / 40) * Math.sin(Math.PI * 2 * (turns * t + u * 0.4)); return [p[0] - (q[1] - o[1]) / l * k, p[1] + (q[0] - o[0]) / l * k]; };
    if (body) { // 물빛은 아래로 갈수록 차오른다
        const row = (k) => Array.from({ length: 8 }, (_, i) => { const q = at(0.34 + 0.63 * i / 7, 0.5 + 0.47 * k * Math.min(1, i / 3)); if (!i) q.push(1); return q; });
        g.patch(row(-1).concat(row(1).slice(1).reverse()), { t: 1, f: body, flat: false, soft: true });
    }
    for (let i = 0; i < n; i += 1) {
        const u = i / (n - 1); const side = i === 0 || i === n - 1; const t0 = cut[0] * (side ? 0.45 : rnd()); const t1 = 1 - cut[1] * rnd();
        g.line(Array.from({ length: points }, (_, j) => at(t0 + (t1 - t0) * j / (points - 1), u)), { w: side ? w : i % 2 ? w * 0.6 : w * 0.8, t: 1, d: side || i % 2 === 0 ? 1 : 3 });
    }
    return at;
}

/*
 * 말리는 물마루: 도기화의 소용돌이 물결. 원점은 물마루 바로 아래 수면, 왼쪽으로 말린다(flip 이면 오른쪽).
 */
function crest(g, x, y, s = 1, { flip = false, rot = 0, w = 3, t = 1, foam = true } = {}) {
    g.place({ x, y, s, rot, flip }, (h) => {
        h.line('150,4 108,2 70,-12 38,-36 10,-58 -22,-66 -48,-54 -58,-34 -50,-18 -35,-17 -28,-29 -37,-37', { w, t, d: 1 });
        h.line('-14,-44 -14,-22 -30,-4 -62,5 -104,6', { w: w * 0.85, t, d: 1 });
        h.line('118,12 80,4 48,-12 20,-34 -4,-46', { w: 1.7, t }); if (foam) h.line('70,14 40,4 16,-14 4,-28', { w: 1.5, t, d: 3 });
    });
}

// 잔물결: 길게 누운 물결선.  amp 높이  wave 물결 길이
function ripple(g, x0, x1, y, { amp = 7, wave = 120, phase = 0, w = 3, t = 1, d = 1, tilt = 0 } = {}) {
    const n = Math.max(4, Math.round((x1 - x0) / (wave / 5)));
    g.line(Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; const a = (x - x0) / wave * Math.PI * 2 + phase; return [x, y + tilt * (i / n - 0.5) - amp * (Math.sin(a) + 0.32 * Math.sin(a * 2 + 0.9))]; }), { w, t, d });
}

module.exports = { crest, ripple, pick, rail, skin, fin, scales, eye, drop, ribbon, stream };
