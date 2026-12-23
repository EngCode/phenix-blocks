/*
 * Accordion Item: a Group with the accordion-item class holding its Trigger and its Content; Open on Load is kept on both.
 * ===> 01 - Modules
 * ===> 02 - The Part
 * ===> 03 - The First Accordion Item (2.0.0-alpha): title, open, design
 * ===> 04 - Register Block
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {itemClasses} from '../accordion/design';
import {CopyStyleButton, GROUP_STYLE} from '../tabs/parts';
import {ItemTools, migrateFixedItem} from '../accordion/parts';
import {itemContent} from '../group/components';
import {registerBlockType} from '@wordpress/blocks';
import {InnerBlocks, RichText, useBlockProps} from '@wordpress/block-editor';

//===> The Part: always a trigger and a content (no other block can be added) <===//
const part = {
    own: ['open'],
    classes: () => 'accordion-item',
    inner: {
        allowedBlocks: ['phenix/accordion-trigger', 'phenix/accordion-content'], templateLock: 'insert',
        template: [['phenix/accordion-trigger', {content: __("Question", "pds-blocks")}], ['phenix/accordion-content', {}, itemContent()]],
    },
    label: __("Item Options", "pds-blocks"),
    title: __("Item", "pds-blocks"),
};

//===> The First Accordion Item: the old markup, migrated to a trigger and a content <===//
const firstItem = {
    attributes: {metadata: {type: 'object', default: {}}, title: {type: 'string', default: ''}, open: {type: 'boolean', default: false}, design: {type: 'object', default: {}}},
    supports: {html: false, renaming: true, __experimentalMetadata: true},
    save: ({attributes}) => {
        const classes = itemClasses(attributes.design), TagName = classes.tagName,
              blockProps = useBlockProps.save({className: classes.column || `accordion-item ${classes.item}`});
        const item = (<>
            <TagName className={`accordion-btn ${classes.button}${attributes.open ? ' px-collapse-active' : ''}`} style={{cursor: 'pointer'}}>
                <RichText.Content tagName="span" value={attributes.title} />
            </TagName>
            <div className={`accordion-content ${classes.content}${attributes.open ? ' px-collapse-active' : ' hidden'}`}>
                <InnerBlocks.Content />
            </div>
        </>);
        return classes.column ? <div {...blockProps}><div className={`accordion-item ${classes.item}`}>{item}</div></div> : <div {...blockProps}>{item}</div>;
    },
    migrate: migrateFixedItem,
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18M6 7.5h8M17 7.5h1"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, helper: <ItemTools {...props} />, toolbar: <CopyStyleButton clientId={props.clientId} keys={GROUP_STYLE} within="phenix/accordion" />}} />,
    save : groupSave(part),
    deprecated: [firstItem],
});
