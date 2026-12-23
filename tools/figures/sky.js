// 별자리의 뼈대: 앱의 투영 함수를 그대로 써서 별을 1000×1000 성도 좌표로 옮긴다.
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const root = path.join(__dirname, '..', '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const box = { window: {} }; vm.createContext(box);
const until = (text, from) => { let depth = 0; let quote = ''; for (let i = from; i < text.length; i += 1) { const c = text[i]; if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = ''; continue; } if ('"\'`'.includes(c)) quote = c; else if ('[{'.includes(c)) depth += 1; else if (']}'.includes(c)) { depth -= 1; if (!depth) return i + 1; } } return text.length; };
const value = (name) => { const found = html.match(new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*`)); const start = found.index + found[0].length; return vm.runInContext(`(${html.slice(start, until(html, start))})`, box); };
const SKY_LINES = value('SKY_LINES');
vm.runInContext(fs.readFileSync(path.join(root, 'depth-data.js'), 'utf8'), box);
const take = (name) => { const i = app.indexOf(`function ${name}(`); return app.slice(i, until(app, app.indexOf('{', i))); };
const geometry = new Function('SKY_LINES', `${['vectorFor', 'coordinatesFor', 'projectionAround', 'skyGeometry'].map(take).join('\n')}\nreturn (abbr) => skyGeometry({ abbr }, 1000, 1000);`)(SKY_LINES);
const DEPTH = box.window.SKY_DEPTH;

// {stars: [[x, y, 등급]...], names, lines: [[별 번호...]...], place(적경, 적위) → 성도 좌표}
function skeleton(abbr) {
    if (!DEPTH[abbr]) throw new Error(`없는 별자리: ${abbr}`);
    const g = geometry(abbr); const place = (ra, dec) => { const p = g.project(ra, dec); return p && g.toScreen(p); };
    return {
        stars: DEPTH[abbr].s.map((s) => { const p = place(s[0], s[1]); return [Math.round(p[0]), Math.round(p[1]), Math.max(0, Number(s[3].toFixed(1)))]; }),
        names: DEPTH[abbr].s.map((s) => s[5] || ''), lines: DEPTH[abbr].p, place
    };
}
module.exports = { skeleton, value, abbreviations: Object.keys(DEPTH).sort() };
