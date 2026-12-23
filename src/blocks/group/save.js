//===> WordPress Modules <===//
import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';

//===> Block Output [legacy: the variant of a deprecation, see ../pds-deprecations.js]; part: a block built on the Group (see ./edit.js) <===//
export const groupSave = (part) => ({ attributes }, legacy = {}) => {
    //====> Attributes Renderers <====//
    const OptionsRenderer = window.PhenixBlocks.OptionsRenderer;

    //===> Get Block Properties <===//
    const renderProps = OptionsRenderer({attributes: part?.own ? {...attributes, ...Object.fromEntries(part.own.map(key => [key, null]))} : attributes, blockProps: useBlockProps.save(), isSave: true, legacy: legacy.renderer, isColumn: !!part?.columnSize});
    const blockProps = renderProps.blockProps;
    const TagName = attributes.style.isLink && !part ? "a" : attributes.tagName;

    //===> Layout Options <===//
    blockProps.className += ` ${renderProps.container.className}`;
    if (part?.classes) blockProps.className += ` ${part.classes(attributes)}`;
    if (part?.containerClasses) blockProps.className += ` ${part.containerClasses(attributes)}`;
    if (part?.props) Object.assign(blockProps, part.props(attributes, blockProps));
    if (part) blockProps.className = blockProps.className.replace(/\s+/g, ' ').trim();

    //===> Add Links/Lightbox URL <===//
    if (attributes.style.isLink && !part) {
        blockProps.href = attributes.style.url || "#none";
        if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
    }

    //===> Render <===//
    return (
        <TagName {...blockProps}>
            {part?.content ? null : <InnerBlocks.Content />}
        </TagName>
    );
};
