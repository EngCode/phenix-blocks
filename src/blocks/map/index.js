/*
 * Google Maps (PB-183): a Group-based wrapper of a Map View and its Map Locations.
 * ===> 01 - Modules
 * ===> 02 - The Part
 * ===> 03 - Register Block
*/

//===> Modules <===//
import {__} from '@wordpress/i18n';
import metadata from './block.json';
import GroupEdit from '../group/edit';
import {groupSave} from '../group/save';
import {MapTools, locationsTemplate, mapTemplate} from './parts';
import {registerBlockType} from '@wordpress/blocks';

//===> The Part <===//
const part = {
    classes: () => 'px-map',
    inner: {template: mapTemplate(), templateLock: false},
    label: __("Map Options", "pds-blocks"),
    title: __("Wrapper", "pds-blocks"),
};

//===> Register Block <===//
const icon = <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.5"/></svg>;
registerBlockType(metadata, {
    icon,
    edit : (props) => <GroupEdit {...props} part={{...part, helper: <MapTools {...props} />}} />,
    save : groupSave(part),
    variations: [{
        name: 'map-locations', icon, scope: ['inserter'],
        title: __("Google Maps with Locations", "pds-blocks"),
        description: __("A list of branches beside a map; clicking a branch shows it on the map.", "pds-blocks"),
        innerBlocks: locationsTemplate(),
    }],
});
