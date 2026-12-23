/*
 * Map Location: a Group that shows its address on the map when clicked; the address can be bound to a field (phenix/data).
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import '../px-controls/data-binding';
import {CopyStyleButton, GROUP_STYLE} from '../tabs/parts';
import {LocationOptions, locationData} from '../map/parts';
import {registerBlockType} from '@wordpress/blocks';

const part = {
    own: ['address', 'zoom', 'states'],
    classes: () => 'px-map-location',
    props: locationData,
    inner: {templateLock: false},
    label: __("Location Options", "pds-blocks"),
    title: __("Wrapper", "pds-blocks"),
};

registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 16s-2.5-2.4-2.5-4.3a2.5 2.5 0 0 1 5 0C10.5 13.600 8 16 8 16zM13 10h5M13 14h4"/></svg>,
    edit : (props) => <GroupEdit {...props} part={{...part, helper: <LocationOptions {...props} />, toolbar: <CopyStyleButton clientId={props.clientId} keys={[...GROUP_STYLE, 'states']} within="phenix/map" />}} />,
    save : groupSave(part),
});
