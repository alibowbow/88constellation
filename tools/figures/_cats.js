/*
 * 고양잇과(Lyn · LMi)의 공통 부품. 모두 오른쪽을 본다.
 *   머리: 원점은 턱관절(귀 아래), 코끝은 x 112 언저리, 정수리 y -67.  catHead(g, at, kind) 가 두개골과 이목구비를 그린다
 *   다리: _dogs 의 관절 다리에 둥글고 큰 고양이 발을 붙인다.  paws 는 발가락 선
 *   spots(g, 자리들) 얼룩점
 */
const { blend, random } = require('./lib');
const { put } = require('./parts');
const dogs = require('./_dogs');

// 짧은 주둥이, 둥근 이마, 코 아래로 볼록한 수염 자리, 뒤로 물러난 턱
const SKULL = {
    lynx: '-60,-14 -46,-46 -18,-64 14,-67 42,-61 62,-47 78,-32 94,-20 108,-11! 117,-5 117,2 107,13! 112,20 111,28 102,35! 104,42 96,50 82,55 60,54 36,52 0,60 -42,44',
    cub: '-60,-14 -50,-46 -22,-68 14,-73 46,-67 66,-52 78,-37 94,-28 110,-21! 122,-13 122,-4 112,8! 118,16 117,28 108,37! 109,47 101,58 84,62 60,58 32,56 -4,62 -42,46'
};
const EAR = {
    lynx: { near: '26,-54! 18,-88 0,-116 -26,-146! -44,-116 -56,-78 -48,-34! -26,-26 4,-34', far: '52,-54 54,-90 48,-122 36,-146! 14,-116 2,-82 4,-54' },
    cub: { near: '4,-40! 10,-62 4,-84 -14,-99 -36,-97 -54,-78 -59,-54 -50,-28! -36,-17 -14,-20', far: '48,-54 54,-76 47,-94 31,-103 14,-94 4,-64' }
};
const FACE = {
    lynx: {
        eye: '36,-31! 47,-41 60,-37 72,-17! 59,-16 45,-20', lid: '27,-35 37,-33 48,-43 62,-39 74,-16 82,-4', iris: [55, -28, 9], brow: '32,-48 47,-55 63,-47',
        nose: '105,-13! 117,-5 117,2 107,13! 103,6 101,-4',
        lines: [['111,-1 114,2 110,6', 1.6], ['107,13 107,24 103,34', 1.8], ['103,34 94,39 80,38 63,28', 2.2], ['32,-14 48,-7 66,-6', 1.5, 1], ['8,-60 14,-44 12,-30', 1.6, 1], ['24,-60 26,-50 23,-40', 1.6, 1]],
        pads: ['95,16', '89,23', '85,14', '79,21'],
        whisk: ['92,18 72,22 46,34 24,54', '88,25 70,35 50,54 36,76', '84,14 62,12 36,16 10,30']
    },
    cub: {
        eye: '36,-32! 47,-44 63,-40 75,-20! 61,-16 45,-19', lid: '29,-34 37,-34 48,-46 65,-42 77,-19 83,-9', iris: [56.5, -30, 10.5], brow: '34,-50 49,-58 66,-50',
        nose: '109,-21! 122,-13 122,-4 112,8! 107,2 105,-10',
        lines: [['116,-8 119,-4 115,1', 1.6], ['112,8 113,22 109,36', 1.8], ['109,36 99,42 84,41 67,31', 2.3], ['36,-12 52,-4 70,-3', 1.5, 1]],
        pads: ['107,17', '101,24', '96,15', '90,22'],
        whisk: ['104,20 82,26 56,40', '100,27 80,39 60,58', '96,16 72,14 46,20']
    }
};
// open: [시작, 끝] 윤곽 점의 번호. 갈기로 덮을 뒤통수에는 선을 긋지 않는다
function catHead(g, at, kind, open) {
    const f = FACE[kind]; const [x, y, r] = f.iris;
    g.patch(put(SKULL[kind], at), { f: 2.1, flat: false, soft: true });
    const rim = put(SKULL[kind], at); g.contour(open ? rim.slice(...open) : rim.concat([rim[0]]), { w: 4 });
    g.place(at, (h) => {
        h.shape(f.nose, { w: 2.6, f: 2.4 });
        h.line(f.brow, { w: 2.2 });
        h.shape(f.eye, { w: 1.8, f: 0.4 }); h.circle(x, y, r, { w: 2, f: 2.2, d: 2 }, 10); h.ellipse(x + 0.5, y, r * (kind === 'cub' ? 0.42 : 0.24), r * (kind === 'cub' ? 0.5 : 0.8), 8, { w: 1.6, f: 0, d: 2 }, 8);
        h.line(f.lid, { w: 3.2, d: 1 });
        f.lines.forEach(([l, w, t = 0, d = 2]) => h.line(l, { w, t, d }));
        f.pads.forEach((p) => { const [a, b] = p.split(',').map(Number); h.circle(a, b, 1.5, { w: 1.4, f: 2, d: 3 }, 6); });
        f.whisk.forEach((l) => h.line(l, { w: 1.4, t: 1, d: 3 }));
    });
}

// 볼수염·갈기: 이음매가 보이지 않는 판판한 면 위에 털끝만 긋는다
function ruff(g, root, tip, n, { w = 3.4, f = 0.95, t = 0, ht = 1, hw = 1.6, ...o } = {}) {
    const q = dogs.tufts(root, tip, n, o);
    g.patch(q.outline, { f, t }); g.contour(q.edge, { w, t }); q.inner.forEach((l) => g.line(l, { w: hw, t: ht, d: 3 }));
}
// 스라소니 귀 끝의 검은 붓털: 귀와 함께 그린다
function tuft(g, at, dx = 0, o = {}) {
    const m = (v) => put(put(v, { x: dx }), at);
    g.shape(m('-41,-116! -36,-128 -31,-117! -25,-130 -19,-118! -14,-126 -9,-124! -13,-146 -25,-174 -52,-212! -46,-180 -43,-150'), { w: 3, f: 0.45, ...o });
    g.line(m('-32,-126 -33,-152 -43,-186'), { w: 1.6, d: 3 }); g.line(m('-20,-128 -24,-152 -37,-180'), { w: 1.6, d: 3 });
}

// 발: 원점이 발목, 오른쪽이 발끝, 바닥은 y 26. 둥글고 두툼하다
const PAW = '-15,-10 -18,4 -17,17 -7,25 10,25 19,22! 28,27 46,26 58,20 62,9 55,-4 42,-11 26,-13 12,-15';
const withPaw = (outline, { foot, rot = 0 }, s) => blend([outline, put(PAW, { x: foot[0], y: foot[1], s, rot })], { soften: 6 }).outline;
const hind = (q, o = {}) => withPaw(dogs.hind(q, o), q, (o.k || 1) * (o.paw || 1));
const fore = (q, o = {}) => withPaw(dogs.fore(q, o), q, (o.k || 1) * (o.paw || 1));
function paws(g, at, o = {}) {
    g.place(at, (h) => {
        h.line('22,-6 34,4 33,24', { w: 1.8, ...o }); h.line('39,-6 49,4 48,23', { w: 1.8, ...o }); h.line('-13,9 -4,16 9,16', { w: 1.5, ...o, d: 3 });
    });
}

// 얼룩점: [x, y, 길이, 기울기(도), 자세함]
function spots(g, list, { fat = 0.6, seed = 3, t = 1 } = {}) {
    const rnd = random(seed);
    list.forEach(([x, y, r, rot = 0, d = 2]) => {
        const c = Math.cos(rot * Math.PI / 180); const s = Math.sin(rot * Math.PI / 180);
        g.shape(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * Math.PI * 2; const k = 0.82 + 0.36 * rnd(); const u = Math.cos(a) * r * k; const v = Math.sin(a) * r * fat * k; return [x + u * c - v * s, y + u * s + v * c]; }), { w: 1.7, f: 0.55, t, d });
    });
}
module.exports = { ruff, tuft, SKULL, EAR, FACE, catHead, PAW, hind, fore, paws, spots };
