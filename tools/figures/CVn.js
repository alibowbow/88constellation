// 사냥개자리: 코르 카롤리가 뒤따르는 개의 심장, β(카라)가 앞서 달리는 개의 머리다. 한 줄의 개끈이 두 목걸이를 잇는다.
const { Figure, tube } = require('./lib');
const { skull, face, EAR, hind, fore, toes } = require('./_dogs');
const { put } = require('./parts');

/*
 * 그레이하운드 한 마리. 오른쪽으로 수평으로 달리는 모습을 제자리표(가슴에서 엉덩이까지 460)로 그린다.
 *   trunk 몸통  neck 목  head 머리 자리  hind1·fore1 가까운 다리  hind2·fore2 먼 다리  tail 꼬리
 */
function hound(h, p, { w = 4, f = 2 }) {
    const leg = { k: 1, fat: 0.82, paw: 0.9 }; const far = { w: w * 0.8, f: f * 0.5 }; const neck = tube(p.neck);
    h.tube(p.tail, { w: w * 0.86, f: f * 0.9, cap: ['round', 'point'] });
    h.shape(hind(p.hind2, leg), far); h.shape(fore(p.fore2, leg), far);
    [p.hind2, p.fore2].forEach((q) => toes(h, { x: q.foot[0], y: q.foot[1], s: 0.9, rot: q.rot }));
    h.shape(put(EAR.grey.far, p.head), far);
    h.blend([p.trunk, neck, skull('grey', p.head), hind(p.hind1, { ...leg, ham: 1.2 }), fore(p.fore1, leg)], { soften: 30, w, f });
    [p.hind1, p.fore1].forEach((q) => toes(h, { x: q.foot[0], y: q.foot[1], s: 0.9, rot: q.rot }));
    // 어깨, 갈비뼈, 허벅지, 목
    h.line('386,-6 362,44 372,100 410,138', { w: 2.3 }); h.line(p.thigh, { w: 2.3 });
    ['338,22 318,70 328,124', '306,14 284,62 292,112', '274,8 252,50 258,94'].forEach((l) => h.line(l, { w: 1.7, t: 1, d: 2 }));
    ['452,34 446,74 430,110', p.shank].forEach((l) => h.line(l, { w: 1.7, t: 1, d: 3 }));
    // 사냥개의 넓은 목걸이
    const band = tube(neck.slice(0.6, 0.77).centre.map(([x, y, r]) => [x, y, r + 3]), { cap: 'flat' });
    h.shape(band, { w: 2.6, f: 2.2, t: 1 });
    [0.22, 0.78].forEach((t) => h.line(band.ring(t, 0.12), { w: 1.5, t: 1, d: 3 })); [-0.5, 0, 0.5].forEach((v) => { const q = band.point(0.5, v); h.circle(q[0], q[1], 4, { w: 1.6, f: 2.4, d: 2 }, 7); });
    h.shape(put(EAR.grey.near, p.head), { w: w * 0.86, f: f * 0.85 });
    h.line(put('-20,-26 -48,-32 -80,-30', p.head), { w: 1.7, t: 1 });
    face(h, p.head, 'grey');
    return band.point(0.5, -1);
}

const HEAD = { x: 600, y: -82, s: 0.96, rot: 16 }; const NECK = '346,46,62 428,14,60 498,-34,45 556,-66,38';
// 몸을 쭉 편 순간
const FLYING = {
    trunk: '4,40 50,0 130,-26 230,-20 320,-22 384,-34 470,40 452,110 400,174 330,176 250,126 172,82 108,86 44,126 2,90', neck: NECK, head: HEAD,
    hind1: { hip: [74, 62], knee: [50, 196], hock: [-118, 236], foot: [-222, 276], rot: 160 },
    hind2: { hip: [84, 66], knee: [96, 206], hock: [-58, 290], foot: [-140, 360], rot: 140 },
    fore1: { shoulder: [408, 92], elbow: [436, 170], wrist: [580, 140], foot: [662, 142], rot: 14 },
    fore2: { shoulder: [408, 100], elbow: [426, 184], wrist: [556, 224], foot: [630, 260], rot: 34 },
    tail: '20,44,15 -56,72,12 -126,66,9 -186,30,6 -222,-14,3', thigh: '92,12 104,54 94,100 80,136', shank: '18,190 -20,204 -58,212'
};
// 땅을 박차고 몸을 던지는 순간
const SPRING = {
    trunk: '10,72 50,20 120,-20 220,-30 320,-30 384,-36 470,40 452,112 400,176 330,178 255,132 184,94 124,104 60,146 14,124', neck: NECK, head: HEAD,
    hind1: { hip: [78, 80], knee: [104, 214], hock: [-22, 318], foot: [-38, 428], rot: 62 },
    hind2: { hip: [88, 80], knee: [176, 196], hock: [92, 328], foot: [142, 420], rot: 18 },
    fore1: { shoulder: [408, 92], elbow: [434, 176], wrist: [572, 206], foot: [628, 262], rot: 50 },
    fore2: { shoulder: [408, 92], elbow: [440, 162], wrist: [588, 116], foot: [668, 126], rot: 16 },
    tail: '22,84,15 -44,126,12 -88,194,9 -100,272,6 -84,336,3', thigh: '100,22 116,64 114,106 106,142', shank: '70,220 38,250 10,272'
};

module.exports = () => {
    const g = new Figure();
    const [ox, oy] = put([[18, -14]], HEAD)[0];
    const front = { x: 880, y: 228, s: 0.7, rot: -24, ox, oy }; const back = { x: 120, y: 772, s: 0.78, rot: -24, ox: 372, oy: 84 };
    const world = (at, x, y) => put([[x - at.ox, y - at.oy]], { x: at.x, y: at.y, s: at.s, rot: at.rot })[0].slice(0, 2);
    // 개끈: 앞 개의 목덜미 → 뒤 개의 목덜미 → 바람에 날리는 손잡이 고리
    const a = world(front, 494, -80); const b = world(back, 494, -80); const strap = { w: 2.4, f: 1.4, t: 1 };
    const rope = (list) => g.tube(list.map(([x, y]) => [x, y, 4.5]), strap);
    rope([a, [a[0] - 62, a[1] - 20], [648, 262], [500, 322], [350, 340], [212, 376], [110, 444], [76, 530], [100, 592], b]);
    rope([b, [84, 612], [14, 578], [-58, 542], [-122, 548], [-152, 594], [-132, 642], [-88, 648], [-62, 612], [-78, 574], [-120, 562]]);
    g.circle(b[0], b[1], 9, { w: 2.4, f: 1.6, t: 1 }, 10); g.circle(a[0], a[1], 8, { w: 2.2, f: 1.4, t: 1 }, 10);
    // 앞서 달리는 개는 멀고 흐리게, 뒤따르는 개는 가깝고 밝게
    g.place(front, (h) => hound(h, FLYING, { w: 3.6, f: 1.5 }));
    g.place(back, (h) => hound(h, SPRING, { w: 4.4, f: 2.1 }));
    return g;
};
module.exports.alt = '한 줄에 매여 나란히 달리는 두 마리 사냥개';
module.exports.notes = [[0, '뒤따르는 개의 심장'], [1, '앞서 달리는 개의 머리']];
