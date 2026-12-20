/*
 * ===> 01 - Item Designs
 * ===> 02 - Defaults and Placeholder Content
 * ===> 03 - Item Classes
*/

import {__} from '@wordpress/i18n';
import {SCREENS, columnClasses} from '../tabs/grid';

//===> Item Designs: the classes of an item, its trigger and its content (Phenix utilities only) <===//
export const DESIGNS = {
    boxed : {item: 'mb-15 radius-md border-1 border-solid border-alpha-10 bg-white overflow-hidden', button: 'pdx-20 pdy-15', content: 'pdx-20 pdb-20'},
    lined : {item: 'border-bottom-1 border-solid border-alpha-10', button: 'pdy-15', content: 'pdb-20'},
    plain : {item: 'mb-10', button: 'pdy-10', content: 'pdb-15'},
};

//===> Defaults: the Accordion's setting values the items copy (hover and gap stay on the Accordion).
// Grid Layout: the Accordion is a Phenix row and each item sits in a column (item, item-sm … item-xl) <===//
export const DEFAULTS = {design: 'boxed', icon: 'fas fa-plus', tagName: 'h3', size: 'fs-16', weight: 'weight-medium'};
export const DESIGN_KEYS = [...Object.keys(DEFAULTS), 'grid', ...SCREENS.map(screen => screen ? `item-${screen}` : 'item')];
export const TAGS = ['h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div'];

//===> Placeholder Content of a new item <===//
export const itemContent = () => [['phenix/text', {content: __("Write the answer here, or replace it with any blocks.", "pds-blocks")}]];

//===> Renderer Attributes: only the styling options go through OptionsRenderer (setting holds the items' design) <===//
export const styleAttributes = (attributes) => ({...attributes, setting: null});

//===> Wrapper Classes <===//
export const wrapperClasses = (setting = {}) => [setting.hover ? 'px-accordion-hover' : '', setting.grid ? 'row' : '', setting.grid ? setting.gap : ''].filter(Boolean).join(' ');

//===> Item Classes: from the design an item copied from its Accordion <===//
export const itemClasses = (design = {}) => {
    const values = {...DEFAULTS, ...(Array.isArray(design) ? {} : design)},
          preset = DESIGNS[values.design] || DESIGNS.boxed;

    return {
        tagName : TAGS.includes(values.tagName) ? values.tagName : 'h3',
        column  : values.grid ? columnClasses(values, 'item', {'': '12'}) : '',
        item    : preset.item,
        //===> The icon is the trigger's ::before; flow-reverse puts it at the end. collapse() swaps plus/minus and down/up <===//
        button  : ['mg-0 flexbox flow-reverse flow-nowrap align-between align-center-y', preset.button, values.size, values.weight, values.icon].filter(Boolean).join(' '),
        content : preset.content,
    };
};
