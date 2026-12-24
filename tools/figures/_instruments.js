/*
 * 과학 기구 여섯 장(Ant · Mic · Tel · Oct · Sex · Hor)이 함께 쓰는 부품.
 * 곧은 모서리, 선반으로 깎은 회전체, 비스듬히 본 상자, 눈금, 새긴 숫자, 나사, 별.
 */
const { frame, polar, mix, pts, dense, simplify } = require('./lib');
const RAD = Math.PI / 180;
const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// 모서리가 모두 꺾인 다각형. 긴 변에는 가운데 점을 넣는다(두 점뿐인 변은 획이 실처럼 가늘어진다).
const poly = (v, closed = true) => {
    const p = pts(v); const out = [];
    p.forEach((a, i) => {
        out.push([a[0], a[1], 1]);
        if (!closed && i === p.length - 1) return;
        const b = p[(i + 1) % p.length];
        if (gap(a, b) > 12) out.push(mix(a, b, 0.5));
    });
    return out;
};
// 곧은 선
const seg = (a, b) => [a, mix(a, b, 0.5), b];
// 타원의 호. 각도는 도(0 오른쪽, 90 아래), rot 은 타원이 기운 각
const bow = (c, rx, ry, a0, a1, rot = 0, n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 24) + 1)) => Array.from({ length: n }, (_, i) => {
    const a = (a0 + (a1 - a0) * i / (n - 1)) * RAD; const x = rx * Math.cos(a); const y = ry * Math.sin(a); const q = Math.cos(rot * RAD); const s = Math.sin(rot * RAD);
    return [c[0] + x * q - y * s, c[1] + x * s + y * q];
});
// 고리 모양 띠의 한 토막(눈금 자, 부채꼴 테). 각도는 도
const band = (c, r0, r1, a0, a1) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 6) + 1);
    const edge = (r, from, to) => Array.from({ length: n }, (_, i) => { const p = polar(c, r, (from + (to - from) * i / (n - 1)) * RAD); return i % (n - 1) ? p : [p[0], p[1], 1]; });
    const a = edge(r1, a0, a1); const b = edge(r0, a1, a0);
    return a.concat([mix(a[n - 1], b[0], 0.5)], b, [mix(b[n - 1], a[0], 0.5)]);
};

/*
 * 선반으로 깎은 회전체. a → b 가 축이고, 옆모습은 'u,r u,r! ...' (u 축을 따라간 거리, r 반지름, ! 꺾임).
 *   k  단면 원이 타원으로 눌려 보이는 정도. 양수면 b 쪽 끝면이, 음수면 a 쪽 끝면이 보인다.
 * 돌려주는 것: .outline  .ring(u, r) 단면 띠  .line(v, u0, u1) 겉면을 따라가는 줄  .face(u, r) 끝면 타원  .steps 턱이 진 자리 [u, r]
 */
function lathe(a, b, v, k = 0.2) {
    const f = frame(a, b); const p = pts(v); const e = Math.abs(k); const half = []; const steps = [];
    const arc = (u, r0, r1, way) => { // 반지름이 r0 → r1 로 뛰는 턱: 큰 원의 가장자리를 따라간다
        const big = Math.max(r0, r1); const end = Math.acos(Math.min(1, Math.min(r0, r1) / big)); const n = e * big * Math.sin(end) > 1.2 ? Math.max(2, Math.min(6, Math.round(end * big * 0.03 + 1.6))) : 1; const out = [];
        for (let i = 0; i <= n; i += 1) { const t = end * i / n; out.push([u + way * e * big * Math.sin(t), big * Math.cos(t), (i === 0 || (i === n && Math.min(r0, r1) > 0)) ? 1 : 0]); }
        return r0 > r1 ? out : out.reverse();
    };
    p.forEach((q, i) => {
        const last = p[i - 1];
        if (!i) { if (q[1] > 0) half.push(...arc(q[0], 0, q[1], -1)); else half.push([q[0], 0, 1]); return; }
        if (Math.abs(q[0] - last[0]) < 0.01) { half.pop(); half.push(...arc(q[0], last[1], q[1], last[1] > q[1] ? 1 : -1)); steps.push([q[0], Math.max(last[1], q[1])]); return; }
        if (q[2] && last[2] && Math.hypot(q[0] - last[0], q[1] - last[1]) > 12) half.push([(q[0] + last[0]) / 2, (q[1] + last[1]) / 2, 0]);
        half.push([q[0], q[1], q[2] || 0]);
    });
    const tail = p[p.length - 1]; if (tail[1] > 0) { half.pop(); half.push(...arc(tail[0], tail[1], 0, 1)); }
    const radius = (u) => { let i = 0; while (i < p.length - 2 && u > p[i + 1][0]) i += 1; const s = (u - p[i][0]) / Math.max(1e-6, p[i + 1][0] - p[i][0]); return p[i][1] + (p[i + 1][1] - p[i][1]) * Math.max(0, Math.min(1, s)); };
    const at = (u, s, r = radius(u)) => f(u - k * r * Math.sqrt(Math.max(0, 1 - s * s)), s * r);
    return {
        outline: half.map(([u, r, c]) => f(u, -r, c)).concat(half.slice(1, -1).reverse().map(([u, r, c]) => f(u, r, c))),
        f, radius, at, steps, k,
        ring: (u, r = radius(u), s0 = -1, s1 = 1) => { const t0 = Math.acos(s0); const t1 = Math.acos(s1); const n = e * r > 1.5 ? Math.max(3, Math.round(Math.abs(t1 - t0) / 0.6) + 1) : 3; return Array.from({ length: n }, (_, i) => { const t = t0 + (t1 - t0) * i / (n - 1); return f(u - k * r * Math.sin(t), r * Math.cos(t)); }); },
        face: (u, r = radius(u), n = 12) => Array.from({ length: n }, (_, i) => f(u + k * r * Math.sin(i / n * 2 * Math.PI), r * Math.cos(i / n * 2 * Math.PI))),
        line: (s, u0, u1) => [at(u0, s), ...p.filter((q) => q[0] > u0 + 2 && q[0] < u1 - 2).map((q) => [...at(q[0], s, q[1]), q[2]]), ...(p.some((q) => q[0] > u0 + 2 && q[0] < u1 - 2) ? [] : [at((u0 + u1) / 2, s)]), at(u1, s)]
    };
}
/*
 * 회전체를 그린다. rings: 띠를 더 그을 u 목록  gleam: [[옆자리 -1~1, u0, u1], ...] 하늘색 윤기  shade: [[u0, u1], ...] 그늘진 쪽의 가는 결
 */
function turned(g, a, b, v, { k = 0.2, rings = [], gleam = [], shade = [], w = 3.6, ringW = 2.2, steps = true, ...o } = {}) {
    const q = lathe(a, b, v, k); const d = o.d || 1;
    g.shape(q.outline, { w, f: 1.7, ...o });
    if (steps) q.steps.forEach(([u, r]) => g.line(q.ring(u, r), { w: ringW, t: o.t, d: Math.max(2, d) }));
    rings.forEach((u) => g.line(q.ring(u), { w: ringW * 0.85, t: o.t, d: Math.max(2, d) }));
    gleam.forEach(([s, u0, u1, wide]) => g.line(q.line(s, u0, u1), { w: wide || 2.2, t: 1, d: Math.max(2, d) }));
    shade.forEach(([u0, u1, n = 4]) => { for (let i = 0; i < n; i += 1) { const s = Math.sin((0.42 + 0.5 * i / Math.max(1, n - 1)) * Math.PI / 2); g.line(q.line(s, u0 + (i % 2 ? 6 : 0), u1 - (i % 2 ? 0 : 5)), { w: 1.3, t: 1, d: 3 }); } });
    return q;
}

// 회전체 겉면을 감아 도는 마름모 새김(가죽을 씌운 경통, 손잡이의 빗금). q 는 lathe, 각도는 앞을 0 으로 옆을 ±90 으로 본 둘레
function lattice(g, q, u0, u1, { step = 24, turn = 60, from = -78, to = 78, ...o } = {}) {
    [1, -1].forEach((way) => { for (let a = from - turn + 4; a < to + turn; a += step) {
        const list = []; for (let i = 0; i <= 6; i += 1) { const b = a + way * turn * i / 6; if (b >= from && b <= to) list.push(q.at(u0 + (u1 - u0) * i / 6, Math.sin(b * RAD))); }
        if (list.length > 2) g.line(list, { w: 1.3, t: 1, d: 3, ...o });
    } });
}

// 금박 띠: 회전체를 두르는 두 줄 사이에 지그재그를 새긴다. n 은 보이는 쪽의 톱니 수
function tooling(g, q, u0, u1, n = 7, { w = 1.5, t = 1, d = 3, edge = 1.8, ...o } = {}) {
    [u0, u1].forEach((u) => g.line(q.ring(u), { w: edge, t, d: 2, ...o }));
    const list = []; for (let i = 0; i <= n * 2; i += 1) list.push([...q.at(i % 2 ? u1 - 1.5 : u0 + 1.5, Math.sin((-80 + 160 * i / (n * 2)) * RAD)).slice(0, 2), 1]);
    g.line(list, { w, t, d, ...o });
}

// 비스듬히 내려다보는 눈: (X 오른쪽, Y 위, Z 앞) → 성도 좌표. yaw 만큼 돌려 세우고 pitch 만큼 내려다본다.  .k 는 수평한 원이 눌리는 비율
const view = ([x, y], yaw, pitch) => {
    const c = Math.cos(yaw * RAD); const s = Math.sin(yaw * RAD); const p = Math.sin(pitch * RAD); const q = Math.cos(pitch * RAD);
    const V = (X, Y, Z = 0) => [x + X * c + Z * s, y - X * s * p - Y * q + Z * c * p];
    V.k = p;
    return V;
};
// 상자: 앞면·윗면·옆면이 보인다(yaw 가 양수면 왼쪽 옆면). faces 로 뺄 수 있다
function box(g, V, [x0, x1], [y0, y1], [z0, z1], { w = 3.4, f = 1.6, side = 'left', faces = 'STF', ...o } = {}) {
    const s = side === 'left' ? x0 : x1;
    if (faces.includes('S')) g.shape(poly([V(s, y0, z0), V(s, y1, z0), V(s, y1, z1), V(s, y0, z1)]), { w: w * 0.85, f: f * 0.55, ...o });
    if (faces.includes('T')) g.shape(poly([V(x0, y1, z1), V(x0, y1, z0), V(x1, y1, z0), V(x1, y1, z1)]), { w: w * 0.85, f: f * 0.8, ...o });
    if (faces.includes('F')) g.shape(poly([V(x0, y0, z1), V(x0, y1, z1), V(x1, y1, z1), V(x1, y0, z1)]), { w, f, ...o });
}

// 판의 두께: 윤곽에서 D 쪽을 향한 모서리마다 옆면을 그린다. 앞면은 옆면을 모두 그린 뒤에 얹는다
function slab(g, outline, D, { w = 2.8, f = 0.7, ...o } = {}) {
    const p = simplify(dense(outline, true), 0.6); const n = p.length; const area = p.reduce((sum, a, i) => { const b = p[(i + 1) % n]; return sum + a[0] * b[1] - b[0] * a[1]; }, 0);
    const seen = p.map((a, i) => { const b = p[(i + 1) % n]; return ((b[1] - a[1]) * D[0] - (b[0] - a[0]) * D[1]) * Math.sign(area) > 0.6; });
    const start = seen.findIndex((v, i) => v && !seen[(i + n - 1) % n]); if (start < 0) return;
    for (let i = 0; i < n; i += 1) {
        const a = (start + i) % n; if (!seen[a] || seen[(a + n - 1) % n]) continue;
        const run = [p[a]]; for (let j = a; seen[j % n]; j += 1) run.push(p[(j + 1) % n]);
        const m = run.length; const edge = [];
        run.forEach((q, j) => {
            const u = run[Math.max(0, j - 1)]; const v = run[Math.min(m - 1, j + 1)]; const turn = Math.abs(Math.atan2((q[0] - u[0]) * (v[1] - q[1]) - (q[1] - u[1]) * (v[0] - q[0]), (q[0] - u[0]) * (v[0] - q[0]) + (q[1] - u[1]) * (v[1] - q[1])));
            edge.push([q[0], q[1], j === 0 || j === m - 1 || turn > 0.5 ? 1 : 0]); if (j < m - 1 && gap(q, v) > 40) edge.push(mix(q, v, 0.5));
        });
        g.shape(edge.concat(edge.slice().reverse().map((q) => [q[0] + D[0], q[1] + D[1], q[2]])), { w, f, ...o });
    }
}

// 눈금 n 칸. pick(i) → [안쪽 반지름, 바깥 반지름, 굵기, 자세함] 또는 null. 각도는 도
function ticks(g, c, a0, a1, n, pick, o = {}) {
    for (let i = 0; i <= n; i += 1) {
        const q = pick(i); if (!q) continue; const a = (a0 + (a1 - a0) * i / n) * RAD; const p = polar(c, q[0], a); const r = polar(c, q[1], a);
        g.line(q[2] > 1.9 ? seg(p, r) : [p, r], { w: q[2] || 1.7, d: q[3] || 3, ...o });
    }
}

// 새긴 아라비아 숫자(10×14 칸)
const DIGIT = ['5,0 1.4,3.4 1.2,10.4 5,14 8.8,10.6 8.6,3.4 5,0', '2.4,3.2 5.6,0! 5.6,14', '1.4,3.4 3.4,.4 7,.6 8.4,3.6 6.6,7.4 1,14! 9.2,14', '1.6,1.6 5,0 8.2,2.6 6.8,5.8 4.2,6.7! 7.6,7.8 8.8,10.8 6,14 1,12.6', '7,14 7,0! .8,9.8! 9.6,9.8', '8.4,0 2.6,0! 1.9,6.2! 5.6,5.2 8.8,8.2 7.8,12.6 4.6,14 1,12.6', '7.8,.6 3.8,3.4 1.4,8.4 2.6,12.8 5.4,14 8.6,11.6 8,7.8 5,6.6 1.8,9', '1,0 9.2,0! 5.6,6.6 4.2,14', '5,6.6 1.8,4 3,.6 7,.6 8.2,4 5,6.6 1.2,9.8 2.6,13.6 7.4,13.6 8.8,9.8 5,6.6', '8.2,5 5,7.4 2,6.2 1.4,2.6 4.6,0 7.4,1.2 8.6,5.6 6.2,10.6 2.2,13.4'].map((l) => pts(l));
// 두 점뿐인 획(1, 4, 7 의 곧은 줄)에는 가운데 점을 넣어 굵기를 살린다
const firm = (list) => list.flatMap((p, i) => { const q = list[i + 1]; if (!q) return [p]; const sharp = (k) => k <= 0 || k >= list.length - 1 || list[k][2]; return sharp(i) && sharp(i + 1) ? [p, mix(p, q, 0.5)] : [p]; });
// 숫자 적기. (x, y) 가 글자 가운데, h 글자 높이, rot 기운 각
function digits(g, text, x, y, h = 16, rot = 0, o = {}) {
    const s = h / 14; const wide = String(text).length * 11 * s;
    g.place({ x, y, rot }, (q) => String(text).split('').forEach((c, i) => q.line(firm(DIGIT[Number(c)]).map((p) => [p[0] * s - wide / 2 + i * 11 * s + 0.5 * s, p[1] * s - h / 2, p[2]]), { w: 1.7, d: 3, ...o })));
}

// 로마 숫자. 시계판의 number 시 자리에 발을 가운데로 두고 세운다(4 는 옛 시계처럼 IIII)
const ROMAN = ['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
function roman(g, c, r, number, h = 36, o = {}) {
    const wide = { I: 0.27, V: 0.62, X: 0.62 }; const text = ROMAN[number - 1].split(''); const total = text.reduce((n, q) => n + wide[q], 0) * h; const d = o.d || 2;
    const [x, y] = polar(c, r, (number * 30 - 90) * RAD);
    g.place({ x, y, rot: number * 30 }, (q) => {
        let left = -total / 2; const top = -h / 2; const foot = h / 2;
        text.forEach((t) => {
            const w = wide[t] * h; const m = left + w / 2; const a = left + w * 0.14; const b = left + w * 0.86;
            if (t === 'I') q.line(seg([m, top], [m, foot]), { w: h * 0.13, ...o, d });
            if (t === 'V') { q.line(seg([a, top], [m + 0.5, foot]), { w: h * 0.13, ...o, d }); q.line(seg([b, top], [m, foot]), { w: h * 0.06, ...o, d }); }
            if (t === 'X') { q.line(seg([a, top], [b, foot]), { w: h * 0.13, ...o, d }); q.line(seg([b, top], [a, foot]), { w: h * 0.06, ...o, d }); }
            left += w;
        });
        [top, foot].forEach((Y) => q.line(seg([-total / 2 + h * 0.02, Y], [total / 2 - h * 0.02, Y]), { w: h * 0.055, ...o, d: 3 }));
    });
}

// 나사 머리
function screw(g, x, y, r = 8, rot = 35, o = {}) {
    const c = Math.cos(rot * RAD) * r * 0.62; const s = Math.sin(rot * RAD) * r * 0.62;
    g.circle(x, y, r, { w: 2.3, f: 1.7, d: 2, ...o }, 8);
    g.line([[x - c, y - s], [x, y], [x + c, y + s]], { w: 2, d: 3 });
}

// 옛 성도의 별: 긴 빛 네 줄기와 짧은 빛 네 줄기, 한쪽 면에만 그늘 선
function spark(g, x, y, r, { long = 4, waist = 0.2, short = 0.52, rot = 0, facets = true, ...o } = {}) {
    const n = long * 4; const p = [];
    for (let i = 0; i < n; i += 1) { const a = (rot - 90 + 360 * i / n) * RAD; p.push([...polar([x, y], i % 4 === 0 ? r : i % 4 === 2 ? r * short : r * waist, a), 1]); }
    g.shape(p, { w: 2.4, t: 1, f: 1.6, ...o });
    if (facets) for (let i = 0; i < n; i += 2) g.line([[x, y], [...mix([x, y], p[i], 0.9)]], { w: 1.6, t: 1, d: 3 });
}

// 깃털 한 장. quill: 깃촉 끝 → 깃 끝으로 가는 선, wide: 깃 너비의 절반
function plume(g, quill, wide, { from = 0.2, t = 1, w = 2.8, f = 1.5, notch = [], n = 22, ...o } = {}) {
    const { resample } = require('./lib'); const line = resample(quill, 41);
    const at = (s, v) => { const i = Math.max(0, Math.min(39, Math.floor(s * 40))); const c = mix(line[i], line[i + 1], s * 40 - i); const a = line[Math.max(0, i - 1)]; const b = line[Math.min(40, i + 2)]; const l = gap(a, b) || 1; return [c[0] - (b[1] - a[1]) / l * v, c[1] + (b[0] - a[0]) / l * v]; };
    const shape = [[0, 0.25], [0.08, 0.66], [0.26, 0.98], [0.5, 1], [0.74, 0.76], [0.92, 0.36], [1, 0]]; const P = (u, r, k, c) => [...at(from + (1 - from) * u, wide * r * k), c];
    const wideAt = (u) => { let i = 0; while (i < shape.length - 2 && u > shape[i + 1][0]) i += 1; return mix(shape[i], shape[i + 1], (u - shape[i][0]) / (shape[i + 1][0] - shape[i][0]))[1]; };
    const side = (k) => { // 갈라진 틈은 깃가지를 따라 뿌리 쪽으로 파인다
        const cuts = notch.filter((q) => q[0] === k).map((q) => q[1]); const out = [];
        shape.forEach(([u, r], i) => { const next = shape[i + 1]; if (!cuts.some((c) => Math.abs(c - u) < 0.05)) out.push(P(u, r, k)); if (next) cuts.filter((c) => c > u && c <= next[0]).forEach((c) => out.push(P(c - 0.02, wideAt(c), k, 1), P(c - 0.085, wideAt(c) * 0.42, k, 1), P(c + 0.025, wideAt(c) * 0.94, k, 1))); });
        return out;
    };
    const a = side(1); const b = side(-1); a[a.length - 1] = [...a[a.length - 1].slice(0, 2), 1];
    g.shape([[...at(from - 0.02, 0), 1], ...a, ...b.slice(0, -1).reverse()], { w, t, f, ...o });
    g.barbs([at(from + 0.03, 0), at(from + (1 - from) * 0.35, 0), at(from + (1 - from) * 0.65, 0), at(from + (1 - from) * 0.9, 0)], n, [0, wide * 0.92, wide * 0.4], { t, w: 1.4 });
    g.line([at(0, 0), at(0.25, 0), at(0.5, 0), at(0.75, 0), at(0.98, 0)], { w: 2.6, t, d: 2 });
}

module.exports = { RAD, gap, poly, seg, bow, band, lathe, turned, lattice, tooling, view, box, slab, ticks, digits, DIGIT, roman, screw, spark, plume };
