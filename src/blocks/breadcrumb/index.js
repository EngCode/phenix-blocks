/*
 * ===> 01 - Block Data
 * ===> 02 - Register Block
*/

//===> Block Data <===//
import Edit from './edit';
import metadata from './block.json';
import {registerBlockType} from '@wordpress/blocks';

//===> Register Block: dynamic, rendered in PHP by pds_breadcrumb_render (PB-528) <===//
registerBlockType(metadata, {
    icon: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 12l3.5-5h5L8 12l3.5 5h-5zm8 0l3.5-5h5L16 12l3.5 5h-5z" fill="currentColor"/></svg>,

    /**===> @see ./edit.js <===*/
    edit: Edit,

    /**===> Block Output: rendered in PHP <===*/
    save: () => null,
});
