/*
 * Tab Button: the Button block without its link, trigger and lightbox options; the Tabs block links it to its panel (#id).
*/

//===> Modules <===//
import metadata from './block.json';
import ButtonEdit from '../button/edit';
import {save} from '../button/save';
import {BUTTON_STYLE, CopyStyleButton} from '../tabs/parts';
import {registerBlockType} from '@wordpress/blocks';

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="8" width="18" height="8" rx="2"/></svg>,
    edit : (props) => <ButtonEdit {...props} part={{hideLink: true, toolbar: <CopyStyleButton clientId={props.clientId} keys={BUTTON_STYLE} />}} />,
    save,
});
