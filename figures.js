/*
 * 별빛 선화 엔진 — 별자리 대표 그림을 캔버스에 그린다.
 *
 * 그림 좌표는 app.js 의 skyGeometry(별자리, 1000, 1000) 화면 좌표와 같다.
 * 따라서 어떤 크기의 성도든 "가운데 기준 확대"만으로 별과 그림이 정확히 겹친다.
 *
 * 그림 데이터(figure-data.js)는 조각의 목록이며 적힌 순서대로 칠한다.
 *   k: 's' 닫힌 면(아래 그림을 가린다) | 'l' 선
 *      'b' 털·깃가지: p 를 따라 n 가닥  r: [시작, 처음 길이, 끝 길이]  s: 0 양쪽 1 오른쪽 -1 왼쪽  q: 눕는 각  j: 흐트러짐
 *      'c' 비늘: 다각형 p 안을 채운다  z: 크기  a: 비늘이 향하는 각도
 *      'u' 긴 몸통의 무늬: p 가 중심선, r 이 반지름  z: 간격  m: 0 비늘 1 배 띠 2 마름모  v: [왼쪽, 오른쪽] 범위
 *   p: [x, y, x, y, ...]  c: 꺾이는 점의 번호 목록(나머지는 매끄럽게 잇는다)
 *   w: 선 굵기  t: 색 0 금색 1 하늘색  d: 자세함 1 윤곽 2 세부 3 결  f: 면의 밝기  e: 1 가장자리 빛 없이 고르게 2 푸른 빛만(윤곽이 없는 이음매)
 */
(function () {
    'use strict';

    const TONES = [[255, 214, 128], [132, 222, 244]];
    const MOON = [104, 168, 246];
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smooth = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };

    function catmull(points, closed, out) {
        const n = points.length;
        if (n < 3 && !closed) { points.forEach((p) => out.push(p)); return; }
        const at = (i) => {
            if (closed) return points[(i + n) % n];
            if (i < 0) return [2 * points[0][0] - points[1][0], 2 * points[0][1] - points[1][1]];
            if (i >= n) return [2 * points[n - 1][0] - points[n - 2][0], 2 * points[n - 1][1] - points[n - 2][1]];
            return points[i];
        };
        const segments = closed ? n : n - 1;
        for (let i = 0; i < segments; i += 1) {
            const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
            const step = (a, b) => Math.max(1e-3, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
            const t1 = step(p0, p1);
            const t2 = t1 + step(p1, p2);
            const t3 = t2 + step(p2, p3);
            const count = Math.max(3, Math.min(28, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 4.5)));
            for (let j = 0; j < count; j += 1) {
                const t = t1 + (t2 - t1) * j / count;
                const mix = (a, b, ta, tb) => [
                    (a[0] * (tb - t) + b[0] * (t - ta)) / (tb - ta),
                    (a[1] * (tb - t) + b[1] * (t - ta)) / (tb - ta)
                ];
                const a1 = mix(p0, p1, 0, t1);
                const a2 = mix(p1, p2, t1, t2);
                const a3 = mix(p2, p3, t2, t3);
                out.push(mix(mix(a1, a2, 0, t2), mix(a2, a3, t1, t3), t1, t2));
            }
        }
        if (!closed) out.push(points[n - 1]);
    }

    function trace(part) {
        const points = [];
        for (let i = 0; i < part.p.length; i += 2) points.push([part.p[i], part.p[i + 1]]);
        const closed = part.k === 's';
        const corners = part.c || [];
        const out = [];
        if (!corners.length) {
            catmull(points, closed, out);
            if (closed) out.push(out[0]);
            return out;
        }
        let ring = points;
        let cuts = corners.slice();
        if (closed) {
            const first = cuts[0];
            ring = points.slice(first).concat(points.slice(0, first), [points[first]]);
            cuts = cuts.map((c) => c - first).concat([points.length]);
        } else {
            cuts = [0].concat(cuts.filter((c) => c > 0 && c < points.length - 1), [points.length - 1]);
        }
        for (let i = 0; i + 1 < cuts.length; i += 1) {
            const run = [];
            catmull(ring.slice(cuts[i], cuts[i + 1] + 1), false, run);
            if (i) run.shift();
            run.forEach((p) => out.push(p));
        }
        return out;
    }

    function seeded(seed) {
        let s = seed >>> 0 || 1;
        return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    }

    function inside(x, y, line) {
        let hit = false;
        for (let i = 0, j = line.length - 1; i < line.length; j = i, i += 1) {
            const a = line[i];
            const b = line[j];
            if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
        }
        return hit;
    }

    // 중심선과 반지름 → 몸통 위의 한 점을 찾는 함수. t 는 길이 비율, v 는 -1(왼쪽)~1(오른쪽).
    function spine(p, radii) {
        const line = trace({ k: 'l', p });
        const lengths = [0];
        for (let i = 1; i < line.length; i += 1) {
            lengths.push(lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
        }
        const total = lengths[lengths.length - 1] || 1;
        const stops = [];
        let from = 0;
        for (let i = 0; i < p.length; i += 2) {
            let best = 1e9;
            let index = from;
            for (let j = from; j < line.length; j += 1) {
                const d = Math.hypot(line[j][0] - p[i], line[j][1] - p[i + 1]);
                if (d < best - 1e-6) { best = d; index = j; }
                if (d > best + 60 && best < 1) break;
            }
            from = index;
            stops.push(lengths[index] / total);
        }
        const radius = (t) => {
            if (typeof radii === 'number') return radii;
            let i = 0;
            while (i < stops.length - 2 && t > stops[i + 1]) i += 1;
            const u = smooth((t - stops[i]) / Math.max(1e-6, stops[i + 1] - stops[i]));
            return radii[i] + (radii[Math.min(i + 1, radii.length - 1)] - radii[i]) * u;
        };
        const at = (t) => {
            const want = clamp(t) * total;
            let low = 0;
            let high = lengths.length - 1;
            while (high - low > 1) { const mid = (low + high) >> 1; if (lengths[mid] <= want) low = mid; else high = mid; }
            const u = (want - lengths[low]) / Math.max(1e-6, lengths[high] - lengths[low]);
            const a = line[Math.max(0, low - 1)];
            const b = line[Math.min(line.length - 1, high + 1)];
            const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            const tx = (b[0] - a[0]) / size;
            const ty = (b[1] - a[1]) / size;
            return {
                x: line[low][0] + (line[high][0] - line[low][0]) * u,
                y: line[low][1] + (line[high][1] - line[low][1]) * u,
                tx, ty, nx: -ty, ny: tx, r: radius(clamp(t))
            };
        };
        const point = (t, v) => { const c = at(t); return [c.x + c.nx * v * c.r, c.y + c.ny * v * c.r]; };
        return { at, point, length: total, line, stops };
    }

    function barbs(part) {
        const path = trace({ k: 'l', p: part.p, c: part.c });
        const [from, first, last] = part.r;
        const lean = part.q === undefined ? 0.56 : part.q;
        const wild = part.j || 0;
        const random = seeded(part.n * 131 + Math.round(Math.abs(part.p[0]) * 7 + Math.abs(part.p[1])));
        const out = [];
        for (let i = 0; i < part.n; i += 1) {
            const u = clamp((i + (wild ? (random() - 0.5) * wild : 0)) / Math.max(1, part.n - 1));
            const at = Math.min(path.length - 2, Math.floor((from + (1 - from) * u) * (path.length - 1)));
            const [x, y] = path[at];
            const dx = path[at + 1][0] - x;
            const dy = path[at + 1][1] - y;
            const size = Math.hypot(dx, dy) || 1;
            (part.s ? [part.s] : [-1, 1]).forEach((side) => {
                const l = (first + (last - first) * u) * (1 - wild * 0.6 * random());
                const angle = lean + wild * (random() - 0.5) * 0.7;
                const point = (r, q) => {
                    const a = Math.cos(q) * r;
                    const b = Math.sin(q) * r * side;
                    return [x + (dx * a - dy * b) / size * l, y + (dy * a + dx * b) / size * l];
                };
                out.push([[x, y], point(0.615, angle * 1.34), point(1.36, angle)]);
            });
        }
        return out;
    }

    // 비늘: 다각형 안을 엇갈린 반달 무늬로 채운다
    function scaleRows(part, outline) {
        const size = part.z;
        const angle = (part.a || 0) * Math.PI / 180;
        const ux = Math.cos(angle);
        const uy = Math.sin(angle);
        const us = outline.map((p) => p[0] * ux + p[1] * uy);
        const vs = outline.map((p) => -p[0] * uy + p[1] * ux);
        const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
        const back = (u, v) => [u * ux - v * uy, u * uy + v * ux];
        const out = [];
        for (let u = u0, row = 0; u < u1 + size; u += size * 0.78, row += 1) {
            for (let v = v0 - size + (row % 2 ? size : 0); v < v1 + size; v += size * 2) {
                const centre = back(u, v);
                if (inside(centre[0], centre[1], outline) || inside(...back(u - size * 0.5, v), outline)) {
                    out.push([back(u - size * 0.35, v - size), back(u + size * 0.95, v - size * 0.72), back(u + size * 0.95, v + size * 0.72), back(u - size * 0.35, v + size)]);
                }
            }
        }
        return out;
    }

    // 긴 몸통의 무늬: 비늘, 배의 띠, 마름모
    function bodyRows(part) {
        const body = spine(part.p, part.r);
        const [v0, v1] = part.v || [-0.92, 0.92];
        const out = [];
        const count = Math.max(2, Math.round(body.length / part.z));
        const dt = 1 / count;
        if (part.m === 1) {
            for (let i = 1; i < count; i += 1) {
                const t = i * dt;
                const middle = (v0 + v1) / 2;
                const push = dt * 0.75;
                out.push([body.point(t, v0), body.point(clamp(t + push), v0 + (middle - v0) * 0.6), body.point(clamp(t + push), v1 - (v1 - middle) * 0.6), body.point(t, v1)]);
            }
            return out;
        }
        if (part.m === 2) {
            for (let i = 0; i < count; i += 1) {
                [[v0, v1], [v1, v0]].forEach(([a, b]) => {
                    const p = body.point(i * dt, a);
                    const q = body.point(clamp((i + 1) * dt), b);
                    out.push([p, [p[0] + (q[0] - p[0]) / 3, p[1] + (q[1] - p[1]) / 3], [p[0] + (q[0] - p[0]) / 1.5, p[1] + (q[1] - p[1]) / 1.5], q]);
                });
            }
            return out;
        }
        for (let i = 0; i < count; i += 1) {
            const t = i * dt;
            const width = body.at(t).r * (v1 - v0);
            const across = Math.max(1, Math.round(width / (part.z * 1.5)));
            const cell = (v1 - v0) / across;
            for (let j = i % 2 ? -0.5 : 0; j < across; j += 1) {
                const a = Math.max(v0, v0 + j * cell);
                const b = Math.min(v1, v0 + (j + 1) * cell);
                if (b - a < cell * 0.3) continue;
                const tip = clamp(t + dt * 1.25);
                out.push([body.point(t, a), body.point(tip, a + (b - a) * 0.16), body.point(tip, b - (b - a) * 0.16), body.point(t, b)]);
            }
        }
        return out;
    }

    // 데이터 → 바로 그릴 수 있는 형태(곡선, 길이, 별과의 거리, 별가루). 한 번만 계산한다.
    function prepare(figure) {
        if (figure.ready) return figure.ready;
        const stars = figure.stars;
        let reach = 1;
        let bounds = [1e9, 1e9, -1e9, -1e9];
        const grow = (x, y) => {
            bounds = [Math.min(bounds[0], x), Math.min(bounds[1], y), Math.max(bounds[2], x), Math.max(bounds[3], y)];
        };
        stars.forEach((s) => grow(s[0], s[1]));
        const near = (p) => stars.reduce((best, s) => Math.min(best, Math.hypot(s[0] - p[0], s[1] - p[1])), 1e9);
        const random = seeded(figure.stars.length * 7919 + figure.parts.length);
        const parts = figure.parts.map((part) => {
            const distanceTo = near([part.p[0], part.p[1]]);
            if (part.k === 'b') return { part, strands: barbs(part), distance: distanceTo };
            if (part.k === 'u') return { part, strands: bodyRows(part), distance: distanceTo };
            if (part.k === 'c') {
                const outline = trace({ k: 's', p: part.p, c: part.c });
                return { part, outline, strands: scaleRows(part, outline), distance: distanceTo };
            }
            let line = trace(part);
            line.forEach((p) => grow(p[0], p[1]));
            if (part.k === 'l' && near(line[line.length - 1]) < near(line[0])) line = line.reverse();
            let start = 0;
            if (part.k === 's') {
                let best = 1e9;
                line.forEach((p, i) => { const d = near(p); if (d < best) { best = d; start = i; } });
                line = line.slice(start, -1).concat(line.slice(0, start + 1));
            }
            const lengths = [0];
            for (let i = 1; i < line.length; i += 1) {
                lengths.push(lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
            }
            const distance = near(line[0]);
            reach = Math.max(reach, distance);
            const dust = [];
            let span = 0;
            if (part.k === 's' && part.f) {
                const xs = line.map((p) => p[0]);
                const ys = line.map((p) => p[1]);
                const x0 = Math.min(...xs);
                const x1 = Math.max(...xs);
                const y0 = Math.min(...ys);
                const y1 = Math.max(...ys);
                span = Math.min(x1 - x0, y1 - y0);
                const want = Math.min(260, (x1 - x0) * (y1 - y0) / 420);
                for (let i = 0; i < want; i += 1) {
                    const x = x0 + random() * (x1 - x0);
                    const y = y0 + random() * (y1 - y0);
                    if (inside(x, y, line)) dust.push([x, y, 0.5 + random() * random() * 1.5, 0.15 + random() * 0.6]);
                }
            }
            return { part, line, lengths, total: lengths[lengths.length - 1] || 1, distance, dust, span, rim: Math.max(3, Math.min(16, Math.round(span / 7))) };
        });
        figure.ready = { parts, reach, bounds };
        return figure.ready;
    }

    // 모양은 그림 좌표로 만들어 두고, 화면 크기는 변환(setTransform)에 맡긴다.
    // 빛이 자라나는 동안 수백 조각을 다시 계산하지 않고, 해상도가 바뀌어도 그대로 쓴다.
    function pathOf(line) {
        const path = new Path2D();
        line.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
        path.closePath(); // 닫지 않으면 넓은 빛이 이음매에서 갈라진다
        return path;
    }

    // 붓선: 양끝이 가늘고, 눕는 방향에 따라 굵기가 조금 달라진다. unit 은 화면 1픽셀의 그림 좌표 크기.
    function ribbon(item, width, amount, unit) {
        const { line, lengths, total, part } = item;
        const end = total * amount;
        const closed = part.k === 's';
        const thin = 0.28 * unit;
        const left = [];
        const right = [];
        for (let i = 0; i < line.length; i += 1) {
            if (lengths[i] > end && i > 1) break;
            const a = line[Math.max(0, i - 1)];
            const b = line[Math.min(line.length - 1, i + 1)];
            const dx = b[0] - a[0];
            const dy = b[1] - a[1];
            const size = Math.hypot(dx, dy) || 1;
            const along = lengths[i] / total;
            const taper = closed ? 0.74 + 0.26 * Math.sin(along * total / 95 + item.distance) : 0.22 + 0.78 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, along))), 0.6);
            const nib = 0.55 + 0.6 * Math.abs((dx * 0.52 + dy * 0.85) / size);
            const half = Math.max(thin, width * taper * nib / 2);
            const [x, y] = line[i];
            left.push([x - dy / size * half, y + dx / size * half]);
            right.push([x + dy / size * half, y - dx / size * half]);
        }
        const path = new Path2D();
        if (left.length < 2) return path;
        left.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
        for (let i = right.length - 1; i >= 0; i -= 1) path.lineTo(right[i][0], right[i][1]);
        path.closePath();
        return path;
    }

    // 털·비늘·무늬는 가닥이 많아 한 획으로 묶어 둔다
    function strandPath(strands) {
        const path = new Path2D();
        strands.forEach((q) => {
            path.moveTo(q[0][0], q[0][1]);
            if (q.length === 3) path.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]);
            else path.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]);
        });
        return path;
    }

    // 선의 굵기는 화면에 견준 크기(최소 굵기)를 따르므로 비율이 바뀔 때만 다시 만든다
    function shapesFor(ready, map, dpr) {
        if (!ready.shapes) ready.shapes = { faces: [], strands: [], ribbons: [], ghosts: [], ratio: '' };
        const ratio = (dpr / map.k).toFixed(4);
        if (ready.shapes.ratio !== ratio) Object.assign(ready.shapes, { ratio, ribbons: [], ghosts: [] });
        return ready.shapes;
    }

    const keep = (list, index, make) => list[index] || (list[index] = make());

    const pool = [];
    function layer(index, width, height) {
        const canvas = pool[index] || (pool[index] = document.createElement('canvas'));
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        const context = canvas.getContext('2d');
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalCompositeOperation = 'source-over';
        context.globalAlpha = 1;
        context.clearRect(0, 0, width, height);
        return context;
    }

    // 해상도만 다르고 놓인 자리가 같은 그림인지(픽셀을 반올림한 차이는 넘어간다)
    const viewOf = ({ width, height, map }) => [map.k / width * 1000, map.x / width, map.y / height, height / width, map.a || 0];
    // 그림 좌표 → 픽셀 변환. a 는 돌린 각도(라디안)로, 거꾸로 선 그림을 바로 세워 볼 때 쓴다.
    const matrixOf = (map) => {
        const cos = Math.cos(map.a || 0) * map.k;
        const sin = Math.sin(map.a || 0) * map.k;
        return [cos, sin, -sin, cos, map.x, map.y];
    };
    const sameView = (a, b) => a.every((value, i) => Math.abs(value - b[i]) < 0.004);

    // 면의 빛은 무겁지만 진행 정도에 따라 모양이 변하지 않는다. 한 번 칠해 두고 투명도만 바꾼다.
    let fillCache = null;
    function fillLayer(figure, ready, shapes, options, detail, dpr) {
        const { width, height, map } = options;
        // 해상도만 낮춰 다시 그릴 때는 앞서 칠한 큰 면을 줄여서 쓴다
        const view = viewOf(options);
        if (fillCache && fillCache.figure === figure && fillCache.detail === detail && fillCache.canvas.width >= width && sameView(fillCache.view, view)) return fillCache.canvas;
        const fills = layer(1, width, height);
        fills.setTransform(...matrixOf(map));
        ready.parts.forEach((item, index) => {
            const { part, line } = item;
            if (part.k !== 's' || (part.d || 1) > detail) return;
            const tone = TONES[part.t || 0];
            const face = keep(shapes.faces, index, () => pathOf(line));
            fills.globalCompositeOperation = 'destination-out';
            fills.fillStyle = '#000';
            fills.fill(face);
            fills.globalCompositeOperation = 'source-over';
            const level = part.f || 0;
            if (!level) return;
            fills.save();
            fills.clip(face);
            fills.fillStyle = rgba(MOON, 0.07 * level);
            fills.fill(face);
            if (part.e === 1) {
                fills.fillStyle = rgba(MOON, 0.16 * level);
                fills.fill(face);
            }
            // 가장자리에서 안쪽으로 스미는 빛 → 유리처럼 둥근 부피감.
            // 넓은 빛은 달빛처럼 푸르게, 윤곽 바로 안쪽만 선 색으로 물든다.
            // 작은 조각은 몇 번만 칠해도 충분하다(깃털 수백 장이 있는 그림의 속도).
            fills.lineJoin = 'round';
            const widest = Math.min(112, item.span * 0.9);
            for (let i = 0; i < [item.rim, 0, item.rim * 0.69][part.e || 0]; i += 1) {
                fills.lineWidth = Math.max(1 / map.k, widest * Math.pow(1 - i / item.rim, 1.5) + 3);
                fills.strokeStyle = i < item.rim * 0.69
                    ? rgba(MOON, 0.336 / item.rim * level)
                    : rgba(tone, 0.8 / item.rim * level);
                fills.stroke(face);
            }
            if (detail > 1) {
                item.dust.forEach((d) => {
                    fills.fillStyle = `rgba(226,240,255,${Math.min(1, d[3] * level * 0.75)})`;
                    const size = Math.max(0.5 * dpr / map.k, d[2] * 1.25);
                    fills.fillRect(d[0] - size / 2, d[1] - size / 2, size, size);
                });
            }
            fills.restore();
        });
        fillCache = { figure, view, detail, canvas: fills.canvas };
        return fills.canvas;
    }

    /*
     * target: 2D 컨텍스트. options:
     *   width, height  실제 픽셀 크기
     *   map            {k, x, y, a}  그림 좌표 → 픽셀(a 는 돌린 각도, 없으면 0)
     *   progress       0 이면 희미한 윤곽만, 1 이면 완성. 그 사이는 별에서 선이 자라난다.
     *   detail         1~3, 작은 카드에서는 낮춘다
     *   dpr            선의 최소 굵기를 정할 때 쓴다
     */
    function draw(target, figure, options) {
        const { width, height, map } = options;
        const progress = options.progress === undefined ? 1 : options.progress;
        const detail = options.detail || 3;
        const dpr = options.dpr || 1;
        const ready = prepare(figure);
        const shapes = shapesFor(ready, map, dpr);
        const unit = 1 / map.k;
        const fills = fillLayer(figure, ready, shapes, options, detail, dpr);
        const lines = layer(0, width, height);
        lines.setTransform(...matrixOf(map));
        const body = smooth((progress - 0.35) / 0.65);
        const ghost = 1 - smooth(progress / 0.5);

        ready.parts.forEach((item, index) => {
            const { part, line } = item;
            const tone = TONES[part.t || 0];
            if ((part.d || 1) > detail) return;
            if (item.strands) {
                if (body <= 0) return;
                lines.save();
                if (item.outline) lines.clip(keep(shapes.faces, index, () => pathOf(item.outline)));
                lines.lineWidth = Math.max(part.w, 0.5 * dpr * unit);
                lines.strokeStyle = rgba(tone, ((part.d || 1) > 2 ? 0.55 : 0.8) * body);
                lines.stroke(keep(shapes.strands, index, () => strandPath(item.strands)));
                lines.restore();
                return;
            }
            if (part.k === 's') {
                lines.globalCompositeOperation = 'destination-out';
                lines.fillStyle = '#000';
                lines.fill(keep(shapes.faces, index, () => pathOf(line)));
                lines.globalCompositeOperation = 'source-over';
            }
            if (!part.w) return;
            const floor = [0, 1.05, 0.7, 0.5][part.d || 1] * dpr;
            const strokeWidth = Math.max(part.w, floor * unit);
            const alpha = [0, 1, 0.78, 0.5][part.d || 1];
            if (ghost > 0.01 && (part.d || 1) === 1) {
                lines.fillStyle = rgba(TONES[1], 0.2 * ghost);
                lines.fill(keep(shapes.ghosts, index, () => ribbon(item, strokeWidth * 0.8, 1, unit)));
            }
            const begin = 0.55 * item.distance / ready.reach + 0.05 * ((part.d || 1) - 1);
            const amount = progress >= 1 ? 1 : smooth((progress - begin) / 0.4);
            if (amount > 0) {
                lines.fillStyle = rgba(tone, alpha);
                lines.fill(amount >= 1
                    ? keep(shapes.ribbons, index, () => ribbon(item, strokeWidth, 1, unit))
                    : ribbon(item, strokeWidth, amount, unit));
            }
        });

        // 별 가까이의 선은 더 희고 밝다. 별빛은 한 장에 모아 두고 겹친다.
        lines.setTransform(1, 0, 0, 1, 0, 0);
        if (progress > 0) {
            const view = viewOf(options);
            if (!shapes.light || !sameView(shapes.view, view)) {
                const quarter = document.createElement('canvas');
                quarter.width = Math.max(1, Math.ceil(width / 4));
                quarter.height = Math.max(1, Math.ceil(height / 4));
                const glow = quarter.getContext('2d');
                glow.scale(quarter.width / width, quarter.height / height);
                const [cos, sin] = matrixOf(map);
                figure.stars.forEach((s) => {
                    const x = map.x + s[0] * cos - s[1] * sin;
                    const y = map.y + s[0] * sin + s[1] * cos;
                    const radius = (150 - Math.min(5, s[2]) * 18) * map.k;
                    const light = glow.createRadialGradient(x, y, 0, x, y, radius);
                    light.addColorStop(0, 'rgba(255,253,244,0.95)');
                    light.addColorStop(1, 'rgba(255,253,244,0)');
                    glow.fillStyle = light;
                    glow.fillRect(x - radius, y - radius, radius * 2, radius * 2);
                });
                shapes.light = quarter;
                shapes.view = view;
            }
            lines.globalCompositeOperation = 'source-atop';
            lines.globalAlpha = Math.min(1, progress);
            lines.drawImage(shapes.light, 0, 0, width, height);
            lines.globalAlpha = 1;
            lines.globalCompositeOperation = 'source-over';
        }

        target.save();
        target.setTransform(1, 0, 0, 1, 0, 0);
        target.globalAlpha = 0.5 + 0.5 * body;
        target.drawImage(fills, 0, 0, width, height);
        target.globalAlpha = 1;
        // 번지는 빛: 작게 줄였다가 늘린다(사파리도 되는 방법)
        if (progress > 0) {
            const near = layer(2, Math.max(1, Math.round(width / 4)), Math.max(1, Math.round(height / 4)));
            const far = layer(3, Math.max(1, Math.round(width / 12)), Math.max(1, Math.round(height / 12)));
            const [w, h] = [near.canvas.width, near.canvas.height];
            near.imageSmoothingQuality = 'high';
            near.drawImage(lines.canvas, 0, 0, w, h);
            far.imageSmoothingQuality = 'high';
            far.drawImage(near.canvas, 0, 0, far.canvas.width, far.canvas.height);
            const glow = layer(4, w, h);
            glow.globalAlpha = 0.36;
            glow.drawImage(near.canvas, 0, 0);
            glow.globalCompositeOperation = 'lighter';
            glow.globalAlpha = 0.6;
            glow.imageSmoothingQuality = 'high';
            glow.drawImage(far.canvas, 0, 0, w, h);
            target.globalCompositeOperation = 'lighter';
            target.globalAlpha = smooth(progress * 1.4);
            target.drawImage(glow.canvas, 0, 0, width, height);
            target.globalCompositeOperation = 'source-over';
            target.globalAlpha = 1;
        }
        target.drawImage(lines.canvas, 0, 0);
        target.restore();
    }

    // 그림 전체(별 포함)가 상자 안에 들어오는 배치. angle(라디안)을 주면 그만큼 돌려서 놓는다.
    function fit(figure, width, height, padding, angle) {
        const ready = prepare(figure);
        const a = angle || 0;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        let [x0, y0, x1, y1] = ready.bounds;
        if (a) {
            [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
            const grow = (p) => {
                const x = p[0] * cos - p[1] * sin;
                const y = p[0] * sin + p[1] * cos;
                x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
            };
            figure.stars.forEach(grow);
            ready.parts.forEach((item) => item.line && item.line.forEach(grow));
        }
        const pad = padding === undefined ? 0.06 : padding;
        const k = Math.min(width * (1 - pad * 2) / (x1 - x0), height * (1 - pad * 2) / (y1 - y0));
        const map = { k, x: width / 2 - (x0 + x1) / 2 * k, y: height / 2 - (y0 + y1) / 2 * k };
        if (a) map.a = a;
        return map;
    }

    window.SkyFigure = { draw, fit, prepare, trace, spine, inside };
}());
