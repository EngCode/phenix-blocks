/*
 * Tabs Navigation: the wrapper of the Tab Buttons, a Group with a column size for the Side layout.
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part: .tabs-navigation (custom: no default tab colors, the buttons have their own) <===//
const part = {
    classes: () => 'tabs-navigation custom',
    columnSize: true,
    inner: {allowedBlocks: ['phenix/tab-button'], templateLock: false, orientation: 'horizontal'},
    label: __("Navigation Options", "pds-blocks"),
    title: __("Navigation", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M3 7h6v4H3zm8 0h6v4h-6z"/></svg>,
    edit : (props) => <GroupEdit {...props} part={part} />,
    save : groupSave(part),
});
