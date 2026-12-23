/*
 * Accordion Content: a Group with the accordion-content class, shown when its trigger is clicked (hidden unless its item opens on load).
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {itemContent} from '../group/components';
import {CopyStyleButton, GROUP_STYLE} from '../tabs/parts';
import {contentClasses} from '../accordion/parts';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part <===//
const part = {
    own: ['open'],
    classes: contentClasses,
    inner: {templateLock: false, template: itemContent()},
    label: __("Content Options", "pds-blocks"),
    title: __("Content", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M6 9h12M6 12h12M6 15h8"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, toolbar: <CopyStyleButton clientId={props.clientId} keys={GROUP_STYLE} within="phenix/accordion" />}} />,
    save : groupSave(part),
});
