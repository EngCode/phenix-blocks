/**
 * Build the older saves for block deprecations (PB-269).
 *
 *   node scripts/legacy/build-legacy-saves.mjs
 *
 * Reads the released tags (git), takes each one's OptionsRenderer (src/blocks/pds-helpers.js) and the save() of
 * every static block, and writes:
 *   src/blocks/pds-legacy-renderers.js   one renderer per distinct release renderer, unchanged
 *   src/blocks/legacy-saves.js           per block, each distinct (save, renderer) pair, newest first
 * The output is committed; run this again only when a new release changes saved markup (add its tag to TAGS).
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { parse } from '@babel/parser';

//===> Releases whose saved markup is still out there, oldest first (v1.5.6+ saves the same as today) <===//
const TAGS = ['v1.0.0', 'v1.0.1', 'v1.0.2', 'v1.0.3', 'v1.0.4', 'v1.0.6', 'v1.0.7', 'v1.0.8', 'v1.0.9', 'v1.1.0', 'v1.1.1', 'v1.2.0', 'v1.3.0'];
const BLOCKS = ['button', 'container', 'grid-column', 'grid-row', 'group', 'icon-element', 'media-element', 'popup', 'text', 'text-list-item'];

//===> The remote placeholder of an empty image: the save() takes the address from the saved markup (withSavedSource() in pds-deprecations.js) <===//
const PLACEHOLDER = /"https:\/\/(?:via\.placeholder\.com|placehold\.co)\/[^"]*"/g;

const show = (tag, file) => { try { return execFileSync('git', ['show', `${tag}:${file}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const ast = source => parse(source, { sourceType: 'module', plugins: ['jsx'] });
const norm = code => code.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '');

//===> Find a Property's Value Source in an Object Literal Somewhere in the File <===//
const propertySource = (source, name) => {
    let found = null;
    const walk = node => {
        if (!node || typeof node !== 'object' || found) return;
        if (node.type === 'ObjectProperty' && (node.key.name === name || node.key.value === name)) { found = source.slice(node.value.start, node.value.end); return; }
        for (const key of Object.keys(node)) { const value = node[key]; if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value.type === 'string') walk(value); }
    };
    walk(ast(source).program);
    return found;
};

//===> Renderers: one per distinct source, named by the first release that shipped it <===//
const renderers = [];
const rendererOf = {};
for (const tag of TAGS) {
    const fn = propertySource(show(tag, 'src/blocks/pds-helpers.js'), 'OptionsRenderer');
    let entry = renderers.find(r => norm(r.fn) === norm(fn));
    if (!entry) renderers.push(entry = { id: tag.slice(1), tags: [], fn });
    entry.tags.push(tag);
    rendererOf[tag] = entry.id;
}

//===> Saves: per block, each distinct (save, renderer) pair <===//
const saves = {};
for (const block of BLOCKS) {
    saves[block] = [];
    for (const tag of TAGS) {
        const source = show(tag, `src/blocks/${block}/index.js`);
        const fn = source && propertySource(source, 'save');
        if (!fn) continue;
        const renderer = rendererOf[tag];
        let entry = saves[block].find(s => s.renderer === renderer && norm(s.fn) === norm(fn));
        if (!entry) saves[block].push(entry = { renderer, tags: [], fn });
        entry.tags.push(tag);
    }
    saves[block].reverse();
}

//===> Write the Renderers <===//
const indent = (code, pad) => code.split('\n').map((line, i) => i ? pad + line.replace(/^ {4}/, '') : line).join('\n');
writeFileSync('src/blocks/pds-legacy-renderers.js', `/*
 * Phenix Blocks: older Options Renderers, for block deprecations (PB-269)
 * Built by scripts/legacy/build-legacy-saves.mjs from the release tags: each entry is the renderer of those releases,
 * unchanged. A deprecated save() asks for one with OptionsRenderer({ ..., legacy: '<id>' }).
 * Do not edit by hand. Loads after pds-helpers.js (it adds to window.PhenixBlocks).
*/

//===> The 1.0 renderers use the i18n helper the old pds-helpers.js defined at the top <===//
(() => {
const __ = window.wp.i18n.__;

window.PhenixBlocks.LegacyRenderers = {
${renderers.slice().reverse().map(r => `    //====> ${r.tags.join(', ')} <====//\n    '${r.id}' : ${indent(r.fn, '    ')},`).join('\n\n')}
};
})();
`);

//===> Write the Saves <===//
const out = [`/*
 * Older saves of the static blocks, for their deprecations (PB-269)
 * Built by scripts/legacy/build-legacy-saves.mjs from the release tags: each entry is a block's save() as released,
 * unchanged except that it calls that release's renderer and takes a placeholder image from the saved markup. Newest first. Do not edit by hand.
*/
import {__} from '@wordpress/i18n';
import {RichText, useBlockProps, InnerBlocks} from '@wordpress/block-editor';

//===> The Renderer of a Release (pds-legacy-renderers.js) <===//
const legacyRenderer = (id) => (options) => window.PhenixBlocks.LegacyRenderers[id](options);
`];
for (const block of BLOCKS) {
    out.push(`//====> ${block} <====//\nexport const ${block.replace(/-(\w)/g, (m, c) => c.toUpperCase())} = [`);
    for (const s of saves[block]) {
        const fn = s.fn.replaceAll('window.PhenixBlocks.OptionsRenderer', `legacyRenderer('${s.renderer}')`)
            .replace(PLACEHOLDER, 'props.savedSrc');
        out.push(`    //===> ${s.tags.join(', ')} <===//\n    (props) => {\n        const OptionsRenderer = legacyRenderer('${s.renderer}');\n        return (${indent(fn, '        ')})(props);\n    },`);
    }
    out.push(`];\n`);
}
writeFileSync('src/blocks/legacy-saves.js', out.join('\n'));
console.log('renderers:', renderers.map(r => `${r.id} (${r.tags.join(' ')})`).join(', '));
for (const block of BLOCKS) console.log(block, saves[block].length, 'saves');
