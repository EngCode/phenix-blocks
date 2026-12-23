/*
 * Map View: the map of a Google Maps block, a Group without inner blocks; googleMap() adds the iframe on the front end.
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {ViewOptions, ViewPreview, viewData} from '../map/parts';
import {registerBlockType} from '@wordpress/blocks';

const part = {
    own: ['address', 'zoom', 'mapType', 'ratio'],
    classes: (attributes) => `px-map-view px-media ratio-${attributes.ratio || '16x9'}`,
    props: viewData,
    content: true,
    label: __("Map View Options", "pds-blocks"),
    title: __("Wrapper", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, content: <ViewPreview {...props} />, helper: <ViewOptions {...props} />}} />,
    save : groupSave(part),
});
