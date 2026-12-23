/*
 * Language List: a Group holding the Language Link, repeated for every language (./../language-link/index.php).
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {listTemplate} from '../languages/parts';
import {registerBlockType} from '@wordpress/blocks';

const part = {
    classes: () => 'px-languages-list',
    inner: {template: listTemplate(), templateLock: false},
    label: __("List Options", "pds-blocks"),
    title: __("List", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 12h8M8 15h5"/></svg>,
    edit : (props) => <GroupEdit {...props} part={part} />,
    save : groupSave(part),
});
