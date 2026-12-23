/*
 * Accordion (owner review, 2026-12-23): a Group-based wrapper of Accordion Items (in Grid Columns in the Grid layout).
 * ===> 01 - Modules
 * ===> 02 - The Part: classes, inner blocks, tools
 * ===> 03 - Register Block
*/

//===> Modules <===//
import metadata from './block.json';
import deprecated from './deprecated';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {AccordionTools, accordionTemplate} from './parts';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part: .px-accordion (px-accordion-hover opens the items on hover); the Grid layout makes it a row <===//
const part = {
    own: ['layout', 'hover'],
    classes: (attributes) => `px-accordion${attributes.hover ? ' px-accordion-hover' : ''}`,
    containerClasses: (attributes) => attributes.layout === 'grid' ? 'row' : '',
    inner: {allowedBlocks: ['phenix/accordion-item', 'phenix/column'], template: accordionTemplate(), templateLock: false},
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="3" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="11" rx="1"/><path d="M16 5.5h2M6 13.5h8M6 16.5h10"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, helper: <AccordionTools {...props} />}} />,
    save : groupSave(part),
    deprecated,
});
