/**
 * Phenix skill check (PB-558): serializes block trees with the blocks' own save() and lists every class in the
 * result that no Phenix stylesheet defines.
 *
 *   node skills/phenix-blocks/scripts/check.mjs [tree.json | page.html …] [--css theme.css …] [--out folder]
 *
 * - A .json file is a block tree (as npm run blocks:serialize reads it): it is serialized, validated and checked.
 * - An .html file is saved block markup: it is validated (npm run blocks:validate) and checked.
 * - No file: every tree in skills/phenix-blocks/examples/ is checked.
 * - --css adds a stylesheet whose classes count as known (the theme's style.css, for example).
 * - Font Awesome icons (fas, far, fab) must exist in the free Font Awesome 6 and 7 sets the plugin ships.
 * - --out writes the serialized markup of each .json file to that folder, as <name>.html.
 *
 * Needs the test site of `npm run test:server` (or --url), as blocks:serialize does. Run it from the plugin folder.
 * Exit code: 0 when every file is valid with known classes, 1 when not, 2 when it could not run.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

//===> Paths: the skill folder and the plugin folder that holds it <===//
const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pluginDir = resolve(skillDir, '..', '..');
const cli = join(pluginDir, 'scripts', 'blocks-cli.mjs');
if (!existsSync(cli)) { console.error(`check: ${cli} not found; run this from a Phenix Blocks checkout`); process.exit(2); }

//===> Arguments <===//
const args = process.argv.slice(2);
const values = name => args.flatMap((arg, i) => arg === name && args[i + 1] ? [args[i + 1]] : []);
const url = values('--url')[0];
const outDir = values('--out')[0];
const optionValues = new Set([...values('--css'), ...values('--url'), ...values('--out')]);
let files = args.filter(arg => !arg.startsWith('--') && !optionValues.has(arg));
if (!files.length) {
    const examples = join(skillDir, 'examples');
    files = readdirSync(examples).filter(name => name.endsWith('.json')).sort().map(name => join(examples, name));
}

//===> Known classes: every class selector in the Phenix stylesheets, plus --css files <===//
const sheets = ['phenix.css', 'phenix-utils.css'].map(name => join(pluginDir, 'assets', 'css', name)).concat(values('--css'));
const known = new Set();
for (const sheet of sheets) {
    const text = readFileSync(sheet, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, ''); //===> no comments or file names <===//
    for (const match of text.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) known.add(match[1]);
}

//===> Classes with no CSS that the blocks always write, and icon fonts (their CSS is in the icon font files) <===//
const written = new Set(['alignfull', 'paragraph', 'headline', 'list', 'list-custom', 'span', 'font', 'custom', 'normal', 'on', 'px-media', 'px-slider', 'px-modal', 'menu-toggle', 'pds-breadcrumb']);
//===> Hooks the Phenix scripts read (they have no CSS of their own) <===//
const hooks = new Set(['px-lightbox', 'px-counter', 'px-accordion', 'accordion-item', 'accordion-btn', 'accordion-content', 'tabs-navigation', 'tabs-panels', 'px-tabs', 'tab-panel', 'modal-close']);
const iconFont = /^(fa|fas|far|fab|fal|fad|fat|fass|fasr|fa-[\w-]+|fi|fi-[\w-]+|pxi-[\w-]+)$/;

//===> Attributes each block declares (block.json), plus the ones WordPress adds; anything else is saved but never used <===//
const blockAttributes = {};
for (const folder of readdirSync(join(pluginDir, 'src', 'blocks'))) {
    const file = join(pluginDir, 'src', 'blocks', folder, 'block.json');
    if (!existsSync(file)) continue;
    const meta = JSON.parse(readFileSync(file, 'utf8'));
    blockAttributes[meta.name] = new Set([...Object.keys(meta.attributes || {}), 'className', 'lock', 'metadata', ...(meta.supports?.align ? ['align'] : [])]);
}
const unusedAttributes = (blocks, found = []) => {
    for (const block of [].concat(blocks)) {
        const declared = blockAttributes[block.name];
        if (declared) Object.keys(block.attributes || {}).filter(name => !declared.has(name)).forEach(name => found.push(`${block.name}.${name}`));
        unusedAttributes(block.innerBlocks || [], found);
    }
    return found;
};

//===> Icon names in the free icon fonts the plugin ships (assets/json, built by npm run icons): a name missing from its
// style shows an empty box. New sites get Font Awesome 6; the code falls back to 7 <===//
const iconSets = {};
for (const version of ['fa6', 'fa7']) for (const [prefix, style] of [['fas', 'solid'], ['far', 'regular'], ['fab', 'brands']]) {
    const file = join(pluginDir, 'assets', 'json', `${version}-${style}.json`);
    if (existsSync(file)) iconSets[`${version} ${prefix}`] = new Set(JSON.parse(readFileSync(file, 'utf8')).icons);
}

//===> Old Names (fa-home, fa-times): the Font CSS Lists Them in One Rule with the Current Name, Which the Sets Have <===//
for (const version of ['6', '7']) {
    const file = join(pluginDir, 'assets', 'webfonts', `fontawesome-${version}-free.css`);
    if (!existsSync(file)) continue;
    for (const rule of readFileSync(file, 'utf8').matchAll(/([^{}]+)\{/g)) {
        const names = [...rule[1].matchAll(/\.(fa-[\w-]+)/g)].map(match => match[1]);
        if (names.length > 1) Object.entries(iconSets).filter(([set]) => set.startsWith(`fa${version}`))
            .forEach(([, icons]) => names.some(name => icons.has(name)) && names.forEach(name => icons.add(name)));
    }
}
const missingIcons = classList => {
    const prefix = classList.find(name => ['fas', 'far', 'fab'].includes(name));
    if (!prefix) return [];
    return classList.filter(name => name.startsWith('fa-') && !/^fa-(xs|sm|lg|xl|2xl|[0-9]+x|fw|spin|pulse|flip.*|rotate-.*)$/.test(name))
        .flatMap(name => Object.entries(iconSets).filter(([set]) => set.endsWith(prefix) && !iconSets[set].has(name)).map(([set]) => `${prefix} ${name} (not in ${set.split(' ')[0]} free)`));
};

//===> Run the blocks CLI; it prints one JSON object with --json <===//
const runCli = (command, file) => {
    const cliArgs = [cli, command, file, '--json', ...(url ? ['--url', url] : [])];
    try {
        return JSON.parse(execFileSync(process.execPath, cliArgs, { cwd: pluginDir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
    } catch (error) {
        //===> Exit 1: something is invalid (an unknown block name prints only a message) <===//
        if (error.status === 1) return error.stdout?.trim() ? JSON.parse(error.stdout) : { ok: false, errors: [(error.stderr || '').trim()] };
        console.error(`check: blocks:${command} could not run for ${file}: ${(error.stderr || error.message).trim().split('\n')[0]}`);
        process.exit(2);
    }
};

//===> Check each file <===//
let failed = 0;
for (const file of files) {
    let markup, invalid;
    if (file.endsWith('.json')) {
        const result = runCli('serialize', file);
        markup = result.markup || '';
        invalid = [...(result.invalid || []), ...(result.schema || []), ...(result.errors || [])];
        unusedAttributes(JSON.parse(readFileSync(file, 'utf8'))).forEach(name => invalid.push(`${name} is not an attribute of this block`));
        if (outDir && markup) { mkdirSync(outDir, { recursive: true }); writeFileSync(join(outDir, basename(file, '.json') + '.html'), markup + '\n'); }
    } else {
        markup = readFileSync(file, 'utf8');
        const result = runCli('validate', file);
        invalid = (result.results || []).flatMap(item => [...(item.schema || []), ...(item.invalid || [])]).concat(result.errors || []);
    }

    const unknown = new Set(), icons = new Set(), gaps = new Set();
    for (const match of markup.matchAll(/\s(?:class|data-icon|data-arrow)="([^"]*)"/g)) missingIcons(match[1].split(/\s+/)).forEach(icon => icons.add(icon));
    for (const match of markup.matchAll(/\sclass="([^"]*)"/g)) {
        const classList = match[1].split(/\s+/);
        for (const name of classList) {
            if (name && !name.startsWith('wp-block-') && !known.has(name) && !written.has(name) && !hooks.has(name) && !iconFont.test(name)) unknown.add(name);
        }
        //===> gpx/gpy Space Only a Row's Columns or a Slider's Slides: Elsewhere the Children Touch <===//
        if (!classList.some(name => name === 'row' || name === 'px-slider' || name.startsWith('row-cols'))) classList.filter(name => /^gp[xy]-/.test(name) && name !== 'gpy-fix').forEach(name => gaps.add(name));
    }

    const ok = !invalid.length && !unknown.size && !icons.size && !gaps.size;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${basename(file)}`);
    if (invalid.length) console.log(`     invalid: ${JSON.stringify(invalid).slice(0, 600)}`);
    if (unknown.size) console.log(`     classes with no CSS: ${[...unknown].join(' ')}`);
    if (icons.size) console.log(`     icons that show an empty box: ${[...icons].join(', ')}`);
    if (gaps.size) console.log(`     gaps outside a Row or slider (they do nothing; use me/mb margins on the children): ${[...gaps].join(' ')}`);
}

console.log(`${files.length - failed} of ${files.length} passed`);
process.exit(failed ? 1 : 0);
