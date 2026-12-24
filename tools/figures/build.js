// 별자리 그림을 앱이 읽는 파일(assets/figures/<약어>.js)로 만든다.  사용법: node tools/figures/build.js [약어 ...]
// 끝나면 index.js 도 새로 쓴다: 그림이 차지하는 범위, 거꾸로 선 각도, 캐시를 새로 받게 하는 번호.
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const { skeleton, abbreviations } = require('./sky');
const root = path.join(__dirname, '..', '..'); const out = path.join(root, 'assets', 'figures');
function compile(abbr) {
    const make = require(path.join(__dirname, `${abbr}.js`)); const bones = skeleton(abbr);
    const notes = (make.notes || []).map(([star, text]) => [star, text, bones.names[star] || '']);
    const figure = { alt: make.alt || '', stars: bones.stars, lines: bones.lines, notes, parts: make(bones).parts };
    if (make.turn) figure.turn = make.turn;
    return figure;
}
function writeIndex() {
    const { engine } = require('./lib'); const box = {}; const seal = crypto.createHash('sha1');
    abbreviations.forEach((abbr) => {
        const file = path.join(out, `${abbr}.js`); if (!fs.existsSync(file)) return;
        const text = fs.readFileSync(file, 'utf8'); seal.update(text);
        const store = {}; new Function('window', text)(store); const figure = store.SKY_FIGURES[abbr];
        const [x0, y0, x1, y1] = engine.prepare(figure).bounds;
        box[abbr] = [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)]; if (figure.turn) box[abbr].push(figure.turn);
    });
    const motor = crypto.createHash('sha1').update(fs.readFileSync(path.join(root, 'figures.js'))).digest('hex').slice(0, 6);
    const stamp = seal.update(motor).digest('hex').slice(0, 6);
    fs.writeFileSync(path.join(out, 'index.js'), `/* 자동 생성: tools/figures/build.js */\nwindow.SKY_FIGURE_INDEX = ${JSON.stringify({ v: stamp, e: motor, f: box }).replace(/"(\w+)":/g, '$1:')};\n`);
    return Object.keys(box).length;
}
module.exports = { compile };
if (require.main === module) {
    fs.mkdirSync(out, { recursive: true });
    const wanted = process.argv.length > 2 ? process.argv.slice(2) : abbreviations.filter((a) => fs.existsSync(path.join(__dirname, `${a}.js`)));
    let total = 0;
    wanted.forEach((abbr) => {
        const text = `/* 자동 생성: tools/figures/${abbr}.js */\n(window.SKY_FIGURES = window.SKY_FIGURES || {}).${abbr} = ${JSON.stringify(compile(abbr)).replace(/"(\w+)":/g, '$1:')};\n`;
        fs.writeFileSync(path.join(out, `${abbr}.js`), text); total += text.length;
    });
    console.log(`${wanted.length}장, ${(total / 1024).toFixed(0)}KB. 차례표에 ${writeIndex()}장`);
}
