/**
 * Builds the editor icon lists in assets/json/ from the icon font CSS and font files.
 *
 * For each icon set it reads the class -> codepoint map from the CSS, then keeps only the
 * classes whose codepoint really exists in the matching .woff2 file (so solid/regular/brands
 * lists only show icons that render in that weight). Aliases (several classes, one glyph)
 * keep the first class name the CSS defines.
 *
 * Usage: npm run icons            (writes the JSON files)
 *        npm run icons -- --check (report only, writes nothing)
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const webfonts = path.join(root, 'assets', 'webfonts');
const jsonDir = path.join(root, 'assets', 'json');
const checkOnly = process.argv.includes('--check');

//===> Icon sets: output file, CSS file, class prefix, font file(s) the glyph must exist in <===//
const sets = [
    { out: 'fa5-solid.json',   css: 'fontawesome-5-free.css', prefix: 'fa-', fonts: ['font-awesome-5-free/fa-solid-900.woff2'] },
    { out: 'fa5-regular.json', css: 'fontawesome-5-free.css', prefix: 'fa-', fonts: ['font-awesome-5-free/fa-regular-400.woff2'] },
    { out: 'fa5-brands.json',  css: 'fontawesome-5-free.css', prefix: 'fa-', fonts: ['font-awesome-5-free/fa-brands-400.woff2'] },
    { out: 'fa6-solid.json',   css: 'fontawesome-6-free.css', prefix: 'fa-', fonts: ['font-awesome-6-free/fa-solid-900.woff2'] },
    { out: 'fa6-regular.json', css: 'fontawesome-6-free.css', prefix: 'fa-', fonts: ['font-awesome-6-free/fa-regular-400.woff2'] },
    { out: 'fa6-brands.json',  css: 'fontawesome-6-free.css', prefix: 'fa-', fonts: ['font-awesome-6-free/fa-brands-400.woff2'] },
    { out: 'fa7-solid.json',   css: 'fontawesome-7-free.css', prefix: 'fa-', fonts: ['font-awesome-7-free/fa-solid-900.woff2'] },
    { out: 'fa7-regular.json', css: 'fontawesome-7-free.css', prefix: 'fa-', fonts: ['font-awesome-7-free/fa-regular-400.woff2'] },
    { out: 'fa7-brands.json',  css: 'fontawesome-7-free.css', prefix: 'fa-', fonts: ['font-awesome-7-free/fa-brands-400.woff2'] },
    //===> UI Icons: one list for every style and weight, so the glyph must exist in all six fonts <===//
    { out: 'ui-icons.json', css: 'ui-icons-rounded.css', prefix: 'fi-', fonts: [
        'ui-icons/uicons-regular-rounded.woff2', 'ui-icons/uicons-bold-rounded.woff2', 'ui-icons/uicons-solid-rounded.woff2',
        'ui-icons/uicons-regular-straight.woff2', 'ui-icons/uicons-bold-straight.woff2', 'ui-icons/uicons-solid-straight.woff2',
    ], sameAs: 'ui-icons-straight.css' },
];

//=====> CSS: class name -> codepoint, in file order <=====//
function cssIcons(file, prefix) {
    const css = fs.readFileSync(path.join(webfonts, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const icons = new Map();
    const rule = /([^{}]+)\{([^{}]*)\}/g;
    let match;
    while ((match = rule.exec(css))) {
        const value = /(?:content|--fa)\s*:\s*(["'])(.*?)\1/.exec(match[2]);
        if (!value) continue;
        const codepoint = decodeCssString(value[2]);
        if (codepoint === null) continue;
        for (const selector of match[1].split(',')) {
            const name = new RegExp(`\\.(${prefix.replace('-', '\\-')}[a-z0-9-]+)(?:::?before)?\\s*$`).exec(selector.trim());
            if (name && !icons.has(name[1])) icons.set(name[1], codepoint);
        }
    }
    return icons;
}

//=====> First codepoint of a CSS string value like "\f015", "\31 " or "A" <=====//
function decodeCssString(value) {
    const escape = /^\\([0-9a-fA-F]{1,6})\s?/.exec(value);
    if (escape) return parseInt(escape[1], 16);
    if (value[0] === '\\' && value.length > 1) return value.codePointAt(1); //===> "\*", "\@": escaped literal character
    if (value.length > 0 && value[0] !== '\\') return value.codePointAt(0);
    return null;
}

//=====> WOFF2: set of codepoints in the cmap table <=====//
const KNOWN_TAGS = ['cmap','head','hhea','hmtx','maxp','name','OS/2','post','cvt ','fpgm','glyf','loca','prep','CFF ','VORG','EBDT','EBLC','gasp','hdmx','kern','LTSH','PCLT','VDMX','vhea','vmtx','BASE','GDEF','GPOS','GSUB','EBSC','JSTF','MATH','CBDT','CBLC','COLR','CPAL','SVG ','sbix','acnt','avar','bdat','bloc','bsln','cvar','fdsc','feat','fmtx','fvar','gvar','hsty','just','lcar','mort','morx','opbd','prop','trak','Zapf','Silf','Glat','Gloc','Feat','Sill'];

function readBase128(buf, pos) {
    let value = 0;
    for (let i = 0; i < 5; i++) {
        const byte = buf[pos.i++];
        value = (value << 7) | (byte & 0x7f);
        if (!(byte & 0x80)) return value >>> 0;
    }
    throw new Error('bad UIntBase128');
}

function woff2Codepoints(file) {
    const buf = fs.readFileSync(path.join(webfonts, file));
    if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${file} is not WOFF2`);
    const numTables = buf.readUInt16BE(12);
    const compressedLength = buf.readUInt32BE(20);
    const pos = { i: 48 };
    const tables = [];
    for (let t = 0; t < numTables; t++) {
        const flags = buf[pos.i++];
        const tagIndex = flags & 0x3f;
        let tag = KNOWN_TAGS[tagIndex];
        if (tagIndex === 63) { tag = buf.toString('latin1', pos.i, pos.i + 4); pos.i += 4; }
        const transform = flags >> 6;
        const origLength = readBase128(buf, pos);
        const transformed = (tag === 'glyf' || tag === 'loca') ? transform !== 3 : transform !== 0;
        const length = transformed ? readBase128(buf, pos) : origLength;
        tables.push({ tag, length });
    }
    const data = zlib.brotliDecompressSync(buf.subarray(pos.i, pos.i + compressedLength));
    let offset = 0;
    let cmap = null;
    for (const table of tables) {
        if (table.tag === 'cmap') cmap = data.subarray(offset, offset + table.length);
        offset += table.length;
    }
    if (!cmap) throw new Error(`${file}: no cmap`);
    return cmapCodepoints(cmap);
}

function cmapCodepoints(cmap) {
    const codepoints = new Set();
    const count = cmap.readUInt16BE(2);
    for (let i = 0; i < count; i++) {
        const offset = cmap.readUInt32BE(4 + i * 8 + 4);
        const format = cmap.readUInt16BE(offset);
        if (format === 4) {
            const segX2 = cmap.readUInt16BE(offset + 6);
            const ends = offset + 14, starts = ends + segX2 + 2;
            for (let s = 0; s < segX2 / 2; s++) {
                const end = cmap.readUInt16BE(ends + s * 2), start = cmap.readUInt16BE(starts + s * 2);
                for (let c = start; c <= end && c !== 0xffff; c++) codepoints.add(c);
            }
        } else if (format === 12) {
            const groups = cmap.readUInt32BE(offset + 12);
            for (let g = 0; g < groups; g++) {
                const start = cmap.readUInt32BE(offset + 16 + g * 12), end = cmap.readUInt32BE(offset + 20 + g * 12);
                for (let c = start; c <= end; c++) codepoints.add(c);
            }
        }
    }
    return codepoints;
}

//=====> Build every set and report the difference with the current file <=====//
let changed = 0;
for (const set of sets) {
    const css = cssIcons(set.css, set.prefix);
    const fonts = set.fonts.map(woff2Codepoints);

    //===> UI Icons: both CSS files must use the same codepoints <===//
    if (set.sameAs) {
        const other = cssIcons(set.sameAs, set.prefix);
        const differs = [...css].filter(([name, cp]) => other.get(name) !== cp).length + [...other.keys()].filter(n => !css.has(n)).length;
        if (differs) console.log(`  ! ${set.css} and ${set.sameAs} differ for ${differs} classes`);
    }

    const target = path.join(jsonDir, set.out);
    const before = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target, 'utf8')).icons || [] : [];

    //===> Group class names by glyph <===//
    const byCodepoint = new Map();
    let missingGlyph = 0;
    for (const [name, codepoint] of css) {
        if (!fonts.every(font => font.has(codepoint))) { missingGlyph++; continue; }
        if (!byCodepoint.has(codepoint)) byCodepoint.set(codepoint, []);
        byCodepoint.get(codepoint).push(name);
    }

    //===> One name per glyph: keep the name the list already used, else the last alias in the CSS rule
    //     (the Phenix FA CSS lists aliases alphabetically, so the newer canonical name is usually last) <===//
    const previous = new Set(before);
    let aliases = 0;
    const icons = [...byCodepoint.values()].map(names => {
        aliases += names.length - 1;
        return names.find(n => previous.has(n)) || names[names.length - 1];
    }).sort();

    const beforeSet = new Set(before), afterSet = new Set(icons);
    const removed = before.filter(n => !afterSet.has(n));
    const added = icons.filter(n => !beforeSet.has(n));
    const dupes = before.length - beforeSet.size;
    console.log(`${set.out}: ${before.length} -> ${icons.length} (added ${added.length}, removed ${removed.length}, duplicates before ${dupes}; aliases skipped ${aliases}, CSS classes without a glyph in this font ${missingGlyph})`);
    if (removed.length) console.log(`    removed e.g.: ${removed.slice(0, 8).join(', ')}`);
    if (added.length) console.log(`    added e.g.: ${added.slice(0, 8).join(', ')}`);

    if (!checkOnly && (added.length || removed.length || dupes)) {
        fs.writeFileSync(target, JSON.stringify({ icons }));
        changed++;
    }
}
console.log(checkOnly ? 'check only: nothing written' : `${changed} file(s) written`);
