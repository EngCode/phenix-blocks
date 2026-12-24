/**======> Reference By Comment <======
 * ===> 01 - What the Test Site Holds
 * ===> 02 - Add It Once
 * ===> 03 - Pictures of People
 * ===> 04 - What the Admin Screens Show
*/
import fs from 'node:fs';

//====> Posts, categories, pictures and people for the examples and screenshots that list the site's content. Added once to the test site <====//

/*====> What the Test Site Holds <====*/
const posts = [
    ['How we plan a new website', 'Guides', 'blog-1', 'Three questions we ask before any page is drawn, and why the answers save weeks later.', '2026-12-14'],
    ['Five pages every shop needs', 'Tips', 'blog-2', 'A short list to check before you open: who you are, what you sell, and how to reach you.', '2026-12-08'],
    ['Our new studio is open', 'News', 'blog-3', 'Come and see us. The coffee is good and the door is open from Sunday to Thursday.', '2026-12-01'],
];
const people = [
    ['mona', 'Mona Adel', 'Designs the pages and picks the colors.'],
    ['karim', 'Karim Nabil', 'Builds the blocks and keeps the site fast.'],
    ['salma', 'Salma Fouad', 'Writes the words, in Arabic and in English.'],
];

/*====> Add It Once: the Page Must Be an Admin Page with wp.apiFetch <====*/
export const addTestContent = async (page, patternsDir) => {
    const has = await page.evaluate(() => wp.apiFetch({ path: '/wp/v2/posts?slug=doc-post-1&status=publish' }).then(found => found.length > 0));
    if (has) return;
    const pictures = Object.fromEntries(posts.map(([, , picture]) => [picture, fs.readFileSync(new URL(`${picture}.svg`, patternsDir), 'utf8')]));
    await page.evaluate(async ({ posts, people, pictures }) => {
        const send = (path, data) => wp.apiFetch({ path, method: 'POST', data });
        //===> WordPress Takes No SVG: Each Picture Is Uploaded as a PNG <===//
        const upload = async name => {
            const image = new Image();
            image.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(pictures[name])))}`;
            await image.decode();
            const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: Math.round(1200 * (image.height / image.width || .75)) });
            canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
            const body = new FormData();
            body.append('file', await new Promise(done => canvas.toBlob(done, 'image/png')), `${name}.png`);
            return (await wp.apiFetch({ path: '/wp/v2/media', method: 'POST', body })).id;
        };
        for (const post of await wp.apiFetch({ path: '/wp/v2/posts?per_page=50&status=publish' })) await wp.apiFetch({ path: `/wp/v2/posts/${post.id}?force=true`, method: 'DELETE' });
        for (const [index, [title, category, picture, excerpt, date]] of posts.entries()) {
            const term = await send('/wp/v2/categories', { name: category, description: `Articles in ${category}.` });
            await send('/wp/v2/posts', { title, excerpt, slug: `doc-post-${index + 1}`, date: `${date}T09:00:00`, status: 'publish', categories: [term.id], featured_media: await upload(picture), content: `<!-- wp:paragraph --><p>${excerpt}</p><!-- /wp:paragraph -->` });
        }
        for (const [username, name, description] of people) await send('/wp/v2/users', { username, name, description, email: `${username}@example.com`, password: crypto.randomUUID(), roles: ['author'] });
    }, { posts, people, pictures });
};

/*====> Pictures of People: the Test Site's Avatars Are Drawn Ones, Not Gravatar's <====*/
export const drawnAvatars = async (context, patternsDir) => {
    const seen = new Map();
    await context.route(/gravatar\.com\/avatar/, route => {
        const hash = new URL(route.request().url()).pathname;
        if (!seen.has(hash)) seen.set(hash, seen.size % 4 + 1);
        return route.fulfill({ contentType: 'image/svg+xml', body: fs.readFileSync(new URL(`avatar-${seen.get(hash)}.svg`, patternsDir)) });
    });
};

/*====> What the Admin Screens Show: a Studio's Content Types, Fields and Menu, and a Theme with a Header and Footer <====*/
export const addAdminContent = async (page, url) => {
    await page.goto(`${url}/wp-admin/themes.php`, { waitUntil: 'domcontentloaded' });
    const activate = page.locator('.theme[data-slug="twentytwentyfive"] a.activate');
    if (await activate.count()) await page.goto(new URL(await activate.first().getAttribute('href'), page.url()).href, { waitUntil: 'domcontentloaded' });
    await page.goto(`${url}/wp-admin/post-new.php`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.wp?.apiFetch && window.PDS_WP_KEY);
    await page.evaluate(async () => {
        const send = (path, data) => wp.apiFetch({ path, method: 'POST', data });
        const supports = ['title', 'editor', 'thumbnail', 'excerpt', 'page-attributes'];
        await send('/wp/v2/settings', { title: 'My WordPress Website' });
        await send('/pds-blocks/v2/options', {
            //===> Off, as on a Site with a Stable Version <===//
            pds_update_prerelease: '',
            pds_types: [
                { enable: true, name: 'services', singular: 'service', label: 'Services', 'label-singular': 'Service', menu_icon: 'admin-tools', taxonomies: ['service-type'], supports, has_archive: true },
                { enable: true, name: 'projects', singular: 'project', label: 'Projects', 'label-singular': 'Project', menu_icon: 'portfolio', taxonomies: ['industry'], supports, has_archive: true },
                { enable: true, name: 'team', singular: 'member', label: 'Team', 'label-singular': 'Member', menu_icon: 'groups', taxonomies: [], supports, has_archive: false },
            ],
            pds_taxonomies: [
                { enable: true, name: 'service-type', singular: 'service-type', label: 'Service Types', 'label-singular': 'Service Type', post_types: ['services'], hierarchical: true },
                { enable: true, name: 'industry', singular: 'industry', label: 'Industries', 'label-singular': 'Industry', post_types: ['projects'], hierarchical: true },
            ],
            pds_metabox: [
                { enable: true, name: 'project-details', label: 'Project Details', datatype: ['posts'], post_types: ['projects'], position: 'normal', fields: [
                    { name: 'client', label: 'Client', type: 'text', width: 'half', help: 'The name shown on the project page.', placeholder: 'Blue Door Studio' },
                    { name: 'finished', label: 'Finished on', type: 'date', width: 'half' },
                    { name: 'website', label: 'Website', type: 'url' },
                    { name: 'featured', label: 'Show on the home page', type: 'option-switch' },
                ] },
                { enable: true, name: 'member-links', label: 'Member Links', datatype: ['posts'], post_types: ['team'], position: 'side', fields: [{ name: 'email', label: 'Email', type: 'email' }] },
            ],
        });
        for (const old of await wp.apiFetch({ path: '/wp/v2/pages?per_page=100&status=publish,draft' })) if (/^(Example|Sample|Privacy)/.test(old.title.rendered)) await wp.apiFetch({ path: `/wp/v2/pages/${old.id}?force=true`, method: 'DELETE' });
        if (!(await wp.apiFetch({ path: '/wp/v2/pages?slug=about' })).length) for (const title of ['Contact', 'Services', 'About', 'Home']) await send('/wp/v2/pages', { title, status: 'publish' });
        if ((await wp.apiFetch({ path: '/wp/v2/menus' })).length) return;
        const menu = await send('/wp/v2/menus', { name: 'Main Menu', locations: ['main-menu'] });
        const item = (title, menu_order, parent = 0) => send('/wp/v2/menu-items', { title, url: `/${title.toLowerCase().replaceAll(' ', '-')}/`, status: 'publish', menus: menu.id, menu_order, parent });
        await item('Home', 1);
        const services = await item('Services', 2);
        await item('Web Design', 3, services.id);
        await item('Branding', 4, services.id);
        await item('Projects', 5);
        await item('Contact', 6);
    });
};
