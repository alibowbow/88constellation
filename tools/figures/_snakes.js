/*
 * 뱀·용·물뱀의 공통 부품. 중심선은 언제나 머리 → 꼬리로 적는다(비늘이 꼬리 쪽을 향한다).
 * 옆 방향 v: 머리에서 꼬리로 갈 때 −1 이 왼쪽, +1 이 오른쪽. belly 는 배가 있는 쪽이다.
 */
const { frame, mix, tube, blend, dense, simplify } = require('./lib');

const num = (v, u) => (typeof v === 'function' ? v(u) : v);

/*
 * 겹치는 긴 몸을 뒤쪽 조각부터 그린다.
 *   coil(g, body, [[t0, t1], ...뒤에서 앞으로], { belly: 배가 있는 쪽 -1 | 1 | 0, line: 배와 등의 경계(0~1), size: 비늘, band: 배 띠, before(slice, t0, t1), after(...) })
 * 윤곽은 조각보다 조금 길게 그어 이음매에서 끊기지 않는다.
 */
function coil(g, body, parts, { belly = -1, line = 0.36, size = 15, band = 12, w = 4, f = 1.9, bellyF = 1.5, before, after, scaleTo = 0.8, scale = {}, bands = {} } = {}) {
    const more = 42 / body.length;
    parts.forEach(([t0, t1]) => {
        const last = t1 >= 1; const s = body.slice(t0, t1, { cap: ['flat', last ? 'point' : 'flat'] });
        if (before) before(s, t0, t1);
        g.patch(s, { f, flat: false, soft: true });
        if (belly) {
            const edge = s.side(belly * line); const rim = s.side(belly * 0.96);
            g.patch(edge.concat(rim.slice().reverse()), { f: bellyF, flat: false, soft: true, d: 2 });
            g.pattern(s, { kind: 'band', size: band, from: belly < 0 ? -0.95 : line + 0.02, to: belly < 0 ? -line - 0.02 : 0.95, w: 1.5, d: 2, ...bands });
            g.line(edge, { w: 2 });
        }
        if (scale) g.pattern(s, { kind: 'scale', size, from: belly < 0 ? -line : belly > 0 ? -scaleTo : -0.94, to: belly < 0 ? scaleTo : belly > 0 ? line : 0.94, w: 1.5, d: 2, ...scale });
        const e0 = t0 > 0 ? Math.max(0, t0 - more) : 0; const e1 = last ? 1 : Math.min(1, t1 + more); const long = body.slice(e0, e1, { cap: ['flat', last ? 'point' : 'flat'] });
        const tip = last ? [[...long.point(1, 0)]] : []; [long.left.concat(tip), long.right.concat(tip)].forEach((l) => g.contour(l, { w }));
        if (after) after(s, t0, t1);
    });
    return body;
}

/*
 * 등지느러미(web) 또는 등가시. 몸을 그리기 전에 깔면 뿌리가 몸 뒤로 숨는다.
 *   ridge(g, body, { side, from, to, gap: 살 사이 간격, high: 높이 또는 (u)=>높이, lean: 뒤로 눕는 정도, web })
 * 살 간격은 바깥 가장자리 길이로 재고, 오목하게 굽은 곳에서는 살을 낮춰 엉키지 않게 한다.
 */
function ridge(g, body, { side = 1, from = 0, to = 1, gap = 30, high = 30, lean = 0.7, web = false, valley = web ? 0.6 : 0.04, spine = web, w = 2.8, f = 1.1, t = 1, d = 1 } = {}) {
    const N = 240; const where = []; let sum = 0; let old = null;
    for (let i = 0; i <= N; i += 1) {
        const T = from + (to - from) * i / N; const s = body.at(T); const a = body.at(Math.max(0, T - 14 / body.length)); const b = body.at(Math.min(1, T + 14 / body.length));
        const turn = Math.atan2(a.tx * b.ty - a.ty * b.tx, a.tx * b.tx + a.ty * b.ty) / 28; // 곡률(+ 는 오른쪽으로 굽음)
        const hollow = side * turn; const room = hollow > 0 ? Math.max(4, 0.62 * (1 / hollow - s.r)) : 1e3;
        const h = Math.min(num(high, i / N), room); const p = [s.x + s.nx * side * (s.r + h * 0.4), s.y + s.ny * side * (s.r + h * 0.4)];
        if (old) sum += Math.hypot(p[0] - old[0], p[1] - old[1]); old = p; where.push({ s, h, l: sum });
    }
    const n = Math.max(2, Math.round(sum / gap));
    const pick = (u) => { const want = Math.max(0, Math.min(1, u)) * sum; let i = 1; while (i < N && where[i].l < want) i += 1; const a = where[i - 1]; const b = where[i]; const k = (want - a.l) / Math.max(1e-6, b.l - a.l); const q = {}; ['x', 'y', 'nx', 'ny', 'tx', 'ty', 'r'].forEach((c) => { q[c] = a.s[c] + (b.s[c] - a.s[c]) * k; }); return { s: q, h: a.h + (b.h - a.h) * k }; };
    const at = (u, out, back) => { const { s, h } = pick(u); return [s.x + s.nx * side * (s.r * 0.9 + h * out) + s.tx * h * back, s.y + s.ny * side * (s.r * 0.9 + h * out) + s.ty * h * back]; };
    const line = [];
    for (let i = 0; i < n; i += 1) {
        const u = (i + 0.35) / n; const big = web ? 1 : [1, 0.8, 0.92][i % 3];
        if (!web) line.push(at(u - 0.12 / n, 0.55 * big, lean * 0.12)); // 등가시는 뒤로 휜 갈고리
        line.push([...at(u, big, lean * big), 1]);
        if (!web) line.push(at(u + 0.2 / n, 0.36 * big, lean * 0.42));
        if (i < n - 1) { if (web) line.push(at(u + 0.62 / n, valley, lean * 0.7)); else line.push([...at(u + 0.52 / n, valley, 0.12), 1]); }
    }
    const m = Math.max(4, Math.ceil(n * 0.7)); const base = Array.from({ length: m }, (_, i) => { const { s } = pick(1 - i / (m - 1)); return [s.x + s.nx * side * s.r * 0.55, s.y + s.ny * side * s.r * 0.55]; });
    g.shape([[...at(0, 0, 0), 1], ...line, [...at(1, 0, 0), 1], ...base], { w, f, t, d });
    if (spine) for (let i = 0; i < n; i += 1) { const u = (i + 0.35) / n; g.line([at(u - 0.12 / n, 0, 0), at(u, 0.5, lean * 0.42), at(u, 0.94, lean * 0.94)], { w: 1.7, t, d: 2 }); }
}

/*
 * 부채꼴 지느러미(귀지느러미·꼬리지느러미): 뿌리 두 점 사이에서 살 끝점들로 펼친다.
 *   fan(g, 앞뿌리, 뒷뿌리, [살 끝 ...], { dip: 막이 패인 정도 })
 */
function fan(g, a, b, tips, { dip = 0.24, w = 3, f = 1.1, t = 1, d = 1, spine = 1.9, belly = 0 } = {}) {
    const n = tips.length; const root = (u) => mix(a, b, 0.15 + 0.7 * u); const line = [[...a, 1]];
    tips.forEach((p, i) => { line.push([...p, 1]); if (i < n - 1) { const m = mix(p, tips[i + 1], 0.5); const r = root((i + 0.5) / (n - 1)); line.push(mix(m, r, dip)); } });
    line.push([...b, 1]); if (belly) { const m = mix(a, b, 0.5); const q = frame(a, b); line.push([m[0] + (q(0, 1)[0] - a[0]) * belly, m[1] + (q(0, 1)[1] - a[1]) * belly]); }
    g.shape(line, { w, f, t, d });
    tips.forEach((p, i) => { const r = root(i / (n - 1)); const m = mix(r, p, 0.5); const s = (i / (n - 1) - 0.5) * 10; const q = frame(r, p)(0, 1); g.line([mix(r, p, 0.04), [m[0] + (q[0] - r[0]) * s, m[1] + (q[1] - r[1]) * s], mix(r, p, 0.95)], { w: spine, t, d: 2 }); });
}

// 갈라진 혀: 뿌리에서 갈림목까지 한 줄기, 끝에서 두 갈래. 뿌리는 입안(머리 밑)에 숨긴다.  curl: 두 갈래가 벌어지는 정도 [왼쪽, 오른쪽]
function tongue(g, p, { fork = 30, curl = [0.55, 0.4], r = 4, t = 1, w = 2.4, f = 1.3 } = {}) {
    const n = p.length; const body = tube(p.map((c, i) => [...c, r * (1 - 0.3 * i / (n - 1))]), { cap: 'flat' }); const e = body.at(1);
    const q = (u, v) => [e.x + e.tx * u + e.nx * v, e.y + e.ty * u + e.ny * v];
    const [a, b] = [-1, 1].map((k, i) => { const c = curl[i] * fork; return tube([[...q(0, k * r * 0.35), r * 0.4], [...q(fork * 0.4, k * c * 0.3), r * 0.42], [...q(fork * 0.78, k * c * 0.72), r * 0.34], [...q(fork, k * c * 1.1), 0.7]], { cap: 'flat' }); });
    const line = body.left.concat(a.left, [[...a.point(1, 0), 1]], a.right.slice().reverse(), [[...q(fork * 0.1, 0), 1]], b.left, [[...b.point(1, 0), 1]], b.right.slice().reverse(), body.right.slice().reverse());
    g.patch(line, { f, t, flat: false }); g.contour(line, { w, t });
}

// 두 덩어리(머리와 목)를 이음매 없이 합치되, 몸으로 이어지는 쪽(cut 둘레)에는 윤곽을 긋지 않는다
function joined(g, shapes, cut, reach, { soften = 16, w = 4, f = 2, t, d } = {}) {
    const line = dense(blend(shapes, { soften }).outline, true); const near = line.map((q) => Math.hypot(q[0] - cut[0], q[1] - cut[1]) < reach);
    g.patch(line, { f, t, d, flat: false, soft: true });
    const from = near.findIndex((v, i) => v && !near[(i + 1) % line.length]); if (from < 0) { g.contour(line, { w, t, d }); return; }
    const open = []; for (let i = 1; i < line.length; i += 1) { const j = (from + i) % line.length; if (near[j]) break; open.push(line[j]); }
    g.contour(simplify(open, 0.6), { w, t, d });
}

/*
 * 배 띠: 배가 보이는 만큼만 가로줄을 긋는다. edge(t) 는 배와 등의 경계(0~1, 1 이면 배가 안 보임).
 * 목에서는 배가 보이다가 몸이 비틀리며 등만 보이게 되는 뱀에 쓴다.
 */
function bellyBands(g, body, side, t0, t1, edge, { gap = 12, w = 1.6, t = 1, d = 2, f = 1.4 } = {}) {
    const n = Math.max(2, Math.round(body.length * (t1 - t0) / gap)); const at = (i) => t0 + (t1 - t0) * i / n; const push = 0.4 * gap / body.length;
    const inner = []; const outer = [];
    for (let i = 0; i <= n; i += 1) { const T = at(i); const e = Math.min(0.96, edge(T)); inner.push(body.point(T, side * e)); outer.push(body.point(T, side * 0.97)); }
    g.patch(simplify(inner, 0.5).concat(simplify(outer, 0.5).reverse()), { f, flat: false, soft: true, d });
    for (let i = 1; i < n; i += 1) { const T = at(i); const e = edge(T); if (e > 0.88) continue; g.line([body.point(T, side * e), body.point(Math.min(1, T + push), side * (e + 0.96) / 2), body.point(T, side * 0.96)], { w, t, d }); }
    g.line(simplify(inner, 0.5), { w: 2, d });
}

/*
 * 등무늬: 몸을 따라 가며 놓는 안장무늬(saddle) 또는 마름모(diamond).
 *   marks(g, body, t0, t1, { gap, wide: 옆 폭, long: 길이 비율, centre: (t)=>등 가운데가 놓이는 v, kind })
 * 몸이 비틀려 등이 옆으로 돌아가면(centre 가 0 이 아니면) 무늬도 가장자리로 밀려나 납작해진다.
 */
function marks(g, body, t0, t1, { gap = 60, wide = 0.6, long = 0.33, centre = () => 0, kind = 'saddle', w = 2.4, t = 1, f = 1.3, d = 1, core = true } = {}) {
    const n = Math.max(1, Math.round(body.length * (t1 - t0) / gap)); const step = (t1 - t0) / n; const lim = (v) => Math.max(-0.9, Math.min(0.9, v));
    for (let i = 0; i < n; i += 1) {
        const T = t0 + (i + 0.5) * step; const c = centre(T); const a = step * long; const ring = kind === 'diamond'
            ? [[-1, 0, 1], [0, -1, 1], [1, 0, 1], [0, 1, 1]] : [[-0.72, -0.5], [0, -1], [0.72, -0.5], [0.55, 0], [0.72, 0.5], [0, 1], [-0.72, 0.5], [-0.55, 0]];
        const put = (k) => ring.map(([u, v, corner]) => { const p = body.point(Math.max(0, Math.min(1, T + u * a * k)), lim(c + v * wide * k)); return corner ? [...p, 1] : p; });
        g.shape(put(1), { w, t, f, d }); if (core) g.shape(put(0.45), { w: w * 0.7, t, f: f * 1.4, d: Math.max(2, d) });
    }
}

/*
 * 뱀 머리 옆모습. 오른쪽을 보고, 원점은 목이 끝나는 곳, 길이 약 185, 목 반폭 36.  돌려주는 윤곽을 목과 함께 joined 로 합친다.
 */
const SNAKE = '-14,-35 4,-39 30,-47 60,-51 88,-48 110,-42 134,-31 156,-22 174,-13 183,-1 181,10 172,17! 178,24 166,33 142,39 112,43 80,46 48,47 16,43 -14,36';
function snakeFace(g, { fierce = 1, eye = 1 } = {}) {
    // 입: 눈 뒤에서 살짝 올라가는 뱀의 입꼬리
    g.line('176,17 152,17 126,15 100,17 74,25 52,31 36,24', { w: 3, d: 1 });
    // 눈썹뼈와 눈
    g.shape([[94, -16, 1], [102, -17 - 11 * eye], [113, -18 - 11 * eye], [124, -15 - 5 * eye], [129, -10, 1], [119, -17 + 11 * eye], [105, -17 + 11 * eye]], { w: 2.6, f: 0.4 }); g.circle(112, -17, 9 * eye, { w: 1.8, f: 1.9, d: 2 }, 10); g.line([[113, -25 * eye], [111, -17], [113, -9]], { w: 2.6 });
    if (fierce) g.shape('78,-31! 100,-38 122,-32 139,-14! 124,-23 104,-28 90,-26', { w: 2.4, f: 2 });
    g.line('166,-10 172,-5 168,1', { w: 2.4 });
    // 입술 비늘, 머리판
    ['160,5 158,16', '142,3 139,15', '124,2 121,14', '104,3 101,16', '86,8 82,21', '68,14 63,27'].forEach((l) => g.line(l, { w: 1.6, t: 1 }));
    ['156,28 152,37', '134,30 130,40', '110,31 106,42', '86,35 82,45'].forEach((l) => g.line(l, { w: 1.6, t: 1, d: 3 }));
    g.line('168,4 146,2 122,0 98,2 76,9 56,16', { w: 1.7, t: 1 });
    g.line('140,-27 132,-18 134,-6 144,1', { w: 1.6, t: 1 }); g.line('92,-47 84,-36 66,-32 46,-36', { w: 1.7, t: 1 }); g.line('66,-32 60,-14 66,4', { w: 1.7, t: 1 }); g.line('40,-46 34,-30 40,-10 36,14', { w: 1.7, t: 1 });
}

/*
 * 등줄기의 물결무늬: 몸을 따라 흐르는 굽은 띠 하나.  centre(t) 등 가운데의 v, swing 좌우로 흔들리는 폭, thick 띠의 반폭
 */
function wavy(g, body, t0, t1, { gap = 84, swing = 0.34, thick = 0.2, centre = () => 0, w = 2.4, t = 1, f = 1.2, d = 1 } = {}) {
    const waves = Math.round(body.length * (t1 - t0) / gap); const n = waves * 6; const a = []; const b = []; const lim = (v) => Math.max(-0.92, Math.min(0.92, v));
    for (let i = 0; i <= n; i += 1) {
        const u = i / n; const T = t0 + (t1 - t0) * u; const c = centre(T); const end = Math.min(1, 7 * u, 7 * (1 - u)); const k = 1 - 0.6 * Math.min(1, Math.abs(c)); const q = Math.sin(u * waves * 2 * Math.PI);
        const m = c + q * swing * k * end; const h = thick * k * (0.1 + 0.9 * end) * (0.8 + 0.45 * Math.abs(q)); a.push(body.point(T, lim(m - h))); b.push(body.point(T, lim(m + h)));
    }
    g.shape([[...a[0], 1], ...a.slice(1, -1), [...a[n], 1], ...b.slice(1, -1).reverse()], { w, t, f, d });
}

/*
 * 굵은 몸을 움켜쥔 손(손등 쪽). 원점은 손목, +x 가 손가락 쪽, 쥔 몸의 가운데가 x=58 을 위아래로 지나고 엄지는 위로 뻗는다.
 *   bend: 팔뚝이 손목에서 위로 꺾이는 각(도).  팔뚝은 어깨 쪽으로 갈수록 빛이 잦아들며 사라진다.
 */
function hold(g, at, { bend = 25, arm = 165, f = 1, w = 2.8, d = 2 } = {}) {
    g.place(at, (h) => {
        const o = { t: 1, d }; const c = Math.cos(bend * Math.PI / 180); const s = Math.sin(bend * Math.PI / 180);
        const A = tube([[6, 0, 21], [-12, -2, 19.5], [-12 - arm * 0.25 * c, -arm * 0.25 * s, 22.5], [-12 - arm * 0.55 * c, -arm * 0.57 * s, 30], [-12 - arm * c, -arm * s, 32]], { cap: 'flat' });
        [0.07, 0.16, 0.27, 0.39, 0.52, 0.66, 0.8].forEach((k, j) => { const i = 6 - j; h.patch(A.slice(i / 7, Math.min(1, (i + 1.12) / 7)), { ...o, f: k * f, flat: false, soft: true }); });
        h.line(A.side(-1, 0, 0.94), { ...o, w }); h.line(A.side(1, 0, 1), { ...o, w });
        h.line([A.point(0.3, 0.1), A.point(0.45, 0.02), A.point(0.6, -0.2), A.point(0.76, -0.5)], { t: 1, w: 1.7, d: 3 }); h.line(A.side(0.62, 0.34, 0.66), { t: 1, w: 1.4, d: 3 }); h.line(A.side(-0.6, 0.26, 0.42), { t: 1, w: 1.4, d: 3 });
        // 손등과 네 손가락, 엄지
        h.shape('-20,-24! -2,-23 18,-31 28,-46 33,-63 40,-79 50,-86 59,-81 61,-67 58,-53 56,-43! 70,-46 86,-43 97,-36 101,-27 97,-19! 105,-14 109,-4 105,6! 110,11 110,20 103,27! 105,33 100,43 88,47 74,45 54,42 32,35 10,25 -14,16!', { ...o, w, f });
        h.line('97,-19 80,-20 64,-23', { ...o, w: 2.2 }); h.line('105,6 86,3 66,0', { ...o, w: 2.2 }); h.line('103,27 86,25 68,22', { ...o, w: 2.2 });
        h.line('56,-43 46,-33 33,-26 20,-23', { ...o, w: 2 }); // 엄지와 손등 사이의 골
        ['86,-40 91,-31 88,-23', '93,-15 97,-6 93,2', '94,9 97,17 93,23', '88,29 91,36 87,43'].forEach((l) => h.line(l, { t: 1, w: 1.5, d: 3 }));
        ['56,-38 63,-31 59,-24', '58,-17 65,-9 61,-2', '60,4 66,12 62,20', '58,25 63,32 58,39'].forEach((l) => h.line(l, { t: 1, w: 1.8 }));
        ['52,-28 32,-15 10,-8', '53,-9 32,-3 10,0', '54,12 32,9 10,8'].forEach((l) => h.line(l, { t: 1, w: 1.4, d: 3 }));
        h.line('46,-79 52,-82 56,-76 54,-68 47,-68', { t: 1, w: 1.5, d: 3 }); h.line('37,-60 45,-57 55,-58', { t: 1, w: 1.5, d: 3 });
        // 손목의 팔찌
        const near = A.slice(0.09, 0.2); h.shape(near.left.concat([near.ring(1, 0.35)[1]], near.right.slice().reverse(), [near.ring(0, 0.35)[1]]), { ...o, w: 2.4, f: f * 1.3 });
        [0.32, 0.68].forEach((t) => h.line(near.ring(t, 0.35), { t: 1, w: 1.6 }));
    });
}

module.exports = { coil, ridge, fan, tongue, joined, bellyBands, marks, wavy, hold, SNAKE, snakeFace };
