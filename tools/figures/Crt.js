// 컵자리: θ·η 가 잔 입구의 양 끝, ε 가 오른쪽 손잡이, ζ·δ·γ·λ 가 잔의 배와 밑동, 알케스와 β 가 받침의 양 끝. 하늘에서는 왼쪽으로 기울어 있다.
const { Figure, polar } = require('./lib');
const { turned, bow, spark } = require('./_instruments');
const { palmette } = require('./_women');
const { leaf } = require('./_birds2');
const { spiral, RAD } = require('./_treasures');

module.exports = () => {
    const g = new Figure();
    // 입구 한가운데를 원점으로 똑바로 세워 그린 뒤 별에 맞춰 기울인다
    g.place({ x: 255, y: 346, rot: -56 }, (h) => {
        const both = (draw) => [1, -1].forEach((s) => draw((l) => l.map(([x, y, r]) => [s * x, y, r]), s));
        // 두 손잡이: 배에서 휘어 올라 입구 위로 솟았다가 테로 돌아온다
        both((q, s) => {
            const b = h.tube(q([[176, 306, 22], [242, 268, 17], [284, 180, 15], [308, 76, 15], [314, -24, 15], [298, -100, 15], [260, -130, 15], [226, -102, 15], [222, 4, 18]]), { w: 4.2, f: 1.7 });
            h.line(b.side(-0.3, 0.1, 0.9), { w: 1.8, t: 1 }); h.line(b.side(0.35, 0.14, 0.86), { w: 1.4, t: 1, d: 3 });
            [0.3, 0.335, 0.59, 0.625].forEach((t) => h.line(b.ring(t, 0.3), { w: 2.2 }));
            h.place({ x: s * 290, y: -120, rot: s * 34 }, (k) => { palmette(k, 0, 4, 46, 5, { w: 2.6, f: 1.7, step: 0.5 }); k.ellipse(0, 2, 13, 7, 0, { w: 2.4, f: 1.8, d: 2 }, 8); });
        });

        // 입구 안쪽과 찰랑이는 물
        const c = turned(h, [0, 0], [0, 700], '0,250! 16,254! 26,240! 40,220 80,212 140,220 200,222 256,208 316,174 372,126 410,88 436,54! 436,68! 452,68! 452,38! 484,27 520,26 546,30! 546,44! 564,44! 564,30! 590,36 616,66 640,124 656,182! 662,196! 690,198! 690,188! 704,188!', { k: -0.17, w: 4.4 });
        h.ellipse(0, 0, 250, 43, 0, { w: 4, f: 1.6 }, 22); h.ellipse(0, 2, 230, 35, 0, { w: 2.6, f: 0.6, d: 2 }, 20);
        h.ellipse(0, 9, 213, 25, 0, { w: 2.4, t: 1, f: 2 }, 18);
        [[-60, 8, 78, 9], [70, 12, 60, 7]].forEach(([x, y, a, b]) => { h.line(bow([x, y], a, b, 150, 390), { w: 1.8, t: 1 }); h.line(bow([x, y], a * 0.5, b * 0.45, 130, 400), { w: 1.4, t: 1, d: 3 }); });
        // 물 위로 튀어 오르는 빛
        [[-70, -92, 30, 1], [24, -138, 40, 1], [104, -78, 22, 1], [-134, -140, 17, 2], [96, -186, 15, 2]].forEach(([x, y, r, d]) => spark(h, x, y, r, { w: 2.2, f: 1.8, rot: 56, waist: 0.17, facets: false, d }));

        const at = (u, deg) => c.at(u, Math.sin(deg * RAD));
        // 목의 월계수 덩굴
        h.line(c.ring(48), { w: 2 }); h.line(c.ring(134), { w: 2.6, d: 1 }); h.line(c.ring(142), { w: 1.6, d: 3 });
        h.line(Array.from({ length: 21 }, (_, i) => at(91 + 7 * Math.sin(i * 1.26), -78 + i * 7.8)), { w: 2.2, t: 1 });
        for (let i = 0; i < 14; i += 1) { const deg = -71 + i * 10.9; const p = at(91 + 7 * Math.sin((deg + 78) / 7.8 * 1.26), deg); const k = Math.cos(deg * RAD); const side = i % 2 ? -1 : 1; leaf(h, p[0], p[1], side * (90 - 52 * (0.35 + 0.65 * k)), 26 + 13 * k, 5 + 4 * k, { bend: side * -0.06, veins: 0, w: 2.2, f: 1.6, d: k > 0.5 ? 1 : 2 }); }

        // 배 한가운데: 아폴론의 해와 양옆의 넝쿨 소용돌이
        const [sx, sy] = at(212, 0);
        h.shape(Array.from({ length: 32 }, (_, i) => [...polar([sx, sy], i % 2 ? 31 : i % 4 ? 48 : 64, (i * 11.25 - 90) * RAD), 1]), { w: 2.6, f: 2 });
        h.circle(sx, sy, 27, { w: 2.8, f: 1.6 }, 14); h.circle(sx, sy, 20, { w: 1.5, t: 1, f: 1.4, d: 3 }, 12);
        h.line(bow([sx, sy], 13, 13, 170, 280), { w: 2, t: 1 });
        both((q, s) => {
            // 넓은 종려 잎과 그 밑의 두 소용돌이
            h.place({ x: s * 138, y: sy - 4, rot: s * -7, flip: s < 0 }, (k) => {
                palmette(k, 0, 6, 50, 7, { t: 1, w: 2.4, f: 1.5, step: 0.42 }); k.ellipse(0, 6, 9, 7, 0, { t: 1, w: 2, f: 2, d: 2 }, 8);
                k.line([[-2, 12], [-22, 14], ...spiral([-36, 24], 14, 3, -70, -1.2)], { w: 2.6, t: 1, d: 1 }); k.line([[2, 12], [18, 14], ...spiral([30, 22], 11, 3, 250, 1.2)], { w: 2.4, t: 1, d: 1 });
                k.line('-8,14 0,30 8,14', { w: 2, t: 1 });
            });
        });
        h.line(c.ring(286), { w: 1.6, d: 3 }); h.line(c.ring(294), { w: 2.6, d: 1 });

        // 밑동을 감싼 뾰족한 잎
        for (const deg of [-72, 72, -48, 48, -24, 24, 0]) {
            const e = 13; const p = (u, a) => at(u, deg + a); const tip = p(312, 0);
            h.shape([[...p(432, -e), 1], p(396, -e * 1.05), p(352, -e * 0.85), [...tip, 1], p(352, e * 0.85), p(396, e * 1.05), [...p(432, e), 1]], { w: 2.6, f: 1.9, d: 1 });
            h.line([p(428, 0), p(376, 0), p(326, 0)], { w: 1.7, t: 1 });
        }
        // 받침의 골과 테
        for (let i = -4; i <= 4; i += 1) { const a = i * 18.5; h.line([at(596, a), at(622, a), at(652, a)], { w: i % 2 ? 1.6 : 2, t: 1, d: i % 2 ? 3 : 2 }); }
        h.line(c.line(-0.45, 470, 540), { w: 2, t: 1 });
        for (let i = -6; i <= 6; i += 1) { const p = at(677, i * 12); h.circle(p[0], p[1], 4, { w: 1.7, f: 1.6, d: 2 }, 8); }
    });
    return g;
};
module.exports.turn = -56;
module.exports.alt = '물이 반짝이는 아폴론의 두 손잡이 잔';
module.exports.notes = [[3, '받침의 끝'], [2, '잔의 배'], [6, '잎 무늬를 두른 밑동'], [4, '받침의 끝'], [0, '잔 입구의 끝'], [8, '잔 입구의 끝'], [1, '손잡이']];
