// 별자리 그림을 앱이 읽는 파일(assets/figures/<약어>.js)로 만든다.  사용법: node tools/figures/build.js [약어 ...]
const fs = require('fs'); const path = require('path');
const { skeleton, abbreviations } = require('./sky');
const out = path.join(__dirname, '..', '..', 'assets', 'figures');
function compile(abbr) {
    const make = require(path.join(__dirname, `${abbr}.js`)); const bones = skeleton(abbr);
    return { alt: make.alt || '', stars: bones.stars, lines: bones.lines, notes: make.notes || [], parts: make(bones).parts };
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
    console.log(`${wanted.length}장, ${(total / 1024).toFixed(0)}KB`);
}
