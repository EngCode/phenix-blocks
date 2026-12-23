/*
 * Language Link: the Button saved once; PHP (./index.php) repeats it for every language with its link, name and flag.
*/

//===> Modules <===//
import metadata from './block.json';
import ButtonEdit from '../button/edit';
import {buttonSave} from '../button/save';
import {languageEdit, languagePart} from '../languages/parts';
import {registerBlockType} from '@wordpress/blocks';

const part = {...languagePart, classes: () => 'px-language-link'};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="8" width="18" height="8" rx="2"/><path d="M8 12h8"/></svg>,
    edit : (props) => <ButtonEdit {...props} part={{...part, ...languageEdit(props, true)}} />,
    save : buttonSave(part),
});
