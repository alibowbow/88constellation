/*
 * 사람 그림의 공통 부품. 모두 "머리 높이 110" 비율이며 오른쪽을 본다.
 * place 처럼 { x, y, s, rot, flip } 으로 놓는다. 얼굴은 고대 도기화처럼 옆모습으로 통일한다.
 */
const { pts, tube, blend, dense, simplify, mix } = require('./lib');

// 점 목록을 옮겨서 blend 재료로 쓴다: put(HAND.open, { x, y, s, rot, flip })
function put(v, { x = 0, y = 0, s = 1, rot = 0, flip = false } = {}) {
    const c = Math.cos(rot * Math.PI / 180) * s; const q = Math.sin(rot * Math.PI / 180) * s; const f = flip ? -1 : 1;
    return pts(v).map((p) => [x + c * f * p[0] - q * p[1], y + q * f * p[0] + c * p[1], p[2]]);
}

// 손: 원점이 손목, 오른쪽(+x)이 손끝. 팔 끝에 blend 로 합치면 이음매가 없다.
const HAND = {
    open: '-6,-15 12,-18 24,-31 36,-42 44,-37 38,-24! 40,-19! 60,-25 80,-25 83,-18 62,-13 47,-10! 68,-10 92,-7 94,0 70,3 48,2! 66,6 87,11 86,18 64,16 45,11! 58,19 72,26 68,33 51,28 32,19 12,17 -6,14',
    relaxed: '-6,-14 14,-17 30,-24 46,-22 48,-15 36,-12! 58,-10 76,-3 82,6 78,12 66,8 74,16 70,23 58,17 60,25 53,29 40,21 24,19 -6,14',
    fist: '-8,-15 10,-22 28,-31 48,-30 61,-19 64,-2 60,17 46,29 26,30 8,21 -8,15'
};
// 발: 원점이 발목, 오른쪽이 발끝, 바닥은 y=30
const FOOT = '-14,-12 -16,6 -19,18 -15,29! 10,30 40,30 62,30! 66,22 52,14 32,6 16,-2 13,-12';

// 막대를 쥔 주먹(위에서 겹쳐 그린다). 손목이 (0,0) 왼쪽에 오고 막대는 (28, 0)을 위아래로 지난다.
function fist(g, at, o = {}) {
    g.place(at, (h) => {
        h.shape(HAND.fist, { w: 3.4, f: 1.5, ...o });
        ['10,-17 32,-23 58,-17', '6,-4 32,-8 63,-3', '8,9 32,8 60,13'].forEach((l) => h.line(l, { w: 1.8 }));
        h.line('12,-20 22,-8 22,8 14,20', { w: 1.8 });
    });
}

/*
 * 옆얼굴. 원점은 귀 언저리, 정수리 y=-58, 턱끝 y=52. 목은 따로 먼저 그려 둔다(목 중심은 대략 (-8, 45)에서 아래로).
 *   kind: 'man' 수염 없는 남자 | 'beard' 수염 | 'woman' 여자
 *   hair: 'curls' 짧은 곱슬 | 'long' 어깨까지 | 'bun' 틀어 올림 | 'none' 투구·두건을 직접 그릴 때
 *   band: 머리띠    crown: 뾰족한 왕관
 */
function head(g, at, { kind = 'man', hair = 'curls', band = false, crown = false, eye = 'open' } = {}) {
    g.place(at, (h) => {
        const woman = kind === 'woman';
        if (hair === 'long') {
            h.shape('-30,-44 -56,-22 -62,10 -56,40 -66,70 -58,96! -44,84 -40,100! -26,84 -18,92! -10,66 -8,34 4,-10', { w: 3, f: 1.3 });
            h.loft('-34,-30 -46,10 -44,50 -52,88', '-8,-10 -14,30 -22,60 -24,84', 4, { w: 1.7, wild: 0.5 });
        }
        if (hair === 'bun') {
            h.ellipse(-60, -8, 20, 17, 20, { w: 3, f: 1.4 });
            h.line('-72,-14 -60,-18 -48,-12', { w: 1.6 }); h.line('-74,-4 -60,-6 -46,-2', { w: 1.6 }); h.line('-70,6 -60,4 -50,6', { w: 1.6 });
        }
        // 얼굴: 이마에서 콧날까지 곧게 내려오는 옆선
        const face = woman
            ? '-44,-34 -14,-54 18,-50 31,-36 35,-22 38,-14! 46,0 48,5! 40,10! 44,16! 38,20! 41,26 36,31 39,40 30,48 14,46 -2,36 -14,24 -34,20 -50,-4'
            : '-44,-36 -12,-56 18,-52 33,-40 38,-26 37,-19! 47,-5 54,5! 50,10 42,12! 48,18! 41,22! 45,28 39,33 43,43 33,52 14,47 -4,37 -14,28 -34,28 -50,-4';
        h.shape(face, { w: 3.4, f: 2 });
        // 눈썹, 눈, 콧방울, 입
        h.line(woman ? '14,-25 24,-29 34,-25' : '14,-24 25,-28 37,-24', { w: woman ? 2 : 2.6 });
        if (eye === 'open') { h.line('16,-14 25,-19 34,-13', { w: 2.4 }); h.line('19,-10 26,-8 32,-11', { w: 1.6 }); h.line('27,-17 29,-13 27,-10', { w: 2.4 }); } else h.line('16,-13 25,-9 34,-12', { w: 2.4 });
        if (woman) h.line('16,-14 11,-17', { w: 1.8 });
        h.line(woman ? '36,5 33,1 37,-3' : '40,6 36,1 41,-4', { w: 1.6 }); h.line(woman ? '39,20 32,21 27,19' : '42,22 34,23 28,20', { w: 1.9 });
        // 귀
        if (hair !== 'long') { h.line('-2,-8 -10,-12 -14,-2 -8,10 -3,8', { w: 2 }); h.line('-6,-6 -9,-1 -6,5', { w: 1.5, d: 3 }); }
        if (kind === 'beard') {
            h.shape('-4,-2! 2,12 14,14 26,8 40,12! 50,16 46,21! 52,28 53,42 46,58 32,72 16,62! 12,70 0,54! -8,52 -10,32 -10,12', { w: 3, f: 1.4 });
            ['4,16 8,36 16,56', '14,20 20,42 28,62', '26,16 32,38 38,60', '38,28 42,42 44,54', '-2,14 0,32 4,48'].forEach((l) => h.line(l, { w: 1.7 }));
            h.line('28,17 36,20 45,20', { w: 2.2 });
        }
        if (hair === 'curls') {
            h.shape('36,-36! 30,-50 14,-62 -10,-66 -34,-58 -52,-40 -60,-14 -56,14 -44,34 -30,38 -22,26 -20,8 -16,-6 -8,-20 6,-28 22,-34', { w: 3.2, f: 1.5 });
            [[-40, -36], [-18, -48], [6, -48], [-46, -8], [-26, -20], [-42, 18], [20, -42], [-30, 4]].forEach(([x, y], i) => h.line([[x - 9, y + 5], [x - 7, y - 6], [x + 4, y - 7], [x + 7, y + 2], [x, y + 5]], { w: 1.8, d: i < 6 ? 2 : 3 }));
        } else if (hair === 'long') {
            h.shape('34,-34! 28,-50 10,-61 -14,-63 -36,-52 -50,-32 -50,-4 -34,16! -22,4 -12,-12 4,-24 20,-31', { w: 3.2, f: 1.5 });
            h.loft('26,-46 0,-54 -28,-44 -42,-14', '26,-36 2,-32 -16,-16 -28,4', 4, { w: 1.7 });
        } else if (hair === 'bun') {
            h.shape('33,-34! 26,-50 8,-60 -14,-62 -36,-50 -50,-28 -48,-6! -30,2 -14,2! -8,-16 6,-26 20,-31', { w: 3.2, f: 1.5 });
            h.loft('24,-46 0,-54 -26,-46 -46,-20', '24,-36 4,-32 -14,-18 -34,-2', 4, { w: 1.7 });
        }
        if (band) h.shape('38,-40! 12,-46 -16,-44 -50,-26! -53,-15! -18,-33 12,-35 37,-29!', { w: 2.4, f: 1.5 });
        if (crown) { h.shape('37,-44! 42,-76! 26,-60! 16,-90! 2,-64! -16,-88! -22,-60! -46,-72! -44,-36! -18,-47 12,-50', { w: 3.2, f: 1.6 }); h.line('38,-52 12,-58 -16,-55 -44,-43', { w: 1.8 }); [[16, -90], [42, -76], [-16, -88], [-46, -72]].forEach(([x, y]) => h.circle(x, y - 5, 4.5, { w: 2, f: 1.5, d: 2 }, 8)); }
    });
}

/*
 * 관절만 정하면 몸이 나오는 인형. 별 자리에 어깨·팔꿈치·무릎을 놓고, 옷과 소품은 사이사이에 직접 그린다.
 *   const p = person({ s: 1, face: 1, woman: false, neck: [x, y], hip: [x, y],          // 목 아래 오목한 곳, 골반 가운데
 *                      L: { shoulder, elbow, wrist, hip, knee, ankle }, R: { ... } });  // 화면에서 왼쪽·오른쪽 팔다리(관절마다 [x, y])
 *   p.leg(g, 'L', { foot: { rot, flip, s } })   p.torso(g, { head: [머리 x, y] })   p.arm(g, 'R', { hand: 'open' | 'relaxed' | 'none', rot })   p.muscles(g)
 *   그리는 순서는 직접 정한다: 뒤쪽 팔다리 → 몸통 → 옷 → 앞쪽 팔 → 머리.
 *   s 는 머리 크기(s 1 이면 머리 높이 110). 키는 머리의 7.5~8 배, 위팔 1.5, 아래팔 1.25, 허벅지 2, 정강이 2, 어깨너비 2(여자 1.6)가 알맞다.
 *   face 1 은 오른쪽을 보는 몸, -1 은 왼쪽. 종아리와 발의 방향에 쓴다.
 */
function person({ s = 1, face = 1, woman = false, wide = 1, neck, hip, L = {}, R = {} }) {
    const H = 110 * s; const thin = woman ? 0.8 : 1; const sides = { L, R };
    const off = (a, b, t, v) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const p = mix(a, b, t); return [p[0] - (b[1] - a[1]) / l * v * H, p[1] + (b[0] - a[0]) / l * v * H]; };
    const armTube = (k) => {
        const { shoulder: a, elbow: b, wrist: c } = sides[k]; const r = (v) => v * H * thin;
        const bend = Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) || 1; // 굽은 쪽
        return tube([[...a, r(0.3)], [...off(a, b, 0.45, bend * 0.03), r(0.265)], [...b, r(0.195)], [...off(b, c, 0.3, -bend * 0.02), r(0.205)], [...mix(b, c, 0.75), r(0.15)], [...c, r(0.125)]], { cap: ['round', 'flat'] });
    };
    const legTube = (k) => {
        const { hip: a, knee: b, ankle: c } = sides[k]; const r = (v) => v * H * (woman ? 0.88 : 1);
        return tube([[...a, r(0.42)], [...off(a, b, 0.4, -face * 0.04), r(0.37)], [...mix(a, b, 0.8), r(0.27)], [...b, r(0.235)], [...off(b, c, 0.32, face * 0.07), r(0.25)], [...off(b, c, 0.7, face * 0.02), r(0.16)], [...c, r(0.125)]], { cap: ['round', 'flat'] });
    };
    // 몸에 붙는 쪽(어깨·엉덩이)에는 윤곽을 긋지 않아 이음매가 없다. closed: true 면 끝까지 두른다.
    const limb = (g, list, root, next, reach, { soften, closed = false, w, f, t, d }) => {
        const body = blend(list, { soften });
        if (closed) { g.shape(body.outline, { w, f, t, d }); return; }
        g.patch(body.outline, { f, t, d, flat: false, soft: true });
        const line = dense(body.outline, true); const l = Math.hypot(next[0] - root[0], next[1] - root[1]) || 1; const u = [(next[0] - root[0]) / l, (next[1] - root[1]) / l];
        const near = line.map((q) => (q[0] - root[0]) * u[0] + (q[1] - root[1]) * u[1] < reach * 0.1 && Math.hypot(q[0] - root[0], q[1] - root[1]) < reach * 1.5);
        const from = near.findIndex((v, i) => v && !near[(i + 1) % line.length]);
        if (from < 0) { g.contour(line, { w, t, d }); return; }
        const open = []; for (let i = 1; i < line.length; i += 1) { const j = (from + i) % line.length; if (near[j]) break; open.push(line[j]); }
        g.contour(simplify(open, 0.7), { w, t, d });
    };
    const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    return {
        H, armTube, legTube,
        // hand 의 손등이 뒤집혀 보이면 flip: true.  손가락 방향을 따로 정하려면 rot
        arm(g, k, { hand = 'relaxed', rot, flip = false, size = 1, soften = 12, ...o } = {}) {
            const q = sides[k]; const body = armTube(k); const turn = rot === undefined ? angle(q.elbow, q.wrist) : rot;
            const list = [body]; if (hand !== 'none') list.push(put(HAND[hand].split(' ').map((t) => (flip ? t.replace(/,(-?)([\d.]+)/, (_, m, n) => `,${m ? '' : '-'}${n}`) : t)).join(' '), { x: q.wrist[0], y: q.wrist[1], s: s * 0.86 * (woman ? 0.86 : 1) * size, rot: turn }));
            limb(g, list, q.shoulder, q.elbow, 0.3 * H * thin, { soften: soften * s, w: 3.8, f: 1.8, ...o });
            return body;
        },
        leg(g, k, { foot = {}, soften = 12, ...o } = {}) {
            const q = sides[k]; const body = legTube(k); const list = [body];
            if (foot !== false) list.push(put(FOOT, { x: q.ankle[0], y: q.ankle[1], s: s * (woman ? 0.82 : 0.95) * (foot.s || 1), rot: foot.rot || 0, flip: foot.flip === undefined ? face < 0 : foot.flip }));
            limb(g, list, q.hip, q.knee, 0.42 * H, { soften: soften * s, w: 3.8, f: 1.7, ...o });
            return body;
        },
        torsoShapes() {
            const at = (t, r) => [...mix(neck, hip, t), r * H * wide];
            const spine = tube(woman ? [at(0.02, 0.3), at(0.2, 0.62), at(0.36, 0.66), at(0.62, 0.47), at(0.9, 0.66), at(1.08, 0.6)] : [at(0.02, 0.36), at(0.2, 0.8), at(0.38, 0.82), at(0.68, 0.6), at(0.92, 0.62), at(1.08, 0.54)], { cap: 'round' });
            const list = [spine];
            if (L.shoulder && R.shoulder) list.push(tube([[...L.shoulder, 0.27 * H * thin], [...mix(neck, hip, 0.04), 0.3 * H], [...R.shoulder, 0.27 * H * thin]]));
            return list;
        },
        torso(g, { soften = 22, extra = [], head: to, ...o } = {}) { return g.blend([...this.torsoShapes(), ...(to ? [this.neckTube(to)] : []), ...extra], { soften: soften * s, w: 4, f: 2, ...o }); },
        // 가슴과 배의 근육 선
        muscles(g, o = {}) {
            const f = (u, v) => { const l = Math.hypot(hip[0] - neck[0], hip[1] - neck[1]); const dx = (hip[0] - neck[0]) / l; const dy = (hip[1] - neck[1]) / l; const a = u * l; const b = v * H * wide; return [neck[0] + dx * a - dy * b, neck[1] + dy * a + dx * b]; };
            const one = (list, w = 2.2, d = 2) => g.line(list.map(([u, v]) => f(u, v)), { w, d, ...o });
            one([[0.06, 0], [0.3, 0.02], [0.62, 0], [0.86, 0]], 2); [1, -1].forEach((k) => {
                one([[0.3, 0.05 * k], [0.345, 0.3 * k], [0.3, 0.6 * k], [0.2, 0.7 * k]]); one([[0.05, 0.12 * k], [0.03, 0.4 * k], [0.0, 0.66 * k]], 1.8);
                one([[0.45, 0.04 * k], [0.47, 0.2 * k], [0.45, 0.32 * k]], 1.7, 3); one([[0.58, 0.04 * k], [0.6, 0.18 * k], [0.58, 0.3 * k]], 1.7, 3);
                one([[0.4, 0.5 * k], [0.55, 0.36 * k], [0.72, 0.34 * k]], 1.8); one([[0.76, 0.5 * k], [0.86, 0.32 * k], [0.96, 0.12 * k]], 2);
            });
        },
        // 목은 torso 에 head: [머리 위치] 를 주면 몸통과 한 덩어리로 그려진다. 옷깃 위에 목만 따로 그릴 때 쓴다.
        neck(g, to, o = {}) { return g.tube(this.neckTube(to), { open: 'both', w: 3.4, f: 1.7, ...o }); },
        neckTube(to) { const c = mix(neck, hip, 0.05); const k = woman ? 0.8 : 1; return tube([[...to, 0.2 * H * k], [...mix(to, c, 0.6), 0.2 * H * k], [...c, 0.3 * H * k]], { cap: 'flat' }); }
    };
}

module.exports = { put, HAND, FOOT, fist, head, person };
