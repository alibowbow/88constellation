/*
 * 별빛 선화 그림 도구. 좌표는 성도 좌표(1000×1000, 별 위치와 동일)이고 y 는 아래로 커진다.
 * 쓰는 법과 화풍은 GUIDE.md, 보기는 Ori.js · Pav.js · Cir.js.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// 앱의 엔진(figures.js)이 쓰는 곡선 계산을 그대로 빌려 쓴다. 여기서 본 모양 = 화면에 나오는 모양.
const box = { window: {}, document: { createElement() { return {}; } } };
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'figures.js'), 'utf8'), box);
const engine = box.window.SkyFigure;

const TAU = Math.PI * 2;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const random = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

// '10,20 30,40! 50,60' → [[10,20],[30,40,1],[50,60]]   ! 는 꺾이는 점
function pts(v) {
    if (typeof v === 'string') {
        return v.trim().split(/\s+/).map((token) => {
            const q = token.replace('!', '').split(',').map(Number);
            if (q.length < 2 || q.some((n) => !Number.isFinite(n))) throw new Error(`점을 읽을 수 없습니다: "${token}"`);
            return token.endsWith('!') ? [q[0], q[1], 1] : [q[0], q[1]];
        });
    }
    return v && v.outline ? v.outline : v;
}
// '10,20,8 30,40,12' → [[10,20,8],[30,40,12]]   세 번째는 반지름
function triples(v) {
    if (typeof v !== 'string') return v;
    return v.trim().split(/\s+/).map((token) => {
        const q = token.split(',').map(Number);
        if (q.length !== 3 || q.some((n) => !Number.isFinite(n))) throw new Error(`x,y,반지름 이 아닙니다: "${token}"`);
        return q;
    });
}
const flat = (list) => list.flatMap((q) => [q[0], q[1]]);
const cornersOf = (list) => list.reduce((out, q, i) => { if (q[2]) out.push(i); return out; }, []);
// 조절점 → 화면에 그려질 촘촘한 곡선
const dense = (v, closed) => { const p = pts(v); return Array.from(engine.trace({ k: closed ? 's' : 'l', p: flat(p), c: cornersOf(p) }), (q) => [q[0], q[1]]); };
const inside = (x, y, line) => engine.inside(x, y, line);

function lengthsOf(line) {
    const out = [0];
    for (let i = 1; i < line.length; i += 1) out.push(out[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    return out;
}
// 곡선을 길이가 같은 n 개의 점으로
function resample(v, n, closed) {
    const line = dense(v, closed);
    const lengths = lengthsOf(line);
    const total = lengths[lengths.length - 1];
    let j = 0;
    return Array.from({ length: n }, (_, i) => {
        const want = total * i / (closed ? n : n - 1);
        while (j < lengths.length - 2 && lengths[j + 1] < want) j += 1;
        return mix(line[j], line[j + 1], Math.min(1, (want - lengths[j]) / Math.max(1e-6, lengths[j + 1] - lengths[j])));
    });
}
// 모양을 거의 그대로 두고 점의 수를 줄인다
function simplify(list, tolerance) {
    if (list.length < 3) return list;
    const keep = new Uint8Array(list.length);
    keep[0] = 1; keep[list.length - 1] = 1;
    const stack = [[0, list.length - 1]];
    while (stack.length) {
        const [a, b] = stack.pop();
        const [ax, ay] = list[a]; const dx = list[b][0] - ax; const dy = list[b][1] - ay; const size = Math.hypot(dx, dy);
        let far = 0; let index = -1;
        for (let i = a + 1; i < b; i += 1) {
            const d = size > 1e-6 ? Math.abs((list[i][0] - ax) * dy - (list[i][1] - ay) * dx) / size : Math.hypot(list[i][0] - ax, list[i][1] - ay);
            if (d > far) { far = d; index = i; }
        }
        if (far > tolerance) { keep[index] = 1; stack.push([a, index], [index, b]); }
    }
    return list.filter((_, i) => keep[i]);
}

// p0 에서 p1 을 향하는 자리표: (앞으로 u, 오른쪽으로 v) → 성도 좌표.  f.length_ 는 두 점 사이 거리
const frame = (p0, p1) => {
    const dx = p1[0] - p0[0]; const dy = p1[1] - p0[1]; const l = Math.hypot(dx, dy) || 1; const a = [dx / l, dy / l];
    const f = (u, v, c) => [p0[0] + a[0] * u - a[1] * v, p0[1] + a[1] * u + a[0] * v, c];
    f.length_ = l;
    return f;
};

/*
 * 중심선과 반지름으로 만드는 긴 몸통: 뱀, 꼬리, 목, 팔다리, 뿔, 나뭇가지.
 *   tube('x,y,반지름 x,y,반지름 ...', { cap: 'round' | 'point' | 'flat' | [시작, 끝] })
 * 돌려주는 것
 *   .outline         닫힌 윤곽(g.shape, blend 에 그대로 넣을 수 있다)
 *   .left .right     양쪽 옆선    .point(t, v)  길이 비율 t(0~1), 옆으로 v(-1 왼쪽 ~ 1 오른쪽) 자리
 *   .side(v, t0, t1) 옆으로 v 만큼 떨어져 몸통을 따라가는 선    .ring(t, bulge) 몸통을 가로지르는 띠
 *   .slice(t0, t1)   잘라 낸 몸통(몸이 자기 위로 겹칠 때 뒤쪽부터 나눠 그린다)
 */
function tube(v, { cap = 'round' } = {}) {
    const c = triples(v);
    const body = engine.spine(c.flatMap((q) => [q[0], q[1]]), c.map((q) => q[2]));
    const caps = Array.isArray(cap) ? cap : [cap, cap];
    const n = Math.max(8, Math.ceil(body.length / 5));
    const edge = (side) => {
        const out = [];
        for (let i = 0; i <= n; i += 1) {
            const s = body.at(i / n);
            const q = [s.x + s.nx * s.r * side, s.y + s.ny * s.r * side];
            const last = out[out.length - 1];
            // 급하게 휜 안쪽에서 옆선이 뒤로 접히는 부분은 버린다
            if (last && (q[0] - last[0]) * s.tx + (q[1] - last[1]) * s.ty <= 0.01) continue;
            out.push(q);
        }
        return simplify(out, 0.45);
    };
    const left = edge(-1); const right = edge(1);
    const capPoints = (t, kind, from, to) => {
        const s = body.at(t); const way = t ? 1 : -1;
        if (kind === 'point') return [[s.x + s.tx * way * s.r * 0.9, s.y + s.ty * way * s.r * 0.9, 1]];
        if (kind === 'flat') return [];
        return [-0.6, 0, 0.6].map((a) => { const b = a * way * from; return [s.x + s.tx * way * Math.cos(b * 1.05) * s.r * 0.98 - s.nx * Math.sin(b * 1.35) * s.r * -way * way, s.y + s.ty * way * Math.cos(b * 1.05) * s.r * 0.98 - s.ny * Math.sin(b * 1.35) * s.r * -way * way]; });
    };
    const mark = (list, kinds) => list.map((q, i) => ((i === 0 && kinds[0] === 'flat') || (i === list.length - 1 && kinds[1] === 'flat') ? [q[0], q[1], 1] : [q[0], q[1]]));
    const endCap = capPoints(1, caps[1], 1); const startCap = capPoints(0, caps[0], 1);
    const outline = mark(left, caps).concat(endCap, mark(right, caps).reverse(), startCap);
    const shell = (open) => { // 한쪽이 몸에 붙는 팔다리의 윤곽선(붙는 쪽은 선을 긋지 않는다)
        if (open === 'start') return left.concat(endCap, right.slice().reverse());
        if (open === 'end') return left.slice().reverse().concat(startCap.slice().reverse(), right);
        return null;
    };
    const self = {
        outline, left, right, shell, length: body.length, centre: c,
        at: (t) => body.at(t),
        point: (t, side = 0) => body.point(t, side),
        side: (side, t0 = 0, t1 = 1, count) => { const m = count || Math.max(3, Math.ceil(body.length * Math.abs(t1 - t0) / 40) + 1); return Array.from({ length: m }, (_, i) => body.point(t0 + (t1 - t0) * i / (m - 1), side)); },
        ring: (t, bulge = 0.35, v0 = -1, v1 = 1) => { const s = body.at(t); return [v0, (v0 + v1) / 2, v1].map((side, i) => { const push = i === 1 ? bulge * s.r : 0; return [s.x + s.nx * side * s.r + s.tx * push, s.y + s.ny * side * s.r + s.ty * push]; }); },
        slice: (t0, t1, options) => { const m = Math.max(3, Math.ceil(body.length * (t1 - t0) / 30) + 1); return tube(Array.from({ length: m }, (_, i) => { const s = body.at(t0 + (t1 - t0) * i / (m - 1)); return [s.x, s.y, s.r]; }), { cap: 'flat', ...options }); }
    };
    return self;
}

const ellipsePoints = (cx, cy, rx, ry = rx, rot = 0, n = 12) => {
    const c = Math.cos(rot * Math.PI / 180); const s = Math.sin(rot * Math.PI / 180);
    return Array.from({ length: n }, (_, i) => { const x = rx * Math.cos(i / n * TAU); const y = ry * Math.sin(i / n * TAU); return [cx + x * c - y * s, cy + x * s + y * c]; });
};

/*
 * 여러 덩어리를 이음매 없이 한 몸으로 합친다(어깨·엉덩이·목이 부드럽게 이어지는 동물 몸).
 *   blend([몸통, 목, 머리, 다리...], { soften: 이음매를 둥글리는 정도(기본 14), cut: [파낼 모양] })
 * 재료는 tube, ellipsePoints, 닫힌 점 목록 무엇이든 된다.
 * 돌려주는 것: .outline 가장 큰 바깥 윤곽  .outers 바깥 윤곽들  .holes 안쪽 구멍들
 */
function blend(shapes, { soften = 14, cut = [] } = {}) {
    const lines = shapes.map((v) => dense(v, true)); const cuts = cut.map((v) => dense(v, true));
    const all = lines.flat(); const margin = soften + 8;
    const x0 = Math.min(...all.map((p) => p[0])) - margin; const x1 = Math.max(...all.map((p) => p[0])) + margin;
    const y0 = Math.min(...all.map((p) => p[1])) - margin; const y1 = Math.max(...all.map((p) => p[1])) + margin;
    const cell = Math.max(1.6, Math.min(4, Math.max(x1 - x0, y1 - y0) / 230));
    const w = Math.ceil((x1 - x0) / cell) + 1; const h = Math.ceil((y1 - y0) / cell) + 1;
    const field = (line) => {
        const bx0 = Math.min(...line.map((p) => p[0])) - margin; const bx1 = Math.max(...line.map((p) => p[0])) + margin;
        const by0 = Math.min(...line.map((p) => p[1])) - margin; const by1 = Math.max(...line.map((p) => p[1])) + margin;
        const out = new Float32Array(w * h).fill(1e6);
        for (let j = Math.max(0, Math.floor((by0 - y0) / cell)); j < Math.min(h, (by1 - y0) / cell + 1); j += 1) {
            for (let i = Math.max(0, Math.floor((bx0 - x0) / cell)); i < Math.min(w, (bx1 - x0) / cell + 1); i += 1) {
                const x = x0 + i * cell; const y = y0 + j * cell; let best = 1e12; let hit = false;
                for (let a = 0, b = line.length - 1; a < line.length; b = a, a += 1) {
                    const ax = line[a][0]; const ay = line[a][1]; const dx = line[b][0] - ax; const dy = line[b][1] - ay;
                    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
                    const ex = x - ax - dx * t; const ey = y - ay - dy * t; const d = ex * ex + ey * ey; if (d < best) best = d;
                    if ((ay > y) !== (line[b][1] > y) && x < dx * (y - ay) / dy + ax) hit = !hit;
                }
                out[j * w + i] = hit ? -Math.sqrt(best) : Math.sqrt(best);
            }
        }
        return out;
    };
    const total = field(lines[0]);
    lines.slice(1).forEach((line) => { const d = field(line); for (let i = 0; i < total.length; i += 1) { const a = total[i]; const b = d[i]; const q = Math.max(soften - Math.abs(a - b), 0) / soften; total[i] = Math.min(a, b) - q * q * soften / 4; } });
    cuts.forEach((line) => { const d = field(line); for (let i = 0; i < total.length; i += 1) total[i] = Math.max(total[i], -d[i]); });
    // 등고선 따라가기(값이 0 인 곳)
    const next = new Map(); const key = (a, b) => `${a}:${b}`; const where = new Map();
    const cross = (i, j, vertical) => {
        const id = key(vertical ? 'v' : 'h', j * w + i);
        if (!where.has(id)) { const a = total[j * w + i]; const b = vertical ? total[(j + 1) * w + i] : total[j * w + i + 1]; const t = a / (a - b); where.set(id, vertical ? [x0 + i * cell, y0 + (j + t) * cell] : [x0 + (i + t) * cell, y0 + j * cell]); }
        return id;
    };
    for (let j = 0; j < h - 1; j += 1) {
        for (let i = 0; i < w - 1; i += 1) {
            const a = total[j * w + i] < 0 ? 1 : 0; const b = total[j * w + i + 1] < 0 ? 1 : 0; const c = total[(j + 1) * w + i + 1] < 0 ? 1 : 0; const d = total[(j + 1) * w + i] < 0 ? 1 : 0;
            const code = a * 8 + b * 4 + c * 2 + d; if (code === 0 || code === 15) continue;
            const T = () => cross(i, j, false); const R = () => cross(i + 1, j, true); const B = () => cross(i, j + 1, false); const L = () => cross(i, j, true);
            // 안쪽이 진행 방향의 오른쪽에 오도록 잇는다
            const link = (p, q) => next.set(p, q);
            switch (code) {
                case 1: link(B(), L()); break; case 2: link(R(), B()); break; case 3: link(R(), L()); break; case 4: link(T(), R()); break;
                case 5: link(T(), L()); link(B(), R()); break; case 6: link(T(), B()); break; case 7: link(T(), L()); break; case 8: link(L(), T()); break;
                case 9: link(B(), T()); break; case 10: link(R(), T()); link(L(), B()); break; case 11: link(R(), T()); break; case 12: link(L(), R()); break;
                case 13: link(B(), R()); break; case 14: link(L(), B()); break; default:
            }
        }
    }
    const loops = [];
    while (next.size) {
        const first = next.keys().next().value; const loop = []; let id = first;
        while (next.has(id)) { loop.push(where.get(id)); const n = next.get(id); next.delete(id); id = n; }
        if (loop.length > 8) loops.push(loop);
    }
    const area = (loop) => loop.reduce((sum, p, i) => { const q = loop[(i + 1) % loop.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
    const tidy = (loop) => {
        // 가장 먼 점에서 시작해 줄여야 시작점이 도드라지지 않는다
        const half = Math.floor(loop.length / 2);
        const a = simplify(loop.slice(0, half + 1), 0.7); const b = simplify(loop.slice(half).concat([loop[0]]), 0.7);
        const list = a.slice(0, -1).concat(b.slice(0, -1));
        return list.map((p, i) => {
            const u = list[(i + list.length - 1) % list.length]; const v = list[(i + 1) % list.length];
            const turn = Math.abs(Math.atan2((p[0] - u[0]) * (v[1] - p[1]) - (p[1] - u[1]) * (v[0] - p[0]), (p[0] - u[0]) * (v[0] - p[0]) + (p[1] - u[1]) * (v[1] - p[1])));
            return turn > 1.45 ? [p[0], p[1], 1] : [p[0], p[1]];
        });
    };
    const sorted = loops.map((loop) => ({ loop, a: area(loop) })).filter((q) => Math.abs(q.a) > 30).sort((p, q) => Math.abs(q.a) - Math.abs(p.a));
    if (!sorted.length) throw new Error('blend: 남은 모양이 없습니다');
    const sign = Math.sign(sorted[0].a);
    const outers = sorted.filter((q) => Math.sign(q.a) === sign).map((q) => tidy(q.loop)); const holes = sorted.filter((q) => Math.sign(q.a) !== sign).map((q) => tidy(q.loop));
    return { outline: outers[0], outers, holes };
}

class Figure {
    constructor() { this.parts = []; this.m = [1, 0, 0, 1, 0, 0]; }

    // 이 안에서 그린 것은 (x, y)로 옮겨지고 s 배 커지고 rot 도 돌고 flip 이면 좌우가 바뀐다. (ox, oy)가 기준점.
    place({ x = 0, y = 0, s = 1, rot = 0, flip = false, ox = 0, oy = 0 }, draw) {
        const before = this.m; const c = Math.cos(rot * Math.PI / 180) * s; const q = Math.sin(rot * Math.PI / 180) * s; const f = flip ? -1 : 1;
        const n = [c * f, q * f, -q, c, x - (c * f * ox - q * oy), y - (q * f * ox + c * oy)];
        this.m = [before[0] * n[0] + before[2] * n[1], before[1] * n[0] + before[3] * n[1], before[0] * n[2] + before[2] * n[3], before[1] * n[2] + before[3] * n[3], before[0] * n[4] + before[2] * n[5] + before[4], before[1] * n[4] + before[3] * n[5] + before[5]];
        try { draw(this); } finally { this.m = before; }
        return this;
    }

    get size() { return Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2])); }
    get flipped() { return this.m[0] * this.m[3] - this.m[1] * this.m[2] < 0; }

    add(k, v, o, extra) {
        const list = pts(v).map((q) => [this.m[0] * q[0] + this.m[2] * q[1] + this.m[4], this.m[1] * q[0] + this.m[3] * q[1] + this.m[5], q[2]]);
        if (list.length < (k === 's' ? 3 : 2)) throw new Error('점이 모자랍니다');
        if (list.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) throw new Error('좌표에 숫자가 아닌 값이 있습니다');
        if (k === 's' && Math.hypot(list[0][0] - list[list.length - 1][0], list[0][1] - list[list.length - 1][1]) < 0.4) list.pop();
        const xs = list.map((q) => q[0]); const ys = list.map((q) => q[1]);
        const unit = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < 150 ? 2 : 1; // 작은 조각은 0.5 단위까지
        const part = { k, p: list.flatMap((q) => [Math.round(q[0] * unit) / unit, Math.round(q[1] * unit) / unit]) };
        const c = cornersOf(list);
        if (c.length && k !== 'u') part.c = c;
        if (o.w) part.w = Math.round(o.w * 10) / 10; if (o.t) part.t = o.t; if (o.d && o.d > 1) part.d = o.d; if (o.f) part.f = Math.round(o.f * 100) / 100; if (o.flat) part.e = 1; if (o.soft) part.e = 2;
        Object.assign(part, extra);
        this.parts.push(part);
        return this;
    }

    // 닫힌 면. 아래에 그린 것을 가린다.  w 윤곽 굵기(0 이면 윤곽 없음)  f 면의 밝기  t 색(0 금 1 하늘)  d 자세함(1~3)
    shape(v, o = {}) { return this.add('s', v, { w: 4, f: 1, ...o }); }
    // 윤곽 없는 면: 이음매를 덮거나 살을 채울 때. 보이는 윤곽은 contour 로 따로 긋는다.
    patch(v, o = {}) { return this.add('s', v, { f: 1, flat: true, ...o, w: 0 }); }
    // 굵은 윤곽선(열린 선)
    contour(v, o = {}) { return this.add('l', v, { w: 4, d: 1, ...o }); }
    // 세부 선. 양끝이 가늘어진다.
    line(v, o = {}) { return this.add('l', v, { w: 2.4, d: 2, ...o }); }
    circle(x, y, r, o = {}, n = 10) { return this.shape(ellipsePoints(x, y, r, r, 0, n), o); }
    ellipse(x, y, rx, ry, rot = 0, o = {}, n = 14) { return this.shape(ellipsePoints(x, y, rx, ry, rot, n), o); }
    arc(x, y, r, a0, a1, o = {}) { const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 0.09)); return this.line(Array.from({ length: n + 1 }, (_, i) => polar([x, y], r, a0 + (a1 - a0) * i / n)), o); }

    // 긴 몸통. open: 'start' 는 시작 쪽이, 'end' 는 끝 쪽이, 'both' 는 양쪽이 다른 몸에 붙는다(붙는 쪽에는 윤곽을 긋지 않는다)
    tube(v, { open, cap, ...o } = {}) {
        const body = v && v.outline ? v : tube(v, { cap: cap || (open === 'both' ? 'flat' : open === 'start' ? ['flat', 'round'] : open === 'end' ? ['round', 'flat'] : 'round') });
        if (!open) { this.shape(body, { f: 1.7, ...o }); return body; }
        const { w = 4, ...rest } = o;
        this.patch(body, { f: 1.7, flat: false, soft: true, ...rest });
        if (w) (open === 'both' ? [body.left, body.right] : [body.shell(open)]).forEach((l) => this.contour(l, { w, t: o.t, d: o.d || 1 }));
        return body;
    }

    // 이음매 없이 합친 몸(blend 참고)
    blend(list, { soften, cut, ...o } = {}) {
        const body = blend(list, { soften, cut });
        body.outers.forEach((q) => this.shape(q, { f: 1.8, ...o }));
        body.holes.forEach((q) => this.shape(q, { ...o, f: 0 }));
        return body;
    }

    // 다각형 안을 비늘로 채운다. angle: 비늘 끝이 향하는 쪽(도, 0 오른쪽 90 아래)
    scales(v, { size = 14, angle = 0, ...o } = {}) {
        const a = angle * Math.PI / 180; const dx = this.m[0] * Math.cos(a) + this.m[2] * Math.sin(a); const dy = this.m[1] * Math.cos(a) + this.m[3] * Math.sin(a);
        return this.add('c', v, { w: 1.6, t: 1, d: 2, ...o }, { z: Math.round(size * this.size * 10) / 10, a: Math.round(Math.atan2(dy, dx) * 180 / Math.PI) });
    }

    // tube 위의 무늬.  kind: 'scale' 비늘 'band' 배의 띠 'diamond' 마름모   from~to: 옆 방향 범위(-1~1)
    pattern(body, { kind = 'scale', size = 14, from = -0.94, to = 0.94, ...o } = {}) {
        const c = body.centre; const flip = this.flipped; const v = flip ? [-to, -from] : [from, to];
        return this.add('u', c.map((q) => [q[0], q[1]]), { w: 1.5, t: 1, d: 2, ...o }, { r: c.map((q) => Math.round(q[2] * this.size * 10) / 10), z: Math.round(size * this.size * 10) / 10, m: { scale: 0, band: 1, diamond: 2 }[kind], v });
    }

    // 털: 선을 따라 짧은 가닥.  side: 1 진행 방향의 오른쪽 -1 왼쪽 0 양쪽   lean: 눕는 각(0 이면 선과 나란히, 1.57 이면 곧게 선다)
    fur(v, { gap = 9, len = [14, 14], side = 1, lean = 0.6, wild = 0.7, n, ...o } = {}) {
        const span = lengthsOf(dense(v, false)).pop(); const l = Array.isArray(len) ? len : [len, len];
        return this.add('b', v, { w: 1.6, d: 2, ...o }, { n: n || Math.max(2, Math.round(span / gap)), r: [0, l[0] / 1.36 * this.size, l[1] / 1.36 * this.size].map((q) => Math.round(q * 10) / 10), s: this.flipped ? -side : side, q: lean, j: wild });
    }

    // 깃가지: 깃대 양쪽으로 n 쌍
    barbs(v, n, r, o = {}) { return this.add('b', v, { w: 1.3, d: 3, ...o }, { n, r: [r[0], r[1] * this.size, r[2] * this.size].map((q) => Number(q.toFixed(2))) }); }

    /*
     * 날개: 앞 가장자리(어깨→날개 끝)와 뒤 가장자리(깃 끝이 닿는 곳, 어깨 쪽→날개 끝 쪽) 사이에 깃을 겹쳐 깐다.
     *   rows: [[길이 비율, 깃 수], ...] 긴 깃부터. 다 그린 뒤 앞 가장자리에 팔(tube)을 얹으면 뿌리가 가려진다.
     *   top: 'root' 어깨 쪽 깃이 위로 온다(기본) | 'tip' 날개 끝 쪽이 위로   tip: 'round' | 'point'   bend: 깃이 휘는 정도
     */
    wing(lead, trail, { rows = [[1, 13], [0.6, 11], [0.34, 9]], top = 'root', tip = 'round', bend = 0.06, spread = 1.2, shaft = true, barbs: hairs = false, w = 2.6, t = 1, f = 1, d = 1 } = {}) {
        const A = resample(lead, 61); const B = resample(trail, 61);
        const pick = (list, u) => { const q = Math.max(0, Math.min(1, u)) * 60; const i = Math.min(59, Math.floor(q)); return mix(list[i], list[i + 1], q - i); };
        rows.forEach(([reach, count], row) => {
            for (let j = 0; j < count; j += 1) {
                const i = top === 'root' ? count - 1 - j : j; const u = (i + 0.5) / count; const half = 0.5 / count;
                const base = pick(A, u); const end = mix(base, pick(B, u), reach); const f2 = frame(base, end); const L = f2.length_;
                const near = (e) => { const p = mix(pick(A, u + e), pick(B, u + e), reach); return p; };
                const p = near(-half); const q = near(half); const wide = Math.max(3, Math.abs((q[0] - p[0]) * (f2(0, 1)[0] - base[0]) + (q[1] - p[1]) * (f2(0, 1)[1] - base[1])) / 2 * spread);
                const c = (s) => bend * L * Math.sin(Math.PI * Math.min(1, s)) * (top === 'root' ? 1 : -1);
                const at = (s, v, corner) => f2(L * s, c(s) + v * wide, corner);
                const sharp = tip === 'point';
                this.shape([at(0, -0.35, 1), at(0.4, -0.85), at(0.78, -1), at(0.94, sharp ? -0.45 : -0.68), at(1, 0, sharp ? 1 : 0), at(0.94, sharp ? 0.45 : 0.68), at(0.78, 1), at(0.4, 0.85), at(0, 0.35, 1)], { w: row ? w * 0.82 : w, t, f: f * (row ? 1.1 : 1), d: row ? Math.max(2, d) : d });
                if (shaft) this.line([at(0.12, 0), at(0.55, 0), at(0.93, 0)], { w: 1.4, t, d: 3 });
                if (hairs) this.barbs([at(0.3, 0), at(0.62, 0), at(0.92, 0)], Math.max(4, Math.round(L / 13)), [0, wide * 0.55, wide * 0.7], { t });
            }
        });
        return this;
    }

    /*
     * 갈기·머리카락·꼬리털·불꽃: 뿌리선(root)에서 끝선(tip)까지 휘어 나가는 털 뭉치 n 개를 겹친다.
     *   bend: 한쪽으로 휘는 정도(+ 는 뿌리→끝을 볼 때 오른쪽)   wave: S 자로 굽이치는 정도   fat: 굵기   wild: 길이와 휨을 들쭉날쭉하게
     *   top: 'start' 선의 시작 쪽 뭉치가 위로 온다 | 'end'   strands: 뭉치마다 넣는 결의 수
     */
    locks(root, tip, n, { bend = 0.1, wave = 0.07, fat = 1.35, wild = 0.4, top = 'start', strands = 1, seed = 11, w = 3, f = 1.4, ...o } = {}) {
        const A = resample(root, 81); const B = resample(tip, 81); const rnd = random(seed);
        const pick = (list, u) => { const q = Math.max(0, Math.min(1, u)) * 80; const i = Math.min(79, Math.floor(q)); return mix(list[i], list[i + 1], q - i); };
        const all = Array.from({ length: n }, (_, i) => ({ u: (i + 0.5) / n, long: 1 - wild * 0.45 * rnd() * (i % 2 ? 1 : 0.35), b: bend * (1 + wild * (rnd() - 0.5) * 1.6), v: wave * (1 + wild * (rnd() - 0.5) * 1.6) }));
        (top === 'start' ? all.reverse() : all).forEach(({ u, long, b, v }) => {
            const base = pick(A, u); const f2 = frame(base, mix(base, pick(B, u), long)); const L = f2.length_; const side = f2(0, 1);
            const across = (list, reach) => { const p = pick(list, u - 0.5 / n); const q = pick(list, u + 0.5 / n); return Math.abs((q[0] - p[0]) * (side[0] - base[0]) + (q[1] - p[1]) * (side[1] - base[1])) / 2 * reach; };
            const w0 = Math.max(2, across(A, fat)); const w1 = Math.max(3, across(B, fat));
            const at = (s, k, corner) => f2(L * s, L * (b * Math.sin(Math.PI * s) + v * Math.sin(2 * Math.PI * s)) + k * (w0 + (w1 - w0) * s), corner);
            this.shape([at(-0.04, -0.75, 1), at(0.22, -0.98), at(0.48, -0.82), at(0.74, -0.44), at(1, 0, 1), at(0.78, 0.3), at(0.52, 0.72), at(0.24, 0.98), at(-0.04, 0.75, 1)], { w, f, ...o });
            for (let i = 0; i < strands; i += 1) { const k = strands > 1 ? -0.45 + 0.9 * i / (strands - 1) : 0.05; this.line([at(0.08 + 0.06 * (i % 2), k), at(0.34, k), at(0.6, k * 0.8), at(0.84, k * 0.35)], { w: 1.6, t: o.t, d: 3 }); }
        });
        return this;
    }

    /*
     * 늘어진 천: 치마·망토·돛·깃발. 왼쪽 가장자리와 오른쪽 가장자리를 위에서 아래로 주면 그 사이를 메우고, 아랫단을 물결로 마무리한다.
     *   folds: 주름 수   hem: 아랫단 물결의 깊이   gather: 위쪽에서 주름이 모이는 정도(0 고르게 ~ 1 한 점)   belt: 허리끈처럼 위쪽을 살짝 부풀림
     */
    cloth(left, right, { folds = 6, hem = 14, gather = 0, wild = 0.5, seed = 7, t = 0, lines = 1.9, ...o } = {}) {
        const A = resample(left, 41); const B = resample(right, 41); const rnd = random(seed); const cut = [0];
        for (let i = 1; i < folds; i += 1) cut.push((i + (rnd() - 0.5) * 0.45 * wild) / folds); cut.push(1);
        const edge = (u, s) => { const i = Math.min(40, Math.round(s * 40)); return mix(A[i], B[i], u); };
        const down = (u) => { const a = edge(u, 0.9); const b = edge(u, 1); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
        const hemLine = [];
        cut.forEach((u, i) => {
            const p = edge(u, 1); const d = down(u); const up = i && i < folds ? hem * (0.35 + 0.4 * rnd()) : 0;
            hemLine.push([p[0] - d[0] * up, p[1] - d[1] * up, 1]);
            if (i < folds) { const m = u + (cut[i + 1] - u) * (0.42 + 0.2 * rnd()); const q = edge(m, 1); const e = down(m); const out = hem * (0.55 + 0.45 * rnd()); hemLine.push([q[0] + e[0] * out, q[1] + e[1] * out]); }
        });
        const side = (list) => Array.from({ length: 9 }, (_, i) => list[i * 5]);
        const a = side(A); const b = side(B); a[0] = [...a[0], 1]; b[0] = [...b[0], 1];
        this.shape(a.slice(0, -1).concat(hemLine, b.slice(0, -1).reverse()), { w: 3.4, f: 1.4, t, ...o });
        cut.slice(1, -1).forEach((u, i) => {
            const top = 0.5 + (u - 0.5) * (1 - gather); const from = i % 2 ? 0.05 + 0.3 * rnd() * wild : 0.02;
            this.line(Array.from({ length: 6 }, (_, j) => { const s2 = from + (0.985 - from) * j / 5; const q = edge(top + (u - top) * Math.min(1, s2 * 1.15), s2); if (j < 5) return q; const d = down(u); return [q[0] - d[0] * hem * 0.5, q[1] - d[1] * hem * 0.5]; }), { w: lines, t, d: i % 2 ? 3 : 2 });
        });
        return this;
    }

    // 두 곡선 사이를 메우는 n 개의 선: 옷 주름, 머리카락, 물줄기, 나뭇결.   wild: 길이를 들쭉날쭉하게(0~1)   ease: 1 보다 크면 a 쪽에 촘촘
    loft(a, b, n, { points = 5, wild = 0, ease = 1, edges = false, seed = 5, ...o } = {}) {
        const rnd = random(seed);
        for (let i = 0; i < n; i += 1) {
            const u = Math.pow(edges ? i / Math.max(1, n - 1) : (i + 1) / (n + 1), ease); const t0 = wild * 0.35 * rnd(); const t1 = 1 - wild * 0.35 * rnd();
            const A = resample(a, 41); const B = resample(b, 41);
            this.line(Array.from({ length: points }, (_, j) => { const q = Math.round((t0 + (t1 - t0) * j / (points - 1)) * 40); return mix(A[q], B[q], u); }), o);
        }
        return this;
    }
}

// 선을 따라 n 번: draw(점, 진행 각도(라디안), 비율 t, 번호)
function along(v, n, draw, closed) {
    const list = resample(v, closed ? n : Math.max(2, n), closed);
    for (let i = 0; i < n; i += 1) { const a = list[closed ? (i + n - 1) % n : Math.max(0, i - 1)]; const b = list[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]; draw(list[i], Math.atan2(b[1] - a[1], b[0] - a[0]), n > 1 ? i / (closed ? n : n - 1) : 0, i); }
}

module.exports = { Figure, tube, blend, ellipsePoints, frame, polar, mix, along, resample, dense, inside, random, pts, simplify, engine };
