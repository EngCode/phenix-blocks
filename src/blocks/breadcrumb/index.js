/*
 * ===> 01 - Block Data
 * ===> 02 - Register Block
*/

//===> Block Data <===//
import Edit from './edit';
import metadata from './block.json';
import {registerBlockType} from '@wordpress/blocks';
import {useBlockProps} from '@wordpress/block-editor';

//===> Block Output: the <nav> with its styling classes; PHP adds the items inside it (pds_breadcrumb_render) <===//
const save = ({attributes}) => {
    const renderProps = window.PhenixBlocks.OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
    const blockProps = renderProps.blockProps;
    blockProps.className = `${blockProps.className || ''} pds-breadcrumb`.trim();
    return <nav {...blockProps} aria-label="Breadcrumb"></nav>;
};

//===> Register Block: the items are rendered in PHP by pds_breadcrumb_render (PB-528) <===//
registerBlockType(metadata, {
    icon: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 12l3.5-5h5L8 12l3.5 5h-5zm8 0l3.5-5h5L16 12l3.5 5h-5z" fill="currentColor"/></svg>,

    /**===> @see ./edit.js <===*/
    edit: Edit,

    /**===> Block Output <===*/
    save,

    /**===> Deprecations: Breadcrumbs saved before the wrapper was saved (no markup; PHP styled them) <===*/
    deprecated: [{attributes: metadata.attributes, supports: metadata.supports, save: () => null}],
});
