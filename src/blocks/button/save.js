//===> Modules <===//
import {useBlockProps} from '@wordpress/block-editor';
import {statesStyle} from '../px-controls/sets/states';

//===> Block Output [legacy: the variant of a deprecation, see ../pds-deprecations.js] <===//
export const save = ({ attributes }, legacy = {}) => {
    //====> Attributes Renderers <====//
    const OptionsRenderer = window.PhenixBlocks.OptionsRenderer;

    //===> Render Block Properties <===//
    const renderProps = OptionsRenderer({
        hasColors: true,
        attributes: {...attributes, states: null},
        blockProps: useBlockProps.save(),
        isSave: true,
        legacy: legacy.renderer
    });

    //===> Get Block Properties <===//
    const blockProps = renderProps.blockProps;
    const TagName = attributes.isLink ? "a" : "button";

    //===> Add Layout Options <===//
    blockProps.className += ` ${renderProps.container.className}`;
    //===> Hover & Active Colors: CSS variables the Phenix button reads <===//
    const states = statesStyle(attributes.states);
    if (Object.keys(states).length) blockProps.style = {...(blockProps.style || {}), ...states};
    //===> Add Button Title <===//
    attributes.type.includes("square") ? blockProps.title = attributes.label : null;
    //===> Add Links/Lightbox URL <===//
    if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";

    //===> Render <===//
    return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
};
