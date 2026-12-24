// 백조자리(북십자): 알비레오가 부리, 사드르가 가슴, 데네브가 꽁지. ε·ζ 와 δ·ι·κ 가 두 날개.
const { Figure, tube, blend, ellipsePoints } = require('./lib');
const { put } = require('./parts');
const { quill, layout, lay, mass, hem, shingle, cut, lighten } = require('./_birds');

module.exports = () => {
    const g = new Figure();
    // 몸의 축(데네브 → 알비레오)을 위로 세운 자리표. 원점은 사드르, 머리는 -y, 화면의 왼쪽 아래 날개가 +x
    g.place({ rot: 140.1, x: 503, y: 526 }, (h) => {
        const keys = [
            [0, 34, 74, 105, 108], [0.12, 72, 46, 99, 132], [0.35, 158, 0, 92, 164], [0.5, 232, -32, 86, 180], [0.55, 252, -42, 79, 192],
            [0.71, 292, -56, 54, 250], [0.86, 324, -66, 31, 308], [0.94, 340, -72, 19, 316], [1, 350, -76, 9, 290]
        ];
        const side = [{ rot: 2, y: 8, s: 0.96 }, { flip: true, rot: -7, y: 12, s: 0.95 }];
        const flight = layout(keys, 20, { spread: 1.32, wide: [7, 21], bend: (u) => 0.03 + 0.06 * u });
        // 꽁지와 허리
        const tail = layout([[0, -34, 158, 108, 108], [0.5, 0, 172, 90, 126], [1, 34, 158, 72, 108]], 7, { spread: 1.35, wide: [6, 20], bend: 0 });
        lay(h, [0, 6, 1, 5, 2, 4, 3].map((j) => tail[j]), { kind: 'blade', d: 1, w: 2.8 }, 'tip');
        shingle(h, '-50,130 0,146 50,130', '-54,206 0,240 54,206', 6, { f: 1.6, sag: 0.42, w: 2.2 });
        // 날개깃: 몸 쪽 10장은 짧고 고르게, 끝의 10장은 길게
        side.forEach((at) => h.place(at, (k) => {
            mass(k, flight.slice(0, 11), { seams: 2, deep: 0.3 });
            lay(k, flight, (q) => ({ kind: 'blade', d: q.j > 9 ? 1 : 2, w: q.j > 9 ? 2.8 : 2.4, f: 1.1 }));
            shingle(k, '30,60 84,34 160,-4 250,-44 320,-70 372,-98', '30,136 90,118 176,82 268,44 350,4 452,-84', 14, { f: 1.2, sag: 0.45, w: 2.1 });
        }));
        // 어깨에서 허리로 흘러내린 깃
        const mantle = layout([[0, -64, 26, 99, 136], [0.25, -34, 36, 94, 156], [0.5, 0, 40, 90, 166], [0.75, 34, 36, 86, 156], [1, 64, 26, 81, 136]], 7, { wide: [12, 20], bend: 0.02 });
        lay(h, [0, 6, 1, 5, 2, 4, 3].map((j) => mantle[j]), { d: 2, w: 2.3, f: 1.6 }, 'tip');
        // 머리·목·가슴·두 팔은 이음매 없이 한 덩어리. 뒤쪽 가장자리는 깃 끝처럼 물결친다
        const arm = tube('10,20,46 80,-14,40 170,-46,32 262,-74,24 330,-88,14 392,-97,7', { cap: 'flat' });
        const at = { x: -40, y: -362, rot: -88, s: 0.85 };
        const neck = tube('0,-40,46 16,-104,31 7,-160,23.5 -13,-206,20 -30,-250,17.5 -38,-290,15.5 -37,-324,15');
        const skull = put('-58,0 -44,-13 -26,-24 -5,-28 12,-25 23,-12 22,12 8,20 -14,23 -38,20 -56,15', at);
        // 머리와 목은 곱게, 어깨와 팔은 넓게 둥글려 합친 뒤 목 한가운데에서 잇는다
        const fine = blend([neck, skull], { soften: 16 }).outline;
        const wide = blend([[[0, -86], [40, -56], [60, 0], [40, 60], [0, 80], [-40, 60], [-60, 0], [-40, -56]], neck, put(arm, side[0]), put(arm, side[1])], { soften: 46 }).outline;
        const right = neck.point(0.5, 1); const left = neck.point(0.5, -1); const ends = side.map((q) => put([[384, -103]], q)[0]);
        const last = quill(flight[19]); const edge = (q) => put([last(0.3, -0.95), last(0.48, -0.93), last(0.68, -0.8), last(0.86, -0.62)], q);
        // 두 줄의 긴 윤곽: 날개 끝에서 어깨와 목을 지나 하나는 턱, 하나는 이마에서 끝난다
        const brow = put([[21, -14]], at)[0]; const chin = put([[21, 13]], at)[0]; const [nape, throat] = [put([[-40, -15]], at)[0], put([[-30, 22]], at)[0]];
        const low = [...cut(wide, ends[0], right, put([[160, -80]], side[0])[0]).slice(0, -1), ...cut(fine, right, chin, throat)];
        const high = [...cut(wide, ends[1], left, put([[160, -80]], side[1])[0]).slice(0, -1), ...cut(fine, left, brow, nape)];
        const root = (q) => put('388,-102 318,-92 250,-72 160,-44 84,-10 40,14', q); const rear = (q) => put('392,-98 330,-58 262,-24 176,10 96,44 40,70', q);
        const wave = hem([...root(side[0]), ...root(side[1]).reverse()], [...rear(side[0]), [0, 86], ...rear(side[1]).reverse()], 29, 0.36);
        h.patch([...low, ...high.slice().reverse(), ...wave.slice().reverse()], { f: 1.9, flat: false, soft: true });
        h.line(wave, { w: 2.4, d: 1, t: 1 });
        h.contour([...edge(side[0]).reverse(), ...low], { w: 4.6 }); h.contour([...edge(side[1]).reverse(), ...high], { w: 4.6 });
        [[-22, -34], [22, -30], [0, -12], [-44, -6], [44, -2], [-22, 12], [22, 16], [-66, 22], [66, 26]].forEach(([x, y]) => h.line([[x - 9, y - 5], [x - 6, y + 4], [x, y + 8], [x + 6, y + 4], [x + 9, y - 5]], { w: 1.5, t: 1, d: 3 }));
        // 머리: 부리 위의 혹, 눈까지 번진 검은 얼굴, 넓적한 부리
        h.place(at, (k) => {
            k.shape('20,13! 40,14 60,16 80,17 97,20! 86,26 62,25 36,21!', { w: 2.4, f: 1.3 });
            k.shape('24,-13! 38,-12 54,-7 72,-1 90,5 102,9 109,14 106,20! 92,18 72,16 50,14 20,13!', { w: 3.2, f: 2 });
            k.shape('0,-4! 11,-12 18,-23 27,-28 36,-25 39,-13! 30,-8 25,3 20,13! 11,6', { w: 2.4, f: 0.5 });
            k.circle(-4, -6, 5.8, { w: 2.2, f: 2.2 }, 8); k.patch(ellipsePoints(-3.6, -6, 3.5, 3.5, 0, 8), { f: 0 }); k.patch(ellipsePoints(-5, -5.8, 1.2, 1.2, 0, 5), { f: 6, d: 2 });
            k.line('58,2 64,2 69,5', { w: 2 });
        });
    });
    return lighten(g, (p) => p.p[0] > 660 && p.p[1] > 690);
};
module.exports.alt = '긴 목을 뻗고 은하수를 따라 나는 백조';
module.exports.notes = [[6, '꽁지'], [8, '부리'], [2, '가슴'], [7, '길게 뻗은 목'], [3, '날개'], [1, '날개']];
