/**
 * Lists the CSS classes a docs page mentions that don't exist in the built Phenix CSS (phenix.css, phenix-utils.css)
 * or in the front-end scripts (src/scripts). Helper for verifying the design-system pages (PB-127).
 * Usage: node scripts/docs/check-classes.mjs [docs/design-system/grid ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const slash = (p) => p.split(path.sep).join('/');
const known = new Set();
for (const file of ['phenix.css', 'phenix-utils.css']) {
    postcss.parse(fs.readFileSync(path.join(root, 'assets', 'css', file), 'utf8')).walkRules(rule => {
        for (const m of rule.selector.matchAll(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g)) known.add(m[1]);
    });
}
const walk = (dir, list, ext) => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, list, ext); else if (ext.some(x => e.name.endsWith(x))) list.push(full);
});
const scripts = [];
walk(path.join(root, 'src', 'scripts'), scripts, ['.ts']);
const scriptText = scripts.map(f => fs.readFileSync(f, 'utf8')).join('\n');

const targets = process.argv.slice(2).length ? process.argv.slice(2) : ['docs/design-system'];
const pages = [];
targets.forEach(t => { const full = path.join(root, t); fs.statSync(full).isDirectory() ? walk(full, pages, ['.md']) : pages.push(full); });
let total = 0;
for (const page of pages.sort()) {
    const text = fs.readFileSync(page, 'utf8');
    const found = new Set();
    for (const m of text.matchAll(/class(?:Name)?="([^"]+)"/g)) m[1].split(/\s+/).forEach(c => c && found.add(c));
    for (const m of text.matchAll(/`\.([a-zA-Z][a-zA-Z0-9_-]*)/g)) found.add(m[1]);
    const unknown = [...found].filter(c => !/[{}<>$]/.test(c) && !known.has(c) && !scriptText.includes(c));
    if (unknown.length) { total += unknown.length; console.log(`${slash(path.relative(root, page))}: ${unknown.join(' ')}`); }
}
console.log(`unknown classes: ${total}`);
