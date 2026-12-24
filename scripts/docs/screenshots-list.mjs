/**======> Reference By Comment <======
 * ===> 01 - Block Screenshots
 * ===> 02 - Admin and Editor Screenshots
*/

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
export const screens = {};
