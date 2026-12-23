/*
 * 별빛 선화 엔진 — 별자리 대표 그림을 캔버스에 그린다.
 *
 * 그림 좌표는 app.js 의 skyGeometry(별자리, 1000, 1000) 화면 좌표와 같다.
 * 따라서 어떤 크기의 성도든 "가운데 기준 확대"만으로 별과 그림이 정확히 겹친다.
 *
 * 그림 데이터(figure-data.js)는 조각의 목록이며 적힌 순서대로 칠한다.
 *   k: 's' 닫힌 면(아래 그림을 가린다) | 'l' 선 | 'b' 깃가지(p 를 깃대로 삼아 n 쌍을 돋운다, r: [시작, 처음 길이, 끝 길이])
 *   p: [x, y, x, y, ...]  c: 꺾이는 점의 번호 목록(나머지는 매끄럽게 잇는다)
 *   w: 선 굵기  t: 색 0 금색 1 하늘색  d: 자세함 1 윤곽 2 세부 3 결  f: 면의 밝기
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
            const count = Math.max(2, Math.min(24, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 7)));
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

    function barbs(part) {
        const spine = trace(part);
        const [from, first, last] = part.r;
        const out = [];
        for (let i = 0; i < part.n; i += 1) {
            const u = i / Math.max(1, part.n - 1);
            const at = Math.min(spine.length - 2, Math.floor((from + (1 - from) * u) * (spine.length - 1)));
            const [x, y] = spine[at];
            const dx = spine[at + 1][0] - x;
            const dy = spine[at + 1][1] - y;
            const size = Math.hypot(dx, dy) || 1;
            const l = first + (last - first) * u;
            [-1, 1].forEach((side) => {
                const point = (a, b) => [x + (dx * a - dy * b * side) / size * l, y + (dy * a + dx * b * side) / size * l];
                out.push([[x, y], point(0.45, 0.42), point(1.15, 0.72)]);
            });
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
            if (part.k === 'b') return { part, barbs: barbs(part), distance: near([part.p[0], part.p[1]]) };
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

    function pathOf(context, line, map) {
        context.beginPath();
        line.forEach((p, i) => {
            const x = map.x + p[0] * map.k;
            const y = map.y + p[1] * map.k;
            if (i) context.lineTo(x, y); else context.moveTo(x, y);
        });
    }

    // 붓선: 양끝이 가늘고, 눕는 방향에 따라 굵기가 조금 달라진다.
    function ribbon(context, item, map, width, amount) {
        const { line, lengths, total, part } = item;
        const end = total * amount;
        const closed = part.k === 's';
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
            const half = Math.max(0.28, width * taper * nib / 2);
            const x = map.x + line[i][0] * map.k;
            const y = map.y + line[i][1] * map.k;
            left.push([x - dy / size * half, y + dx / size * half]);
            right.push([x + dy / size * half, y - dx / size * half]);
        }
        if (left.length < 2) return;
        context.beginPath();
        left.forEach((p, i) => (i ? context.lineTo(p[0], p[1]) : context.moveTo(p[0], p[1])));
        for (let i = right.length - 1; i >= 0; i -= 1) context.lineTo(right[i][0], right[i][1]);
        context.closePath();
        context.fill();
    }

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

    // 면의 빛은 무겁지만 진행 정도에 따라 모양이 변하지 않는다. 한 번 칠해 두고 투명도만 바꾼다.
    let fillCache = null;
    function fillLayer(figure, ready, options, detail, dpr) {
        const { width, height, map } = options;
        const key = [width, height, map.k.toFixed(4), map.x.toFixed(1), map.y.toFixed(1), detail, dpr].join('|');
        if (fillCache && fillCache.figure === figure && fillCache.key === key) return fillCache.canvas;
        const fills = layer(1, width, height);
        ready.parts.forEach((item) => {
            const { part, line } = item;
            if (part.k !== 's') return;
            const tone = TONES[part.t || 0];
            pathOf(fills, line, map);
            fills.globalCompositeOperation = 'destination-out';
            fills.fillStyle = '#000';
            fills.fill();
            fills.globalCompositeOperation = 'source-over';
            const level = part.f || 0;
            if (!level) return;
            fills.save();
            pathOf(fills, line, map);
            fills.clip();
            fills.fillStyle = rgba(MOON, 0.07 * level);
            fills.fill();
            // 가장자리에서 안쪽으로 스미는 빛 → 유리처럼 둥근 부피감.
            // 넓은 빛은 달빛처럼 푸르게, 윤곽 바로 안쪽만 선 색으로 물든다.
            // 작은 조각은 몇 번만 칠해도 충분하다(깃털 수백 장이 있는 그림의 속도).
            const widest = Math.min(112, item.span * 0.9);
            for (let i = 0; i < item.rim; i += 1) {
                fills.lineWidth = Math.max(1, (widest * Math.pow(1 - i / item.rim, 1.5) + 3) * map.k);
                fills.strokeStyle = i < item.rim * 0.69
                    ? rgba(MOON, 0.336 / item.rim * level)
                    : rgba(tone, 0.8 / item.rim * level);
                fills.stroke();
            }
            if (detail > 1) {
                item.dust.forEach((d) => {
                    fills.fillStyle = `rgba(226,240,255,${Math.min(1, d[3] * level * 0.75)})`;
                    const size = Math.max(0.5 * dpr, d[2] * map.k * 1.25);
                    fills.fillRect(map.x + d[0] * map.k - size / 2, map.y + d[1] * map.k - size / 2, size, size);
                });
            }
            fills.restore();
        });
        fillCache = { figure, key, canvas: fills.canvas };
        return fills.canvas;
    }

    /*
     * target: 2D 컨텍스트. options:
     *   width, height  실제 픽셀 크기
     *   map            {k, x, y}  그림 좌표 → 픽셀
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
        const lines = layer(0, width, height);
        const fills = fillLayer(figure, ready, options, detail, dpr);
        const body = smooth((progress - 0.35) / 0.65);
        const ghost = 1 - smooth(progress / 0.5);

        ready.parts.forEach((item) => {
            const { part, line } = item;
            const tone = TONES[part.t || 0];
            if (part.k === 'b') {
                if ((part.d || 1) > detail || body <= 0) return;
                lines.beginPath();
                item.barbs.forEach(([a, b, c]) => {
                    lines.moveTo(map.x + a[0] * map.k, map.y + a[1] * map.k);
                    lines.quadraticCurveTo(map.x + b[0] * map.k, map.y + b[1] * map.k, map.x + c[0] * map.k, map.y + c[1] * map.k);
                });
                lines.lineWidth = Math.max(part.w * map.k, 0.5 * dpr);
                lines.strokeStyle = rgba(tone, 0.55 * body);
                lines.stroke();
                return;
            }
            if (part.k === 's') {
                pathOf(lines, line, map);
                lines.globalCompositeOperation = 'destination-out';
                lines.fillStyle = '#000';
                lines.fill();
                lines.globalCompositeOperation = 'source-over';
            }
            if (!part.w || (part.d || 1) > detail) return;
            const floor = [0, 1.05, 0.7, 0.5][part.d || 1] * dpr;
            const strokeWidth = Math.max(part.w * map.k, floor);
            const alpha = [0, 1, 0.78, 0.5][part.d || 1];
            if (ghost > 0.01 && (part.d || 1) === 1) {
                lines.fillStyle = rgba(TONES[1], 0.2 * ghost);
                ribbon(lines, item, map, strokeWidth * 0.8, 1);
            }
            const begin = 0.55 * item.distance / ready.reach + 0.05 * ((part.d || 1) - 1);
            const amount = progress >= 1 ? 1 : smooth((progress - begin) / 0.4);
            if (amount > 0) {
                lines.fillStyle = rgba(tone, alpha);
                ribbon(lines, item, map, strokeWidth, amount);
            }
        });

        // 별 가까이의 선은 더 희고 밝다
        if (progress > 0) {
            lines.globalCompositeOperation = 'source-atop';
            figure.stars.forEach((s) => {
                const x = map.x + s[0] * map.k;
                const y = map.y + s[1] * map.k;
                const radius = (150 - Math.min(5, s[2]) * 18) * map.k;
                const light = lines.createRadialGradient(x, y, 0, x, y, radius);
                light.addColorStop(0, `rgba(255,253,244,${0.95 * progress})`);
                light.addColorStop(1, 'rgba(255,253,244,0)');
                lines.fillStyle = light;
                lines.fillRect(x - radius, y - radius, radius * 2, radius * 2);
            });
            lines.globalCompositeOperation = 'source-over';
        }

        target.save();
        target.setTransform(1, 0, 0, 1, 0, 0);
        target.globalAlpha = 0.5 + 0.5 * body;
        target.drawImage(fills, 0, 0);
        target.globalAlpha = 1;
        // 번지는 빛: 작게 줄였다가 늘린다(사파리도 되는 방법)
        if (progress > 0) {
            target.globalCompositeOperation = 'lighter';
            target.imageSmoothingEnabled = true;
            target.imageSmoothingQuality = 'high';
            [[2, 4, 0.36], [3, 12, 0.6]].forEach(([slot, ratio, alpha]) => {
                const w = Math.max(1, Math.round(width / ratio));
                const h = Math.max(1, Math.round(height / ratio));
                const small = layer(slot, w, h);
                small.imageSmoothingQuality = 'high';
                small.drawImage(lines.canvas, 0, 0, w, h);
                target.globalAlpha = alpha * smooth(progress * 1.4);
                target.drawImage(small.canvas, 0, 0, width, height);
            });
            target.globalCompositeOperation = 'source-over';
            target.globalAlpha = 1;
        }
        target.drawImage(lines.canvas, 0, 0);
        target.restore();
    }

    // 그림 전체(별 포함)가 상자 안에 들어오는 배치
    function fit(figure, width, height, padding) {
        const [x0, y0, x1, y1] = prepare(figure).bounds;
        const pad = padding === undefined ? 0.06 : padding;
        const k = Math.min(width * (1 - pad * 2) / (x1 - x0), height * (1 - pad * 2) / (y1 - y0));
        return { k, x: width / 2 - (x0 + x1) / 2 * k, y: height / 2 - (y0 + y1) / 2 * k };
    }

    window.SkyFigure = { draw, fit, prepare };
}());
