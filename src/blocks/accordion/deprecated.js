/*
 * The first Accordion block (2.0.0-alpha, never released): the items' design from a setting object (./design.js).
 * It migrates to the dedicated blocks by migrateFixedAccordion() (its items migrate by themselves, see ../accordion-item/index.js).
*/

import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';
import {styleAttributes, wrapperClasses} from './design';
import {migrateFixedAccordion} from './parts';

const fixedAccordion = {
    attributes: {
        htmlAttributes: {type: 'array'},
        metadata: {type: 'object', default: {}},
        setting: {type: 'object', default: {}},
        typography: {type: 'object', default: {}},
        style: {type: 'object', default: {}},
        responsive: {type: 'object', default: {}},
    },
    supports: {html: false, renaming: true, __experimentalMetadata: true},
    save: ({attributes}) => {
        const renderProps = window.PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps.save(), isSave: true});
        const blockProps = renderProps.blockProps;
        blockProps.className += ` px-accordion ${wrapperClasses(attributes.setting)} ${renderProps.container.className}`;
        blockProps.className = blockProps.className.replace(/\s+/g, ' ').trim();
        return (<div {...blockProps}><InnerBlocks.Content /></div>);
    },
    migrate: migrateFixedAccordion,
};

export default [fixedAccordion];
