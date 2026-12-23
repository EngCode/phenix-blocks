/*
 * Tab Panel: a Group with the tab-panel class and the #id its button links to; the panels not shown first start hidden.
 * ===> 01 - Modules
 * ===> 02 - The Part
 * ===> 03 - The First Tab Panel (2.0.0-alpha): title, panelId, isActive
 * ===> 04 - Register Block
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {panelContent} from '../group/components';
import {CopyStyleButton, GROUP_STYLE} from '../tabs/parts';
import {registerBlockType} from '@wordpress/blocks';
import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';

//===> The Part <===//
const part = {
    own: ['isActive'],
    classes: (attributes) => `tab-panel${attributes.isActive ? '' : ' hidden'}`,
    inner: {templateLock: false, template: panelContent()},
    label: __("Panel Options", "pds-blocks"),
    title: __("Panel", "pds-blocks"),
};

//===> Defaults of the Current Attributes: a migrated block gets them too <===//
const defaults = () => JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(metadata.attributes).filter(([key, value]) => 'default' in value).map(([key, value]) => [key, value.default]))));

//===> The First Tab Panel: its title becomes the panel's name (the Tabs block turns it into the button label) <===//
const firstPanel = {
    attributes: {metadata: {type: 'object', default: {}}, title: {type: 'string', default: ''}, panelId: {type: 'string', default: ''}, isActive: {type: 'boolean', default: false}},
    supports: {html: false, renaming: true, __experimentalMetadata: true},
    save: ({attributes}) => {
        const blockProps = useBlockProps.save({className: `tab-panel${attributes.isActive ? '' : ' hidden'}`, id: attributes.panelId || undefined});
        return (<div {...blockProps}><InnerBlocks.Content /></div>);
    },
    migrate: ({metadata: name, title, panelId, isActive}) => ({...defaults(), metadata: {...(name || {}), ...(title ? {name: title} : {})}, id: panelId || '', isActive: !!isActive}),
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M3 9h18v11H3zM3 9V5h6v4"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, toolbar: <CopyStyleButton clientId={props.clientId} keys={GROUP_STYLE} />}} />,
    save : groupSave(part),
    deprecated: [firstPanel],
});
