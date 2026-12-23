// 별자리 그림 모음(figure-data.js)을 만든다.  사용법: node tools/figures/build.js
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const root = path.join(__dirname, '..', '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const box = { window: {} }; vm.createContext(box);
const until = (text, from) => { let depth = 0; let quote = ''; for (let i = from; i < text.length; i += 1) { const c = text[i]; if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = ''; continue; } if ('"\'`'.includes(c)) quote = c; else if ('[{'.includes(c)) depth += 1; else if (']}'.includes(c)) { depth -= 1; if (!depth) return i + 1; } } return text.length; };
const found = html.match(/(?:const|let|var)\s+SKY_LINES\s*=\s*/); const start = found.index + found[0].length;
const SKY_LINES = vm.runInContext(`(${html.slice(start, until(html, start))})`, box);
vm.runInContext(fs.readFileSync(path.join(root, 'depth-data.js'), 'utf8'), box);
// 앱의 투영 함수를 그대로 가져다 쓴다(좌표가 어긋나지 않도록)
const take = (name) => { const i = app.indexOf(`function ${name}(`); return app.slice(i, until(app, app.indexOf('{', i))); };
const skyGeometry = new Function('SKY_LINES', `${['vectorFor', 'coordinatesFor', 'projectionAround', 'skyGeometry'].map(take).join('\n')}\nreturn skyGeometry;`)(SKY_LINES);
const out = {};
fs.readdirSync(__dirname).filter((f) => /^[A-Z][A-Za-z]{2}\.js$/.test(f)).sort().forEach((file) => {
    const abbr = file.slice(0, 3); const geometry = skyGeometry({ abbr }, 1000, 1000);
    const stars = box.window.SKY_DEPTH[abbr].s.map((s) => { const p = geometry.toScreen(geometry.project(s[0], s[1])); return [Math.round(p[0]), Math.round(p[1]), Math.max(0, Number(s[3].toFixed(1)))]; });
    out[abbr] = { stars, parts: require(path.join(__dirname, file))().parts };
    console.log(abbr, out[abbr].parts.length, '조각', (JSON.stringify(out[abbr]).length / 1024).toFixed(1), 'KB');
});
fs.writeFileSync(path.join(root, 'figure-data.js'), `/* 자동 생성: node tools/figures/build.js */\nwindow.SKY_FIGURES = ${JSON.stringify(out).replace(/"(\w)":/g, '$1:')};\n`);
