/**
 * Checks the icon picker's font/weight -> JSON mapping (src/blocks/px-controls/icons-files.js)
 * and that every mapped file exists. Usage: node scripts/test-icon-files.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'src/blocks/px-controls/icons-files.js'), 'utf8');
const mod = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

const fonts = ['fontawesome-5-free', 'fontawesome-6-free', 'fontawesome-7-free', 'fontawesome-6', 'fontawesome-5', 'fontawesome-6-pro', 'ui-icons-rounded', 'ui-icons-straight', 'ui-icons', 'none'];
const types = ['fas', 'far', 'fab', 'fi-rounded fi-regular'];
let failures = 0;
for (const font of fonts) {
    const row = [font.padEnd(20), mod.iconFamily(font).padEnd(12), ('default ' + mod.defaultIconType(font)).padEnd(32)];
    for (const type of types) {
        const file = mod.iconsFile(font, type);
        if (file === null) { row.push(`${type}: -`); continue; }
        const full = path.join(root, 'assets/json', file);
        const ok = fs.existsSync(full);
        if (!ok) failures++;
        row.push(`${type}: ${file}${ok ? ` (${JSON.parse(fs.readFileSync(full, 'utf8')).icons.length})` : ' MISSING'}`);
    }
    console.log(row.join(' | '));
}
console.log(failures ? `${failures} missing file(s)` : 'all mapped files exist');
process.exit(failures ? 1 : 0);
