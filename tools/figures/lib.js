// 그림을 적는 도구. 좌표는 성도 좌표(1000×1000, 별 위치와 동일).
const pts = (v) => typeof v === 'string'
    ? v.trim().split(/\s+/).map((t) => { const c = t.endsWith('!'); const [x, y] = t.replace('!', '').split(',').map(Number); return c ? [x, y, 1] : [x, y]; })
    : v;
class Figure {
    constructor() { this.parts = []; }
    add(k, v, o) {
        const p = pts(v); const c = [];
        p.forEach((q, i) => { if (q[2]) c.push(i); });
        const part = { k, p: p.flatMap((q) => [Math.round(q[0]), Math.round(q[1])]) };
        if (c.length) part.c = c;
        if (o.w) part.w = o.w; if (o.t) part.t = o.t; if (o.d && o.d > 1) part.d = o.d; if (o.f) part.f = o.f;
        this.parts.push(part); return this;
    }
    shape(v, o = {}) { return this.add('s', v, { w: 4, f: 1, ...o }); }
    line(v, o = {}) { return this.add('l', v, { w: 2.8, d: 2, ...o }); }
    barbs(v, n, r, o = {}) { this.add('b', v, { w: 1.3, d: 3, ...o }); Object.assign(this.parts[this.parts.length - 1], { n, r: r.map((q) => Number(q.toFixed(2))) }); return this; }
    circle(x, y, r, o = {}, n = 10) { return this.shape(Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 6.2832), y + r * Math.sin(i / n * 6.2832)]), o); }
    arc(x, y, r, a0, a1, o = {}) { const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 0.09)); return this.line(Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), o); }
}
// p0 에서 p1 을 향하는 자리표: (앞으로 u, 옆으로 v) → 성도 좌표
const frame = (p0, p1) => { const dx = p1[0] - p0[0]; const dy = p1[1] - p0[1]; const l = Math.hypot(dx, dy); const a = [dx / l, dy / l]; const f = (u, v, c) => [p0[0] + a[0] * u - a[1] * v, p0[1] + a[1] * u + a[0] * v, c]; f.length_ = l; return f; };
const random = (s) => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const inside = (x, y, line) => { let hit = false; for (let i = 0, j = line.length - 1; i < line.length; j = i, i += 1) { const a = line[i]; const b = line[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
module.exports = { inside, Figure, frame, random, pts };
