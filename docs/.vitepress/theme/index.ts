/**======> Reference By Comment <======
 * ===> 01 - Default Theme
 * ===> 02 - Components for the Markdown Pages
*/

import { h } from 'vue';
import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import BlockFamily from './BlockFamily.vue';
import DocTrail from './DocTrail.vue';
import HomePage from './HomePage.vue';
import LiveExample from './LiveExample.vue';
import './style.css';

/*====> Phenix Docs Theme <====*/
export default {
    extends: DefaultTheme,
    //====> The Path to the Page above Its Title <====//
    Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(DocTrail) }),
    //====> The Landing Page (docs/index.md), Live Examples and the Block Family Tree <====//
    enhanceApp({ app }) {
        app.component('HomePage', HomePage);
        app.component('LiveExample', LiveExample);
        app.component('BlockFamily', BlockFamily);
    },
} satisfies Theme;
