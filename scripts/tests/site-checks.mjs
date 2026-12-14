/**
 * Site checks (PB-265): the plugin running in WordPress, through the front end and the REST API.
 * Needs a site with the plugin active, an administrator logged in and WP_DEBUG on: `npm run test:server`.
 *
 *   node scripts/tests/site-checks.mjs [--url http://127.0.0.1:9400]
 *
 * 1. Activation: the /pds-blocks/v2/options endpoint answers with the bundled defaults, and refuses visitors.
 * 2. Rendering: each saved-block fixture is published as a page and opened as a visitor. The page must answer 200,
 *    show no PHP error, notice or deprecation, and keep no unrendered Phenix block comment.
 * 3. Spacing collector: values off the spacing scale get their CSS, and the responsive values of the same side too.
 * 4. Patterns: the editor lists the Data Manager patterns over REST, and a page with a phenix/ pattern block renders it.
 * 5. Patterns move to the editor (PB-315): the stored patterns are copied into editor patterns, and a post type that
 *    started with one points at the copy.
 * 6. Bindings (PB-500): Phenix blocks bound to phenix/data show the page's values; unbound blocks render unchanged.
 * 7. Card (PB-503): repeated per user inside Users Query; the current page outside a query block.
 * Exit code 1 when any check fails.
 */
import { chromium, request } from 'playwright-core';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const url = (args[args.indexOf('--url') + 1] && args.includes('--url') ? args[args.indexOf('--url') + 1] : 'http://127.0.0.1:9400').replace(/\/$/, '');
const phpProblems = /<b>(Fatal error|Warning|Notice|Deprecated|Parse error)<\/b>:|(Fatal error|Warning|Notice|Deprecated): .* in \/wordpress\//;
let failures = 0;
const pass = text => console.log(`ok    ${text}`);
const fail = text => { failures++; console.log(`FAIL  ${text}`); };

//===> Open the Editor as the Administrator (wp.apiFetch carries the REST nonce) <===//
const browser = await chromium.launch(process.env.PX_CHROME ? { executablePath: process.env.PX_CHROME } : { channel: 'chrome' });
const page = await browser.newPage();
await page.goto(`${url}/wp-admin/post-new.php`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.wp?.apiFetch && window.wp?.blocks?.getBlockType?.('phenix/group'), null, { timeout: 120000 });
const api = (path, options = {}) => page.evaluate(([path, options]) => wp.apiFetch({ path, ...options }).then(data => ({ data })).catch(error => ({ error: error.message || error.code || String(error) })), [path, options]);
const visitor = await request.newContext({ baseURL: url });

//===> 1. Activation Defaults and the Options Endpoint <===//
const defaults = JSON.parse(readFileSync('assets/json/default-options.json', 'utf8'));
const options = await api('/pds-blocks/v2/options');
if (options.error) fail(`GET /pds-blocks/v2/options as administrator: ${options.error}`);
else {
    const missing = Object.keys(defaults).filter(key => !(key in options.data));
    missing.length > 5 ? fail(`options endpoint: ${missing.length} of ${Object.keys(defaults).length} default options missing (${missing.slice(0, 5).join(', ')} …)`)
        : pass(`options endpoint: ${Object.keys(options.data).length} options, defaults in place${missing.length ? ` (not served: ${missing.join(', ')})` : ''}`);
    options.data.pds_gfonts_api_key ? fail('options endpoint: serves pds_gfonts_api_key') : null;
}
const anonymous = await visitor.get('/?rest_route=/pds-blocks/v2/options');
[401, 403].includes(anonymous.status()) ? pass(`options endpoint refuses visitors (${anonymous.status()})`) : fail(`options endpoint answered ${anonymous.status()} to a visitor`);

//===> Publish a Page and Read it as a Visitor <===//
const publish = async (title, content) => {
    const created = await api('/wp/v2/pages', { method: 'POST', data: { title, content, status: 'publish' } });
    if (created.error) return { error: created.error };
    const response = await visitor.get(`/?page_id=${created.data.id}`);
    return { status: response.status(), html: await response.text() };
};

//===> 2. Every Fixture Renders on the Front End <===//
for (const file of readdirSync('tests/fixtures/blocks').filter(name => name.endsWith('.html')).sort()) {
    const result = await publish(file, readFileSync(join('tests/fixtures/blocks', file), 'utf8'));
    if (result.error) { fail(`${file}: could not publish (${result.error})`); continue; }
    const problem = result.html.match(phpProblems);
    if (result.status !== 200) fail(`${file}: front end answered ${result.status}`);
    else if (problem) fail(`${file}: PHP ${problem[1] || problem[2]}: ${result.html.slice(problem.index, problem.index + 240).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')}`);
    else if (result.html.includes('<!-- wp:phenix/')) fail(`${file}: a Phenix block comment was printed instead of rendered`);
    else pass(`${file}: renders (${Math.round(result.html.length / 1024)} KB)`);
}

//===> 3. Spacing Collector: an off-scale value prints its CSS and keeps the responsive value of the same side <===//
const spacing = await publish('Spacing collector', '<!-- wp:phenix/group {"style":{"pdt":"12","pdt-md":"20","mb":"7"}} -->\n<div class="wp-block-phenix-group pdt-12 pdt-md-20 mb-7"></div>\n<!-- /wp:phenix/group -->');
const css = (spacing.html || '').match(/<style class="pds-custom-spacing">([\s\S]*?)<\/style>/)?.[1] || '';
const needed = ['.pdt-12{', '.pdt-md-20{', '.mb-7{'].filter(rule => !css.replace(/\s+/g, '').includes(rule));
spacing.error ? fail(`spacing collector: could not publish (${spacing.error})`)
    : needed.length ? fail(`spacing collector: no CSS for ${needed.join(', ')}${css ? '' : ' (no pds-custom-spacing style at all)'}`)
    : pass('spacing collector: pdt-12, pdt-md-20 (same side) and mb-7 have CSS');

//===> 4. Patterns (PB-199): block_patterns is read only where patterns are used: the editor gets them over REST,
// and a page that uses a phenix/ pattern block still renders it for visitors <===//
const patterns = await api('/wp/v2/block-patterns/patterns');
patterns.error ? fail(`patterns: REST list failed (${patterns.error})`)
    : patterns.data.some(pattern => pattern.name === 'phenix/blog-example') ? pass('patterns: the editor lists phenix/blog-example over REST')
    : fail('patterns: phenix/blog-example is missing from the REST list');
const patternPage = await publish('Pattern block', '<!-- wp:pattern {"slug":"phenix/blog-example"} /-->');
patternPage.error ? fail(`patterns: could not publish (${patternPage.error})`)
    : (patternPage.html || '').includes('radius-top') ? pass('patterns: a page with the phenix/blog-example pattern block renders it for visitors')
    : fail('patterns: the phenix/blog-example pattern block rendered nothing on the front end');

//===> 5. Patterns Move to the Editor (PB-315): opening the dashboard copied the stored patterns into editor patterns,
// and the default post type's starting template points at the copy <===//
const copies = await api('/wp/v2/blocks?search=Blog%20Example&per_page=20&context=edit');
const copy = copies.data?.find(post => post.slug === 'blog-example');
copies.error ? fail(`patterns: could not list editor patterns (${copies.error})`)
    : !copy ? fail('patterns: blog-example was not copied into an editor pattern')
    : (copy.wp_pattern_sync_status || copy.meta?.wp_pattern_sync_status) !== 'unsynced' ? fail(`patterns: the blog-example copy is ${copy.wp_pattern_sync_status || copy.meta?.wp_pattern_sync_status || 'synced'}, expected not synced`)
    : pass(`patterns: blog-example is an editor pattern (not synced, #${copy.id})`);
const types = (await api('/pds-blocks/v2/options')).data?.pds_types || [];
const postType = types.find(type => type.name === 'post');
!postType ? fail('patterns: the default post type is missing from pds_types')
    : copy && postType.template === `wp_block:${copy.id}` ? pass(`patterns: the post type starts with the editor pattern (${postType.template})`)
    : fail(`patterns: the post type's starting template is ${JSON.stringify(postType.template)}, expected wp_block:${copy?.id}`);

//===> 6. Phenix Data Bindings (PB-500): bound Text, Button, Media Element and Icon Element show the page's values on the
// front end; the saved markup of a bound block is the same as an unbound one, and an unbound block renders unchanged <===//
const bound = await page.evaluate(() => {
    const {createBlock, serialize} = wp.blocks;
    const bind = (name, attributes, bindings) => createBlock(name, {...attributes, metadata: {bindings}});
    const unbound = createBlock('phenix/text', {content: 'Unbound text', tagName: 'p'});
    const blocks = [
        bind('phenix/text', {content: 'Sample title', tagName: 'h2'}, {content: {source: 'phenix/data', args: {key: 'title'}}}),
        bind('phenix/button', {label: 'Sample label', url: '#sample', isLink: true}, {label: {source: 'phenix/data', args: {key: 'date'}}, url: {source: 'phenix/data', args: {key: 'link'}}}),
        bind('phenix/media-element', {}, {src: {source: 'phenix/data', args: {key: 'image'}}, alt: {source: 'phenix/data', args: {key: 'title'}}}),
        bind('phenix/icon-element', {}, {icon: {source: 'phenix/data', args: {key: 'title'}}}),
        bind('phenix/icon-element', {className: 'icon-from-url'}, {icon: {source: 'phenix/data', args: {key: 'link'}}}),
        bind('phenix/text', {content: 'Saved fallback', tagName: 'h3'}, {content: {source: 'phenix/data', args: {key: 'meta', meta: 'pds_missing_key'}}}),
        bind('phenix/text', {content: '', tagName: 'h4'}, {content: {source: 'phenix/data', args: {key: 'meta', meta: 'pds_missing_key'}}}),
        bind('phenix/text', {content: 'Protected', tagName: 'h5'}, {content: {source: 'phenix/data', args: {key: 'meta', meta: '_edit_lock'}}}),
        unbound,
    ];
    const plain = serialize([createBlock('phenix/text', {content: 'Sample title', tagName: 'h2'})]).replace(/<!--.*?-->/g, '').trim();
    const boundHtml = serialize([blocks[0]]).replace(/<!--.*?-->/g, '').trim();
    return {content: serialize(blocks), sameMarkup: plain === boundHtml, unbound: serialize([unbound]).replace(/<!--.*?-->/g, '').trim()};
});
bound.sameMarkup ? pass('bindings: a bound Text saves the same markup as an unbound one') : fail('bindings: a bound Text saves different markup');
const boundPage = await api('/wp/v2/pages', { method: 'POST', data: { title: 'fas fa-star', content: bound.content, status: 'publish' } });
if (boundPage.error) fail(`bindings: could not publish (${boundPage.error})`);
else {
    const html = await (await visitor.get(`/?page_id=${boundPage.data.id}`)).text();
    const link = boundPage.data.link;
    const checks = [
        ['Text shows the title', /<h2[^>]*>fas fa-star<\/h2>/.test(html) && !html.includes('Sample title')],
        ['Button label shows the date', !html.includes('Sample label')],
        ['Button links to the page', html.includes(`href="${link}"`) || html.includes(`href="${link.replace(/&/g, '&#038;')}"`)],
        ['Media keeps its image (no featured image) and takes the title as alt', /class="px-media-img"[^>]*alt="fas fa-star"|alt="fas fa-star"[^>]*class="px-media-img"/.test(html)],
        ['Icon takes the bound classes', /<i[^>]*class="[^"]*\bfa-star\b/.test(html) && !/<i[^>]*class="[^"]*\bfa-icons\b/.test(html)],
        ['an image address in a font icon shows the image', /<i[^>]*icon-from-url[^>]*><img[^>]*class="fluid"[^>]*src="[^"]+"[^>]*><\/i>/.test(html)],
        ['an empty field keeps the saved text', /<h3[^>]*>Saved fallback<\/h3>/.test(html)],
        ['an empty field with nothing saved shows the field name', /<h4[^>]*>Meta Field<\/h4>/.test(html)],
        ['protected meta keys are not read', /<h5[^>]*>Protected<\/h5>/.test(html)],
        ['unbound Text renders unchanged', html.includes(bound.unbound)],
    ];
    checks.forEach(([name, ok]) => ok ? pass(`bindings: ${name}`) : fail(`bindings: ${name}`));
    const problem = html.match(phpProblems);
    problem ? fail(`bindings: PHP problem: ${problem[0]}`) : null;
}

//===> 7. Card (PB-503): inside Users Query it repeats per user with the user's fields; on its own it shows the current page <===//
const cards = await page.evaluate(() => {
    const {createBlock, serialize} = wp.blocks;
    const bound = (key, tag) => createBlock('phenix/text', {type: 'headline', tagName: tag, content: '', metadata: {bindings: {content: {source: 'phenix/data', args: {key}}}}});
    const users = createBlock('phenix/users-query', {query: {number: 5}}, [createBlock('phenix/card', {}, [createBlock('phenix/column', {}, [createBlock('phenix/group', {}, [bound('name', 'h3')])])])]);
    const single = createBlock('phenix/card', {}, [bound('title', 'h4')]);
    return serialize([users, single]);
});
const cardPage = await api('/wp/v2/pages', { method: 'POST', data: { title: 'Card Check', content: cards, status: 'publish' } });
const people = await api('/wp/v2/users?per_page=5&context=edit');
if (cardPage.error || people.error) fail(`card: could not publish or list users (${cardPage.error || people.error})`);
else {
    const html = await (await visitor.get(`/?page_id=${cardPage.data.id}`)).text();
    const names = people.data.map(user => user.name);
    const shown = [...html.matchAll(/<h3[^>]*>([^<]*)<\/h3>/g)].map(match => match[1]);
    names.every(name => shown.includes(name)) && shown.length >= names.length ? pass(`card: Users Query repeats the card per user (${shown.join(', ')})`) : fail(`card: expected the names ${names.join(', ')}, got ${shown.join(', ') || 'none'}`);
    /<h4[^>]*>Card Check<\/h4>/.test(html) ? pass('card: a Card outside a query block shows the current page') : fail('card: a Card outside a query block did not show the page title');
    const problem = html.match(phpProblems);
    problem ? fail(`card: PHP problem: ${problem[0]}`) : null;
}

await visitor.dispose();
await browser.close();
console.log(`\n${failures ? `${failures} failed` : 'all checks passed'}`);
process.exit(failures ? 1 : 0);
