// 컴퍼스자리: 경첩이 α, 두 다리 끝이 β·γ. 실제로 두 다리 길이가 같다.
const { Figure, frame } = require('./lib');
module.exports = () => {
    const g = new Figure();
    const A = [763, 860]; const B = [320, 140]; const C = [237, 203];
    const angle = (p) => Math.atan2(p[1] - A[1], p[0] - A[0]);
    const mid = (angle(B) + angle(C)) / 2;
    const axis = frame(A, [A[0] + Math.cos(mid) * 100, A[1] + Math.sin(mid) * 100]);
    // 눈금 원호: 두 별이 모두 이 호 위에 있다
    g.arc(A[0], A[1], 844, mid - 0.42, mid + 0.42, { t: 1, w: 3, d: 2 });
    g.arc(A[0], A[1], 872, mid - 0.42, mid + 0.42, { t: 1, w: 2, d: 3 });
    for (let i = -20; i <= 20; i += 1) {
        const a = mid + i * 0.021; const long = i % 5 === 0;
        g.line([[A[0] + 847 * Math.cos(a), A[1] + 847 * Math.sin(a)], [A[0] + (long ? 893 : 868) * Math.cos(a), A[1] + (long ? 893 : 868) * Math.sin(a)]], { t: 1, w: long ? 2.6 : 1.7, d: 3 });
    }
    // 바늘이 β를 짚고 연필이 γ를 지나며 그리는 원
    const r = Math.hypot(B[0] - C[0], B[1] - C[1]); const s = Math.atan2(C[1] - B[1], C[0] - B[0]);
    g.arc(B[0], B[1], r, s, s + 5.5, { t: 1, w: 3.4, d: 1 });
    // 두 다리를 잡아 주는 활 모양 자
    const wing = (ro, ri) => { const o = []; for (let i = 0; i <= 6; i += 1) { const a = mid - 0.2 + i * 0.0667; o.push([A[0] + ro * Math.cos(a), A[1] + ro * Math.sin(a), i % 6 ? 0 : 1]); } for (let i = 6; i >= 0; i -= 1) { const a = mid - 0.2 + i * 0.0667; o.push([A[0] + ri * Math.cos(a), A[1] + ri * Math.sin(a), i % 6 ? 0 : 1]); } return o; };
    g.shape(wing(432, 404), { w: 3, f: 1 });
    for (let i = -8; i <= 8; i += 1) { const a = mid + i * 0.022; g.line([[A[0] + 408 * Math.cos(a), A[1] + 408 * Math.sin(a)], [A[0] + 421 * Math.cos(a), A[1] + 421 * Math.sin(a)]], { w: 1.8, d: 3 }); }
    const leg = (star, side, pen) => {
        const f = frame(A, star); const e = f.length_;
        const half = [[10, 23], [70, 25], [92, 33, 1], [112, 33, 1], [126, 20], [300, 17], [500, 14], [520, 22, 1], [574, 22, 1], [590, 13]]
            .concat(pen ? [[640, 17], [720, 15], [790, 8], [e, 0.6, 1]] : [[620, 9], [740, 5], [e, 0.6, 1]]);
        // 안쪽 모서리는 곧고 바깥쪽만 배가 부르다
        const outer = half.map(([u, v, c]) => f(u, side * v * 1.1, c)); const inner = half.map(([u, v, c]) => f(u, -side * v * 0.62, c));
        g.shape(outer.concat(inner.reverse().slice(1)), { w: 3.8, f: 1.7 });
        [[92, 33], [112, 33], [520, 22], [574, 22]].forEach(([u, v]) => g.line([f(u, side * v * 1.1), f(u, -side * v * 0.62)], { w: 3 }));
        g.circle(...f(547, side * 4).slice(0, 2), 7.5, { w: 2.6, f: 0, d: 2 }, 8);
        g.line([f(140, side * 9), f(300, side * 7.5), f(500, side * 6)], { w: 2.2, d: 2, t: 1 });
        g.line([f(150, -side * 3), f(310, -side * 2.5), f(480, -side * 2)], { w: 1.5, d: 3, t: 1 });
        if (pen) { g.line([f(600, side * 2), f(700, side * 1.5), f(e - 14, 0)], { w: 2.2, d: 2 }); g.circle(...f(668, side * 4).slice(0, 2), 6, { w: 2, f: 0, d: 3 }, 8); }
    };
    const cross = angle(B) > angle(C);
    leg(C, cross ? -1 : 1, true); leg(B, cross ? 1 : -1, false);
    // 손잡이와 경첩
    const h = (u, v, c) => axis(-u, v, c);
    const knob = [[30, 17], [58, 13, 1], [64, 25, 1], [78, 25, 1], [84, 14, 1], [104, 19], [134, 23], [160, 17], [174, 6]];
    g.shape(knob.map(([u, v, c]) => h(u, v, c)).concat([h(178, 0)], knob.slice().reverse().map(([u, v, c]) => h(u, -v, c))), { w: 3.8, f: 1.7 });
    [-12, -4, 4, 12].forEach((v) => g.line([h(98, v * 0.8), h(130, v * 1.25), h(160, v * 0.8)], { w: 1.7, d: 3 }));
    g.line([h(64, 25), h(64, -25)], { w: 3 }); g.line([h(78, 25), h(78, -25)], { w: 3 });
    g.circle(A[0], A[1], 46, { w: 4.2, f: 1.7 }, 12); g.circle(A[0], A[1], 34, { w: 2.4, f: 0, d: 2 }, 12); g.circle(A[0], A[1], 13, { w: 3, f: 0.8, d: 2 }, 10);
    for (let i = 0; i < 24; i += 1) { const a = i / 24 * 6.2832; g.line([[A[0] + 36 * Math.cos(a), A[1] + 36 * Math.sin(a)], [A[0] + 43 * Math.cos(a), A[1] + 43 * Math.sin(a)]], { w: 1.6, d: 3 }); }
    return g;
};
module.exports.alt = '원을 그리는 제도용 컴퍼스';
module.exports.notes = [[1, '두 다리를 잇는 경첩'], [0, '원의 중심에 꽂힌 바늘'], [2, '원을 긋는 펜촉']];
