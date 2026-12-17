/**
 * Phenix blocks CLI for agents and scripts (PB-268).
 *
 *   npm run blocks:validate -- <files or folders …> [--offline] [--json] [--url http://127.0.0.1:9400]
 *     Checks saved block markup: the attributes of every Phenix block against the attribute schema
 *     (assets/json/block-schemas.json, offline), then WordPress's own block validation in the editor
 *     (needs `npm run test:server`, skipped with --offline). Exit code 1 when anything is invalid.
 *
 *   npm run blocks:serialize -- <blocks.json | -> [--out file.html] [--json] [--url http://127.0.0.1:9400]
 *     Turns a block tree into saved markup with the blocks' own save(), so the result opens in the editor
 *     without "invalid content". Input: one block or a list, each { "name", "attributes", "innerBlocks" }
 *     ("innerHTML" sets the content of text blocks). Attributes are checked against the schema first, and the
 *     markup is parsed again to confirm every block is valid. Needs `npm run test:server`.
 *
 * --json prints one JSON object (for agents); otherwise the output is text.
 */
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildBlockSchemas, validateBlocks } from './docs/block-schemas.mjs';

//===> Arguments <===//
const [command, ...rest] = process.argv.slice(2);
const option = name => rest.includes(name) ? rest[rest.indexOf(name) + 1] : null;
const url = (option('--url') || 'http://127.0.0.1:9400').replace(/\/$/, '');
const asJson = rest.includes('--json'), offline = rest.includes('--offline');
const inputs = rest.filter((arg, i) => !arg.startsWith('--') && !['--url', '--out'].includes(rest[i - 1]));
const { schema } = buildBlockSchemas(process.cwd());

const done = (result, ok) => {
    if (asJson) console.log(JSON.stringify(result, null, 2));
    process.exit(ok ? 0 : 1);
};

//===> Open the Block Editor of the Test Site (logged in by `npm run test:server`) <===//
const openEditor = async () => {
    const browser = await chromium.launch(process.env.PX_CHROME ? { executablePath: process.env.PX_CHROME } : { channel: 'chrome' });
    const page = await browser.newPage();
    try {
        await page.goto(`${url}/wp-admin/post-new.php`, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.waitForFunction(() => window.wp?.blocks?.getBlockType?.('phenix/group'), null, { timeout: 120000 });
    } catch (error) {
        await browser.close();
        throw new Error(`The block editor did not load at ${url} (start it with npm run test:server): ${error.message.split('\n')[0]}`);
    }
    return { browser, page };
};

//===> Invalid Phenix blocks in some markup, with the editor's reasons <===//
const editorCheck = (page, content) => page.evaluate(content => {
    const found = [];
    let count = 0;
    const walk = blocks => blocks.forEach(block => {
        if (block.name?.startsWith('phenix/')) {
            count++;
            if (!block.isValid) found.push({
                name: block.name,
                issues: (block.validationIssues || []).filter(issue => issue.args && !String(issue.args[0]).startsWith('Block validation failed')).map(issue => {
                    let i = 1;
                    return String(issue.args[0]).replace(/%[so]/g, () => { const value = issue.args[i++]; return typeof value === 'string' ? value : JSON.stringify(value); }).slice(0, 400);
                }),
            });
        }
        walk(block.innerBlocks || []);
    });
    walk(wp.blocks.parse(content));
    return { count, invalid: found };
}, content);

//====> validate <====//
if (command === 'validate') {
    const files = [];
    const collect = path => statSync(path).isDirectory() ? readdirSync(path).forEach(name => collect(join(path, name))) : /\.html?$/.test(path) && files.push(path);
    inputs.forEach(collect);
    if (!files.length) { console.error('blocks:validate: give one or more .html files or folders'); process.exit(2); }

    const editor = offline ? null : await openEditor().catch(error => { console.error(error.message); process.exit(2); });
    const results = [];
    for (const file of files) {
        const content = readFileSync(file, 'utf8');
        const result = { file: relative(process.cwd(), file).replaceAll('\\', '/'), schema: validateBlocks(schema, content) };
        if (editor) Object.assign(result, await editorCheck(editor.page, content));
        result.ok = !result.schema.length && !(result.invalid || []).length;
        results.push(result);
        if (!asJson) {
            console.log(`${result.ok ? 'ok  ' : 'FAIL'}  ${result.file}${result.count !== undefined ? ` (${result.count} Phenix blocks)` : ''}`);
            result.schema.slice(0, 5).forEach(error => console.log(`      schema: ${error}`));
            (result.invalid || []).slice(0, 5).forEach(block => console.log(`      editor: ${block.name}: ${block.issues.join(' | ') || 'no reason given'}`));
        }
    }
    if (editor) await editor.browser.close();
    const ok = results.every(result => result.ok);
    if (!asJson) console.log(`\n${results.length} files, ${results.filter(result => !result.ok).length} with problems${offline ? ' (schema only)' : ''}`);
    done({ ok, results }, ok);
}

//====> serialize <====//
else if (command === 'serialize') {
    const source = inputs[0];
    if (!source) { console.error('blocks:serialize: give a JSON file, or - for standard input'); process.exit(2); }
    const tree = [].concat(JSON.parse(readFileSync(source === '-' ? 0 : source, 'utf8')));

    //===> Check the attributes first: a wrong shape would save, and break later <===//
    const toComment = blocks => blocks.map(block => `<!-- wp:${block.name.replace(/^core\//, '')} ${JSON.stringify(block.attributes || {})} -->${toComment(block.innerBlocks || [])}`).join('');
    const schemaErrors = validateBlocks(schema, toComment(tree));
    if (schemaErrors.length) {
        if (!asJson) schemaErrors.forEach(error => console.error(`schema: ${error}`));
        done({ ok: false, schema: schemaErrors }, false);
    }

    const { browser, page } = await openEditor().catch(error => { console.error(error.message); process.exit(2); });
    const markup = await page.evaluate(tree => {
        const build = block => {
            if (!wp.blocks.getBlockType(block.name)) throw new Error(`Unknown block: ${block.name}`);
            const attributes = { ...(block.attributes || {}) };
            if (block.innerHTML !== undefined && wp.blocks.getBlockType(block.name).attributes.content) attributes.content = block.innerHTML;
            return wp.blocks.createBlock(block.name, attributes, (block.innerBlocks || []).map(build));
        };
        return wp.blocks.serialize(tree.map(build));
    }, tree).catch(async error => { await browser.close(); console.error(error.message.split('\n')[0].replace(/^page\.evaluate: (Error: )?/, '')); process.exit(1); });

    //===> Parse it again: every block must be valid <===//
    const check = await editorCheck(page, markup);
    await browser.close();
    const ok = !check.invalid.length;
    const out = option('--out');
    if (out) writeFileSync(out, markup);
    if (asJson) done({ ok, markup, blocks: check.count, invalid: check.invalid }, ok);
    if (!out) console.log(markup);
    else console.error(`${out}: ${check.count} Phenix blocks${ok ? '' : `, ${check.invalid.length} invalid`}`);
    check.invalid.forEach(block => console.error(`invalid: ${block.name}: ${block.issues.join(' | ')}`));
    process.exit(ok ? 0 : 1);
}

else {
    console.error('usage: node scripts/blocks-cli.mjs validate <files…> [--offline] [--json]\n       node scripts/blocks-cli.mjs serialize <blocks.json | -> [--out file] [--json]');
    process.exit(2);
}
