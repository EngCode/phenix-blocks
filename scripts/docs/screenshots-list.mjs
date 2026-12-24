/**======> Reference By Comment <======
 * ===> 01 - Block Screenshots
 * ===> 02 - Admin and Editor Screenshots
*/
import fs from 'node:fs';

/*====> Block Screenshots: docs/public/images/blocks/<name>.webp, Each from the Live Example of Its Page <====*/
const pages = [
    'container', 'grid-row', 'grid-column', 'group', 'text', 'text-list-item', 'button', 'media-element', 'icon-element', 'progress', 'custom-code',
    'tabs', 'tabs-navigation', 'tab-button', 'tabs-panels', 'tab-panel', 'accordion', 'accordion-item', 'accordion-trigger', 'accordion-content', 'popup',
    'timer', 'timer-unit', 'timer-number', 'timer-label', 'logo', 'navigation', 'menu-item', 'languages', 'language-button', 'language-list', 'language-link',
    'page-head', 'breadcrumb', 'query', 'card', 'taxonomies', 'users-query',
];
const names = { 'grid-row': 'row', 'grid-column': 'column' };
export const blockShots = examples => ({
    ...Object.fromEntries(pages.map(page => [page, { example: examples[page], block: names[page] || page }])),
    ...Object.fromEntries(['map', 'map-view', 'map-location'].map(page => [page, { example: examples[page], block: page, scale: 1, wait: 6000 }])),
    ...Object.fromEntries(['query', 'card', 'taxonomies', 'users-query'].map(page => [page, { example: examples[page], block: page, wait: 6000 }])),
    'logical-block': { example: [['logical-block', { logic: { visibility: 'users-only' } }, examples['logical-block'][0][2]]], block: 'logical-block' },
});

/*====> Admin and Editor Screenshots: docs/public/images/<name>.webp <====*/
//===> An Admin Screen, with What to Do on It Before the Picture <===//
const admin = (address, then = async () => {}, more = {}) => ({ ...more, run: async ({ page, url }) => {
    await page.goto(`${url}/wp-admin/${address}`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(1500);
    //===> The Test Site's Address Becomes the One the Docs Use <===//
    await page.evaluate(() => {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) walker.currentNode.data = walker.currentNode.data.replaceAll(location.origin, 'https://your-site.com').replaceAll(location.host, 'your-site.com');
    });
    await then(page);
    await page.evaluate(() => document.activeElement?.blur());
    await page.waitForTimeout(700);
} });
const dataManager = (tab, then) => admin(`admin.php?page=pds-data-collection#${tab}`, async page => {
    await page.locator(`.nav-tab[href="#${tab}"]`).click();
    if (tab !== 'pds-locations') await page.locator('.pds-dm-list:visible > *').first().waitFor({ timeout: 20000 });
    if (then) await then(page);
});
const advanced = (type, key) => page => page.locator(`.${type}_list > li, .${type}_list > div`).filter({ hasText: key }).first().locator('.edit-item').click();

//===> A Page in the Editor with a Section in It <===//
const editing = (options, then = async () => {}) => ({ run: async tools => {
    await tools.blockShot(tools.page, { title: 'Our services', ...options(tools.examples) });
    await then(tools.page);
    await tools.page.waitForTimeout(700);
} });
const headline = () => ({ block: 'text', example: [['container', { size: 'container', style: { support: ['enable-padding'], pdt: 90, pdb: 60, background: { type: 'color', value: 'bg-white' } } }, [
    ['text', { content: 'A headline people remember', type: 'headline', tagName: 'h2', typography: { size: 'fs-36', weight: 'weight-bold' } }],
    ['text', { content: 'And a line under it that says what happens next.' }],
    ['button', { label: 'Start a project', style: { background: { type: 'color', value: 'bg-primary' } } }],
]]] });
const toolbar = icon => page => page.locator(`.block-editor-block-contextual-toolbar .px-toggle.${icon}, .block-editor-block-toolbar .px-toggle.${icon}`).first().click();

//===> The Site Editor <===//
const siteEditor = (address, then = async () => {}) => ({ run: async ({ page, url, closeWindows }) => {
    await page.goto(`${url}/wp-admin/site-editor.php${address}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => window.wp?.data?.dispatch?.('core/preferences'), null, { timeout: 40000 });
    await page.evaluate(() => ['welcomeGuide', 'welcomeGuideStyles', 'welcomeGuidePage', 'welcomeGuideTemplate'].forEach(guide => wp.data.dispatch('core/preferences').set('core/edit-site', guide, false)));
    await closeWindows(page);
    await page.waitForTimeout(6000);
    await then(page);
    await page.frameLocator('iframe').first().locator('.components-spinner').first().waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
} });

export const screens = {
    //===> Getting Started <===//
    'getting-started/permalinks': admin('options-permalink.php', page => page.getByRole('radio', { name: 'Post name' }).check()),
    'getting-started/upload-plugin': admin('plugin-install.php?tab=upload'),
    'getting-started/upload-theme': admin('theme-install.php', async page => { await page.locator('.upload-view-toggle').click(); await page.locator('.theme-browser .theme').first().waitFor({ timeout: 20000 }).catch(() => {}); await page.waitForTimeout(2500); }),
    'getting-started/choose-pattern': { modal: true, run: async ({ page, url }) => {
        await page.goto(`${url}/wp-admin/post-new.php?post_type=page`, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.wp?.data?.select?.('core/editor')?.getCurrentPostId?.(), null, { timeout: 40000 });
        await page.evaluate(() => {
            wp.data.dispatch('core/preferences').set('core/edit-post', 'welcomeGuide', false);
            wp.data.dispatch('core/preferences').set('core', 'enableChoosePatternModal', true);
        });
        await page.locator('.components-modal__frame').waitFor({ timeout: 20000 });
        await page.waitForTimeout(3000);
        await page.locator('.components-modal__frame').getByText('General Pages', { exact: true }).click();
        await page.waitForTimeout(8000);
    } },
    'getting-started/two-columns': editing(() => ({ block: 'column', title: 'About us', example: [['container', { size: 'container', style: { support: ['enable-padding'], pdt: 60, pdb: 60, background: { type: 'color', value: 'bg-white' } } }, [['row', {}, [
        ['column', { size: '12', responsive: { 'size-md': '6' } }, [['text', { content: 'We design', type: 'headline', tagName: 'h2' }], ['button', { label: 'See our work' }]]],
        ['column', { size: '12', responsive: { 'size-md': '6' } }, [['text', { content: 'We build', type: 'headline', tagName: 'h2' }], ['button', { label: 'Talk to us' }]]],
    ]]]]] })),
    //===> Settings <===//
    'settings/design-fonts': admin('admin.php?page=pds-admin'),
    'settings/loading-screen': admin('admin.php?page=pds-admin', page => page.locator('.nav-tab, [role=tab]').filter({ hasText: 'Loading Screen' }).click()),
    'settings/optimization': admin('admin.php?page=pds-optimization'),
    'settings/image-sizes': admin('admin.php?page=pds-optimization', page => page.locator('.nav-tab, [role=tab]').filter({ hasText: 'Image Sizes' }).click()),
    'settings/menus': admin('nav-menus.php'),
    //===> The Site Editor <===//
    'theme/site-editor': siteEditor(''),
    'theme/templates': siteEditor('?p=/template'),
    'theme/patterns': siteEditor('?p=/pattern&postType=wp_template_part'),
    'theme/colors': siteEditor('?p=/styles&section=/colors/palette'),
    //===> The Editor <===//
    'editor/block-editor': { run: async ({ page, openEditor }) => {
        await openEditor(page);
        await page.evaluate(async content => {
            wp.data.dispatch('core/editor').editPost({ title: 'Home' });
            wp.data.dispatch('core/block-editor').resetBlocks(wp.blocks.parse(content));
            await new Promise(resolve => setTimeout(resolve, 1500));
            const find = list => { for (const item of list) { if (item.name === 'phenix/button') return item; const found = find(item.innerBlocks); if (found) return found; } };
            wp.data.dispatch('core/block-editor').selectBlock(find(wp.data.select('core/block-editor').getBlocks()).clientId);
            wp.data.dispatch('core/edit-post')?.openGeneralSidebar?.('edit-post/block');
        }, fs.readFileSync(new URL('../../docs/examples/pattern-hero-split.html', import.meta.url), 'utf8').replaceAll('https://design.phenixthemes.com/phenix/', `${new URL(page.url()).origin}/wp-content/plugins/pds-blocks/assets/`));
        await page.waitForTimeout(3000);
    } },
    'editor/toolbar': editing(headline, toolbar('pxi-styles')),
    'editor/per-screen': editing(headline, async page => {
        const side = page.locator('.interface-complementary-area');
        await side.getByText('Tablet', { exact: true }).first().click();
        await side.getByRole('button', { name: /^Typography/ }).first().click();
        await side.getByText('Tablet', { exact: true }).first().evaluate(tab => tab.scrollIntoView({ block: 'start' }));
    }),
    'editor/blocks-list': editing(headline, async page => {
        await page.getByRole('button', { name: /Block Inserter/ }).first().click();
        await page.getByRole('searchbox').first().fill('phenix');
    }),
    'editor/typography': editing(headline, toolbar('pxi-typography')),
    'editor/text-colors': editing(headline, async page => {
        await toolbar('pxi-styles')(page);
        await page.locator('.block-editor-block-contextual-toolbar .options-toggle, .block-editor-block-toolbar .options-toggle').first().click();
    }),
    //===> Data Manager <===//
    'data-manager/post-types': dataManager('pds-types'),
    'data-manager/post-type-form': dataManager('pds-types', advanced('pds_types', 'Projects')),
    'data-manager/taxonomies': dataManager('pds-taxonomy'),
    'data-manager/taxonomy-form': dataManager('pds-taxonomy', advanced('pds_taxonomies', 'Industries')),
    'data-manager/custom-fields': dataManager('pds-metabox'),
    'data-manager/field-builder': dataManager('pds-metabox', async page => { await advanced('pds_metabox', 'Project Details')(page); await page.waitForTimeout(800); }),
    'data-manager/menu-locations': dataManager('pds-locations'),
};
