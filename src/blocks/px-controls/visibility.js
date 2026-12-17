/*
 * ===> Visibility Option (PB-523): who sees a Group, Container or Grid Column
 * Replaces the Logic Content block. The value is saved in the block comment only (the visibility attribute, skipped by
 * the renderer), so the saved markup does not change; pds_blocks_visibility_render() hides the block on the front end.
 * In the editor the block stays visible, with a label (pds-editor-canvas.css).
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {addFilter, hasFilter} from '@wordpress/hooks';
import {createHigherOrderComponent} from '@wordpress/compose';

//====> Phenix Modules <====//
import PhenixSelect from './select';

//===> The Blocks with the Option, and Its Values (the same as Logic Content's) <===//
export const VISIBILITY_BLOCKS = ['phenix/group', 'phenix/container', 'phenix/column'];
export const visibilityOptions = () => [
    {label: __("Everyone", "pds-blocks"), value: ''},
    {label: __("Logged-in users", "pds-blocks"), value: 'users-only'},
    {label: __("Visitors (logged out)", "pds-blocks"), value: 'visitors-only'},
];

//===> The Field, for the Block's Own Panel <===//
export default function VisibilityControl({attributes, onChange}) {
    return <PhenixSelect key={`visibility-${attributes.visibility || ''}`} name="visibility" label={__("Visible to", "pds-blocks")} placeholder={__("Everyone", "pds-blocks")} value={attributes.visibility || ''} onChange={onChange} options={visibilityOptions()} />;
}

//===> Editor Canvas Marker: a class on the block wrapper, once <===//
if (!hasFilter('editor.BlockListBlock', 'pds-blocks/visibility-marker')) {
    addFilter('editor.BlockListBlock', 'pds-blocks/visibility-marker', createHigherOrderComponent((BlockListBlock) => (props) => {
        const visibility = props.attributes?.visibility;
        if (!VISIBILITY_BLOCKS.includes(props.name) || !visibility) return <BlockListBlock {...props} />;
        return <BlockListBlock {...props} className={`${props.className || ''} pds-visibility-${visibility}`.trim()} />;
    }, 'withPdsVisibilityMarker'));
}
