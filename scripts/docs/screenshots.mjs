/**======> Reference By Comment <======
 * ===> 01 - Settings
 * ===> 02 - Browser and Page Helpers
 * ===> 03 - Block Screenshots
 * ===> 04 - Admin and Editor Screenshots
 * ===> 05 - Take Them
*/

//====> Takes every screenshot of the docs from a running test site, all at one size and look: docs/public/images/<name>.webp.
//   npm run docs:screenshots [-- name …] [--url http://127.0.0.1:9400]     needs a fresh `npm run test:server`
// The list is in screenshots-list.mjs <====//
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { examples } from './examples-list.mjs';
import { blockShots, screens } from './screenshots-list.mjs';
import { addAdminContent, addTestContent, drawnAvatars } from './test-content.mjs';

/*====> Settings <====*/
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = path.join(root, 'docs', 'public', 'images');
const args = process.argv.slice(2), urlAt = args.indexOf('--url');
const url = (urlAt < 0 ? 'http://127.0.0.1:9400' : args[urlAt + 1]).replace(/\/$/, '');
const wanted = args.filter((arg, index) => !arg.startsWith('--') && index !== urlAt + 1);
const patternsDir = new URL('../../assets/img/patterns/', import.meta.url);
const size = { width: 1440, height: 860 }, scale = 1.5;
const publicImages = `${url}/wp-content/plugins/pds-blocks/assets/img/patterns/`;

/*====> Browser and Page Helpers <====*/
const browser = await chromium.launch(process.env.PX_CHROME ? { executablePath: process.env.PX_CHROME } : { channel: 'chrome' });
const encoder = await (await browser.newContext()).newPage();

//===> PNG to WebP in the Browser: No Image Library Needed <===//
const save = async (page, name, { clip, animations = 'disabled' } = {}) => {
    const png = await page.screenshot({ type: 'png', clip, animations });
    const webp = await encoder.evaluate(async data => {
        const image = new Image();
        image.src = data;
        await image.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
        canvas.getContext('2d').drawImage(image, 0, 0);
        return canvas.toDataURL('image/webp', .86);
    }, `data:image/png;base64,${png.toString('base64')}`);
    const file = path.join(out, `${name}.webp`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(webp.split(',')[1], 'base64'));
};

const closeWindows = async page => {
    const close = page.locator('.components-modal__frame button[aria-label="Close"]');
    await close.first().waitFor({ timeout: 5000 }).then(() => close.first().click()).catch(() => {});
};

const openEditor = async (page, address = '/wp-admin/post-new.php?post_type=page') => {
    await page.goto(url + address, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await page.waitForFunction(() => window.wp?.blocks?.getBlockType?.('phenix/tabs') && wp.data.select('core/editor')?.getCurrentPostId?.(), null, { timeout: 40000 });
    await page.evaluate(() => {
        wp.data.dispatch('core/preferences').set('core/edit-post', 'welcomeGuide', false);
        wp.data.dispatch('core/preferences').set('core', 'enableChoosePatternModal', false);
    });
    await closeWindows(page);
};

/*====> Block Screenshots: the Block's Example in the Editor, with the Block Selected and Its Options Open <====*/
const blockShot = async (page, { example, block, title = 'Our services', wait = 1500, open = [] }) => {
    await openEditor(page);
    const tree = JSON.parse(JSON.stringify(example).replaceAll('%img%/', publicImages).replaceAll('%logo%', publicImages.replace('patterns/', 'px-logo/phenix-design-x.svg')));
    await page.evaluate(async ({ tree, block, title }) => {
        const make = ([name, attributes = {}, inner = []]) => wp.blocks.createBlock(name.includes('/') ? name : `phenix/${name}`, attributes, inner.map(make));
        wp.data.dispatch('core/editor').editPost({ title });
        const inside = tree[0][0] === 'container' ? tree.map(make) : [wp.blocks.createBlock('phenix/container', { size: 'container', style: { support: ['enable-padding'], pdt: 60, pdb: 60, background: { type: 'color', value: 'bg-white' } } }, tree.map(make))];
        wp.data.dispatch('core/block-editor').resetBlocks(inside);
        await new Promise(resolve => setTimeout(resolve, 900));
        const find = list => { for (const item of list) { if (item.name === `phenix/${block}`) return item; const found = find(item.innerBlocks); if (found) return found; } };
        const target = find(wp.data.select('core/block-editor').getBlocks());
        if (!target) throw new Error(`no ${block} block in its example`);
        wp.data.dispatch('core/block-editor').selectBlock(target.clientId);
        wp.data.dispatch('core/edit-post')?.openGeneralSidebar?.('edit-post/block');
    }, { tree, block, title });
    await page.waitForTimeout(wait);
    await page.locator('.components-modal__frame button[aria-label="Close"]').first().click({ timeout: 700 }).catch(() => {});
    for (const panel of open) await page.locator('.interface-complementary-area').getByRole('button', { name: panel }).first().click().catch(() => {});
    await page.waitForTimeout(400);
};

/*====> Take Them <====*/
const jobs = [
    ...Object.entries(blockShots(examples)).map(([name, shot]) => [`blocks/${name}`, shot, page => blockShot(page, shot)]),
    ...Object.entries(screens).map(([name, shot]) => [name, shot, page => shot.run({ page, url, openEditor, closeWindows, blockShot, examples })]),
].filter(([name]) => !wanted.length || wanted.some(want => name === want || name === `blocks/${want}` || (want.endsWith('/') && name.startsWith(want))));

let failed = 0;
const take = async ([name, shot, prepare], again = true) => {
    //===> A Map Is Another Site's Page in a Frame: Chrome Draws It Too Small at 1.5, so Its Picture Is Taken at 1 <===//
    const context = await browser.newContext({ viewport: shot.viewport || size, deviceScaleFactor: shot.scale || scale });
    await drawnAvatars(context, patternsDir);
    const page = await context.newPage();
    try {
        //===> The Test Site Signs a New Visitor in on Their First Page <===//
        await page.goto(`${url}/wp-admin/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
        const clip = await prepare(page);
        if (!shot.modal && await page.locator('.components-modal__frame').count()) throw new Error('a window covers the page');
        await page.mouse.move(720, 2);
        await save(page, name, { clip: clip || undefined });
        console.log(`ok   ${name}`);
    } catch (error) {
        //===> The Test Site Sometimes Drops a Request: One More Try <===//
        if (again) { await context.close(); return take([name, shot, prepare], false); }
        failed++;
        console.error(`FAIL ${name}: ${error.message.split('\n')[0]}`);
    }
    await context.close();
};
const first = await browser.newPage();
await openEditor(first);
await addTestContent(first, patternsDir);
if (jobs.some(([name]) => !name.startsWith('blocks/'))) await addAdminContent(first, url);
await first.close();
const queue = [...jobs];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) await take(queue.shift()); }));
await browser.close();
console.log(`docs:screenshots: ${jobs.length - failed} of ${jobs.length} taken`);
process.exit(failed ? 1 : 0);
