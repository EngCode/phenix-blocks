/**======> Reference By Comment <======
 * ===> 01 - Default Theme
 * ===> 02 - Landing Page Component
*/

import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import HomePage from './HomePage.vue';
import './style.css';

/*====> Phenix Docs Theme <====*/
export default {
    extends: DefaultTheme,
    //====> Register the Landing Page for docs/index.md <====//
    enhanceApp({ app }) {
        app.component('HomePage', HomePage);
    },
} satisfies Theme;
