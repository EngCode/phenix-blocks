/*
 * ===> 01 - Modules
 * ===> 02 - Block Output
 * ===> 03 - Register Block
*/

//===> Modules <===//
import Edit from './edit';
import metadata from './block.json';
import {registerBlockType} from '@wordpress/blocks';
import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';

//===> Block Output: .tab-panel with the #id its button opens; panels after the first one shown start hidden <===//
const save = ({attributes}) => {
    const blockProps = useBlockProps.save({className: `tab-panel${attributes.isActive ? '' : ' hidden'}`, id: attributes.panelId || undefined});

    return (<div {...blockProps}>
        <InnerBlocks.Content />
    </div>);
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M3 9h18v11H3zM3 9V5h6v4"/></svg>,
    edit : Edit,
    save,
});
