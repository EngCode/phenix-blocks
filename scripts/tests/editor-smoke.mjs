/**
 * Editor smoke tests (PB-113): every Phenix block in the block editor (the canvas is an iframe).
 * Needs a site with the plugin active and an administrator logged in: `npm run test:server`.
 *
 *   node scripts/tests/editor-smoke.mjs [--url http://127.0.0.1:9400] [phenix/button …]
 *
 * For each block: insert it, check the canvas shows it with no crash or warning and no script error, change an
 * option (top padding, when the block has a style attribute) and check the canvas shows the class. Then save the
 * post, open it again, and check every block comes back valid with the option kept.
 * Exit code 1 when any check fails.
 */
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const url = (args.includes('--url') ? args[args.indexOf('--url') + 1] : 'http://127.0.0.1:9400').replace(/\/$/, '');
const only = args.filter((arg, i) => arg.startsWith('phenix/') && args[i - 1] !== '--url');
let failures = 0;
const pass = text => console.log(`ok    ${text}`);
const fail = text => { failures++; console.log(`FAIL  ${text}`); };

//===> Open a New Post, and Collect Script Errors (from the editor and its canvas) <===//
const browser = await chromium.launch(process.env.PX_CHROME ? { executablePath: process.env.PX_CHROME } : { channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
let errors = [];
const ignored = /favicon|net::ERR|Failed to load resource|ResizeObserver|is deprecated|React does not recognize|Warning: /;
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => message.type() === 'error' && !ignored.test(message.text()) && errors.push(message.text()));

const openEditor = async path => {
    await page.goto(`${url}/wp-admin/${path}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => window.wp?.blocks?.getBlockType?.('phenix/group') && wp.data.select('core/editor').getCurrentPostId(), null, { timeout: 120000 });
    //===> Close the Welcome Guide, use the Iframe Canvas <===//
    await page.evaluate(() => wp.data.dispatch('core/preferences')?.set('core/edit-post', 'welcomeGuide', false));
    await page.waitForSelector('iframe[name="editor-canvas"]', { timeout: 60000 });
};
await openEditor('post-new.php');
const canvas = page.frameLocator('iframe[name="editor-canvas"]');

//===> Child-only blocks (a parent or an ancestor in block.json, such as User Template or Accordion Item) are checked inside the parent that adds them <===//
const names = only.length ? only : await page.evaluate(() => wp.blocks.getBlockTypes().filter(type => type.name.startsWith('phenix/') && !type.parent?.length && !type.ancestor?.length).map(type => type.name).sort());
const inserted = [];

//===> Blocks whose block.json has a style attribute (WordPress adds one to others for its own supports) <===//
const styled = new Set(readdirSync('src/blocks').map(folder => `src/blocks/${folder}/block.json`).filter(existsSync)
    .map(file => JSON.parse(readFileSync(file, 'utf8'))).filter(json => json.attributes?.style).map(json => json.name));
//===> Dynamic blocks: the ones with a render callback in pds_blocks_list() <===//
const dynamic = new Set([...readFileSync('src/blocks/blocks.php', 'utf8').matchAll(/'([a-z-]+)'\s*=>\s*'[a-z_]+_render'/g)].map(match => `phenix/${match[1]}`));
await page.evaluate(() => wp.data.dispatch('core/block-editor').resetBlocks([]));

//===> 1. Insert and Edit Each Block <===//
for (const name of names) {
    errors = [];
    const block = await page.evaluate(name => {
        const block = wp.blocks.createBlock(name);
        wp.data.dispatch('core/block-editor').insertBlocks(block);
        return block.clientId;
    }, name).then(clientId => ({ clientId, hasStyle: styled.has(name) }));
    const element = canvas.locator(`[data-block="${block.clientId}"]`);
    try {
        await element.waitFor({ state: 'attached', timeout: 15000 });
        await page.waitForTimeout(800);
    } catch { fail(`${name}: not shown in the canvas`); continue; }

    const warning = await element.locator('.block-editor-warning').count();
    const crashed = await canvas.locator('text=This block has encountered an error').count();
    if (crashed) { fail(`${name}: the editor shows "This block has encountered an error"`); continue; }
    if (warning) fail(`${name}: the canvas shows a block warning: ${(await element.locator('.block-editor-warning').first().innerText()).slice(0, 160)}`);
    else if (errors.length) fail(`${name}: script error on insert: ${errors[0].slice(0, 240)}`);
    else pass(`${name}: inserted`);

    //===> Change an Option: top padding 12 (an extra class for blocks without a style attribute) <===//
    errors = [];
    await page.evaluate(([clientId, hasStyle]) => {
        const { getBlockAttributes } = wp.data.select('core/block-editor');
        wp.data.dispatch('core/block-editor').updateBlockAttributes(clientId, hasStyle ? { style: { ...(getBlockAttributes(clientId).style || {}), pdt: 12 } } : { className: 'px-smoke-test' });
    }, [block.clientId, block.hasStyle]);
    if (dynamic.has(name)) {
        //===> Dynamic blocks: the server-side preview reloads without an error (their editor does not print the style classes) <===//
        await page.waitForTimeout(2500);
        const text = await element.innerText().catch(() => '');
        if (errors.length) fail(`${name}: script error on edit: ${errors[0].slice(0, 240)}`);
        else if (/Error loading block|block has encountered an error/i.test(text)) fail(`${name}: preview error after an option change: ${text.slice(0, 200)}`);
        else pass(`${name}: preview reloaded after an option change`);
    } else if (block.hasStyle) {
        //===> Static blocks: the editor prints the class through OptionsRenderer <===//
        const shown = await element.locator('xpath=self::*[contains(concat(" ", normalize-space(@class), " "), " pdt-12 ")] | .//*[contains(concat(" ", normalize-space(@class), " "), " pdt-12 ")]').first()
            .waitFor({ state: 'attached', timeout: 5000 }).then(() => true, () => false);
        if (errors.length) fail(`${name}: script error on edit: ${errors[0].slice(0, 240)}`);
        else if (!shown) fail(`${name}: top padding 12 set, the canvas has no pdt-12 class`);
        else pass(`${name}: option change shown in the canvas`);
    }
    inserted.push({ name, hasStyle: block.hasStyle });
}

//===> 2. Save, Open Again, Every Block is Valid and Keeps its Option <===//
errors = [];
await page.evaluate(() => wp.data.dispatch('core/editor').editPost({ title: 'Editor smoke test', status: 'draft' }));
await page.evaluate(() => wp.data.dispatch('core/editor').savePost());
await page.waitForFunction(() => !wp.data.select('core/editor').isSavingPost() && !wp.data.select('core/editor').isEditedPostDirty(), null, { timeout: 60000 })
    .catch(() => fail('save: the post did not finish saving'));
const postId = await page.evaluate(() => wp.data.select('core/editor').getCurrentPostId());
const saveError = await page.evaluate(() => wp.data.select('core/notices').getNotices().find(notice => notice.status === 'error')?.content);
saveError ? fail(`save: ${saveError}`) : pass(`saved post ${postId} with ${inserted.length} blocks`);

await openEditor(`post.php?post=${postId}&action=edit`);
await page.waitForTimeout(1500);
const reloaded = await page.evaluate(() => wp.data.select('core/block-editor').getBlocks().map(block => ({ name: block.name, isValid: block.isValid, pdt: block.attributes.style?.pdt })));
if (reloaded.length !== inserted.length) fail(`reload: ${reloaded.length} blocks came back, ${inserted.length} were saved`);
inserted.forEach((block, index) => {
    const back = reloaded[index];
    if (!back || back.name !== block.name) return fail(`reload: ${block.name} is missing (found ${back?.name})`);
    if (!back.isValid) return fail(`reload: ${block.name} is invalid ("unexpected or invalid content")`);
    if (block.hasStyle && Number(back.pdt) !== 12) return fail(`reload: ${block.name} lost its top padding`);
    pass(`reload: ${block.name} valid`);
});
if (errors.length) fail(`reload: script error: ${errors[0].slice(0, 240)}`);

//===> Clean Up <===//
await page.evaluate(id => wp.apiFetch({ path: `/wp/v2/posts/${id}?force=true`, method: 'DELETE' }), postId).catch(() => null);
await browser.close();
console.log(`\n${names.length} blocks, ${failures} failed checks`);
process.exit(failures ? 1 : 0);
