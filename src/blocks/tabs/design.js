/*
 * ===> 01 - Defaults
 * ===> 02 - Panel IDs
 * ===> 03 - Classes
*/

import {__} from '@wordpress/i18n';
import {columnClasses} from './grid';

//===> Defaults of the setting object <===//
export const DEFAULTS = {active: 0, hash: false, color: 'primary', size: 'small', shape: 'radius-md', align: '', grid: false, stacked: false, gap: ''};

//===> Renderer Attributes: only the styling options go through OptionsRenderer <===//
export const styleAttributes = (attributes) => ({...attributes, setting: null, tabs: null});

//===> Panel ID: a valid #id for tabs() (letters, digits, - and _; starts with a letter) <===//
export const panelId = (value) => {
    const id = `${value || ''}`.toLowerCase().trim().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    return !id ? '' : /^[a-z]/.test(id) ? id : `tab-${id}`;
};

//===> Classes of the wrapper, the navigation, its buttons and the panels.
// Grid Layout: the wrapper is a Phenix row and the buttons and the panels are its columns (buttons 3/12 and panels 9/12 from tablets up unless set) <===//
export const tabsClasses = (setting = {}) => {
    const values = {...DEFAULTS, ...setting},
          grid = !!values.grid,
          stacked = !!values.stacked;

    return {
        wrapper : grid ? ['row', values.gap].filter(Boolean).join(' ') : '',
        nav     : ['tabs-navigation custom flexbox', stacked ? 'flow-columns' : '', grid ? columnClasses(values, 'nav', {'': '12', md: '3'}) : '', 'mb-20', stacked ? '' : values.align].filter(Boolean).join(' '),
        button  : ['btn outline', values.size, values.color, values.shape, stacked ? 'mb-10' : 'me-10 mb-10'].filter(Boolean).join(' '),
        panels  : ['tabs-panels', grid ? columnClasses(values, 'panels', {'': '12', md: '9'}) : ''].filter(Boolean).join(' '),
    };
};

//===> Placeholder Content of a new panel: a title and a paragraph to replace <===//
export const panelContent = () => [
    ['phenix/text', {type: 'headline', tagName: 'h3', content: __("Panel title", "pds-blocks")}],
    ['phenix/text', {content: __("Write this panel's content here, or replace it with any blocks: text, images, buttons or a grid.", "pds-blocks")}],
];

