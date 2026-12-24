/*
 * 독수리·백조·까마귀·비둘기가 함께 쓰는 깃 도구. 날개는 "오른쪽으로 편 오른 날개를 등에서 본 모습"으로 적고,
 * 왼 날개는 g.place 의 flip 으로 뒤집는다. 각도는 도(0 오른쪽, 90 아래).
 */
const { resample, mix } = require('./lib');
const rad = Math.PI / 180;

// 열쇠 [[u, a, b, ...], ...] 사이를 매끄럽게 잇는 함수 u → [a, b, ...]
const keyed = (keys) => {
    const last = keys.length - 1;
    const slope = (i, c) => { const a = keys[Math.max(0, i - 1)]; const b = keys[Math.min(last, i + 1)]; return (b[c] - a[c]) / (b[0] - a[0]); };
    return (u) => {
        let i = 0; while (i < last - 1 && u > keys[i + 1][0]) i += 1;
        const a = keys[i]; const b = keys[i + 1]; const h = b[0] - a[0]; const t = Math.max(0, Math.min(1, (u - a[0]) / h)); const q = t * t; const r = q * t;
        return a.slice(1).map((_, k) => { const c = k + 1; return (2 * r - 3 * q + 1) * a[c] + (r - 2 * q + t) * h * slope(i, c) + (3 * q - 2 * r) * b[c] + (r - q) * h * slope(i + 1, c); });
    };
};

// 깃 모양: [길이 비율, 반너비 비율, 꺾임]  앞쪽 깃판 → 끝 → 뒤쪽 깃판
const VANE = {
    round: [[0, -0.32, 1], [0.38, -0.84], [0.74, -0.94], [0.92, -0.66], [1, 0.05], [0.92, 0.74], [0.74, 1], [0.38, 0.9], [0, 0.32, 1]],
    blunt: [[0, -0.32, 1], [0.4, -0.86], [0.8, -0.98], [0.96, -0.74], [1, 0.05], [0.96, 0.78], [0.8, 1], [0.4, 0.9], [0, 0.32, 1]],
    finger: [[0, -0.4, 1], [0.26, -0.96], [0.44, -0.98], [0.6, -0.62], [0.86, -0.54], [0.97, -0.32], [1, 0.12], [0.95, 0.52], [0.84, 0.7], [0.6, 0.78], [0.45, 1.05], [0.26, 1.05], [0, 0.4, 1]],
    blade: [[0, -0.34, 1], [0.36, -0.92], [0.68, -0.82], [0.9, -0.5], [1, 0.12], [0.92, 0.62], [0.72, 0.94], [0.4, 1], [0, 0.34, 1]],
    point: [[0, -0.34, 1], [0.42, -0.9], [0.76, -0.84], [1, 0, 1], [0.76, 0.9], [0.42, 1], [0, 0.34, 1]],
    small: [[0, -0.45, 1], [0.5, -1], [0.88, -0.72], [1, 0], [0.88, 0.72], [0.5, 1], [0, 0.45, 1]]
};

// 깃 위의 자리: at(길이 비율, 옆으로 반너비 비율).  끝이 시계 방향으로 bend(길이 비율)만큼 처진다
const quill = ({ p: [x, y], a, L, h, bend = 0.05 }) => {
    const c = Math.cos(a * rad); const s = Math.sin(a * rad);
    return (u, v = 0, corner) => { const e = Math.atan(-4 * bend * (1 - 2 * u)); const p = L * u - v * h * Math.sin(e); const q = -4 * bend * u * (1 - u) * L + v * h * Math.cos(e); return [x + c * p - s * q, y + s * p + c * q, corner]; };
};

// 깃 하나
function plume(g, feather, { kind = 'round', shaft = 3, from = 0.08, to = 0.9, bars = 0, sw = 1.4, st, w = 2.6, t = 1, f = 1, d = 1 } = {}) {
    const at = quill(feather);
    g.shape(VANE[kind].map(([u, v, k]) => at(u, v, k)), { w, t, f, d });
    if (shaft) g.line([at(from, -0.05), at((from + to) / 2, -0.08), at(to, 0)], { w: sw, t: st === undefined ? t : st, d: shaft });
    for (let i = 0; i < bars; i += 1) { const u = 0.86 - i * 0.13; g.line([at(u - 0.02, -0.8), at(u + 0.015, 0), at(u - 0.02, 0.8)], { w: 1.2, t, d: 3 }); }
}

/*
 * 깃 한 줄의 자리를 셈한다. keys: [[u, 뿌리 x, 뿌리 y, 각, 길이], ...]  u 0 은 몸 쪽, 1 은 날개 끝.
 *   reach: 길이의 비율(숫자 또는 u 의 함수)  spread: 이웃과 겹치는 정도  wide: 반너비의 [최소, 최대]  bend: 숫자 또는 u 의 함수
 */
function layout(keys, n, { reach = 1, spread = 1.25, from = 0, to = 1, wide = [4, 30], bend = 0.05 } = {}) {
    const pick = keyed(keys); const value = (v, u) => (typeof v === 'function' ? v(u) : v); const step = (to - from) / Math.max(1, n - 1);
    const spot = (u) => { const [x, y, a, L] = pick(u); const l = L * value(reach, u) * 0.62; return [x + Math.cos(a * rad) * l, y + Math.sin(a * rad) * l]; };
    return Array.from({ length: n }, (_, j) => {
        const u = from + step * j; const [x, y, a, L] = pick(u); const u0 = Math.max(0, u - step / 2); const u1 = Math.min(1, u + step / 2); const p = spot(u0); const q = spot(u1);
        const gap = Math.abs((q[1] - p[1]) * Math.cos(a * rad) - (q[0] - p[0]) * Math.sin(a * rad)) * step / (u1 - u0 || 1);
        return { p: [x, y], a, L: L * value(reach, u), h: Math.max(wide[0], Math.min(wide[1], gap / 2 * spread)), u, j, bend: value(bend, u) };
    });
}
// 등에서 본 날개는 몸 쪽 깃이 위로 온다. style 은 숫자 대신 깃마다 다른 값을 주는 함수여도 된다
const lay = (g, list, style = {}, top = 'root') => (top === 'root' ? list.slice().reverse() : list).forEach((q) => plume(g, q, typeof style === 'function' ? style(q) : style));

/*
 * 카드에서만 보이는 덩어리(d1): 깃 여럿을 한 면으로 묶어 아랫단만 물결치게 한다. 큰 그림에서는 위에 그리는 깃(d2)이 덮는다.
 *   seams: 몇 깃마다 가르는 선을 넣을지
 */
function mass(g, list, { w = 3, t = 1, f = 1, seams = 0, deep = 0.4, trim = 0.985 } = {}) {
    const n = list.length; const at = list.map(quill); const hem = [];
    for (let j = n - 1; j >= 0; j -= 1) { hem.push(at[j](trim)); if (j) { const a = at[j](trim - 0.05); const b = at[j - 1](trim - 0.05); hem.push([...mix(a, b, 0.5), 1]); } }
    const root = list.filter((_, j) => j % 3 === 0 || j === n - 1).map((q) => q.p);
    g.shape(root.map((p, i) => [p[0], p[1], i === 0 || i === root.length - 1 ? 1 : 0]).concat([[...at[n - 1](trim - 0.1, -0.9)]], hem, [[...at[0](trim - 0.1, 0.9)]]), { w, t, f });
    if (seams) for (let j = seams; j < n; j += seams) g.line([mix(at[j](deep), at[j - 1](deep), 0.5), mix(at[j](0.7), at[j - 1](0.7), 0.5), mix(at[j](trim - 0.05), at[j - 1](trim - 0.05), 0.5)], { w: 2.4, t, d: 1 });
}

// 깃 끝처럼 물결치는 선: 뿌리선 root, 끝선 tip, 깃 수 n, 골의 깊이 sag(0~1).  point 면 끝이 뾰족하다
function hem(root, tip, n, sag = 0.34, point = false) {
    const m = n * 4; const A = resample(root, m + 1); const B = resample(tip, m + 1);
    return B.map((b, i) => { const k = i % 4; if (k === 0) return [...mix(A[i], b, 1 - sag), 1]; if (k === 2) return point ? [...b, 1] : b; return mix(mix(A[i], b, point ? 1 - sag * 0.42 : 1 - sag * 0.16), B[i + 2 - k], 0.18); });
}
// 작은 덮깃 한 줄을 한 조각으로. 뿌리 쪽에는 윤곽을 긋지 않는다(rim: true 면 끝까지 두른다)
function shingle(g, root, tip, n, { sag = 0.34, w = 1.9, t = 1, f = 1.1, d = 2, shaft = 0, sw = 1.2, point = false, rim = true } = {}) {
    const edge = hem(root, tip, n, sag, point); const top = resample(root, Math.ceil(n / 2) + 1).reverse(); const all = edge.concat(top.map((p, i) => [p[0], p[1], i === 0 || i === top.length - 1 ? 1 : 0]));
    if (rim) g.shape(all, { w, t, f, d }); else { g.patch(all, { f, d, flat: false, soft: true }); g.line(edge, { w: w * 1.15, t, d }); }
    const m = n * 4; if (shaft) { const A = resample(root, m + 1); const B = resample(tip, m + 1); for (let i = 2; i < m; i += 4) g.line([mix(A[i], B[i], 1 - sag * 1.3), mix(A[i], B[i], 0.9)], { w: sw, t, d: shaft }); }
}
// 닫힌 윤곽에서 a 부터 b 까지 through 를 지나는 쪽만 잘라 낸 열린 선
function cut(outline, a, b, through) {
    const n = outline.length; const near = (p) => outline.reduce((best, q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d < best[0] ? [d, i] : best; }, [1e9, 0])[1];
    const walk = (i, j) => { const out = [i]; for (let m = i; m !== j;) { m = (m + 1) % n; out.push(m); } return out; };
    const [i, j, k] = [near(a), near(b), near(through)]; const one = walk(i, j);
    return (one.includes(k) ? one : walk(j, i).reverse()).map((m) => outline[m]);
}

// 작은 조각의 좌표를 정수로 다듬어 파일 크기를 줄인다(깃 끝의 반 칸은 눈에 보이지 않는다)
const lighten = (g, keep = () => false) => { g.parts.forEach((p) => { if (!keep(p)) p.p = p.p.map(Math.round); }); return g; };

module.exports = { keyed, plume, quill, layout, lay, mass, hem, shingle, cut, lighten, VANE };
