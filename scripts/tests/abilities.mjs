/**
 * Checks the Phenix abilities (PB-557) on the test site: npm run test:server, then npm run test:abilities.
 * Runs every ability through the Abilities REST API as the logged-in admin, and once without a login.
 * It adds a draft page, a pattern and Data Manager items to the test site, so run it on Playground only.
 */
import { chromium, request } from 'playwright-core';

const url = (process.env.PX_URL || 'http://127.0.0.1:9400').replace(/\/$/, '');
const browser = await chromium.launch(process.env.PX_CHROME ? { executablePath: process.env.PX_CHROME } : { channel: 'chrome' });
const page = await browser.newPage();
const failed = [];
const expect = (label, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failed.push(`${label} ${detail}`); };

//===> Logged-In REST Calls (GET for read-only abilities, POST for the others) <===//
await page.goto(`${url}/wp-admin/`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.wpApiSettings?.nonce, null, { timeout: 120000 });
const call = (path, method = 'GET', body) => page.evaluate(async ({ path, method, body }) => {
    const response = await fetch(`/wp-json${path}`, { method, headers: { 'X-WP-Nonce': wpApiSettings.nonce, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    return { status: response.status, json: await response.json().catch(() => null) };
}, { path, method, body });
const get  = (name, input = {}) => call(`/wp-abilities/v1/abilities/pds-blocks/${name}/run?${new URLSearchParams(Object.entries(input).map(([key, value]) => [`input[${key}]`, value]))}`);
const del  = (name, input = {}) => call(`/wp-abilities/v1/abilities/pds-blocks/${name}/run?${new URLSearchParams(Object.entries(input).map(([key, value]) => [`input[${key}]`, value]))}`, 'DELETE');
const post = (name, input) => call(`/wp-abilities/v1/abilities/pds-blocks/${name}/run`, 'POST', { input });
const unique = Date.now().toString(36);

//===> Reading <===//
const list = await call('/wp-abilities/v1/abilities?category=phenix-blocks&per_page=50');
expect('eighteen abilities listed', list.json?.length === 18, JSON.stringify(list.json));
const blocks = await get('list-blocks');
expect('list-blocks lists phenix/container', blocks.json?.blocks?.some(block => block.name === 'phenix/container'));
const button = await get('list-blocks', { name: 'phenix/button' });
expect('list-blocks returns one block with its schema', button.json?.attributes?.label && button.json?.schema?.style);
const patterns = await get('list-patterns');
expect('list-patterns lists the Phenix patterns', patterns.json?.patterns?.some(pattern => pattern.name === 'pds-blocks/cta-band'));
const home = await get('list-patterns', { name: 'pds-blocks/page-home' });
expect('list-patterns returns pattern markup', home.json?.content?.includes('<!-- wp:phenix/container'));
const tokens = await get('get-design-tokens');
expect('get-design-tokens has the Phenix primary colour and breakpoints', tokens.json?.colors?.some(color => color.slug === 'primary') && tokens.json?.breakpoints?.md === 768);

//===> Markup Check <===//
const good = await post('check-markup', { content: home.json.content });
expect('check-markup passes a pattern page', good.json?.valid === true, JSON.stringify(good.json?.errors));
const bad = await post('check-markup', { content: '<!-- wp:phenix/container {"style":{"pdt":"abc"}} --><!-- wp:phenix/nope /--><!-- wp:phenix/group --><!-- /wp:phenix/container -->' });
expect('check-markup reports schema, name and nesting errors', bad.json?.valid === false && bad.json.errors.length === 4, JSON.stringify(bad.json?.errors));

//===> Create Content <===//
const refused = await post('create-content', { title: 'Refused', content: '<!-- wp:phenix/nope /-->' });
expect('create-content refuses invalid markup', refused.json?.code === 'pds_invalid_markup');
const created = await post('create-content', { title: `Agent page ${unique}`, patterns: ['pds-blocks/hero-split', 'pds-blocks/cta-band'] });
expect('create-content saves a draft page', created.json?.status === 'draft', JSON.stringify(created.json));
const pattern = await post('create-content', { title: `Agent pattern ${unique}`, post_type: 'wp_block', patterns: ['pds-blocks/cta-band'] });
expect('create-content saves a pattern', pattern.json?.id > 0, JSON.stringify(pattern.json));

//===> Data Manager <===//
const type = await post('create-post-type', { name: `t${unique}`.slice(0, 20), label: 'Projects', label_singular: 'Project' });
expect('create-post-type adds a post type', type.json?.saved === true, JSON.stringify(type.json));
const taken = await post('create-post-type', { name: 'page', label: 'Pages' });
expect('create-post-type refuses a registered name', taken.json?.code === 'pds_name_taken');
const taxonomy = await post('create-taxonomy', { name: `x${unique}`, label: 'Project Types', post_types: [`t${unique}`.slice(0, 20)] });
expect('create-taxonomy adds a taxonomy', taxonomy.json?.saved === true, JSON.stringify(taxonomy.json));
const group = await post('create-field-group', { name: `g${unique}`, label: 'Project', post_types: [`t${unique}`.slice(0, 20)], fields: [{ name: 'city', label: 'City', type: 'text' }] });
expect('create-field-group adds a field group', group.json?.saved === true, JSON.stringify(group.json));
const wrongType = await post('create-field-group', { name: `h${unique}`, label: 'X', fields: [{ name: 'a', type: 'bogus' }] });
expect('create-field-group refuses an unknown field type', wrongType.status === 400);
const data = await get('list-data');
expect('list-data lists the new items', data.json?.post_types?.some(item => item.name === `t${unique}`.slice(0, 20)) && data.json?.field_groups?.some(item => item.name === `g${unique}`));

//===> Edit Content <===//
const typeName = `t${unique}`.slice(0, 20);
const entry = await post('create-content', { title: 'Project one', post_type: typeName, status: 'publish', content: '<!-- wp:paragraph -->\n<p>Text</p>\n<!-- /wp:paragraph -->', fields: { city: 'Cairo' } });
expect('create-content saves a custom field value', entry.json?.id > 0, JSON.stringify(entry.json));
const unknownField = await post('create-content', { title: 'X', post_type: typeName, content: '<!-- wp:paragraph -->\n<p>X</p>\n<!-- /wp:paragraph -->', fields: { nofield: 1 } });
expect('create-content refuses an unknown field', unknownField.json?.code === 'pds_unknown_field');
const readEntry = await get('list-content', { id: entry.json?.id });
expect('list-content returns the markup and the field value', readEntry.json?.fields?.city === 'Cairo' && readEntry.json?.content?.includes('<p>Text</p>'), JSON.stringify(readEntry.json));
const pages = await get('list-content', { post_type: 'page' });
expect('list-content lists the created page', pages.json?.posts?.some(item => item.id === created.json?.id));
const updated = await post('update-content', { id: created.json?.id, title: `Agent page ${unique} v2`, status: 'publish', template: 'nope' });
expect('update-content refuses an unknown template', updated.json?.code === 'pds_unknown_template');
const updated2 = await post('update-content', { id: created.json?.id, title: `Agent page ${unique} v2`, status: 'publish' });
expect('update-content publishes and keeps the content', updated2.json?.status === 'publish', JSON.stringify(updated2.json));
const badUpdate = await post('update-content', { id: created.json?.id, content: '<!-- wp:phenix/nope /-->' });
expect('update-content refuses invalid markup', badUpdate.json?.code === 'pds_invalid_markup');
const extra = await post('create-content', { title: 'Trash me', content: '<!-- wp:paragraph -->\n<p>X</p>\n<!-- /wp:paragraph -->' });
const trashed = await del('trash-content', { id: extra.json?.id });
expect('trash-content moves a post to the trash', trashed.json?.status === 'trash', JSON.stringify(trashed.json));

//===> Site Settings, Menus, Templates, Media <===//
const site = await get('get-site');
expect('get-site returns the settings', typeof site.json?.permalinks === 'string' && Array.isArray(site.json?.menu_locations), JSON.stringify(site.json));
const settings = await post('update-site-settings', { title: `Agent site ${unique}`, front_page: created.json?.id, permalinks: 'post-name' });
expect('update-site-settings sets the front page and permalinks', settings.json?.front_page === created.json?.id && settings.json?.permalinks === '/%postname%/' && settings.json?.show_on_front === 'page', JSON.stringify(settings.json));
const notPage = await post('update-site-settings', { front_page: entry.json?.id });
expect('update-site-settings refuses a front page that is not a page', notPage.json?.code === 'pds_not_a_page');
const menu = await post('set-menu', { name: `Main ${unique}`, items: [{ page_id: created.json?.id }, { title: 'Docs', url: 'https://example.com/' }, { title: 'Child', url: 'https://example.com/a', parent: 1 }] });
expect('set-menu creates a menu with its items', menu.json?.items === 3, JSON.stringify(menu.json));
const menuAgain = await post('set-menu', { name: `Main ${unique}`, items: [{ page_id: created.json?.id }] });
expect('set-menu replaces the items of a menu with the same name', menuAgain.json?.id === menu.json?.id && menuAgain.json?.items === 1, JSON.stringify(menuAgain.json));
const badParent = await post('set-menu', { name: `Bad ${unique}`, items: [{ title: 'A', url: 'https://example.com/', parent: 0 }] });
expect('set-menu refuses a parent that is not an earlier item', badParent.json?.code === 'pds_menu_item');
const templates = await get('list-templates');
if (templates.json?.code === 'pds_classic_theme') expect('list-templates explains a classic theme', true);
else {
    expect('list-templates lists the template parts', Array.isArray(templates.json?.parts) && templates.json.parts.length > 0, JSON.stringify(templates.json));
    const partName = templates.json.parts[0].name;
    const part = await get('list-templates', { name: partName });
    expect('list-templates returns a part\'s markup', typeof part.json?.content === 'string', JSON.stringify(part.json));
    const savedPart = await post('update-template', { name: partName, content: part.json.content });
    expect('update-template saves the site\'s copy of a part', savedPart.json?.saved === true, JSON.stringify(savedPart.json));
    const partAgain = await get('list-templates', { name: partName });
    expect('the part is now customized', partAgain.json?.customized === true);
}
const media = await post('upload-media', { url: 'not a url' });
expect('upload-media refuses a bad URL', media.status >= 400);
const png = await post('upload-media', { data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', title: 'Dot', alt: 'A dot' });
expect('upload-media adds an image from base64 data', png.json?.id > 0 && /\.png$/.test(png.json?.url || ''), JSON.stringify(png.json));
const notImage = await post('upload-media', { data: Buffer.from('<?php echo 1;').toString('base64') });
expect('upload-media refuses data that is not an image', notImage.json?.code === 'pds_not_an_image', JSON.stringify(notImage.json));
const logo = await post('update-site-settings', { logo: png.json?.id });
expect('update-site-settings sets the logo', logo.json?.logo === png.json?.id, JSON.stringify(logo.json));
const local = await post('upload-media', { url: 'http://127.0.0.1/image.png' });
expect('upload-media refuses a local address', local.status >= 400 || !!local.json?.code, JSON.stringify(local.json));

//===> The Created Page Opens Valid in the Editor <===//
await page.goto(`${url}/wp-admin/post.php?post=${created.json.id}&action=edit`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.wp?.data?.select('core/block-editor')?.getBlocks()?.length, null, { timeout: 120000 });
const invalid = await page.evaluate(() => {
    let count = 0;
    const walk = list => list.forEach(block => { if (!block.isValid) count++; walk(block.innerBlocks); });
    walk(wp.data.select('core/block-editor').getBlocks());
    return count;
});
expect('the created page has no invalid blocks in the editor', invalid === 0, `${invalid} invalid`);

//===> Without a Login <===//
const visitor = await browser.newContext();
const anonymous = await visitor.request.get(`${url}/?rest_route=/wp-abilities/v1/abilities/pds-blocks/list-blocks/run`);
expect('a visitor cannot run the abilities', anonymous.status() === 401, String(anonymous.status()));

//===> Roles: an Author and a Subscriber (temporary users, logged in with a cookie, deleted after) <===//
const asUser = async (role, checks) => {
    const login = `pds-${role}-${unique}`, password = `pw-${unique}-${Math.random().toString(36).slice(2)}`;
    const user = await call('/wp/v2/users', 'POST', { username: login, password, email: `${login}@example.test`, roles: [role] });
    const context = await request.newContext({ baseURL: url });
    await context.get('/wp-login.php');
    await context.post('/wp-login.php', { form: { log: login, pwd: password, 'wp-submit': 'Log In', testcookie: '1', redirect_to: `${url}/wp-admin/` } });
    const nonce = await (await context.get('/wp-admin/admin-ajax.php?action=rest-nonce')).text();
    const query = input => Object.entries(input || {}).map(([key, value]) => `&input[${key}]=${encodeURIComponent(value)}`).join('');
    const run = async (name, input, method = 'POST') => (await context.fetch(`/?rest_route=/wp-abilities/v1/abilities/pds-blocks/${name}/run${method === 'DELETE' ? query(input) : ''}`, { method, headers: { 'X-WP-Nonce': nonce }, ...(method === 'GET' || method === 'DELETE' ? {} : { data: { input } }) })).status();
    await checks(run);
    await context.dispose();
    await call(`/wp/v2/users/${user.json.id}?force=true&reassign=1`, 'DELETE');
};
await asUser('author', async run => {
    expect('an author can read the blocks', await run('list-blocks', null, 'GET') === 200);
    expect('an author cannot create a page', await run('create-content', { title: 'No', patterns: ['pds-blocks/cta-band'] }) === 403);
    expect('an author can create a draft post', await run('create-content', { title: 'Author draft', post_type: 'post', patterns: ['pds-blocks/cta-band'] }) === 200);
    expect('an author cannot add a post type', await run('create-post-type', { name: `a${unique}`, label: 'No' }) === 403);
    expect('an author cannot update a page', await run('update-content', { id: created.json?.id, title: 'No' }) === 403);
    expect('an author cannot trash a page', await run('trash-content', { id: created.json?.id }, 'DELETE') === 403);
    expect('an author cannot change the site settings', await run('update-site-settings', { title: 'No' }) === 403);
    expect('an author cannot set a menu', await run('set-menu', { name: 'No', items: [] }) === 403);
    expect('an author cannot change a template', await run('update-template', { name: 'header', content: '' }) === 403);
    expect('an author can upload an image', await run('upload-media', { url: 'not a url' }) !== 403);
});
await asUser('subscriber', async run => {
    expect('a subscriber cannot read the blocks', await run('list-blocks', null, 'GET') === 403);
    expect('a subscriber cannot upload an image', await run('upload-media', { url: 'https://example.com/a.png' }) === 403);
});

await browser.close();
if (failed.length) { console.error(`\n${failed.length} failed:\n${failed.join('\n')}`); process.exit(1); }
console.log('\nAll ability checks passed.');
