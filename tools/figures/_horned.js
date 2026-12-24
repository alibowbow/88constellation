// 머리채와 뿔 짐승(Com · Tau · Ari)의 공통 손질.
const { resample, dense, random, tube } = require('./lib');

const size_ = (line) => line.reduce((sum, q, i) => (i ? sum + Math.hypot(q[0] - line[i - 1][0], q[1] - line[i - 1][1]) : 0), 0);

/*
 * 굽이치는 길: 점 길 v 를 따라가며 좌우로 물결친다. 돌려주는 [x, y, 반지름] 은 tress·tube 에 바로 넣는다.
 *   wave 끝에서의 물결 폭   turns 물결 수   phase 시작 자리(0~1)   fat(t) 길이 비율 t 에서의 반지름
 */
function wavy(v, { wave = 20, turns = 2.5, phase = 0, fat = () => 20, n } = {}) {
    const m = n || Math.max(8, Math.round(size_(dense(v, false)) / 55)); const P = resample(v, m + 1);
    return P.map((p, i) => {
        const a = P[Math.max(0, i - 1)]; const b = P[Math.min(m, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const t = i / m;
        const k = wave * (0.4 + 0.6 * t) * Math.sin((t * turns + phase) * Math.PI * 2) * Math.min(1, t * 6);
        return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k, fat(t)];
    });
}

// 곱슬 한 올: (x, y)를 중심으로 바깥에서 안으로 말리는 소용돌이.  a 시작 각(도)   dir 1 시계 방향 | -1   turns 감긴 수
function curl(g, x, y, r, a = 0, { dir = 1, turns = 1.25, squash = 1, w = 2, t = 0, d = 2 } = {}) {
    const n = Math.max(7, Math.round(turns * 8)); const s = a * Math.PI / 180;
    g.line(Array.from({ length: n + 1 }, (_, i) => { const k = i / n; const q = s + dir * k * turns * Math.PI * 2; const l = r * (1 - 0.82 * k); return [x + Math.cos(q) * l, y + Math.sin(q) * l * squash]; }), { w, t, d });
}

// 뿔의 마디: 밑동은 촘촘하고 굵게, 끝으로 갈수록 성기고 가늘게.  body 는 tube 가 돌려준 것
function rings(g, body, n, { from = 0.03, to = 0.7, ease = 1.4, bulge = 0.5, w = 2.2, t = 0, v = [-0.96, 0.96] } = {}) {
    for (let i = 0; i < n; i += 1) { const k = from + (to - from) * Math.pow(i / Math.max(1, n - 1), ease); g.line(body.ring(k, bulge, v[0], v[1]), { w: w * (1 - 0.35 * i / n), t: i % 2 ? 1 : t, d: i % 2 ? 3 : 2 }); }
}

// 양털 윤곽: 길을 따라 몽글몽글한 혹을 두른다(닫힌 길은 바깥쪽, open 이면 side 1 이 진행 방향의 왼쪽).  size 혹의 너비   deep 볼록한 정도
function woolly(v, { size = 40, deep = 0.38, wild = 0.5, seed = 5, open = false, side = 1 } = {}) {
    const line = dense(v, !open); const rnd = random(seed); const n = Math.max(3, Math.round(size_(line) / size)); const total = n * 12; const fine = resample(v, open ? total + 1 : total, !open);
    const turn = open ? side : Math.sign(line.reduce((sum, p, i) => { const q = line[(i + 1) % line.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0));
    const cut = Array.from({ length: n + (open ? 1 : 0) }, (_, i) => Math.max(0, Math.min(total, Math.round(i * 12 + (open && (!i || i === n) ? 0 : (rnd() - 0.5) * 11 * wild)))));
    const list = cut.slice(0, n).flatMap((c, i) => {
        const e = i + 1 < cut.length ? cut[i + 1] : cut[0] + total; const at = (k) => (open ? fine[k] : fine[k % total]); const a = at(c); const b = at(e);
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nx = (b[1] - a[1]) / l * turn; const ny = -(b[0] - a[0]) / l * turn; const h = l * deep * (1 + (rnd() - 0.5) * wild); const lean = (rnd() - 0.5) * 0.16;
        const on = (s, k) => [a[0] + (b[0] - a[0]) * s + nx * h * k, a[1] + (b[1] - a[1]) * s + ny * h * k];
        return [[a[0], a[1], 1], on(0.1, 0.66), on(0.48 + lean, 1.05), on(0.9, 0.62)];
    });
    return open ? list.concat([[fine[total][0], fine[total][1], 1]]) : list;
}

// 양털 곱슬: 두 길 a, b(같은 방향) 사이를 rows 줄로 채운다. 털끝이 모두 뒤로 눕게 말려 털의 흐름이 보인다.
//   r 소용돌이의 크기   gap 사이   dir 말리는 쪽   skip(x, y) 가 참이면 비운다
function fleece(g, a, b, rows, { r = 17, gap = 46, dir = 1, skip = () => false, seed = 8, w = 2.1 } = {}) {
    const rnd = random(seed);
    for (let i = 0; i < rows; i += 1) {
        const u = (i + 0.5) / rows; const A = resample(a, 41); const B = resample(b, 41); const mid = A.map((p, j) => [p[0] + (B[j][0] - p[0]) * u, p[1] + (B[j][1] - p[1]) * u]); const n = Math.max(1, Math.round(size_(mid) / gap)); const P = resample(mid, n * 4 + 1);
        for (let j = 0; j < n; j += 1) {
            const k = j * 4 + (i % 2 ? 3 : 1); const p = P[k]; const q = P[Math.min(P.length - 1, k + 1)]; const x = p[0] + (rnd() - 0.5) * gap * 0.22; const y = p[1] + (rnd() - 0.5) * gap * 0.22; if (skip(x, y)) continue;
            const flow = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; const big = 0.78 + rnd() * 0.44;
            curl(g, x, y, r * big, flow + (dir > 0 ? 150 : 210) + (rnd() - 0.5) * 50, { dir, turns: 1.2 + rnd() * 0.35, w: w * (0.8 + 0.4 * rnd()), squash: 0.94 });
        }
    }
}

// 숫양의 말린 뿔: 중심 (x, y)를 감아 도는 굵은 나선.  from 뿌리의 각(도)   turns 감긴 수   r [바깥, 안쪽 반지름]   fat [뿌리, 끝 굵기]
function hornSpiral({ x, y, from = -60, turns = 1.3, r = [100, 40], fat = [40, 4], dir = -1, squash = 1 }) {
    const n = Math.round(turns * 14); const at = (k) => { const a = (from + dir * k * turns * 360) * Math.PI / 180; const l = r[0] + (r[1] - r[0]) * Math.pow(k, 0.85); return [x + Math.cos(a) * l, y + Math.sin(a) * l * squash, fat[0] + (fat[1] - fat[0]) * Math.pow(k, 1.15)]; };
    return tube(Array.from({ length: n + 1 }, (_, i) => at(i / n)), { cap: ['round', 'point'] });
}

module.exports = { wavy, curl, rings, woolly, fleece, hornSpiral };
