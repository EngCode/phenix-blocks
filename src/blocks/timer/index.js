/*
 * Countdown Timer (owner review, 2026-12-23): a Group-based wrapper of Timer Units; the options are saved as the data-* attributes timer() reads.
 * ===> 01 - Modules
 * ===> 02 - The Part
 * ===> 03 - Register Block
*/

//===> Modules <===//
import metadata from './block.json';
import deprecated from './deprecated';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {TimerTools, timerData, timerTemplate} from './parts';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part: .px-timer with data-type, data-date, data-time and data-message <===//
const part = {
    own: ['type', 'date', 'time', 'message'],
    classes: () => 'px-timer',
    props: timerData,
    inner: {template: timerTemplate(), templateLock: false, orientation: 'horizontal'},
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, helper: <TimerTools {...props} />}} />,
    save : groupSave(part),
    deprecated,
});
