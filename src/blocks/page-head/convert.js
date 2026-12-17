/*
 * ===> Page Head as Phenix Blocks (PB-529)
 * A Group (class pds-page-head, so theme styles still apply) with a Text h1 bound to the Page Title field and a
 * Breadcrumb block, following the Page Head's mode. Offered as a transform and a sidebar button; never applied by itself.
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {createBlock} from '@wordpress/blocks';

//===> The Blocks for a Page Head's Attributes <===//
export default function pageHeadBlocks(attributes = {}) {
    const mode = attributes.mode || 'title-breadcrumb';
    const typography = {...(attributes.typography || {})};
    const style = {...(attributes.style || {})};
    const align = Object.fromEntries(Object.entries(typography).filter(([name]) => name.startsWith('align')));
    const inner = [];

    //===> The Page Title <===//
    if (mode.includes('title')) inner.push(createBlock('phenix/text', {
        type: 'headline', tagName: 'h1', content: '', typography: {color: 'color-inherit'},
        metadata: {name: __('Page Title', 'pds-blocks'), bindings: {content: {source: 'phenix/data', args: {key: 'page_title'}}}},
    }));

    //===> The Breadcrumb: the alignment of the Page Head <===//
    if (mode.includes('breadcrumb')) inner.push(createBlock('phenix/breadcrumb', {typography: align}));

    return createBlock('phenix/group', {
        typography, style, className: ['pds-page-head', attributes.className].filter(Boolean).join(' '),
        metadata: {name: __('Page Head', 'pds-blocks')},
    }, inner);
}
