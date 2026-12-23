/*
 * ===> 01 - Modules
 * ===> 02 - Block Output
 * ===> 03 - Register Block
*/

//===> Modules <===//
import Edit from './edit';
import metadata from './block.json';
import {progressClass, progressData, styleAttributes} from './design';
import {registerBlockType} from '@wordpress/blocks';
import {useBlockProps} from '@wordpress/block-editor';

//===> Block Output: an empty .px-progress; the Phenix script draws the bar or the circle when it scrolls into view <===//
const save = ({attributes}) => {
    const renderProps = window.PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps.save(), isSave: true}),
          blockProps = {...renderProps.blockProps, ...progressData(attributes.setting)};

    blockProps.className = `${blockProps.className} px-progress ${progressClass(attributes)} ${renderProps.container.className}`.replace(/\s+/g, ' ').trim();

    return <div {...blockProps}></div>;
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="2" y="9" width="20" height="6" rx="3"/><path d="M5 12h9" strokeWidth="3" strokeLinecap="round"/></svg>,
    edit : Edit,
    save,
});
