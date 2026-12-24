// 마디 있는 벌레(Sco · Mus)의 공통 부품: 마디 다리, 겹쳐진 등판, 털.
const { tube, frame, resample, pts } = require('./lib');

/*
 * 마디 다리: 관절 점을 '몸 → 발끝' 으로 주면 마디마다 배가 부른 대롱을 끝에서부터 겹쳐 그린다.
 *   joints [[x, y, 반지름], ...]  belly 마디 가운데가 부푼 정도  bend 마디마다 휘는 정도
 *   hairs [시작, 끝] 털 길이(0 이면 없음)  side 털이 난 쪽
 */
function jointed(g, joints, { belly = 1.18, bend = 0.03, w = 3.2, f = 1.3, t = 0, hairs = 0, side = 1, gap = 11, gleam = true, neck = 0.7 } = {}) {
    const parts = [];
    for (let i = joints.length - 2; i >= 0; i -= 1) {
        const [a, b] = [joints[i], joints[i + 1]]; const q = frame(a, b); const L = q.length_; const k = L * bend * (i % 2 ? -1 : 1);
        const at = (u, v, c) => q(L * u, k * Math.sin(Math.PI * Math.max(0, Math.min(1, u))) + v * side, c); const m = a[2] * 0.6 + b[2] * 0.4;
        // 바깥쪽(위)은 배가 부르고 안쪽은 곧다. 끝은 무릎처럼 살짝 벌어진다
        const up = [[0, a[2] * neck], [0.2, a[2] * belly], [0.55, m * belly], [0.86, b[2] * 1.02], [0.98, b[2] * 1.16]]; const low = [[0, a[2] * neck], [0.24, a[2] * 0.92], [0.6, m * 0.9], [0.86, b[2] * 0.9], [0.98, b[2] * 1.02]];
        g.shape(up.map(([u, r]) => at(u, -r)).concat([at(1 + b[2] * 0.5 / L, 0)], low.reverse().map(([u, r]) => at(u, r)), [at(-a[2] * 0.4 / L, 0)]), { w, f, t });
        if (hairs) [-1, 1].forEach((s) => { const n = Math.max(2, Math.round(L / gap / (s > 0 ? 1 : 1.8))); g.fur([at(0.14, s * a[2]), at(0.5, s * m * (s < 0 ? belly : 0.9)), at(0.95, s * b[2])], { n, len: [hairs, hairs * 0.8], side: s * side, lean: 0.8, w: 1.5, t: 1, d: 3 }); });
        if (gleam && L > 34) g.line([at(0.16, -a[2] * 0.4), at(0.5, -m * 0.45), at(0.84, -b[2] * 0.35)], { w: 1.6, t: 1, d: 3 });
        parts[i] = at;
    }
    return parts;
}

/*
 * 겹쳐진 등판: tube 몸을 t 목록에서 나눠 뒤에서부터 앞으로 겹친다.
 *   over 뒷단이 뒤 마디를 덮는 길이(비율)  bulge 뒷단이 둥글게 나온 정도  flare 옆구리가 부푼 정도
 */
function plates(g, body, cuts, { over = 0.02, bulge = 0.2, flare = 1.05, w = 3.6, f = 1.8, t = 0, hem = 0 } = {}) {
    const p = (at, v, c) => [...body.point(Math.max(0, Math.min(1, at)), v), c];
    for (let i = cuts.length - 2; i >= 0; i -= 1) {
        const a = cuts[i]; const b = Math.min(1, cuts[i + 1] + over); const s = body.at(b); const push = (v) => { const q = body.point(b, v); const k = bulge * s.r * (1 - v * v); return [q[0] + s.tx * k, q[1] + s.ty * k]; };
        g.shape([p(a, -0.93, 1), p(a + (b - a) * 0.45, -flare), p(b - (b - a) * 0.12, -flare), [...push(-0.97), 1], push(-0.6), push(0), push(0.6), [...push(0.97), 1], p(b - (b - a) * 0.12, flare), p(a + (b - a) * 0.45, flare), p(a, 0.93, 1), p(a, 0)], { w, f, t });
        if (hem) { const c = b - (b - a) * hem; const q = body.at(c); g.line([-0.9, -0.5, 0, 0.5, 0.9].map((v) => { const z = body.point(c, v); const k = bulge * q.r * (1 - v * v); return [z[0] + q.tx * k, z[1] + q.ty * k]; }), { w: 1.7, t: 1, d: 2 }); }
    }
}

// 꼬리 마디 하나: a 에서 b 까지 잘록–통통–잘록. 용골(세로 모서리) 두 줄과 뒤쪽 테
function bead(g, a, b, r0, r, r1, { bow = 0, w = 3.8, f = 1.8, keel = true } = {}) {
    const q = frame(a, b); const L = q.length_; const c = (u) => bow * L * Math.sin(Math.PI * u); const at = (u, v, k) => q(L * u, c(u) + v, k);
    const half = [[-0.02, r0 * 0.86], [0.09, r0], [0.27, r * 0.86], [0.55, r], [0.8, r * 0.98], [0.96, r1]];
    g.shape(half.map(([u, v, k]) => at(u, -v, k)).concat([at(1.05, 0)], half.slice().reverse().map(([u, v, k]) => at(u, v, k)), [at(-0.07, 0)]), { w, f });
    if (keel) {
        [-0.42, 0.42].forEach((v) => g.line([at(0.12, r0 * v * 0.9), at(0.4, r * v), at(0.68, r * v * 1.05), at(0.84, r * 0.9 * v)], { w: 1.8, t: 1 }));
        g.line([at(0.84, -r * 0.93), at(0.9, -r * 0.45), at(0.915, 0), at(0.9, r * 0.45), at(0.84, r * 0.93)], { w: 2, t: 1 });
    }
    return at;
}

module.exports = { jointed, plates, bead, tube, frame, resample, pts };
