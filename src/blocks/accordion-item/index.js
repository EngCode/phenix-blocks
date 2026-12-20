/*
 * ===> 01 - Modules
 * ===> 02 - Block Output
 * ===> 03 - Register Block
*/

//===> Modules <===//
import Edit from './edit';
import metadata from './block.json';
import {itemClasses} from '../accordion/design';
import {registerBlockType} from '@wordpress/blocks';
import {InnerBlocks, RichText, useBlockProps} from '@wordpress/block-editor';

//===> Block Output: .accordion-item > .accordion-btn + .accordion-content (the markup collapse() reads); an open item has px-collapse-active on both, so opening another closes it <===//
const save = ({attributes}) => {
    const classes = itemClasses(attributes.design),
          TagName = classes.tagName,
          blockProps = useBlockProps.save({className: classes.column || `accordion-item ${classes.item}`});

    const item = (<>
        <TagName className={`accordion-btn ${classes.button}${attributes.open ? ' px-collapse-active' : ''}`} style={{cursor: 'pointer'}}>
            <RichText.Content tagName="span" value={attributes.title} />
        </TagName>
        <div className={`accordion-content ${classes.content}${attributes.open ? ' px-collapse-active' : ' hidden'}`}>
            <InnerBlocks.Content />
        </div>
    </>);

    //===> Grid Layout: the block is the column, the item is inside it <===//
    return classes.column ? <div {...blockProps}><div className={`accordion-item ${classes.item}`}>{item}</div></div> : <div {...blockProps}>{item}</div>;
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18M6 7.5h8M17 7.5h1"/></svg>,
    edit : Edit,
    save,
});
