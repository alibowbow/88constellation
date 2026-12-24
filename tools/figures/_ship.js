// 배와 연장 묶음(Pup·Vel·Pyx·Sge·Sct·Cru)의 공통 부품: 밧줄, 물마루, 긴 깃발, 둥근 방패, 징, 잎.
const { resample, mix, frame, polar, pts, along } = require('./lib');
const { RAD } = require('./_instruments');

// 꼬아 만든 밧줄: 두 점 또는 점 목록.  sag 늘어지는 깊이  twist 꼬임 간격(0 이면 없음)
function rope(g, v, { sag = 0, w = 3, t = 1, d = 1, twist = 0 } = {}) {
    let p = pts(v); if (p.length === 2) { const m = mix(p[0], p[1], 0.5); p = [p[0], [m[0], m[1] + sag], p[1]]; }
    g.line(p, { w, t, d });
    if (twist) { const n = Math.max(3, Math.round(p.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0) / twist)); along(p, n, (q, a, u, i) => { if (i && i < n - 1) g.line([polar(q, 4, a - 0.8), polar(q, 4, a - 0.8 + Math.PI)], { w: 1.4, t, d: 3 }); }); }
}

/*
 * 한 장으로 이어진 바다: 물마루 [x, y, 크기] 를 왼쪽에서 오른쪽으로 잇고 아래는 배처럼 휜 물결선으로 닫는다. 물마루는 오른쪽으로 말린다(way -1 이면 왼쪽).
 */
function sea(g, list, { x0 = -60, x1 = 1060, y = 960, depth = 56, f = 0.85, w = 3, way = 1 } = {}) {
    const at = ([cx, cy, s], v) => pts(v).map((q) => [cx - way * q[0] * s, cy + q[1] * s]); const top = [];
    list.forEach((c) => { const q = at(c, '112,2 74,-12 42,-34 12,-58 -20,-67 -46,-56 -22,-40 -20,-22 -40,-6 -78,2'); top.push(...(way > 0 ? q : q.reverse())); });
    const low = (u, k) => [x0 + (x1 - x0) * u, y + depth * k * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, u))), 0.6) + 5 * Math.sin(u * 34 + k * 5)];
    const under = Array.from({ length: 21 }, (_, i) => low(i / 20, 1)); under[0].push(1); under[20].push(1);
    g.patch([under[0], ...top, ...under.slice(1).reverse()], { t: 1, f, flat: false, soft: true });
    list.forEach((c) => {
        g.line(at(c, '150,7 112,2 74,-12 42,-34 12,-58 -20,-67 -48,-56 -60,-36 -52,-19 -36,-17 -29,-29 -38,-38'), { w, t: 1, d: 1 });
        g.line(at(c, '-14,-46 -14,-24 -30,-6 -64,4 -120,10'), { w: w * 0.85, t: 1, d: 1 });
        g.line(at(c, '128,20 84,8 48,-10 20,-32 -6,-48'), { w: 1.8, t: 1 }); g.line(at(c, '92,24 50,8 22,-12 6,-28'), { w: 1.5, t: 1, d: 3 });
    });
    const run = (k, a, b, wide) => g.line(Array.from({ length: k > 0.9 ? 21 : 13 }, (_, i, n = k > 0.9 ? 20 : 12) => low(a + (b - a) * i / n, k)), { w: wide, t: 1, d: k > 0.9 ? 1 : 2 });
    run(1, 0, 1, 2.6); run(0.45, 0.1, 0.6, 1.8); run(0.25, 0.62, 0.94, 1.8);
}

// 소용돌이로 끝나는 줄기의 중심선: base 점들을 지나 C 를 반지름 r 로 감아 든다.  way -1 이면 위를 지나 왼쪽으로 감긴다
function volute(base, C, r, { from = -60, turn = 400, way = -1, r0 = 10, r1 = 5, end = 0.3 } = {}) {
    const out = pts(base).map((q) => [q[0], q[1]]); const n = 9;
    for (let i = 0; i <= n; i += 1) out.push(polar(C, r * (1 - (1 - end) * Math.pow(i / n, 0.85)), (from + way * turn * i / n) * RAD));
    return out.map((q, i) => [q[0], q[1], r0 + (r1 - r0) * i / (out.length - 1)]);
}

// 긴 깃발: 길을 따라 너비가 줄며 굽이치고 끝이 제비 꼬리로 갈라진다.  at(u, v) 를 돌려준다
function pennant(g, path, { wide = [20, 9], fork = 0.12, w = 3, t = 1, f = 1.3, d = 1, stripes = 1 } = {}) {
    const P = resample(path, 121);
    const at = (u, v, c) => { const i = Math.max(1, Math.min(119, Math.round(u * 120))); const a = P[i - 1]; const b = P[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const k = v * (wide[0] + (wide[1] - wide[0]) * u); const p = P[Math.round(u * 120)]; return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k, c]; };
    const n = 11; const edge = (v) => Array.from({ length: n }, (_, i) => at(i / (n - 1), v, i === 0 || i === n - 1 ? 1 : 0));
    g.shape(edge(1).concat([at(1 - fork, 0, 1)], edge(-1).reverse()), { w, t, f, d });
    for (let i = 0; i < stripes; i += 1) { const v = stripes > 1 ? -0.4 + 0.8 * i / (stripes - 1) : 0; g.line(Array.from({ length: 8 }, (_, j) => at(0.03 + (0.92 - fork) * j / 7, v)), { w: 1.6, t, d: 3 }); }
    return at;
}

// 뱃전에 거는 둥근 방패.  kind: 'star' 'spiral' 'petal' 'ring'   k 가로로 눌린 정도
function shield(g, x, y, r, kind = 'star', { k = 1, rot = 0, w = 3.2, f = 1.8 } = {}) {
    g.place({ x, y, rot }, (h) => {
        const p = (rr, a) => [rr * k * Math.cos(a * RAD), rr * Math.sin(a * RAD)];
        h.ellipse(0, 0, r * k, r, 0, { w, f }, 14); h.ellipse(0, 0, r * k * 0.78, r * 0.78, 0, { w: 1.7, f: f * 0.75, d: 2 }, 14);
        if (kind === 'star') { const q = []; for (let i = 0; i < 16; i += 1) q.push([...p(r * (i % 2 ? 0.25 : 0.66), i * 22.5 - 90), 1]); h.shape(q, { w: 1.7, t: 1, f: 1.7, d: 2 }); }
        if (kind === 'petal') { for (let i = 0; i < 6; i += 1) { const a = i * 60 - 90; h.shape([[0, 0, 1], p(r * 0.42, a - 26), [...p(r * 0.7, a), 1], p(r * 0.42, a + 26)], { w: 1.5, t: 1, f: 1.5, d: 2 }); } h.ellipse(0, 0, r * k * 0.13, r * 0.13, 0, { w: 1.5, d: 2, f: 2 }, 8); }
        if (kind === 'spiral') for (let i = 0; i < 4; i += 1) h.line([0.1, 0.28, 0.46, 0.62, 0.7].map((q, j) => p(r * q, i * 90 + j * 32)), { w: 2.2, t: 1 });
        if (kind === 'ring') { h.ellipse(0, 0, r * k * 0.5, r * 0.5, 0, { w: 1.6, t: 1, f, d: 2 }, 12); h.ellipse(0, 0, r * k * 0.2, r * 0.2, 0, { w: 2, f: 2, d: 2 }, 8); }
    });
}

// 선을 따라 박은 징
function studs(g, v, n, r = 4, { closed = false, t = 0, d = 2, f = 1.8, w = 1.6 } = {}) { along(v, n, (p) => g.circle(p[0], p[1], r, { w, t, d, f }, 7), closed); }

// 잎 한 장: a 밑동 → b 끝
function leaf(g, a, b, wide = 0.22, { bend = 0.08, w = 2.4, t = 1, f = 1.3, d = 1, vein = true } = {}) {
    const q = frame(a, b); const L = q.length_; const c = (s) => bend * L * Math.sin(Math.PI * s);
    g.shape([q(0, 0, 1), q(L * 0.25, c(0.25) - wide * L * 0.7), q(L * 0.52, c(0.52) - wide * L * 0.9), q(L * 0.8, c(0.8) - wide * L * 0.45), q(L, 0, 1), q(L * 0.8, c(0.8) + wide * L * 0.45), q(L * 0.52, c(0.52) + wide * L * 0.9), q(L * 0.25, c(0.25) + wide * L * 0.7)], { w, t, f, d });
    if (vein) g.line([q(L * 0.06, c(0.06)), q(L * 0.5, c(0.5)), q(L * 0.9, c(0.9))], { w: 1.4, t, d: 3 });
}

module.exports = { rope, sea, volute, pennant, shield, studs, leaf };
