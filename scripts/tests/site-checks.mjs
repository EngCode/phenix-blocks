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
 * 8. Posts Query (PB-504): a block saved before PB-504 renders as before; converted in the editor (Grid Row > Card), its
 *    wrapper keeps the same classes and slider settings; a Card inside it repeats per post, with the pagination after.
 * 9. Taxonomies (PB-505): the same as 8, per term.
 * 10. Users Query (PB-125 follow-up): saved with its own wrapper or saved before as a PHP block, it converts to
 *     Grid Row > Card with the same wrapper; the new structure repeats the card per user.
 * 11. Post parts (PB-520): Theme Part post/info, post/tags and post/thumbnail turn into Phenix blocks that save valid; on a
 *     post they show its date, author, share links and its own tags (Taxonomies with Current Post).
 * 12. Visibility option (PB-523): Group, Container and Grid Column with "Visible to" save the same markup as without it; a
 *     visitor sees the visitors-only blocks and not the logged-in ones; Logic Content transforms to a Group with the same rule.
 * 13. Custom Code (PB-524): HTML and Shortcode turn into the core blocks and back with the same code; an HTML block with a
 *     script saved by an administrator (a Google tag) prints the script.
 * 14. Page Head as blocks (PB-525): on a post in a category, Page Head and the Breadcrumb block print the same items
 *     (Home, Posts, the category, the title); a custom separator; the Page Title field shows the post title; Page Head
 *     converts to a Group with a Text and a Breadcrumb that save valid and print the same title and items.
 * 15. Dynamic Menu Custom Items (PB-532, PB-533): "Edit the Items Here" copies a WordPress menu into Menu Item blocks
 *     (a dropdown for a child item) that save valid and print as li > a and li > ul.sub-menu in the menu list.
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
//===> Menu markup without what the Interactivity API version adds when it prints (PB-534): directives, ARIA, toggle classes <===//
const withoutDirectives = html => html.replace(/ data-wp-[a-z-]+="[^"]*"/g, '').replace(/ (aria-haspopup|aria-expanded)="[^"]*"/g, '').replace(/ class="submenu-toggle[^"]*"/g, '').replace(/ (submenu-item|submenu)(?=[" ])/g, '').replace(/<nav ([^>]*?)(class="px-navigation[^"]*")/g, '<nav $2 $1');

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

//===> 8. Posts Query (PB-504) <===//
const postIds = [];
const postsBase = (await api('/wp/v2/types/post')).data?.rest_base || 'posts'; //===> check 5 may register the post type again from Data Manager <===//
for (const title of ['PQ One', 'PQ Two', 'PQ Three']) {
    const created = await api(`/wp/v2/${postsBase}`, { method: 'POST', data: { title, content: '', status: 'publish' } });
    created.error ? fail(`posts query: could not create a post (${created.error})`) : postIds.push(created.data.id);
}
const oldQueries = {
    grid: {query: {post_type: ['post'], per_page: '2', pagination: true}, template_part: 'pq-missing', isFlexbox: true, flexbox: {equals: 'on', cols: '1', 'cols-md': '3', gpy: '30', align: ' align-center-x'}, className: 'pq-grid'},
    slider: {query: {post_type: ['post'], per_page: '3'}, flexbox: {slider: true, cols: '1'}, slider: {type: 'fade', controls: true, pagination: false, 'controls-[object Screen]': true, autoplay: true}, className: 'pq-slider'},
    plain: {query: {post_type: ['post'], per_page: '3'}, template_part: 'pq-missing'},
};
const marker = name => `<!-- wp:html --><i id="pq-${name}"></i><!-- /wp:html -->`;
const oldContent = Object.entries(oldQueries).map(([name, attributes]) => `${marker(name)}\n<!-- wp:phenix/query ${JSON.stringify(attributes)} /-->`).join('\n\n');
const converted = await page.evaluate((content) => {
    const blocks = wp.blocks.parse(content);
    const shape = blocks.filter(block => block.name === 'phenix/query').map(block => [block.name, ...block.innerBlocks.map(inner => [inner.name, ...inner.innerBlocks.map(card => card.name)].join(' > '))].join(' > '));
    const saved = wp.blocks.serialize(blocks);
    const invalid = [];
    const walk = list => list.forEach(block => { if (!block.isValid) invalid.push(block.name); walk(block.innerBlocks); });
    walk(wp.blocks.parse(saved));
    return {content: saved, shape, invalid};
}, oldContent);
const oldPage = await publish('Posts Query Before', oldContent), newPage = await publish('Posts Query Converted', converted.content);
const wrapperOf = (html, name) => {
    const after = html.slice(html.indexOf(`id="pq-${name}"`));
    const tag = after.slice(after.indexOf('</i>') + 4).match(/<(\w+)([^>]*)>/);
    if (!tag) return null;
    const attributes = Object.fromEntries([...tag[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    const switchValue = (key, value) => ['data-controls', 'data-pagination', 'data-center', 'data-is-navigation'].includes(key) ? (['1', 'true'].includes(value) ? 'on' : ['', 'false', '0'].includes(value) ? undefined : value)
        : key === 'data-autoplay' && ['1', 'true'].includes(value) ? undefined : value;
    const data = Object.fromEntries(Object.entries(attributes).filter(([key]) => key.startsWith('data-')).map(([key, value]) => [key, switchValue(key, value)]).filter(([, value]) => value !== undefined));
    const classes = [...new Set((attributes.class || '').split(/\s+/).filter(name => name && !name.startsWith('wp-block-')))].sort();
    return {classes, data};
};
if (oldPage.error || newPage.error) fail(`posts query: could not publish (${oldPage.error || newPage.error})`);
else {
    [oldPage, newPage].forEach(({html}, index) => { const problem = html.match(phpProblems); problem ? fail(`posts query: PHP problem (${index ? 'converted' : 'saved before'}): ${problem[0]}`) : null; });
    JSON.stringify(converted.shape) === JSON.stringify(['phenix/query > phenix/row > phenix/card', 'phenix/query > phenix/row > phenix/card', 'phenix/query > phenix/card'])
        && !converted.invalid.length ? pass('posts query: opened in the editor, it becomes Grid Row > Card (Card alone with no grid or slider), and saves valid') : fail(`posts query: converted to ${JSON.stringify(converted.shape)}, invalid after saving: ${converted.invalid.join(', ') || 'none'}`);
    /class="pq-grid row on row-cols-1 row-cols-md-3 gpy-30 align-center-x pq-grid"/.test(oldPage.html) ? pass('posts query: a block saved before PB-504 renders its PHP wrapper as before') : fail('posts query: the saved block lost its PHP wrapper');
    for (const name of ['grid', 'slider']) {
        const before = wrapperOf(oldPage.html, name), after = wrapperOf(newPage.html, name);
        const extra = name === 'slider' ? ['gpx-0', 'row'] : [];
        const same = before && after && JSON.stringify([...new Set([...before.classes, ...extra])].sort()) === JSON.stringify(after.classes) && JSON.stringify(before.data) === JSON.stringify(after.data);
        same ? pass(`posts query: the converted ${name} wrapper has the same classes and settings${extra.length ? ' (plus row gpx-0: no gutter, as before)' : ''}`)
            : fail(`posts query: ${name} wrapper before ${JSON.stringify(before)} after ${JSON.stringify(after)}`);
    }
    const paginated = (html) => /<nav|pagination|page-numbers/.test(html.slice(html.indexOf('id="pq-grid"'), html.indexOf('id="pq-slider"')));
    paginated(oldPage.html) === paginated(newPage.html) ? pass(`posts query: pagination ${paginated(newPage.html) ? 'printed' : 'absent'} in both`) : fail('posts query: pagination differs after the conversion');
}
const cardQuery = await page.evaluate(() => {
    const {createBlock, serialize} = wp.blocks;
    const title = createBlock('phenix/text', {type: 'headline', tagName: 'h5', content: '', metadata: {bindings: {content: {source: 'phenix/data', args: {key: 'title'}}}}});
    return serialize([createBlock('phenix/query', {query: {post_type: ['post'], per_page: '2', pagination: true, orderby: 'date', order: 'DESC'}}, [createBlock('phenix/row', {flexbox: {equals: 'on', cols: '2'}}, [createBlock('phenix/card', {}, [title])])])]);
});
const cardResult = await publish('Posts Query Cards', cardQuery);
if (cardResult.error) fail(`posts query: could not publish the Card query (${cardResult.error})`);
else {
    const shown = [...cardResult.html.matchAll(/<h5[^>]*>([^<]*)<\/h5>/g)].map(match => match[1]);
    JSON.stringify(shown) === JSON.stringify(['PQ Three', 'PQ Two']) ? pass(`posts query: the Card repeats per post (${shown.join(', ')})`) : fail(`posts query: expected PQ Three, PQ Two; got ${shown.join(', ') || 'none'}`);
    /page-numbers|pagination/.test(cardResult.html.slice(cardResult.html.lastIndexOf('</h5>'))) ? pass('posts query: the pagination follows the cards') : fail('posts query: no pagination after the cards');
    const problem = cardResult.html.match(phpProblems);
    problem ? fail(`posts query: PHP problem: ${problem[0]}`) : null;
}

//===> 9. Taxonomies (PB-505) <===//
const termNames = ['TX Alpha', 'TX Beta', 'TX Gamma'];
for (const name of termNames) {
    const created = await api('/wp/v2/categories', { method: 'POST', data: { name } });
    created.error && !/exists/i.test(created.error) ? fail(`taxonomies: could not create a term (${created.error})`) : null;
}
const oldTaxonomies = {
    grid: {query: {taxonomy: 'category', orderby: 'name'}, template_part: 'tx-missing', isFlexbox: true, flexbox: {equals: 'on', cols: '2', 'cols-md': '4', gpx: '20'}, className: 'tx-grid'},
    slider: {query: {taxonomy: 'category'}, template_part: 'tx-missing', isFlexbox: true, flexbox: {slider: true, gpx: '20', cols: '2', 'cols-md': '4'}, slider: {type: 'slide', sync: '.tx-other', 'is-navigation': true}, className: 'tx-slider'},
    plain: {query: {taxonomy: 'category'}, template_part: 'tx-missing'},
};
const txContent = Object.entries(oldTaxonomies).map(([name, attributes]) => `${marker(name)}\n<!-- wp:phenix/taxonomies ${JSON.stringify(attributes)} /-->`).join('\n\n');
const txConverted = await page.evaluate((content) => {
    const blocks = wp.blocks.parse(content);
    const shape = blocks.filter(block => block.name === 'phenix/taxonomies').map(block => [block.name, ...block.innerBlocks.map(inner => [inner.name, ...inner.innerBlocks.map(card => card.name)].join(' > '))].join(' > '));
    const saved = wp.blocks.serialize(blocks);
    const invalid = [];
    const walk = list => list.forEach(block => { if (!block.isValid) invalid.push(block.name); walk(block.innerBlocks); });
    walk(wp.blocks.parse(saved));
    return {content: saved, shape, invalid};
}, txContent);
const txOld = await publish('Taxonomies Before', txContent), txNew = await publish('Taxonomies Converted', txConverted.content);
if (txOld.error || txNew.error) fail(`taxonomies: could not publish (${txOld.error || txNew.error})`);
else {
    [txOld, txNew].forEach(({html}, index) => { const problem = html.match(phpProblems); problem ? fail(`taxonomies: PHP problem (${index ? 'converted' : 'saved before'}): ${problem[0]}`) : null; });
    JSON.stringify(txConverted.shape) === JSON.stringify(['phenix/taxonomies > phenix/row > phenix/card', 'phenix/taxonomies > phenix/row > phenix/card', 'phenix/taxonomies > phenix/card']) && !txConverted.invalid.length
        ? pass('taxonomies: opened in the editor, it becomes Grid Row > Card (Card alone with no grid or slider), and saves valid') : fail(`taxonomies: converted to ${JSON.stringify(txConverted.shape)}, invalid after saving: ${txConverted.invalid.join(', ') || 'none'}`);
    for (const name of ['grid', 'slider']) {
        const before = wrapperOf(txOld.html, name), after = wrapperOf(txNew.html, name);
        const same = before && after && JSON.stringify(before.classes) === JSON.stringify(after.classes) && JSON.stringify(before.data) === JSON.stringify(after.data);
        same ? pass(`taxonomies: the converted ${name} wrapper has the same classes and settings`) : fail(`taxonomies: ${name} wrapper before ${JSON.stringify(before)} after ${JSON.stringify(after)}`);
    }
}
const txCards = await page.evaluate(() => {
    const {createBlock, serialize} = wp.blocks;
    const name = createBlock('phenix/text', {type: 'headline', tagName: 'h6', content: '', metadata: {bindings: {content: {source: 'phenix/data', args: {key: 'name'}}}}});
    return serialize([createBlock('phenix/taxonomies', {query: {taxonomy: 'category', orderby: 'name', number: '3'}}, [createBlock('phenix/row', {flexbox: {equals: 'on', cols: '3'}}, [createBlock('phenix/card', {}, [name])])])]);
});
const txResult = await publish('Taxonomies Cards', txCards);
if (txResult.error) fail(`taxonomies: could not publish the Card block (${txResult.error})`);
else {
    const shown = [...txResult.html.matchAll(/<h6[^>]*>([^<]*)<\/h6>/g)].map(match => match[1]);
    termNames.every(name => shown.includes(name)) ? pass(`taxonomies: the Card repeats per term (${shown.join(', ')})`) : fail(`taxonomies: expected ${termNames.join(', ')}; got ${shown.join(', ') || 'none'}`);
    const problem = txResult.html.match(phpProblems);
    problem ? fail(`taxonomies: PHP problem: ${problem[0]}`) : null;
}

//===> 10. Users Query with a Grid Row <===//
const uqGrid = {query: {number: 5}, isFlexbox: true, flexbox: {equals: 'on', cols: '1', 'cols-md': '3', gpx: '20'}, className: 'uq-grid'};
const uq = await page.evaluate((attributes) => {
    const {createBlock, serialize, parse, getBlockType, getSaveContent} = wp.blocks;
    const type = getBlockType('phenix/users-query');
    const name = createBlock('phenix/text', {type: 'headline', tagName: 'h3', content: '', metadata: {bindings: {content: {source: 'phenix/data', args: {key: 'name'}}}}});
    const card = createBlock('phenix/card', {}, [name]);
    //===> Markup as 2.0.0-alpha.2 saved it before the Grid Row: the wrapper deprecation's save <===//
    const full = {...Object.fromEntries(Object.entries(type.attributes).map(([key, value]) => [key, value.default]).filter(([, value]) => value !== undefined)), ...attributes};
    const wrapperHTML = getSaveContent({...type, save: type.deprecated[0].save}, full, [card]);
    const oldWrapper = `<!-- wp:phenix/users-query ${JSON.stringify(attributes)} -->\n${wrapperHTML}\n<!-- /wp:phenix/users-query -->`;
    const oldDynamic = `<!-- wp:phenix/users-query ${JSON.stringify(attributes)} /-->`;
    const shapes = [oldWrapper, oldDynamic].map(content => {
        const [block] = parse(content);
        const again = parse(serialize([block]));
        const walk = list => list.some(item => !item.isValid || walk(item.innerBlocks));
        return {shape: [block.name, ...block.innerBlocks.map(inner => [inner.name, ...inner.innerBlocks.map(child => child.name)].join(' > '))].join(' > '), invalid: walk(again), content: serialize([block])};
    });
    return {wrapperHTML, oldWrapper, shapes};
}, uqGrid);
const uqOld = await publish('Users Query Before', marker('uq') + '\n' + uq.oldWrapper), uqNew = await publish('Users Query Converted', marker('uq') + '\n' + uq.shapes[0].content);
if (uqOld.error || uqNew.error) fail(`users query: could not publish (${uqOld.error || uqNew.error})`);
else {
    uq.shapes.every(item => item.shape === 'phenix/users-query > phenix/row > phenix/card' && !item.invalid) ? pass('users query: saved with its wrapper or as a PHP block, it opens as Grid Row > Card and saves valid')
        : fail(`users query: converted to ${JSON.stringify(uq.shapes.map(item => [item.shape, item.invalid]))}`);
    const before = wrapperOf(uqOld.html, 'uq'), after = wrapperOf(uqNew.html, 'uq');
    JSON.stringify(before) === JSON.stringify(after) ? pass(`users query: the Grid Row has the same classes as the old wrapper (${before.classes.join(' ')})`) : fail(`users query: wrapper before ${JSON.stringify(before)} after ${JSON.stringify(after)}`);
    /<h3[^>]*>[^<]+<\/h3>/.test(uqNew.html.slice(uqNew.html.indexOf('id="pq-uq"'))) ? pass('users query: the Card inside the Grid Row repeats per user') : fail('users query: no user card inside the Grid Row');
    [uqOld, uqNew].forEach(({html}) => { const problem = html.match(phpProblems); problem ? fail(`users query: PHP problem: ${problem[0]}`) : null; });
}

//===> 14. Page Head as Blocks <===//
const headCategory = await api('/wp/v2/categories', { method: 'POST', data: { name: 'PH Section' } });
const headCategoryId = headCategory.data?.id || (await api('/wp/v2/categories?search=PH%20Section')).data?.[0]?.id;
const head = await page.evaluate(() => {
    const {createBlock, serialize, switchToBlockType, parse} = wp.blocks;
    const pageHead = createBlock('phenix/page-head', {typography: {align: 'tx-align-center', size: 'fs-16'}});
    const [group] = switchToBlockType(pageHead, 'phenix/group') || [];
    const valid = group ? parse(serialize([group])).every(function check(block) { return block.isValid && block.innerBlocks.every(check); }) : false;
    return {
        pageHead: serialize([pageHead]),
        group: group ? serialize([group]) : '',
        valid, inner: group ? group.innerBlocks.map(block => block.name).join(',') : '',
        custom: serialize([createBlock('phenix/breadcrumb', {setting: {separator: '›', hide_home: true}})]),
    };
});
head.inner === 'phenix/text,phenix/breadcrumb' && head.valid ? pass('page head: converts to a Group with a Text and a Breadcrumb that save valid') : fail(`page head: conversion gave "${head.inner}" (valid ${head.valid})`);
const headPost = await api(`/wp/v2/${postsBase}`, { method: 'POST', data: { title: 'Head & Post', status: 'publish', categories: headCategoryId ? [headCategoryId] : [], content: [head.pageHead, head.group, head.custom].join('\n\n') } });
if (headPost.error) fail(`page head: could not publish (${headPost.error})`);
else {
    await page.goto(`${url}/wp-admin/options-permalink.php`); //===> refresh the rewrite rules, then back to the editor for the next checks <===//
    await page.goto(`${url}/wp-admin/post-new.php`, { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.waitForFunction(() => window.wp?.blocks?.getBlockType("phenix/custom-code"), null, { timeout: 120000 });
    const html = await (await visitor.get(headPost.data.link.replace(/^https?:\/\/[^/]+/, ''))).text();
    const problem = html.match(phpProblems);
    if (problem) fail(`page head: PHP ${problem[1] || problem[2]}`);
    const lists = [...html.matchAll(/<ul class="px-breadcrumb[^"]*"[^>]*>([\s\S]*?)<\/ul>/g)].map(match => match[0]);
    const items = list => [...list.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(match => match[1].replace(/<[^>]+>/g, '').trim()).join(' / ');
    const expected = items(lists[0] || '');
    lists.length === 3 && /^Home \/ .+ \/ PH Section \/ Head (&amp;|&#0?38;) Post$/.test(expected) && items(lists[1]) === expected ? pass(`page head: Page Head and the Breadcrumb block print the same items (${expected})`) : fail(`page head: items ${lists.map(items).join(' | ')}`);
    if (headCategoryId) await api(`/wp/v2/categories/${headCategoryId}?force=true`, { method: 'DELETE' }); //===> keep the Taxonomies check's terms first <===//
    lists[2] && items(lists[2]) === expected.replace(/^Home \/ /, '') && lists[2].includes('--divider-icon: &quot;›&quot;') ? pass('page head: a Breadcrumb with a custom separator and no home item') : fail(`page head: custom breadcrumb ${lists[2] || 'missing'}`);
    const titles = (html.match(/<h1 class="(color-inherit|wp-block-phenix-text[^"]*)">\s*Head (&amp;|&#0?38;) Post\s*<\/h1>/g) || []).length;
    titles === 2 ? pass('page head: the Page Title field prints the post title as Page Head did') : fail(`page head: ${titles} of 2 titles are the post title`);
}

//===> 15. Dynamic Menu Custom Items <===//
const menu = await api('/wp/v2/menus', { method: 'POST', data: { name: `PB532 Menu ${Date.now()}` } });
const topItem = menu.data ? await api('/wp/v2/menu-items', { method: 'POST', data: { title: 'PB532 Top', url: 'https://example.com/top', menus: menu.data.id, status: 'publish' } }) : {};
const subItem = topItem.data ? await api('/wp/v2/menu-items', { method: 'POST', data: { title: 'PB532 Sub', url: 'https://example.com/sub', menus: menu.data.id, parent: topItem.data.id, status: 'publish' } }) : {};
if (!subItem.data) fail(`custom items: could not create a menu (${menu.error || topItem.error || subItem.error})`);
else {
    const navId = await page.evaluate((menuId) => {
        const {dispatch} = wp.data;
        const block = wp.blocks.createBlock('phenix/navigation', {menu_type: 'classic', menu_id: String(menuId), direction: 'flexbox'});
        dispatch('core/block-editor').resetBlocks([block]);
        dispatch('core/block-editor').selectBlock(block.clientId);
        dispatch('core/preferences')?.set?.('core/edit-post', 'welcomeGuide', false); //===> a fresh site shows the Welcome Guide, which hides the sidebar from role queries <===//
        dispatch('core/edit-post')?.openGeneralSidebar?.('edit-post/block');
        return block.clientId;
    }, menu.data.id);
    await page.getByRole('button', { name: 'Edit the Items Here' }).click({ timeout: 60000 });
    await page.waitForFunction((id) => wp.data.select('core/block-editor').getBlock(id)?.attributes.menu_type === 'custom', navId, { timeout: 60000 });
    //===> Refresh from Menu: a new menu item comes in <===//
    await api('/wp/v2/menu-items', { method: 'POST', data: { title: 'PB532 Late', url: 'https://example.com/late', menus: menu.data.id, status: 'publish' } });
    await page.getByRole('button', { name: 'Refresh from Menu' }).click({ timeout: 60000 });
    await page.waitForFunction((id) => wp.data.select('core/block-editor').getBlock(id)?.innerBlocks.length === 2, navId, { timeout: 60000 }).then(() => pass('custom items: Refresh from Menu reads the menu again'), () => fail('custom items: Refresh from Menu did not add the new item'));
    const nav = await page.evaluate((id) => {
        const block = wp.data.select('core/block-editor').getBlock(id);
        const content = wp.blocks.serialize([block]);
        const valid = wp.blocks.parse(content).every(function check(item) { return item.isValid && item.innerBlocks.every(check); });
        const tree = block.innerBlocks.map(item => `${item.attributes.label}[${item.innerBlocks.map(child => child.attributes.label).join(',')}]`).join(';');
        wp.data.dispatch('core/block-editor').resetBlocks([]);
        return {content, valid, tree};
    }, navId);
    nav.tree === 'PB532 Top[PB532 Sub];PB532 Late[]' && nav.valid ? pass('custom items: a menu is copied into Menu Item blocks with its dropdown, saving valid') : fail(`custom items: tree "${nav.tree}" (valid ${nav.valid})`);
    const navPage = await publish('Custom Items', nav.content);
    /<ul class="[^"]*flexbox[^"]*"[^>]*><li class="wp-block-phenix-menu-item menu-item-has-children"><a href="https:\/\/example\.com\/top">PB532 Top<\/a><ul class="sub-menu"><li class="wp-block-phenix-menu-item"><a href="https:\/\/example\.com\/sub">PB532 Sub<\/a><\/li><\/ul><\/li><li class="wp-block-phenix-menu-item"><a href="https:\/\/example\.com\/late">PB532 Late<\/a><\/li><\/ul>/.test(withoutDirectives(navPage.html || '').replace(/>\s+</g, '><')) ? pass('custom items: the front end prints li > a and li > ul.sub-menu in the menu list') : fail(`custom items: front end ${withoutDirectives(navPage.html || '').match(/<nav class="px-navigation[\s\S]{0,400}/)?.[0] || navPage.error}`);
    await api(`/wp/v2/menus/${menu.data.id}?force=true`, { method: 'DELETE' });

    //===> Taxonomies: the terms as saved items <===//
    const termsNav = await page.evaluate(() => {
        const block = wp.blocks.createBlock('phenix/navigation', {menu_type: 'taxonomies', menu_id: 'category', items_count: 5});
        wp.data.dispatch('core/block-editor').resetBlocks([block]);
        wp.data.dispatch('core/block-editor').selectBlock(block.clientId);
        return block.clientId;
    });
    await page.getByRole('button', { name: 'Edit the Items Here' }).click({ timeout: 60000 });
    await page.waitForFunction((id) => wp.data.select('core/block-editor').getBlock(id)?.attributes.menu_type === 'custom', termsNav, { timeout: 60000 }).catch(() => {});
    const termsTree = await page.evaluate((id) => { const block = wp.data.select('core/block-editor').getBlock(id); const out = {type: block.attributes.menu_type, source: block.attributes.items_source, labels: block.innerBlocks.map(item => item.attributes.label)}; wp.data.dispatch('core/block-editor').resetBlocks([]); return out; }, termsNav);
    termsTree.type === 'custom' && termsTree.source === 'taxonomies' && termsTree.labels.includes('TX Alpha') ? pass(`custom items: a Taxonomies menu becomes saved items (${termsTree.labels.length} terms)`) : fail(`custom items: taxonomies gave ${JSON.stringify(termsTree)}`);
}

//===> 13. Custom Code and the Core Blocks <===//
const code = await page.evaluate(() => {
    const {createBlock, switchToBlockType, serialize} = wp.blocks;
    const round = (type, core, key) => {
        const original = createBlock('phenix/custom-code', {type, code: type === 'html' ? '<b>PB524</b>' : '[gallery]'});
        const [coreBlock] = switchToBlockType(original, core) || [];
        const [back] = coreBlock ? switchToBlockType(coreBlock, 'phenix/custom-code') || [] : [];
        return !!back && coreBlock.attributes[key] === original.attributes.code && back.attributes.type === type && back.attributes.code === original.attributes.code;
    };
    return {html: round('html', 'core/html', 'content'), shortcode: round('shortcode', 'core/shortcode', 'text'),
        content: serialize([createBlock('phenix/custom-code', {type: 'html', code: '<script>window.dataLayer = window.dataLayer || []; /*PB524-GTAG*/</script>'})])};
});
code.html && code.shortcode ? pass('custom code: HTML and Shortcode go to the core blocks and back unchanged') : fail(`custom code: round trip failed (html ${code.html}, shortcode ${code.shortcode})`);
const codePage = await api('/wp/v2/pages', { method: 'POST', data: { title: 'Custom Code', status: 'publish', content: code.content } });
if (codePage.error) fail(`custom code: could not publish (${codePage.error})`);
else {
    const html = await (await visitor.get(`/?page_id=${codePage.data.id}`)).text();
    /<script>window\.dataLayer = window\.dataLayer \|\| \[\]; \/\*PB524-GTAG\*\/<\/script>/.test(html) ? pass('custom code: an administrator\'s HTML script prints as saved') : fail('custom code: the HTML script did not print');
}
//===> Print In: the head and the footer, once each, not in the content <===//
const placed = await page.evaluate(() => wp.blocks.serialize([
    wp.blocks.createBlock('phenix/custom-code', {type: 'html', print_in: 'head', code: '<meta name="pb524-head" content="1">'}),
    wp.blocks.createBlock('phenix/custom-code', {type: 'javascript', print_in: 'footer', code: 'window.pb524Footer = 1;'}),
    wp.blocks.createBlock('phenix/custom-code', {type: 'html', print_in: 'body', code: '<noscript id="pb524-body"></noscript>'}),
]));
const placedPage = await api('/wp/v2/pages', { method: 'POST', data: { title: 'Custom Code Places', status: 'publish', content: placed } });
if (placedPage.error) fail(`custom code: could not publish (${placedPage.error})`);
else {
    const html = await (await visitor.get(`/?page_id=${placedPage.data.id}`)).text();
    const head = html.split('</head>')[0], body = html.split('</head>')[1] || '';
    const footer = body.slice(body.lastIndexOf('</main>') > 0 ? body.lastIndexOf('</main>') : 0);
    const heads = (html.match(/pb524-head/g) || []).length, feet = (html.match(/pb524Footer/g) || []).length;
    heads === 1 && head.includes('pb524-head') ? pass('custom code: Print In Page Head prints once, in <head>') : fail(`custom code: head code found ${heads} times, in head: ${head.includes('pb524-head')}`);
    const bodyAt = html.indexOf('pb524-body'), bodyStart = bodyAt > html.indexOf('<body') && bodyAt < html.indexOf('wp-skip-link') ? 'pb524-body' : html.slice(bodyAt - 200, bodyAt); //===> after <body> (and the admin bar), before the skip link and the page <===//
    (html.match(/pb524-body/g) || []).length === 1 && bodyStart.includes('pb524-body') ? pass('custom code: Print In Body Open prints once, at the top of <body>') : fail(`custom code: body code ${(html.match(/pb524-body/g) || []).length} times; top of body: ${bodyStart.slice(0, 300)}`);
    feet === 1 && footer.includes('pb524Footer') ? pass('custom code: Print In Page Footer prints once, after the content') : fail(`custom code: footer code found ${feet} times`);
}

//===> 12. Visibility Option <===//
const vis = await page.evaluate(() => {
    const {createBlock, serialize, parse, switchToBlockType} = wp.blocks;
    const text = (content) => createBlock('phenix/text', {content, tagName: 'p'});
    const strip = (html) => html.replace(/<!--.*?-->/g, '').trim();
    const same = ['phenix/group', 'phenix/container', 'phenix/column'].every(name => strip(serialize([createBlock(name, {visibility: 'users-only'})])) === strip(serialize([createBlock(name, {})])));
    const blocks = [
        createBlock('phenix/group', {visibility: 'users-only'}, [text('VIS-USERS-GROUP')]),
        createBlock('phenix/container', {visibility: 'visitors-only'}, [text('VIS-VISITORS-CONTAINER')]),
        createBlock('phenix/row', {}, [createBlock('phenix/column', {visibility: 'users-only'}, [text('VIS-USERS-COLUMN')]), createBlock('phenix/column', {}, [text('VIS-ALL-COLUMN')])]),
    ];
    const logic = createBlock('phenix/logical-block', {logic: {visibility: 'visitors-only'}}, [text('VIS-LOGIC')]);
    const converted = switchToBlockType(logic, 'phenix/group') || [];
    const content = serialize([...blocks, ...converted]);
    const walk = list => list.some(item => !item.isValid || walk(item.innerBlocks));
    return {same, content, invalid: walk(parse(content)), converted: converted[0]?.name === 'phenix/group' && converted[0].attributes.visibility === 'visitors-only' && converted[0].innerBlocks.length === 1};
});
vis.same ? pass('visibility: the option does not change the saved markup') : fail('visibility: a block with the option saves different markup');
!vis.invalid ? pass('visibility: the blocks save valid') : fail('visibility: invalid blocks after save');
vis.converted ? pass('visibility: Logic Content transforms to a Group with the same rule') : fail('visibility: Logic Content did not transform to a Group with its rule');
const visPage = await api('/wp/v2/pages', { method: 'POST', data: { title: 'Visibility', status: 'publish', content: vis.content } });
if (visPage.error) fail(`visibility: could not publish (${visPage.error})`);
else {
    //===> Logged out: the Playground server (--login) keeps one cookie jar that signs in every page request, so the visitor view is
    // the REST response without a nonce (REST then runs as a logged-out user) and its rendered content <===//
    const html = (await (await visitor.get(`/?rest_route=/wp/v2/pages/${visPage.data.id}`)).json())?.content?.rendered || '';
    const shown = ['VIS-VISITORS-CONTAINER', 'VIS-ALL-COLUMN', 'VIS-LOGIC'].every(text => html.includes(text));
    const hidden = ['VIS-USERS-GROUP', 'VIS-USERS-COLUMN'].every(text => !html.includes(text));
    shown && hidden ? pass('visibility: a visitor sees the visitors-only blocks only') : fail(`visibility: visitor view wrong (shown ${shown}, hidden ${hidden})`);
    const admin = await page.evaluate(async (id) => (await fetch(`/?page_id=${id}`)).text(), visPage.data.id);
    admin.includes('VIS-USERS-GROUP') && admin.includes('VIS-USERS-COLUMN') && !admin.includes('VIS-VISITORS-CONTAINER') ? pass('visibility: a logged-in user sees the logged-in blocks only') : fail('visibility: logged-in view wrong');
}

//===> 11. Post Parts as Phenix Blocks <===//
const tagIds = [];
for (const name of ['PP Red', 'PP Blue']) {
    const found = await api(`/wp/v2/tags?search=${encodeURIComponent(name)}`);
    const tag = found.data?.length ? { data: found.data[0] } : await api('/wp/v2/tags', { method: 'POST', data: { name } });
    tag.error ? fail(`post parts: could not create a tag (${tag.error})`) : tagIds.push(tag.data.id);
}
if (!(await api('/wp/v2/tags?search=PP%20Unused')).data?.length) await api('/wp/v2/tags', { method: 'POST', data: { name: 'PP Unused' } });
const parts = await page.evaluate(() => {
    const {createBlock, serialize, parse, switchToBlockType} = wp.blocks;
    const result = {};
    for (const [part, target] of [['post/info', 'phenix/group'], ['post/tags', 'phenix/group'], ['post/thumbnail', 'phenix/media-element']]) {
        const blocks = switchToBlockType(createBlock('phenix/theme-part', {part_name: part}), target) || [];
        const walk = list => list.some(item => !item.isValid || walk(item.innerBlocks));
        const content = serialize(blocks);
        result[part] = {count: blocks.length, invalid: walk(parse(content)), content};
    }
    return result;
});
const partsOk = Object.values(parts).every(part => part.count && !part.invalid);
partsOk ? pass('post parts: post/info, post/tags and post/thumbnail turn into Phenix blocks that save valid') : fail(`post parts: ${JSON.stringify(Object.fromEntries(Object.entries(parts).map(([key, part]) => [key, [part.count, part.invalid]])))}`);
const partPost = await api(`/wp/v2/${postsBase}`, { method: 'POST', data: { title: 'Parts & Post', status: 'publish', tags: tagIds, content: Object.values(parts).map(part => part.content).join('\n\n') } });
if (partPost.error) fail(`post parts: could not publish (${partPost.error})`);
else {
    await page.goto(`${url}/wp-admin/options-permalink.php`); //===> check 5 registers the post type again: refresh the rewrite rules <===//
    const html = await (await visitor.get(partPost.data.link.replace(/^https?:\/\/[^/]+/, ''))).text();
    const problem = html.match(phpProblems);
    problem ? fail(`post parts: PHP problem: ${problem[0]}`) : null;
    html.includes('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(partPost.data.link)) ? pass('post parts: the share buttons link to the post') : fail('post parts: no Facebook share link for the post');
    html.includes('Parts%20%26%20Post') ? pass('post parts: share text is the encoded title') : fail('post parts: the share text is not the encoded title');
    const tagsShown = ['PP Red', 'PP Blue'].every(name => new RegExp(`>${name}<`).test(html)) && !/>PP Unused</.test(html);
    tagsShown ? pass('post parts: Post Tags shows the post\'s own tags only') : fail('post parts: Post Tags did not show exactly the post\'s tags');
    /far fa-user[^>]*>admin</.test(html) || /fa-user[\s\S]{0,200}>admin</.test(html) ? pass('post parts: Post Info shows the author') : fail('post parts: no author in Post Info');
}

//===> 17. Dynamic Menu Dropdowns and Toggle Button (PB-190): the dropdown options become CSS variables the submenus read;
// a responsive menu with the Toggle Button prints a button, shown where the menu is collapsed, that opens it by its ID <===//
{
    await page.goto(`${url}/wp-admin/post-new.php`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.wp?.apiFetch && window.wp?.blocks?.getBlockType?.('phenix/navigation'), null, { timeout: 120000 });
    const markup = await page.evaluate(() => wp.blocks.serialize([wp.blocks.createBlock('phenix/navigation', {
        menu_type: 'custom', direction: 'flexbox', hover: true, responsive: true, collapse: 'lg',
        toggle: {show: true, label: 'Menu', icon: 'far fa-bars'},
        dropdown: {background: 'bg-primary', color: 'color-white', color_hvr: 'color-secondary', width: '240', padding: '20', radius: '8', border: '1', border_color: 'color-secondary', shadow: 'large', height: 'x" onload="alert(1)'},
    }, [wp.blocks.createBlock('phenix/menu-item', {label: 'Shop', url: '/shop', submenu: true}, [wp.blocks.createBlock('phenix/menu-item', {label: 'Bags', url: '/bags'})])])]));
    const result = await publish('PB-190 Dropdowns', markup);
    if (result.error) fail(`menu dropdowns: could not publish (${result.error})`);
    else {
        const nav = (result.html.match(/<nav [^>]*class="px-navigation[^"]*"[^>]*>/) || [''])[0];
        const vars = ['--dropdown-background:var(--wp--preset--color--primary)', '--dropdown-color-hvr:var(--wp--preset--color--secondary)', '--dropdown-width:', '--dropdown-radius:', '--dropdown-border-width:', '--dropdown-shadow:0 12px 32px'];
        vars.every(value => nav.includes(value)) && !nav.includes('alert') && !nav.includes('--dropdown-height') ? pass('menu dropdowns: the options are CSS variables on the menu; a value that is not a number is dropped') : fail(`menu dropdowns: ${nav}`);
        const button = (result.html.match(/<button type="button" class="menu-toggle[^>]*>[\s\S]*?<\/button>/) || [''])[0];
        const target = (nav.match(/data-id="([^"]+)"/) || [])[1];
        button.includes('hidden-lg-up') && nav.includes('hidden-lg-down') && target && button.includes(`data-id="${target}"`) && button.includes('>Menu<') ? pass('menu dropdowns: the Toggle Button shows below Desktop and opens the menu by its ID') : fail(`menu dropdowns: button ${button} / nav ${nav}`);
    }
}

//===> 18. Menus and Popups on the Interactivity API (PB-534, PB-112): directives are added when printed; submenus,
// the mobile menu, the offcanvas panel and popups open and close in a visitor's browser, and the Phenix script leaves them <===//
{
    await page.goto(`${url}/wp-admin/post-new.php`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.wp?.blocks?.getBlockType?.('phenix/popup'), null, { timeout: 120000 });
    const markup = await page.evaluate(() => {
        const {createBlock: block, serialize} = wp.blocks;
        const items = () => [block('phenix/menu-item', {label: 'Shop', url: '/shop', submenu: true}, [block('phenix/menu-item', {label: 'Bags', url: '/bags'})]), block('phenix/menu-item', {label: 'About', url: '/about'})];
        return serialize([
            block('phenix/navigation', {menu_type: 'custom', menu_id: 'pbmenu', direction: 'flexbox', responsive: true, mobile_mode: 'dropdown', toggle: {show: true, label: 'Menu'}}, items()),
            block('phenix/navigation', {menu_type: 'custom', menu_id: 'pbcanvas', direction: 'flexbox', responsive: true, mobile_mode: 'custom', toggle: {show: true, label: 'Panel'}}, items()),
            block('phenix/button', {label: 'Open Popup', url: '#', data_modal: 'pbpop'}),
            block('core/paragraph', {content: '<a href="#pbpop" id="pblink">Link to popup</a>'}),
            block('phenix/popup', {id: 'pbpop'}, [block('core/group', {className: 'modal-content bg-white'}, [block('core/paragraph', {content: 'Popup body <a href="#" class="modal-close" id="pbclose">Close</a>'})])]),
        ]);
    });
    const created = await api('/wp/v2/pages', { method: 'POST', data: { title: 'PB-534 Menus and Popups', content: markup, status: 'publish' } });
    if (created.error) fail(`interactivity: could not publish (${created.error})`);
    else {
        const guest = await browser.newPage({ viewport: { width: 600, height: 900 } });
        const errors = [];
        guest.on('pageerror', error => errors.push(error.message));
        await guest.goto(`${url}/?page_id=${created.data.id}`, { waitUntil: 'load' });
        await guest.waitForTimeout(1500);
        const look = () => guest.evaluate(() => {
            const nav = document.querySelector('nav.px-navigation[data-id="pbmenu"]');
            const li = nav?.querySelector('li.submenu-item');
            const panel = document.querySelector('nav.px-custom-menu[data-id="pbcanvas"]');
            const popup = document.getElementById('pbpop');
            return {
                interactive: !!nav?.hasAttribute('data-wp-interactive') && !!popup?.hasAttribute('data-wp-interactive'),
                navShown: nav ? getComputedStyle(nav).display !== 'none' : false,
                itemOpen: !!li?.classList.contains('px-submenu-active') && getComputedStyle(li.querySelector(':scope > ul')).display !== 'none',
                panelOpen: !!panel?.classList.contains('px-menu-active') && getComputedStyle(panel).display !== 'none',
                popupOpen: !!popup && popup.classList.contains('active') && !popup.classList.contains('hidden') && getComputedStyle(popup).display !== 'none',
                locked: document.body.classList.contains('overflow-hidden'),
                arrow: !!li?.querySelector(':scope > a.submenu-toggle.arrow-icon'),
            };
        });
        let state = await look();
        state.interactive && !state.navShown && !state.popupOpen && state.arrow ? pass('interactivity: menus and the popup have their directives, start closed, and submenu links get the arrow') : fail(`interactivity: start ${JSON.stringify(state)}`);
        await guest.click('button.menu-toggle[data-id="pbmenu"]'); await guest.waitForTimeout(400);
        state = await look();
        state.navShown ? pass('interactivity: the Toggle Button opens the mobile menu') : fail(`interactivity: toggle ${JSON.stringify(state)}`);
        const pageUrl = guest.url();
        await guest.click('nav.px-navigation[data-id="pbmenu"] li.submenu-item > a'); await guest.waitForTimeout(400);
        state = await look();
        const stayed = guest.url() === pageUrl;
        state.itemOpen && stayed ? pass('interactivity: a parent link opens its submenu (no navigation)') : fail(`interactivity: submenu ${JSON.stringify(state)} stayed ${stayed}`);
        await guest.click('nav.px-navigation[data-id="pbmenu"] li.submenu-item > a'); await guest.waitForTimeout(300);
        state = await look();
        !state.itemOpen ? pass('interactivity: clicking it again closes the submenu') : fail('interactivity: the submenu stayed open');
        await guest.click('button.menu-toggle[data-id="pbcanvas"]'); await guest.waitForTimeout(400);
        state = await look();
        state.panelOpen ? pass('interactivity: the offcanvas panel opens from its Toggle Button') : fail(`interactivity: panel ${JSON.stringify(state)}`);
        await guest.mouse.click(590, 450); // the backdrop, outside the panel await guest.waitForTimeout(400);
        state = await look();
        !state.panelOpen ? pass('interactivity: the panel backdrop closes it') : fail('interactivity: the panel stayed open');
        await guest.click('[data-modal="pbpop"]'); await guest.waitForTimeout(700);
        state = await look();
        state.popupOpen && state.locked ? pass('interactivity: a Button with Modal (ID) opens the popup and locks the page scroll') : fail(`interactivity: popup ${JSON.stringify(state)}`);
        await guest.click('#pbclose'); await guest.waitForTimeout(500);
        state = await look();
        !state.popupOpen && !state.locked ? pass('interactivity: .modal-close closes the popup') : fail(`interactivity: close ${JSON.stringify(state)}`);
        await guest.click('#pblink'); await guest.waitForTimeout(600);
        state = await look();
        const opened = state.popupOpen;
        await guest.keyboard.press('Escape'); await guest.waitForTimeout(400);
        state = await look();
        opened && !state.popupOpen ? pass('interactivity: a link to #ID opens it and Escape closes it') : fail(`interactivity: link/escape opened ${opened} ${JSON.stringify(state)}`);
        await guest.click('[data-modal="pbpop"]'); await guest.waitForTimeout(600);
        await guest.mouse.click(300, 8); // the backdrop, above the centred content await guest.waitForTimeout(500);
        state = await look();
        !state.popupOpen ? pass('interactivity: the backdrop closes the popup') : fail('interactivity: the backdrop did not close the popup');
        errors.length ? fail(`interactivity: script errors: ${errors.join(' | ')}`) : pass('interactivity: no script errors');
        await guest.close();
    }
}

//===> 16. Block Migration (PB-111): Design System → Block Migration converts old Posts Query, Taxonomies and Breadcrumb
// blocks with their deprecations, keeps the rest of the content as it was, and the converted page renders the same <===//
{
    const oldQuery = '<!-- wp:phenix/query {"query":{"post_type":["post"],"per_page":"3"},"template_part":"_placeholder","isFlexbox":true,"flexbox":{"equals":"on","cols":"1","cols-md":"3"}} /-->';
    const oldTerms = '<!-- wp:phenix/taxonomies {"query":{"taxonomy":"category"},"isFlexbox":true,"flexbox":{"equals":"on","cols":"2"}} /-->';
    const oldCrumb = '<!-- wp:phenix/breadcrumb {"setting":{"separator":"»"},"style":{"color":"color-primary"}} /-->';
    const keep = '<!-- wp:paragraph -->\n<p>Keep me &amp; my <em>markup</em></p>\n<!-- /wp:paragraph -->';
    const content = [keep, oldQuery, oldTerms, oldCrumb, keep].join('\n\n');
    const created = await api('/wp/v2/pages', { method: 'POST', data: { title: 'PB-111 Migration', content, status: 'publish' } });
    if (created.error) fail(`migration: could not publish (${created.error})`);
    else {
        const before = await (await visitor.get(`/?page_id=${created.data.id}`)).text();
        await page.goto(`${url}/wp-admin/admin.php?page=pds-block-migration`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.wp?.blocks?.getBlockType?.('phenix/query') && document.getElementById('pds-migration-run'), null, { timeout: 60000 });
        const listed = await page.evaluate(() => [...document.querySelectorAll('#pds-migration-list tbody tr')].some(row => row.textContent.includes('PB-111 Migration') && /Posts Query × 1/.test(row.textContent) && /Taxonomies × 1/.test(row.textContent) && /Breadcrumb × 1/.test(row.textContent)));
        listed ? pass('migration: the screen lists the page with its old blocks (dry run)') : fail('migration: the page is not listed with its 3 old blocks');
        await page.click('#pds-migration-run');
        await page.waitForFunction(() => /items left/.test(document.getElementById('pds-migration-summary').textContent), null, { timeout: 900000 });
        const raw = (await api(`/wp/v2/pages/${created.data.id}?context=edit`)).data?.content?.raw || '';
        const left = (raw.match(/<!--\s+wp:phenix\/(query|taxonomies|breadcrumb)(\s+\{(?:(?!-->)[\s\S])*?\})?\s+\/-->/g) || []).length;
        const kept = raw.split(keep).length === 3;
        const converted = /wp:phenix\/query[\s\S]*wp:phenix\/row[\s\S]*wp:phenix\/card/.test(raw) && /wp:phenix\/taxonomies[\s\S]*wp:phenix\/row/.test(raw) && /<nav [^>]*class="[^"]*color-primary[^"]*pds-breadcrumb[^"]*"[^>]*><\/nav>/.test(raw);
        left === 0 && kept && converted ? pass('migration: the old blocks are converted and the rest of the content is kept as it was') : fail(`migration: ${left} old blocks left, content kept ${kept}, converted ${converted}: ${raw.slice(0, 600)}`);
        const blocksValid = await page.evaluate((raw) => { const walk = list => list.every(block => block.isValid && walk(block.innerBlocks)); return walk(wp.blocks.parse(raw)); }, raw);
        blocksValid ? pass('migration: the converted content is valid in the editor') : fail('migration: the converted content has invalid blocks');
        const revisions = await api(`/wp/v2/pages/${created.data.id}/revisions`);
        (revisions.data || []).length >= 1 ? pass('migration: a revision was kept') : fail('migration: no revision');
        const after = await (await visitor.get(`/?page_id=${created.data.id}`)).text();
        const problem = after.match(phpProblems);
        problem ? fail(`migration: PHP problem: ${problem[0]}`) : null;
        const crumb = html => (html.match(/<nav [^>]*pds-breadcrumb[^>]*>[\s\S]*?<\/nav>/) || [''])[0].replace(/\s+/g, ' ');
        const crumbAfter = crumb(after);
        crumbAfter.includes('color-primary') && crumbAfter.includes('--divider-icon: &quot;»&quot;') && (after.match(/pds-breadcrumb/g) || []).length === 1 ? pass('migration: the Breadcrumb renders once, with its saved classes and separator') : fail(`migration: breadcrumb after: ${crumbAfter} / before: ${crumb(before)}`);
        const cols = html => (html.match(/row-cols-md-3/g) || []).length;
        cols(after) >= 1 && cols(before) >= 1 ? pass('migration: the Posts Query grid keeps its columns') : fail(`migration: row-cols-md-3 before ${cols(before)}, after ${cols(after)}`);
        await page.goto(`${url}/wp-admin/post-new.php`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.wp?.apiFetch && window.wp?.blocks?.getBlockType?.('phenix/group'), null, { timeout: 120000 });
    }
}

await visitor.dispose();
await browser.close();
console.log(`\n${failures ? `${failures} failed` : 'all checks passed'}`);
process.exit(failures ? 1 : 0);
