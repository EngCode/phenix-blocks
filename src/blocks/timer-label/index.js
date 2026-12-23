/*
 * Timer Label: the label of a Timer Unit (Days, Hours, …), a Text with its full options.
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import TextEdit from '../text/edit';
import {makeSave} from '../text/save';
import {savedTag} from '../text/utils';
import {CopyStyleButton} from '../tabs/parts';
import {TEXT_STYLE} from '../accordion/parts';
import {registerBlockType} from '@wordpress/blocks';

const part = {
    label: __("Label Options", "pds-blocks"),
    title: __("Label", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M5 9h14M5 14h9"/></svg>,
    edit : (props) => <TextEdit {...props} part={{...part, toolbar: <CopyStyleButton clientId={props.clientId} keys={TEXT_STYLE} within="phenix/timer" />}} />,
    save : makeSave(savedTag, false, undefined, part),
});
