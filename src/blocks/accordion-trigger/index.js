/*
 * Accordion Trigger: the Text block (a heading with its icon) with the accordion-btn class that collapse() reads.
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import TextEdit from '../text/edit';
import {makeSave} from '../text/save';
import {savedTag} from '../text/utils';
import {CopyStyleButton} from '../tabs/parts';
import {TEXT_STYLE, triggerClasses} from '../accordion/parts';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part: its classes (open adds px-collapse-active, set from its item) <===//
const part = {
    own: ['open'],
    classes: triggerClasses,
    label: __("Trigger Options", "pds-blocks"),
    title: __("Trigger", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="8" width="18" height="8" rx="1"/><path d="M6 12h8M17 12h1"/></svg>,
    edit : (props) => <TextEdit {...props} part={{...part, toolbar: <CopyStyleButton clientId={props.clientId} keys={TEXT_STYLE} within="phenix/accordion" />}} />,
    save : makeSave(savedTag, false, undefined, part),
});
