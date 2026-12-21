/*
 * Tabs Panels: the wrapper of the Tab Panels, with a column size to line up with the navigation in the Side layout.
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {registerBlockType} from '@wordpress/blocks';

const part = {
    classes: () => 'tabs-panels',
    columnSize: true,
    inner: {allowedBlocks: ['phenix/tab-panel'], templateLock: false},
    label: __("Panels Options", "pds-blocks"),
    title: __("Panels", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M3 5h18v14H3z"/></svg>,
    edit : (props) => <GroupEdit {...props} part={part} />,
    save : groupSave(part),
});
