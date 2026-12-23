/**======> Reference By Comment <======
 * ===> 01 - Settings
 * ===> 02 - Open the Test Site
 * ===> 03 - Save, Publish and Read Each Example
*/

//====> Writes docs/examples/: the block code of every example in examples-list.mjs, saved by the blocks themselves, and the HTML
// WordPress prints for it on the front end. The docs pages show the second and let readers copy the first (```html live example=name).
//   npm run docs:examples [-- name …] [--url http://127.0.0.1:9400]     needs `npm run test:server`
// Pictures: %img%/hero.svg is a picture of assets/img/patterns/ <====//
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { examples } from './examples-list.mjs';

/*====> Settings <====*/
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = path.join(root, 'docs', 'examples');
const args = process.argv.slice(2), urlAt = args.indexOf('--url');
const url = (urlAt < 0 ? 'http://127.0.0.1:9400' : args[urlAt + 1]).replace(/\/$/, '');
const wanted = args.filter((arg, index) => !arg.startsWith('--') && index !== urlAt + 1);
const names = Object.keys(examples).filter(name => !wanted.length || wanted.includes(name));
const publicImages = 'https://design.phenixthemes.com/phenix/img/patterns/';

/*====> Open the Test Site <====*/
const browser = await chromium.launch(process.env.PX_CHROME ? { executablePath: process.env.PX_CHROME } : { channel: 'chrome' });
const page = await browser.newPage();
await page.goto(`${url}/wp-admin/post-new.php?post_type=page`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await page.waitForFunction(() => window.wp?.blocks?.getBlockType?.('phenix/tabs') && wp.apiFetch, null, { timeout: 90000 });

/*====> Save, Publish and Read Each Example <====*/
fs.mkdirSync(out, { recursive: true });
let failed = 0;
const run = async name => {
    const tree = JSON.parse(JSON.stringify(examples[name]).replaceAll('%img%/', publicImages));
    const result = await page.evaluate(async ({ tree, name }) => {
        const make = ([block, attributes = {}, inner = []]) => wp.blocks.createBlock(`phenix/${block}`, attributes, inner.map(make));
        const blocks = tree.map(make), markup = wp.blocks.serialize(blocks);
        const invalid = [];
        const walk = list => list.forEach(block => { if (!block.isValid || block.name === 'core/missing') invalid.push(block.name); walk(block.innerBlocks); });
        walk(wp.blocks.parse(markup));
        const post = await wp.apiFetch({ path: '/wp/v2/pages', method: 'POST', data: { title: `Example ${name}`, status: 'publish', content: markup } });
        const html = await (await fetch(new URL(post.link).pathname + new URL(post.link).search)).text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const content = doc.querySelector('.entry-content, .wp-block-post-content');
        //===> The Page's Own Custom Spacing and Popups, Which Print outside the Content <===//
        const spacing = [...doc.querySelectorAll('style[id*="spacing"]')].map(style => style.textContent.trim()).filter(Boolean).join('\n');
        await wp.apiFetch({ path: `/wp/v2/pages/${post.id}?force=true`, method: 'DELETE' });
        return { markup, invalid, spacing, output: content?.innerHTML.trim() || '' };
    }, { tree, name }).catch(error => ({ error: error.message.split('\n')[0] }));

    if (result.error || result.invalid.length || !result.output) {
        failed++;
        return console.error(`FAIL ${name}: ${result.error || (result.invalid.length ? `invalid blocks ${result.invalid.join(', ')}` : 'nothing printed on the front end')}`);
    }
    const local = result.output.replaceAll(publicImages, '%phenix%/img/patterns/').replaceAll(`${url}/wp-content/plugins/pds-blocks/assets/`, '%phenix%/').replaceAll(url, '');
    fs.writeFileSync(path.join(out, `${name}.html`), `${result.markup}\n`);
    fs.writeFileSync(path.join(out, `${name}.out.html`), `${result.spacing ? `<style>${result.spacing}</style>\n` : ''}${local}\n`);
    console.log(`ok   ${name}`);
};
for (let index = 0; index < names.length; index += 4) await Promise.all(names.slice(index, index + 4).map(run));
await browser.close();
console.log(`docs:examples: ${names.length - failed} of ${names.length} written`);
process.exit(failed ? 1 : 0);
