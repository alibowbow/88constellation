// 돛자리: ψ 와 작은 별이 활대, λ 가 돛의 가슴, γ² 와 μ 가 바람에 부푼 양 옆, δ·κ·φ 가 휘어 오른 돛 아랫단. 배는 왼쪽으로 달린다.
const { Figure, resample, frame, mix } = require('./lib');
const { turned } = require('./_instruments');
const { rope, sea, volute, pennant, studs } = require('./_ship');

// 네 가장자리로 만든 부푼 천: at(u 왼→오, v 위→아래)
function sheet(T, B, L, R, belly) {
    const [t, b, l, r] = [T, B, L, R].map((q) => resample(q, 61));
    const pick = (a, u) => { const q = Math.max(0, Math.min(1, u)) * 60; const i = Math.min(59, Math.floor(q)); return mix(a[i], a[i + 1], q - i); };
    return (u, v, c) => {
        const [p, q, m, n] = [pick(t, u), pick(b, u), pick(l, v), pick(r, v)];
        const s = Math.sin(Math.PI * u) * Math.sin(Math.PI * v); const out = [0, 1].map((k) => {
            const flat = (1 - u) * (1 - v) * t[0][k] + u * (1 - v) * t[60][k] + (1 - u) * v * b[0][k] + u * v * b[60][k];
            return (1 - v) * p[k] + v * q[k] + (1 - u) * m[k] + u * n[k] - flat + belly[k] * s;
        });
        return c ? [...out, 1] : out;
    };
}

module.exports = () => {
    const g = new Figure();
    const top = [456, 96]; const foot = [652, 926]; const M = frame(foot, top); const H = M.length_;
    const Y = frame([160, 372], [838, 185]); const W = Y.length_;

    // 배: 옅은 뱃전과 말려 오른 뱃머리·고물
    const hull = '-36,768 -28,820 10,868 110,900 300,914 520,912 740,892 900,850 986,796 1016,740 1030,690';
    // 뒤쪽 밧줄: 활대 끝과 돛대 머리에서 고물로
    rope(g, [M(H * 0.93, 0), [1000, 772]], { w: 2.4 }); rope(g, [M(H * 0.93, 0), [18, 868]], { w: 2.4 });
    [430, 500, 730, 800].forEach((x) => rope(g, [M(H * 0.8, 0), [x, 906]], { w: 2.4 }));
    // 돛대
    turned(g, foot, top, `0,16! 500,13 ${H - 90},10! ${H - 90},19! ${H - 82},22 ${H - 66},26! ${H - 58},26! ${H - 58},9! ${H - 24},7 ${H - 18},11 ${H - 8},11 ${H},2`, { k: 0.12, w: 3.6, rings: [40, 48, 560, 568], gleam: [[-0.5, 54, 180, 2]] });
    pennant(g, '454,112 404,132 352,138 300,116 246,86 190,80 136,104 84,130 30,128 -22,100', { wide: [24, 8], stripes: 2, fork: 0.1, w: 3.2 });
    [[90, 1], [W - 60, 1]].forEach(([u]) => rope(g, [Y(u, 0), M(H - 62, 0)], { w: 2.4 }));

    // 바람을 품은 돛
    const T = [Y(26, 6), Y(W * 0.5, 0), Y(W - 26, 6)].map((p) => p.slice(0, 2));
    const at = sheet(T, '146,772 250,726 369,708 517,704 675,712 790,736 872,782', [T[0], [106, 440], [66, 556], [80, 676], [146, 772]], [T[2], [884, 300], [926, 440], [922, 610], [872, 782]], [0, 26]);
    const row = (v, a = 0, b = 1, n = 11) => Array.from({ length: n }, (_, i) => at(a + (b - a) * i / (n - 1), v)); const col = (u, a = 0, b = 1, n = 9) => Array.from({ length: n }, (_, i) => at(u, a + (b - a) * i / (n - 1)));
    const ends = (l) => l.map((p, i) => (i === 0 || i === l.length - 1 ? [p[0], p[1], 1] : p));
    g.shape([...ends(row(0)).slice(0, -1), ...ends(col(1)).slice(0, -1), ...ends(row(1)).reverse().slice(0, -1), ...ends(col(0)).reverse().slice(0, -1)], { w: 4.4, f: 1.6 });
    // 테두리 밧줄
    g.line(col(0.022, 0.03, 0.97), { w: 1.8, t: 1 }); g.line(col(0.978, 0.03, 0.97), { w: 1.8, t: 1 }); g.line(row(0.965, 0.03, 0.97), { w: 1.8, t: 1 });
    // 세로 솔기와 가로 덧댄 띠
    const sun = [0.47, 0.47]; const hole = 0.21;
    for (let i = 1; i < 8; i += 1) {
        const u = i / 8; const near = Math.abs(u - sun[0]) < hole; const h = near ? Math.sqrt(hole * hole - (u - sun[0]) ** 2) * 1.5 : 0;
        if (near) { g.line(col(u, 0.03, sun[1] - h, 6), { w: 2, t: 1 }); g.line(col(u, sun[1] + h, 0.96, 6), { w: 2, t: 1 }); } else g.line(col(u, 0.03, 0.96), { w: 2, t: 1 });
    }
    [[0.13, 0.17], [0.82, 0.86]].forEach(([a, b]) => {
        g.line(row(a, 0.025, 0.975, 13), { w: 2.2, t: 1 }); g.line(row(b, 0.025, 0.975, 13), { w: 2.2, t: 1 });
        for (let i = 0; i < 16; i += 1) { const u = (i + 0.5) / 16; g.line([at(u, a + 0.015), at(u + 0.004, a + 0.06), at(u - 0.006, a + 0.115)], { w: 1.7, d: 3 }); }
    });
    [[0.06, 0.24, 0.8], [0.095, 0.3, 0.66], [0.925, 0.25, 0.78], [0.9, 0.34, 0.6], [0.7, 0.28, 0.5]].forEach(([u, a, b]) => g.line(col(u, a, b, 6), { w: 1.6, t: 1, d: 3 }));
    // 활대에서 퍼지는 주름, 귀에서 모이는 주름
    for (let i = 0; i < 9; i += 1) { const u = 0.06 + i * 0.11; g.line([at(u, 0.015), at(u + (u - 0.5) * 0.02, 0.06), at(u + (u - 0.5) * 0.05, 0.11)], { w: 1.6, t: 1, d: 3 }); }
    [[0.03, 0.97, 1], [0.97, 0.97, -1]].forEach(([u, v, s]) => [[0.16, 0.02], [0.13, 0.08], [0.07, 0.13], [0.02, 0.15]].forEach(([a, b]) => g.line([at(u, v), at(u + s * a * 0.5, v - b * 0.4), at(u + s * a, v - b)], { w: 1.7, t: 1, d: 3 })));

    // 해 문장: 천의 휨을 따라간다
    const S = (r, a, c) => { const q = a * Math.PI / 180; return at(sun[0] + r * 0.148 * Math.cos(q), sun[1] + r * 0.215 * Math.sin(q), c); };
    const n = 12;
    for (let i = 0; i < n; i += 1) { const a = i * 30 - 75; g.shape([S(0.5, a - 9, 1), S(0.72, a - 9), S(0.9, a + 1), S(1.18, a + 1, 1), S(0.98, a + 8), S(0.76, a + 7), S(0.5, a + 9, 1)], { w: 2.4, t: 1, f: 1.5 }); }
    for (let i = 0; i < n; i += 1) { const a = i * 30 - 90; g.shape([S(0.5, a - 12, 1), S(1.32, a, 1), S(0.5, a + 12, 1)], { w: 3, f: 1.9 }); g.line([S(0.6, a), S(0.9, a), S(1.22, a)], { w: 1.5, d: 3 }); }
    const ring = (r, o) => g.shape(Array.from({ length: 16 }, (_, i) => S(r, i * 22.5)), o);
    ring(0.6, { w: 3.4, f: 2 }); ring(0.5, { w: 1.8, f: 1.6, d: 2 });
    for (let i = 0; i < 8; i += 1) { const a = i * 45; g.shape([S(0.08, a, 1), S(0.26, a - 20), S(0.45, a, 1), S(0.26, a + 20)], { w: 1.8, t: 1, f: 1.6, d: 2 }); }
    ring(0.12, { w: 2, f: 2, d: 2 });

    // 활대와 동여맨 끈
    g.tube([[...Y(-26, 4).slice(0, 2), 5], [...Y(W * 0.25, -4).slice(0, 2), 10], [...Y(W * 0.5, -6).slice(0, 2), 13], [...Y(W * 0.75, -4).slice(0, 2), 10], [...Y(W + 26, 4).slice(0, 2), 5]], { w: 3.8, f: 1.9 });
    g.line([Y(10, -1), Y(W * 0.5, -11), Y(W - 10, -1)], { w: 1.8, t: 1 });
    for (let i = 0; i < 10; i += 1) { const u = 34 + i * (W - 68) / 9; g.line([Y(u - 5, -19), Y(u + 3, -4), Y(u - 2, 14)], { w: 3 }); }
    { const c = Y(W * 0.44, -4); [-9, 0, 9].forEach((e) => g.line([[c[0] - 14 + e, c[1] - 20], [c[0] + e * 0.4, c[1]], [c[0] + 12 + e, c[1] + 20]], { w: 2.4, t: 1 })); }

    // 앞쪽 밧줄: 돛 귀에서 뱃전으로
    rope(g, [[146, 772], [96, 896]], { w: 3 }); rope(g, [[872, 782], [930, 834]], { w: 3 }); rope(g, [[872, 782], [780, 884]], { w: 2.2, d: 2 });
    [[146, 772], [872, 782]].forEach(([x, y]) => { g.circle(x, y, 11, { w: 3, f: 1.8 }, 9); g.circle(x, y, 4.5, { w: 1.8, f: 0.4, d: 2 }, 7); });

    // 뱃전
    const low = '1062,698 1052,772 1016,846 950,904 850,952 600,980 300,980 90,962 -10,916 -56,850 -68,768';
    g.patch([...ends(resample(hull, 26)), ...ends(resample(low, 20))], { t: 1, f: 1.1, flat: false, soft: true });
    g.line(hull, { w: 3.6, d: 1 }); g.line('-24,848 20,892 120,924 300,938 520,936 744,916 908,872 1002,808', { w: 2, t: 1 });
    g.line(low, { w: 2.8, d: 1 });
    studs(g, '40,896 160,920 340,926 540,924 740,904 900,862 986,806', 22, 4, { w: 1.6 });
    const horn = (l, C, r, o, tie) => { g.tube(volute(l, C, r, { r0: 17, r1: 6.5, ...o }), { open: 'start', cap: ['flat', 'round'], w: 3.4, f: 1.5 }); tie.forEach((q, i) => g.line(q, { w: i ? 2 : 3.2, d: i ? 2 : 1 })); };
    horn('1046,694 1056,640 1056,600', [1012, 580], 38, { from: -12, turn: 370 }, ['1027,688 1045,695 1064,697', '1029,676 1048,683 1066,685']);
    horn('-52,768 -60,716 -56,676', [-14, 662], 36, { from: 192, way: 1, turn: 370 }, ['-71,768 -52,771 -33,768', '-72,756 -53,759 -36,755']);
    sea(g, [[60, 978, 0.95], [330, 990, 0.7], [600, 992, 0.8], [880, 972, 0.95]], { x0: -150, x1: 1130, y: 1000, depth: 70, way: -1 });
    return g;
};
module.exports.alt = '바람을 가득 안고 부푼 아르고호의 큰 돛';
module.exports.notes = [[7, '바람에 부푼 돛의 오른쪽'], [0, '돛의 아랫단'], [6, '돛의 가슴'], [1, '돛의 아랫단'], [3, '돛의 왼쪽 자락'], [5, '돛을 매단 활대']];
