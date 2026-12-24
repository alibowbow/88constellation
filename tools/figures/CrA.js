// 남쪽왕관자리: 별 여덟이 월계수 두 가지를 따라 놓인다. ε·γ·메리디아나·β·δ 가 위로 자란 가지, ζ·η·θ 가 아래로 자란 가지. 두 가지는 리본으로 묶였다.
const { Figure, resample, random, polar } = require('./lib');
const { lighten } = require('./_birds');
const { laurel, ribbon, RAD } = require('./_treasures');

module.exports = () => {
    const g = new Figure();
    // 묶인 자리에서 갈라져 자라는 두 가지. 오른쪽 위가 열려 있다
    const up = '214,632 159,528 124,400 130,254 194,150 276,128 364,142 500,164 636,216 742,306';
    const low = '204,618 271,704 390,804 546,855 720,838 880,748 980,628 1016,486';
    // 리본의 뒷고리와 두 끝자락
    ribbon(g, '190,640,20 130,700,26 96,790,13 34,842,27 10,930,11 -52,980,25', { f: 1.2 });
    ribbon(g, '214,660,20 214,752,27 252,836,13 236,916,27 286,984,11 282,1056,24', { f: 1.2 });

    const branch = (v, n, seed, flat) => {
        const rnd = random(seed); const N = 160; const line = resample(v, N + 1);
        const spot = (t) => { const i = Math.max(1, Math.min(N - 1, Math.round(t * N))); const a = Math.atan2(line[i + 1][1] - line[i - 1][1], line[i + 1][0] - line[i - 1][0]) / RAD; return [line[Math.round(t * N)][0], line[Math.round(t * N)][1], a]; };
        const size = (t) => (0.8 + 0.42 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.14))) * (0.94 + 0.12 * rnd());
        // 뒤에 비치는 푸른 잎
        for (let i = 0; i < n * 0.5; i += 1) { const t = 0.07 + 0.86 * (i + 0.3) / (n * 0.5); const [x, y, a] = spot(t); const k = i % 2 ? 1 : -1; laurel(g, x, y, a + k * (58 + 10 * rnd()), 104 * size(t), 18 * size(t), { t: 1, f: 0.8, w: 2.6, veins: 2, half: k, bend: -k * 0.07 }); }
        // 줄기
        g.tube(resample(v, 12).map((p, i) => [p[0], p[1], 9 - i * 0.55]), { w: 3, f: 1.4, cap: 'round' });
        const [ex, ey, ea] = spot(1); laurel(g, ex - 6, ey, ea + flat * 4, 104, 18, { half: 1 });
        // 앞의 금빛 잎: 끝에서부터 묶인 쪽으로 겹쳐 온다
        for (let i = n - 1; i >= 0; i -= 1) {
            const t = 0.04 + 0.93 * i / n; const [x, y, a] = spot(t); const k = i % 2 ? 1 : -1; const s = size(t);
            // 잎겨드랑이의 열매
            if (i % 4 === 2 || i % 4 === 1) { const q = polar([x, y], 50 + 8 * rnd(), (a + k * 62) * RAD); g.line([[x, y], polar([x, y], 28, (a + k * 48) * RAD), q], { w: 3 }); g.circle(q[0], q[1], 12, { w: 2.8, t: 1, f: 2.2 }, 10); g.line([polar(q, 8, (a + k * 62 - 40) * RAD), polar(q, 5, (a + k * 62 - 100) * RAD), polar(q, 8, (a + k * 62 - 160) * RAD)], { w: 1.6, t: 1, d: 3 }); }
            laurel(g, x, y, a + k * (27 + 9 * rnd() - 8 * t), 128 * s, 21 * s, { veins: 3, half: k, bend: k * (0.03 + 0.06 * rnd()), f: 1.5 + 0.3 * rnd() });
        }
    };
    branch(low, 19, 23, 1); branch(up, 22, 41, 1);

    // 매듭: 고리 둘과 가운데 묶음
    g.place({ x: 204, y: 632, rot: 28 }, (h) => {
        const loop = (m) => h.place({ flip: m < 0 }, (k) => {
            k.shape('6,-14! 50,-66 112,-84 140,-52 120,-10 60,10 6,14!', { w: 3.4, t: 1, f: 1.4 });
            k.shape('30,-12! 66,-46 104,-60 118,-44 100,-18 62,-4!', { w: 2.2, t: 1, f: 0.6, d: 2 });
            k.line('10,-16 54,-60 108,-74', { w: 1.6, t: 1, d: 3 }); k.line('14,8 60,2 108,-12', { w: 1.8, t: 1 });
        });
        loop(1); loop(-1);
        h.shape('-26,-24! 0,-30 26,-24! 30,0 26,26! 0,31 -26,26! -30,0', { w: 3.6, t: 1, f: 2 });
        h.line('-14,-24 -10,0 -14,25', { w: 1.8, t: 1 }); h.line('4,-27 8,0 3,28', { w: 1.6, t: 1 }); h.line('17,-24 20,0 16,24', { w: 1.4, t: 1, d: 3 });
    });
    return lighten(g);
};
module.exports.alt = '리본으로 묶은 월계수 화관';
module.exports.notes = [[2, '월계수 가지의 바깥쪽'], [3, '왼쪽 가지'], [1, '왼쪽 가지의 굽이'], [0, '왼쪽 가지의 끝자락'], [4, '리본 매듭 위'], [6, '아래쪽 가지'], [7, '아래쪽 가지의 끝자락']];
