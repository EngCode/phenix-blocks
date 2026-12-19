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
const post = (name, input) => call(`/wp-abilities/v1/abilities/pds-blocks/${name}/run`, 'POST', { input });
const unique = Date.now().toString(36);

//===> Reading <===//
const list = await call('/wp-abilities/v1/abilities?category=phenix-blocks&per_page=50');
expect('nine abilities listed', list.json?.length === 9, JSON.stringify(list.json));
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
    const run = async (name, input, method = 'POST') => (await context.fetch(`/?rest_route=/wp-abilities/v1/abilities/pds-blocks/${name}/run`, { method, headers: { 'X-WP-Nonce': nonce }, ...(method === 'GET' ? {} : { data: { input } }) })).status();
    await checks(run);
    await context.dispose();
    await call(`/wp/v2/users/${user.json.id}?force=true&reassign=1`, 'DELETE');
};
await asUser('author', async run => {
    expect('an author can read the blocks', await run('list-blocks', null, 'GET') === 200);
    expect('an author cannot create a page', await run('create-content', { title: 'No', patterns: ['pds-blocks/cta-band'] }) === 403);
    expect('an author can create a draft post', await run('create-content', { title: 'Author draft', post_type: 'post', patterns: ['pds-blocks/cta-band'] }) === 200);
    expect('an author cannot add a post type', await run('create-post-type', { name: `a${unique}`, label: 'No' }) === 403);
});
await asUser('subscriber', async run => {
    expect('a subscriber cannot read the blocks', await run('list-blocks', null, 'GET') === 403);
});

await browser.close();
if (failed.length) { console.error(`\n${failed.length} failed:\n${failed.join('\n')}`); process.exit(1); }
console.log('\nAll ability checks passed.');
