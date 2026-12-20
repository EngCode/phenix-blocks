/*
 * ===> 01 - Modules
 * ===> 02 - Block Output
 * ===> 03 - Register Block
*/

//===> Modules <===//
import Edit from './edit';
import metadata from './block.json';
import {styleAttributes, wrapperClasses} from './design';
import {registerBlockType} from '@wordpress/blocks';
import {convertAccordion} from '../group/components';
import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';


//===> Block Output: .px-accordion, which the Phenix front-end script runs (collapse()) <===//
const save = ({attributes}) => {
    const renderProps = window.PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps.save(), isSave: true});
    const blockProps = renderProps.blockProps;

    //===> Wrapper Classes: hover opens the items (px-accordion-hover); Grid Layout makes it a row <===//
    blockProps.className += ` px-accordion ${wrapperClasses(attributes.setting)} ${renderProps.container.className}`;
    blockProps.className = blockProps.className.replace(/\s+/g, ' ').trim();

    return (<div {...blockProps}>
        <InnerBlocks.Content />
    </div>);
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="3" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="11" rx="1"/><path d="M16 5.5h2M6 13.5h8M6 16.5h10"/></svg>,
    edit : Edit,
    save,
    //===> Convert to Group Blocks: the Accordion variation of Group (owner review, 2026-12-20) <===//
    transforms: {to: [{type: 'block', blocks: ['phenix/group'], transform: (attributes, innerBlocks) => convertAccordion(attributes, innerBlocks)}]},
});
