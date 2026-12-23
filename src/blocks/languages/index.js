/*
 * Languages (PB-182): a Group-based language switcher, a dropdown (Language Button + Language List) or a list of links.
 * ===> 01 - Modules
 * ===> 02 - The Part
 * ===> 03 - Register Block
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {LanguagesTools, languagesTemplate} from './parts';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part: .px-dropdown makes dropdown() open the list <===//
const part = {
    own: ['layout', 'languages'],
    classes: (attributes) => `px-languages${attributes.layout === 'dropdown' ? ' px-dropdown' : ''}`,
    props: (attributes) => attributes.layout === 'dropdown' ? {'data-target': '.px-languages-list'} : {},
    inner: {template: languagesTemplate(), templateLock: false, allowedBlocks: ['phenix/language-button', 'phenix/language-list']},
    label: __("Languages Options", "pds-blocks"),
    title: __("Wrapper", "pds-blocks"),
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3z"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, helper: <LanguagesTools {...props} />}} />,
    save : groupSave(part),
});
