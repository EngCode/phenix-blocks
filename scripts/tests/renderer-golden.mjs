/**
 * Renderer golden tests (PB-264).
 * Runs window.PhenixBlocks.OptionsRenderer (src/blocks/pds-helpers.js) in Node, with no WordPress and no browser,
 * on attribute sets and compares the result with the stored output:
 *
 *   tests/renderer/cases.json         every distinct attribute set of the saved-block fixtures, with the output
 *                                     save() and the editor get today. A change in output fails until the file is updated.
 *   tests/renderer/known-issues.json  hand-written cases whose "expected" is the correct output. They fail today
 *                                     and are reported as known; one that starts to pass is reported as fixed.
 *
 *   npm run test:renderer             check
 *   npm run test:renderer -- --update rebuild cases.json from tests/fixtures/blocks/ (read the diff before committing)
 *
 * Only the JavaScript renderer is covered: the PHP renderer is frozen (PB-111).
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const update = process.argv.includes('--update');
const casesFile = 'tests/renderer/cases.json', issuesFile = 'tests/renderer/known-issues.json';

//===> Load the Renderer: the editor helpers file, with the two browser globals it needs <===//
const sandbox = { window: { pdsOptionsMap: JSON.parse(readFileSync('src/blocks/options-map.json', 'utf8')) }, document: { querySelector: () => null } };
sandbox.Phenix = () => ({ toREM: (size, base = 16) => `${parseFloat(size.toString()) / base}rem` });
vm.createContext(sandbox);
vm.runInContext(readFileSync('src/blocks/pds-helpers.js', 'utf8'), sandbox, { filename: 'pds-helpers.js' });
sandbox.PhenixBlocks = sandbox.window.PhenixBlocks;

//===> The Flags each Block's save() passes (src/blocks/*/index.js, text/save.js) <===//
const flags = {
    'phenix/button': { hasColors: true, isSave: true },
    'phenix/grid-column': { isColumn: true, isSave: true },
    'phenix/grid-row': { isGrid: true, isSave: true },
};
const rendered = ['button', 'container', 'grid-column', 'grid-row', 'group', 'icon-element', 'media-element', 'popup', 'text', 'text-list-item'];

//===> Render one Case: the class list, the container classes, the other attributes and the inline style <===//
const render = ({ block, attributes, options = {} }) => {
    const { blockProps, container } = sandbox.PhenixBlocks.OptionsRenderer({
        attributes: JSON.parse(JSON.stringify(attributes)),
        blockProps: { className: '' },
        ...(flags[block] || { isSave: true }), ...options,
    });
    const { className, style, ...attrs } = blockProps;
    const clean = Object.fromEntries(Object.entries(attrs).filter(([, value]) => value !== null && value !== undefined).map(([key, value]) => [key, String(value)]));
    return {
        className: (className || '').trim().split(/\s+/).filter(Boolean),
        container: (container.className || '').trim().split(/\s+/).filter(Boolean),
        attrs: clean,
        style: Object.fromEntries(Object.entries(style || {}).filter(([, value]) => value !== null && value !== undefined)),
    };
};

//===> Compare: same output, or the first difference in words (a renderer error counts as a difference) <===//
const check = test => { try { return difference(render(test), test.expected); } catch (error) { return `the renderer threw: ${error.message}`; } };
const difference = (actual, expected) => {
    for (const key of ['className', 'container']) {
        const a = actual[key].join(' '), e = expected[key].join(' ');
        if (a === e) continue;
        const sameTokens = [...actual[key]].sort().join(' ') === [...expected[key]].sort().join(' ');
        return `${key}: "${a}" instead of "${e}"${sameTokens ? ' (same classes, different order)' : ''}`;
    }
    for (const key of ['attrs', 'style']) {
        const a = JSON.stringify(Object.entries(actual[key]).sort()), e = JSON.stringify(Object.entries(expected[key]).sort());
        if (a !== e) return `${key}: ${JSON.stringify(actual[key])} instead of ${JSON.stringify(expected[key])}`;
    }
    return null;
};

//===> Update: every distinct attribute set of the Phenix blocks the renderer serves, with block.json defaults <===//
if (update) {
    const defaults = Object.fromEntries(rendered.map(name => {
        const json = JSON.parse(readFileSync(`src/blocks/${name}/block.json`, 'utf8'));
        return [`phenix/${name}`, Object.fromEntries(Object.entries(json.attributes || {}).filter(([, def]) => 'default' in def).map(([key, def]) => [key, def.default]))];
    }));
    const seen = new Set(), cases = [];
    for (const file of readdirSync('tests/fixtures/blocks').sort()) {
        const html = readFileSync(join('tests/fixtures/blocks', file), 'utf8');
        for (const [, name, json] of html.matchAll(/<!-- wp:(phenix\/[a-z-]+)(?: (\{.*?\}))? \/?-->/gs)) {
            if (!defaults[name]) continue;
            const attributes = { ...defaults[name], ...(json ? JSON.parse(json) : {}) };
            for (const key of ['content', 'metadata', 'url', 'label']) delete attributes[key];
            const signature = name + JSON.stringify(attributes);
            if (seen.has(signature)) continue;
            seen.add(signature);
            //===> The save() call and the editor call (isSave false: editor-only styles, no slider data) <===//
            const test = { block: name, source: file, attributes };
            cases.push({ ...test, expected: render(test) });
            const edit = { ...test, options: { isSave: false } };
            cases.push({ ...edit, expected: render(edit) });
        }
    }
    //===> Hand-written inputs for the branches the fixtures don't reach (tests/renderer/extra-inputs.json) <===//
    for (const input of JSON.parse(readFileSync('tests/renderer/extra-inputs.json', 'utf8'))) {
        for (const options of [{}, { isSave: false }]) {
            const test = { block: input.block, source: 'extra-inputs.json', attributes: input.attributes, ...(options.isSave === false ? { options } : {}) };
            cases.push({ ...test, expected: render(test) });
        }
    }
    writeFileSync(casesFile, JSON.stringify(cases, null, 1) + '\n');
    console.log(`${casesFile}: ${cases.length} cases from tests/fixtures/blocks/`);
    process.exit(0);
}

//===> Check <===//
let failed = 0, known = 0, fixed = 0;
const cases = JSON.parse(readFileSync(casesFile, 'utf8'));
cases.forEach((test, index) => {
    const problem = check(test);
    if (!problem) return;
    failed++;
    if (failed <= 20) console.log(`FAIL  #${index} ${test.block} (${test.source}): ${problem}`);
});
if (failed > 20) console.log(`      … and ${failed - 20} more`);

const issues = existsSync(issuesFile) ? JSON.parse(readFileSync(issuesFile, 'utf8')) : [];
issues.forEach(test => {
    const problem = check(test);
    if (problem) { known++; console.log(`known ${test.issue}\n      ${problem}`); }
    else { fixed++; console.log(`fixed ${test.issue}: it passes now; move the case to cases.json (npm run test:renderer -- --update) and delete it here`); }
});

console.log(`\n${cases.length} cases, ${failed} changed; ${issues.length} known issues, ${known} still open, ${fixed} fixed`);
process.exit(failed || fixed ? 1 : 0);
