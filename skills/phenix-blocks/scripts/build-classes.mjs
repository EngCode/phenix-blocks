/**
 * Builds skills/phenix-blocks/references/classes.md from the built Phenix stylesheets (PB-558), so the class list in the
 * skill always matches assets/css. Run it after npm run build:sass:
 *
 *   node skills/phenix-blocks/scripts/build-classes.mjs
 *
 * Breakpoint copies (-sm, -md, -lg, -xl) are folded into one entry: the reference lists the base class and says which
 * breakpoints it has.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pluginDir = resolve(skillDir, '..', '..');
const css = ['phenix.css', 'phenix-utils.css'].map(name => readFileSync(join(pluginDir, 'assets', 'css', name), 'utf8')).join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, ''); //===> no comments or file names <===//

//===> Every class selector, without the editor and admin ones <===//
const all = new Set([...css.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(match => match[1]).filter(name => !/^(wp-|block-editor|components-|editor-|edit-|is-|has-)/.test(name)));

//===> Fold breakpoint copies: "pdt-md-20" and "pdt-20" are one entry, "pdt-20" with md <===//
const screens = ['sm', 'md', 'lg', 'xl'];
const bases = new Map();
for (const name of all) {
    let base = name, screen = '';
    for (const s of screens) {
        if (name.includes(`-${s}-`) || name.endsWith(`-${s}`)) {
            const folded = name.replace(`-${s}-`, '-').replace(new RegExp(`-${s}$`), '');
            if (all.has(folded)) { base = folded; screen = s; break; }
        }
    }
    if (!bases.has(base)) bases.set(base, new Set());
    if (screen) bases.get(base).add(screen);
}

//===> Groups, in the order a page is built; the first matching group wins <===//
const groups = [
    ['Containers and grid', /^(container|row$|row-cols|col($|-)|flexbox$|align-|flow-|gpx-|gpy-|order-)/],
    ['Padding', /^(pd|pdt|pdb|pds|pde|pdx|pdy)-/],
    ['Margin', /^(mg|mgx|mgy|mt|mb|ms|me|mx|my)-/],
    ['Font size and headings', /^(fs-|h[1-6]$|display-h|display-[a-z]+-h)/],
    ['Text', /^(weight-|lineheight-|tx-|primary-font|secondary-font|style-font|font-)/],
    ['Text colors', /^color-/],
    ['Backgrounds', /^bg-(?!grade)|^(bgp|bgr|bgs|bgw|bgh)-|^bg[a-z]?-/],
    ['Gradients', /^bg-grade-/],
    ['Overlays and media', /^(overlay|ratio-|px-media|object-)/],
    ['Borders and radius', /^(border|radius|divider)/],
    ['Shadows', /^(bx-shadow|tx-shadow)/],
    ['Width and height', /^(w-|h-|fluid)/],
    ['Position', /^(position-|pos-|z-index|sticky)/],
    ['Display and visibility', /^(hidden|display-|inline|block$|visibility-|overflow)/],
    ['Buttons', /^(btn|square|small|tiny|medium|large|xlarge|outline|labeled|light|dark|primary|secondary|success|danger|warning|info|gray)/],
    ['Hover and effects', /^(pds-hvr|pds-animate|px-marquee|bg-animated|animated|mouse-)/],
];
const grouped = Object.fromEntries(groups.map(([title]) => [title, []]));
const other = [];
for (const [base, screensFound] of [...bases].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))) {
    const entry = screensFound.size ? `${base} (${[...screensFound].sort((a, b) => screens.indexOf(a) - screens.indexOf(b)).join(',')})` : base;
    const group = groups.find(([, pattern]) => pattern.test(base));
    (group ? grouped[group[0]] : other).push(entry);
}

//===> Write the reference <===//
let out = `# Phenix class reference

Generated from \`assets/css/phenix.css\` and \`phenix-utils.css\` by \`node skills/phenix-blocks/scripts/build-classes.mjs\`. Do not edit by hand.

A class listed as \`pdt-20 (md,lg)\` also exists per breakpoint: the breakpoint goes after the first part of the name (\`pdt-md-20\`, \`pdt-lg-20\`, \`col-md-6\`, \`fs-lg-18\`, \`display-lg-h3\`). A class that is not in this list has no Phenix CSS: it only works if the theme styles it. The block attributes write most of these classes for you (see attributes.md); put a class in \`className\` only when no attribute writes it.

`;
for (const [title, entries] of Object.entries(grouped)) if (entries.length) out += `## ${title}\n\n${entries.join(' · ')}\n\n`;
out += `## Other classes\n\nComponent and helper classes (menus, forms, sliders, tabs and the like).\n\n${other.join(' · ')}\n`;
writeFileSync(join(skillDir, 'references', 'classes.md'), out);
console.log(`references/classes.md: ${bases.size} classes (${all.size} with breakpoint copies)`);
