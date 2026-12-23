/*
 * ===> 01 - Modules
 * ===> 02 - Register Block
 * ===> 03 - Block Save Mode [Output]
*/

//===> Modules <===//
import Edit from './edit';
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import '../px-controls/data-binding';
import {legacyDeprecations, releaseDeprecations} from '../pds-deprecations';
import {mediaElement as releasedSaves} from '../legacy-saves';
import {registerBlockType} from '@wordpress/blocks';
import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';


//===> Block Output [legacy: the variant of a deprecation, see ../pds-deprecations.js] <===//
//===> savedSrc: the placeholder address saved before 1.9.1, only for a deprecation; without a source the server adds the bundled placeholder <===//
const save = ({ attributes, savedSrc }, legacy = {}) => {
    //====> Attributes Renderers <====//
    const OptionsRenderer = window.PhenixBlocks.OptionsRenderer;

    //===> Get Block Properties <===//
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true, legacy: legacy.renderer});
    const blockProps = renderProps.blockProps;
    const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';

    //===> Links and Lightbox URL <===//
    if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";

    //===> Layout Options <===//
    blockProps.className += ` ${renderProps.container.className}`;

    //===> Default Options <===//
    if(!attributes.setting.type) blockProps['data-type'] = "image";
    if(!attributes.setting.src && savedSrc) {
        blockProps['data-src'] = savedSrc;
        blockProps.style.backgroundImage = savedSrc;
    }
    if(!attributes.setting.size) blockProps.className += " ratio-none";

    //===> Image alt from the File Name (older versions saved no alt: legacy.noAlt) <===//
    let filename = "";
    if (attributes.setting.src) {
        filename = new URL(attributes.setting.src);
        filename = filename.pathname
        filename = filename.substring(filename.lastIndexOf('/') + 1);
    }

    //===> Render <===//
    return (<TagName {...blockProps}>
        {/*===> Image Type <===*/}
        {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || savedSrc} className="px-media-img" alt={legacy.noAlt ? undefined : decodeURIComponent(filename)} /> : null}
        {/*===> Inner Content <===*/}
        {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
    </TagName>);
};

//===> Where Older Markup Holds the Placeholder Address <===//
const SAVED_SOURCE = {selector: '[data-src]', attribute: 'data-src'};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg fill="none" viewBox="0 0 32 32"><path fill="#1E1E1E" d="M28.4 0H3.6C1.6 0 0 1.6 0 3.6v24.933C0 30.4 1.6 32 3.6 32h24.933c2 0 3.6-1.6 3.6-3.6V3.6C32 1.6 30.4 0 28.4 0zm.933 28.4c0 .533-.4.933-.933.933H3.6a.911.911 0 01-.933-.933V12.133l8.4-9.466h17.466c.4 0 .8.4.8.933v24.8zM12.4 21.333L21.333 16 12.4 10.667v10.666z"/></svg>,
    
    /**===> @see ./edit.js <===*/
    edit : Edit,

    /**===> Block Output <===*/
    save,

    /**===> Older Saved Markup: @see ../pds-deprecations.js <===*/
    deprecated: [...legacyDeprecations(metadata, save, [{noAlt: true}, {renderer: '1.3.0', noAlt: true}, {renderer: '1.3.0'}], SAVED_SOURCE), ...releaseDeprecations(metadata, releasedSaves, SAVED_SOURCE)],
});