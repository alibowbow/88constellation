// 작은개자리: 고메이사가 반짝이는 눈 위의 이마, 프로키온이 치켜든 꼬리의 뿌리다.
const { Figure, tube, blend } = require('./lib');
const { SKULL, skull, face, hind, fore, toes, shaggy, pelt, fringe } = require('./_dogs');
const { put } = require('./parts');

module.exports = () => {
    const g = new Figure();
    // 수평으로 뛰는 개를 제자리표로 그린 뒤 비스듬히 세운다. (24,40) 이 꼬리 뿌리 = 프로키온.
    const S = 1.5; const R = -34; const base = [24, 40];
    const c = Math.cos(R * Math.PI / 180); const q = Math.sin(R * Math.PI / 180);
    const inv = (X, Y) => { const x = (X - 146) / S; const y = (Y - 860) / S; return [base[0] + x * c + y * q, base[1] - x * q + y * c]; };
    const at = { s: 1.4, rot: 16 }; const star = inv(854, 140); const eye = put([[30, -62]], { x: 0, y: 0, ...at })[0];
    at.x = star[0] - eye[0]; at.y = star[1] - eye[1];
    g.place({ x: 146, y: 860, s: S, rot: R, ox: base[0], oy: base[1] }, (h) => {
        const far = { w: 3.2, f: 1 };
        h.shape(hind({ hip: [100, 90], knee: [190, 170], hock: [100, 240], foot: [80, 320], rot: 50 }, { k: 1 }), far);
        h.shape(fore({ shoulder: [410, 100], elbow: [450, 176], wrist: [560, 120], foot: [620, 130], rot: 20 }, { k: 1 }), far);
        const trunk = blend([
            '20,30 80,-4 180,-16 290,-14 380,-30 470,60 458,130 400,186 300,176 200,150 120,150 20,130 2,80',
            tube([[380, 50, 84], [470, -6, 74], [at.x - 30, at.y + 6, 62]]), skull('spaniel', at),
            hind({ hip: [84, 84], knee: [150, 176], hock: [50, 222], foot: [0, 290], rot: 80 }, { k: 1 }),
            fore({ shoulder: [400, 100], elbow: [440, 186], wrist: [540, 170], foot: [584, 220], rot: 60 }, { k: 1 }),
            tube('40,56,24 0,0,24 -14,-60,24')
        ], { soften: 28 });
        const tail = tube('40,56,20 0,-4,26 -14,-72,42 14,-140,40 66,-178,12');
        const body = h.blend([trunk, shaggy(tail, { n: 4, deep: 0.3, from: 0.3 })], { soften: 5, w: 4.2, f: 2 });
        face(h, at, 'spaniel');
        const ear = tube('6,-36,16 -40,-30,30 -96,-6,42 -140,34,38 -168,84,14');
        h.shape(put(shaggy(ear, { n: 3, deep: 0.25 }), at), { w: 3.8, f: 1.9 });
    });
    return g;
};
module.exports.alt = '큰 귀를 날리며 깡충 뛰어오르는 작은 개';
module.exports.notes = [[0, '치켜든 꼬리의 뿌리'], [1, '눈 위의 이마']];
