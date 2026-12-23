/*
 * Language Button: the Button that opens a Languages dropdown; PHP (./index.php) writes the current language in it.
*/

//===> Modules <===//
import metadata from './block.json';
import ButtonEdit from '../button/edit';
import {buttonSave} from '../button/save';
import {languageEdit, languagePart} from '../languages/parts';
import {registerBlockType} from '@wordpress/blocks';

const part = {...languagePart, classes: () => 'px-language-button px-toggle'};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M14 11l2 2 2-2"/></svg>,
    edit : (props) => <ButtonEdit {...props} part={{...part, ...languageEdit(props, false)}} />,
    save : buttonSave(part),
});
