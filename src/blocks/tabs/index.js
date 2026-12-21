/*
 * Tabs (owner review, 2026-12-21): a Group-based wrapper holding Tabs Navigation and Tabs Panels.
 * ===> 01 - Modules
 * ===> 02 - The Part: classes, inner blocks, tools
 * ===> 03 - Register Block
*/

//===> Modules <===//
import metadata from './block.json';
import deprecated from './deprecated';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {TabsTools, tabsTemplate} from './parts';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part: .px-tabs; the Side layout makes it a row (the navigation and the panels are its columns) <===//
const part = {
    own: ['layout'],
    classes: () => 'px-tabs',
    containerClasses: (attributes) => attributes.layout === 'side' ? 'row' : '',
    inner: {allowedBlocks: ['phenix/tabs-navigation', 'phenix/tabs-panels'], template: tabsTemplate(), templateLock: 'insert'},
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M3 9h18v11H3zM3 9V5h6v4M9 5h6v4"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, helper: <TabsTools {...props} />}} />,
    save : groupSave(part),
    deprecated,
});
