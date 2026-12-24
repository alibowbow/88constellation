// 방패자리: β 가 방패 윗변의 테, α 와 δ 가 가운데 별 문장, γ 가 뾰족한 아래 끝. 소비에스키 왕의 방패를 살짝 비스듬히 세웠다.
const { Figure, pts, mix, polar, frame, along, dense, inside } = require('./lib');
const { slab, spark, turned, RAD } = require('./_instruments');
const { studs, volute, leaf } = require('./_ship');

module.exports = () => {
    const g = new Figure();
    g.place({ rot: -18, x: 500, y: 500, ox: 500, oy: 500 }, (h) => {
        const O = pts('500,84! 600,106 720,98 832,58! 842,220 830,400 782,580 694,748 598,876 500,968!'); const I = pts('500,136! 600,155 710,148 788,122! 796,225 784,395 740,562 658,720 572,836 500,904!');
        // k 0 바깥 테 ~ 1 안쪽 바탕
        const rim = (k) => { const half = O.map((p, i) => [...mix(p, I[i], k), p[2] || 0]); return half.concat(half.slice(1, -1).reverse().map(([x, y, c]) => [1000 - x, y, c])); };
        const both = (draw) => [1, -1].forEach((s) => draw((x, y, c) => [500 + s * (x - 500), y, c], s));

        // 뒤에 엇갈린 창
        both((q) => {
            const a = q(52, 912); const b = q(948, -30); const F = frame(a, b); const L = F.length_;
            turned(h, a, F(L - 96, 0), `0,3! 26,9 40,9! 40,12! 50,12! 50,8! ${L - 130},8! ${L - 130},12! ${L - 118},12! ${L - 118},9! ${L - 96},10!`, { k: 0.12, t: 1, w: 3, f: 1.2 });
            h.shape([F(L - 100, -9, 1), F(L - 82, -26), F(L - 58, -25), F(L, 0, 1), F(L - 58, 25), F(L - 82, 26), F(L - 100, 9, 1)], { w: 3.2, t: 1, f: 1.5 }); h.line([F(L - 94, 0), F(L - 50, 0), F(L - 12, 0)], { w: 1.8, t: 1 });
            for (let i = 0; i < 4; i += 1) h.line([F(70 + i * 9, -8), F(75 + i * 9, 0), F(70 + i * 9, 8)], { w: 1.8, t: 1, d: 2 });
        });
        // 두께와 앞면
        slab(h, rim(0), [-30, 8], { w: 3.4, f: 0.9 });
        h.shape(rim(0), { w: 4.4, f: 2 }); h.shape(rim(0.26), { w: 1.8, f: 1.6, d: 2 }); h.shape(rim(0.8), { w: 1.8, f: 1.6, d: 2 }); h.shape(rim(1), { w: 3, f: 0.8 });
        studs(h, rim(0.53), 46, 6, { closed: true, w: 1.8 });

        // 네 칸의 덩굴
        const field = dense(rim(1.18), true); const free = ([x, y]) => inside(x, y, field) && Math.abs(x - 500) > 58 && Math.abs(y - 400) > 66 && Math.hypot(x - 500, y - 402) > 124;
        both((q) => {
            // 덩굴 하나: 소용돌이와 거기서 돋은 잎.  leaves 는 소용돌이를 따라간 각도, 자리가 모자라면 잎이 작아진다
            const vine = (base, C, r, { from, way, turn, end }, leaves, w) => {
                const at = (d) => polar(C, r * (1 - (1 - end) * Math.pow(d / turn, 0.85)), (from + way * d) * RAD);
                leaves.forEach(([d, out, size]) => { const p = at(d); const a = (from + way * (d + out)) * RAD; let l = size; while (l > 20 && !free(polar(p, l, a))) l *= 0.9; if (l > 20) leaf(h, q(...p), q(...polar(p, l, a)), 0.27, { w: 2.3, f: 1.3, d: 2, bend: 0.1 }); });
                h.line(volute(base, C, r, { from, way, turn, end }).map(([x, y]) => q(x, y).slice(0, 2)), { w, t: 1 });
                h.circle(q(...C)[0], C[1], r / 9 + 1, { w: 2, t: 1, f: 1.8, d: 2 }, 8);
            };
            vine('556,318 604,330 650,322', [656, 246], 74, { from: 84, way: -1, turn: 560, end: 0.22 }, [[10, 22, 50], [62, 24, 60], [112, 24, 60], [165, 24, 58], [222, 26, 54], [280, 26, 50]], 3);
            vine('556,492 604,474 656,484', [660, 562], 80, { from: -88, way: 1, turn: 580, end: 0.2 }, [[8, 24, 50], [60, 24, 50], [120, 26, 54], [172, 26, 60], [232, 26, 56], [285, 26, 50]], 3.2);
            vine('552,600 550,650 558,700', [604, 728], 42, { from: 196, way: -1, turn: 480, end: 0.25 }, [[20, 26, 40], [90, 26, 44], [150, 28, 42], [215, 28, 40]], 2.8);
        });

        // 볼록한 십자 띠
        const cross = (e) => { const r = pts(`${540 - e},${360 + e}! 660,${350 + e} 789,${330 + e}! 794,400 783,${470 - e}! 660,${450 - e} ${540 - e},${440 - e}! ${541 - e},640 ${560 - e},${846 - e * 0.5}! 500,${904 - e * 1.6}!`); const t = pts(`500,${137 + e}! 530,${144 + e} ${562 - e},${150 + e}! ${546 - e},250`); const all = t.concat(r); return all.concat(all.slice(1, -1).reverse().map(([x, y, c]) => [1000 - x, y, c])); };
        h.shape(cross(0), { w: 3.6, f: 2 }); h.shape(cross(13), { w: 1.7, f: 1.5, d: 2 });
        const gem = (x, y, a, b) => { h.shape([[x, y - b, 1], [x + a, y, 1], [x, y + b, 1], [x - a, y, 1]], { w: 2, t: 1, f: 1.8, d: 2 }); };
        [[214, 14, 22], [578, 14, 24], [660, 14, 24], [742, 14, 24], [820, 12, 20]].forEach(([y, a, b]) => gem(500, y, a, b)); [262, 619, 701, 782].forEach((y) => h.circle(500, y, 4, { w: 1.6, d: 3 }, 7)); [172].forEach((y) => h.circle(500, y, 4, { w: 1.6, d: 3 }, 7));
        both((q) => { [[676, 401], [752, 401]].forEach(([x, y]) => gem(q(x, y)[0], y, 23, 14)); [[714, 401], [637, 401]].forEach(([x, y]) => h.circle(q(x, y)[0], y, 4, { w: 1.6, d: 3 }, 7)); });

        // 가운데 별 문장
        const C = [500, 402];
        h.circle(...C, 118, { w: 4, f: 2 }, 18); h.circle(...C, 104, { w: 1.8, f: 1.6, d: 2 }, 18); h.circle(...C, 90, { w: 2.6, f: 0.7 }, 18);
        along(Array.from({ length: 12 }, (_, i) => polar(C, 97, i * 30 * RAD)), 28, (p) => h.circle(p[0], p[1], 2.6, { w: 1.3, d: 3 }, 6), true);
        for (let i = 0; i < 24; i += 1) { const a = i * 15 + 7.5; h.line([polar(C, 40, a * RAD), polar(C, 60, a * RAD), polar(C, i % 2 ? 82 : 74, a * RAD)], { w: 1.6, t: 1, d: 3 }); }
        spark(h, C[0], C[1], 86, { t: 0, w: 3.2, f: 2, short: 0.66, waist: 0.27 }); h.circle(...C, 11, { w: 2.2, t: 1, f: 1.6, d: 2 }, 10);
    });
    return g;
};
module.exports.alt = '별 문장을 새기고 뒤로 창을 엇갈려 세운 소비에스키의 방패';
module.exports.notes = [[0, '가운데 별 문장의 오른쪽'], [2, '가운데 별 문장의 왼쪽'], [1, '방패 윗변의 테'], [3, '뾰족한 아래 끝']];
