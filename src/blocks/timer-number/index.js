/*
 * Timer Number: a Text with the class of its unit (days, hours, minutes or seconds), which timer() fills every second.
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import TextEdit from '../text/edit';
import {makeSave} from '../text/save';
import {savedTag} from '../text/utils';
import {CopyStyleButton} from '../tabs/parts';
import {TEXT_STYLE} from '../accordion/parts';
import {NumberUnit} from '../timer/parts';
import {registerBlockType} from '@wordpress/blocks';

const UNITS = ['days', 'hours', 'minutes', 'seconds'];
const part = {
    own: ['unit'],
    classes: (attributes) => UNITS.includes(attributes.unit) ? attributes.unit : 'seconds',
    label: __("Number Options", "pds-blocks"),
    title: __("Number", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M7 6h4v12M14 6h4v6h-4v6h4"/></svg>,
    edit : (props) => <TextEdit {...props} part={{...part, panels: <NumberUnit {...props} />, toolbar: <CopyStyleButton clientId={props.clientId} keys={TEXT_STYLE} within="phenix/timer" />}} />,
    save : makeSave(savedTag, false, undefined, part),
});
