/*
 * ===> Text Element Save
 * The markup is the same as before 2.0.0-alpha.2 for every block; lists no longer use RichText "multiline"
 * (same output). Older markup is handled by deprecated.js.
*/

//===> Modules <===//
import {RichText, useBlockProps, InnerBlocks} from '@wordpress/block-editor';
import {savedTag} from './utils';

//===> Build a Save Function [getTag: the tag for non-list types; legacyLists: use the old RichText multiline output; renderer: an older OptionsRenderer, see ../pds-deprecations.js;
// part: a block built on the Text (the Accordion Trigger, see ./edit.js)] <===//
export const makeSave = (getTag, legacyLists = false, renderer = undefined, part = undefined) => ({ attributes }) => {
    //===> Get Block Properties <===//
    const OptionsRenderer = window.PhenixBlocks.OptionsRenderer;
    const renderProps = OptionsRenderer({attributes: part?.own ? {...attributes, ...Object.fromEntries(part.own.map(key => [key, null]))} : attributes, blockProps: useBlockProps.save(), isSave: true, legacy: renderer});
    const blockProps = renderProps.blockProps;
    const TagName = getTag(attributes);

    //===> Layout Options <===//
    blockProps.className += `${renderProps.container.className}`;
    if (attributes.type === "list-custom") blockProps.className += " reset-list";
    if (part?.classes) blockProps.className = `${blockProps.className} ${part.classes(attributes)}`.replace(/\s+/g, ' ').trim();

    //===> Render <===//
    const RenderElement = () => {
        //===> Wrapped in Link
        if (attributes.style.isLink && !part) {
            //===> Link Properties <===//
            let linkProps = {};

            //===> Remove Target & Rel <===//
            if(blockProps['target']) {
                blockProps['target'] = null;
                linkProps.target = blockProps['target'];
            } else if(blockProps['rel']) {
                blockProps['rel'] = null;
                linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
            }

            if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");

            //===> Add Links Classes <===//
            blockProps.className += ` display-block color-inherit tx-link-wrapper`;

            //===> Render <===//
            return <a {...linkProps} {...blockProps} href={attributes.style.url || "#none"}>
                <RichText.Content tagName={TagName} value={attributes.content} />
            </a>;
        } else {
            return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
        }
    }

    //===> Lists: the <li> Items are Stored as One HTML String; an Empty List Keeps One Empty Item <===//
    const RenderList = (tag) => legacyLists
        ? <RichText.Content {...blockProps} multiline="li" tagName={tag} value={attributes.content} />
        : <RichText.Content {...blockProps} tagName={tag} value={attributes.content || '<li></li>'} />;

    //===> Render <===//
    return (<>
        {attributes.type === "list" ? RenderList("ul")
        : attributes.type === "list-numbers" ? RenderList("ol")
        : attributes.type === "list-custom" ?
            <ul {...blockProps}>
                <InnerBlocks.Content />
            </ul>
        :
            RenderElement()
        }
    </>);
};

//===> Current Save: Same Tags as Before; the Editor Resets tagName When the Type Changes <===//
export default makeSave(savedTag);
