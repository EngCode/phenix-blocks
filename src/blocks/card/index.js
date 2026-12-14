/*
 * ===> 01 - Block Data
 * ===> 02 - WordPress Modules
 * ===> 03 - Register Block
*/

//===> Block Data <===//
import Edit from './edit';
import metadata from './block.json';
import '../px-controls/data-binding';

//===> WordPress Modules <===//
import {registerBlockType, createBlock} from '@wordpress/blocks';
import {InnerBlocks} from '@wordpress/block-editor';

//===> A User Template Keeps Its Blocks When Changed to a Card <===//
const cloneBlocks = (blocks = []) => blocks.map(block => createBlock(block.name, block.attributes, cloneBlocks(block.innerBlocks)));

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg fill="none" viewBox="0 0 24 24"><path fill="#000" fillRule="evenodd" d="M5 3a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2H5zm0 2h14v6H5V5zm0 8h14v6H5v-6zm2 2a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd"/></svg>,

    /**===> @see ./edit.js <===*/
    edit : Edit,

    /**===> Block Output: the inner blocks are kept in the content; the server repeats them per item <===*/
    save : () => <InnerBlocks.Content />,

    /**===> From User Template (PB-503) <===*/
    transforms: {
        from: [{type: 'block', blocks: ['phenix/user-template'], transform: (attributes, innerBlocks) => createBlock('phenix/card', {metadata: attributes.metadata}, cloneBlocks(innerBlocks))}],
    },
});
