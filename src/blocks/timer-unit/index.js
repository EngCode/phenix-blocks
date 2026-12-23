/*
 * Timer Unit: a Group holding a unit's Timer Number and Timer Label (or any other blocks).
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {CopyStyleButton, GROUP_STYLE} from '../tabs/parts';
import {registerBlockType} from '@wordpress/blocks';

const part = {
    classes: () => 'timer-unit',
    inner: {templateLock: false},
    label: __("Unit Options", "pds-blocks"),
    title: __("Unit", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 10h6M10 15h4"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, toolbar: <CopyStyleButton clientId={props.clientId} keys={GROUP_STYLE} within="phenix/timer" />}} />,
    save : groupSave(part),
});
