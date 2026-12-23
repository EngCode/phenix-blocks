/*
 * Google Maps built from dedicated blocks (PB-183, the same pattern as Tabs, Accordion and Countdown Timer):
 * Google Maps > Map View + Map Locations, with any other blocks around them (Grid Row, a query block). All three are built on the Group
 * (../group/edit.js, part). The markup is the one googleMap() reads (src/scripts/components/google-map.ts): .px-map > .px-map-view with
 * data-address, data-zoom and data-view, and .px-map-location with data-address (and data-zoom), which moves the map when clicked.
 * The map is Google's embedded map, which needs no API key and shows one place at a time.
 * ===> 01 - Address and Map URL
 * ===> 02 - Templates
 * ===> 03 - Map Tools: Choose on Map (./picker.js), Add Branch
 * ===> 04 - Map View: options and preview
 * ===> 05 - Map Location: options
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useState} from '@wordpress/element';
import {cloneBlock} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, ToolbarGroup, ToolbarButton} from '@wordpress/components';
import {BlockControls, InspectorControls} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PhenixInput from '../px-controls/input';
import PhenixSelect from '../px-controls/select';
import PhenixNumber from '../px-controls/number';
import StatesPanel, {statesStyle} from '../px-controls/sets/states';
import MapPicker from './picker';
import {toBlocks} from '../group/components';

/*====> Address and Map URL <====*/
//===> A Google Maps link or embed code to its coordinates or place; anything else is the address as typed <===//
export const parseAddress = (value) => {
    const text = `${value || ''}`.trim();
    if (!/google\.[a-z.]+\/maps|maps\.google\./i.test(text)) return text;
    const place = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (place) return `${place[1]},${place[2]}`;
    const query = text.match(/[?&](?:q|query|destination)=([^&"\s]+)/);
    if (query) try { return decodeURIComponent(query[1].replace(/\+/g, ' ')); } catch { return text; }
    const embed = text.match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/);
    if (embed) return `${embed[2]},${embed[1]}`;
    const view = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    return view ? `${view[1]},${view[2]}` : text;
};
const isLink = (address) => /^https?:\/\//i.test(address || '');
const isPoint = (address) => /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(address || '');

//===> The Address of the Embedded Map (the same as googleMap()) <===//
const mapUrl = (address, zoom, view) => `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=${parseInt(zoom) || 14}&t=${view === 'satellite' ? 'k' : 'm'}&hl=${encodeURIComponent(document.documentElement.lang || 'en')}&output=embed`;

/*====> Templates <====*/
const LOCATION_STYLE = () => ({support: ['enable-padding', 'enable-margin', 'enable-radius', 'enable-border'], pdt: 15, pdb: 15, pds: 20, pde: 20, mb: 15, radius: 'radius-md', background: {type: 'color', value: 'bg-white'}, 'border-top': 1, 'border-bottom': 1, 'border-start': 1, 'border-end': 1, 'border-style': 'border-solid', 'border-color': {type: 'color', value: 'border-alpha-10'}});
export const mapLocation = (name, address = '') => ['phenix/map-location', {address, style: LOCATION_STYLE(), states: {hover: {border: 'color-primary'}}}, [
    ['phenix/text', {content: name, typography: {size: 'fs-16', weight: 'weight-medium'}, style: {support: ['enable-margin'], mb: 5}}],
    ['phenix/text', {content: address && !isPoint(address) ? address : __("Address", "pds-blocks"), typography: {size: 'fs-14', color: 'color-gray'}, style: {support: ['enable-margin'], mb: 0}}],
]];
export const mapTemplate = () => [['phenix/map-view', {}]];
//===> The Branches Layout: the locations beside the map <===//
const branchesTemplate = (locations) => [['phenix/row', {}, [
    ['phenix/column', {size: '12', responsive: {'size-md': '4'}}, locations],
    ['phenix/column', {size: '12', responsive: {'size-md': '8'}}, []],
]]];

/*====> Map Tools: Choose on Map for a map alone, and Add Branch <====*/
export function MapTools({clientId}) {
    const {insertBlock, replaceBlock, selectBlock, updateBlockAttributes} = useDispatch('core/block-editor');
    const {view, address, last} = useSelect(select => {
        const store = select('core/block-editor'),
              inside = store.getClientIdsOfDescendants([clientId]),
              map = inside.find(id => store.getBlockName(id) === 'phenix/map-view');
        return {view: map, address: map && store.getBlockAttributes(map)?.address, last: inside.filter(id => store.getBlockName(id) === 'phenix/map-location').pop()};
    }, [clientId]);

    //===> Add a Branch: a copy of the last location after it, with no address yet; its first text is its name <===//
    const addBranch = () => {
        const store = wp.data.select('core/block-editor'), source = store.getBlock(last);
        let named = false;
        const renew = (blocks) => blocks.map(block => {
            let content = {};
            if (block.name === 'phenix/text' && !named) { named = true; content = {content: __("New Branch", "pds-blocks")}; }
            else if (block.name === 'phenix/text' && source.attributes.address && `${block.attributes.content}` === source.attributes.address) content = {content: __("Address", "pds-blocks")};
            return cloneBlock(block, content, renew(block.innerBlocks));
        });
        insertBlock(cloneBlock(source, {address: ''}, renew(source.innerBlocks)), store.getBlockIndex(last) + 1, store.getBlockRootClientId(last));
    };

    //===> The First Branch: the map moves beside a list of branches; a place it already has becomes the first one <===//
    const startBranches = () => {
        const map = wp.data.select('core/block-editor').getBlock(view), place = map.attributes.address;
        const [row] = toBlocks(branchesTemplate([
            ...(place ? [mapLocation(__("Main Branch", "pds-blocks"), place)] : []),
            mapLocation(__("New Branch", "pds-blocks")),
        ]));
        row.innerBlocks[1].innerBlocks = [cloneBlock(map, {address: ''})];
        replaceBlock(view, row);
        selectBlock(row.innerBlocks[0].innerBlocks.slice(-1)[0].clientId);
    };

    if (!last && !view) return null;
    return (<BlockControls>
        <ToolbarGroup>
            {last ? null : <MapPicker toolbar address={address} onPick={(value) => updateBlockAttributes(view, {address: value})} />}
            <ToolbarButton onClick={last ? addBranch : startBranches}>{__("Add Branch", "pds-blocks")}</ToolbarButton>
        </ToolbarGroup>
    </BlockControls>);
}

//===> Choose on Map in the Toolbar of a Map View and a Map Location <===//
export const PlaceToolbar = ({attributes, setAttributes}) => <BlockControls>
    <ToolbarGroup><MapPicker toolbar address={attributes.address} onPick={(address) => setAttributes({address})} /></ToolbarGroup>
</BlockControls>;

//===> Address Field: coordinates are read from a Google Maps link; short links hold none <===//
function AddressField({attributes, setAttributes}) {
    const [wrong, setWrong] = useState(false);
    const set_address = (target) => {
        const address = parseAddress(target.value);
        setWrong(isLink(address));
        if (!isLink(address)) setAttributes({address});
    };
    return (<div className='mb-15'>
        <PhenixInput key={`address-${attributes.address}`} name="address" label={__("Address, Coordinates or Google Maps Link", "pds-blocks")} value={attributes.address} onChange={set_address} placeholder="30.0444, 31.2357" />
        <div className='mt-10'><MapPicker address={attributes.address} onPick={(address) => { setWrong(false); setAttributes({address}); }} /></div>
        {wrong ? <p className='fs-12 color-danger mt-5 mb-0'>{__("This link holds no location. Open it in the browser and copy the full address from there, or type the address.", "pds-blocks")}</p> : null}
    </div>);
}

/*====> Map View <====*/
//===> data-type keeps multimedia() on the iframe type: it leaves the iframe googleMap() adds <===//
export const viewData = (attributes) => ({
    'data-type': 'iframe',
    ...(attributes.address ? {'data-address': `${attributes.address}`} : {}),
    'data-zoom': `${attributes.zoom || 14}`,
    ...(attributes.mapType ? {'data-view': `${attributes.mapType}`} : {}),
});

export function ViewOptions({attributes, setAttributes}) {
    const ratios = window.PhenixBlocks.dataLists.media_options.size.filter(option => option.value && option.value !== 'custom');
    return (<><PlaceToolbar attributes={attributes} setAttributes={setAttributes} /><InspectorControls>
        <PanelBody className="pds-ui" title={__("Map", "pds-blocks")} initialOpen={true}>
            <AddressField attributes={attributes} setAttributes={setAttributes} />
            <p className='fs-12 color-gray mb-15'>{__("Leave it empty to start with the first location.", "pds-blocks")}</p>
            <div className='pds-field-pair'>
                <div><PhenixSelect key={`type-${attributes.mapType}`} name="mapType" label={__("Map Type", "pds-blocks")} value={attributes.mapType || 'map'} onChange={(target) => setAttributes({mapType: target.value === 'satellite' ? 'satellite' : ''})} options={[{label: __("Map", "pds-blocks"), value: 'map'}, {label: __("Satellite", "pds-blocks"), value: 'satellite'}]} /></div>
                <div><PhenixSelect key={`ratio-${attributes.ratio}`} name="ratio" label={__("Ratio Size", "pds-blocks")} value={attributes.ratio || '16x9'} onChange={(target) => setAttributes({ratio: target.value})} options={ratios} /></div>
            </div>
            <PhenixNumber name="zoom" label={__("Zoom", "pds-blocks")} min={1} max={20} value={attributes.zoom || 14} onChange={(target) => setAttributes({zoom: `${target.value}`})} />
        </PanelBody>
    </InspectorControls></>);
}

//===> Preview: the live map (it takes no clicks, so the block stays selectable), at the first location when it has no address <===//
export function ViewPreview({attributes, clientId}) {
    const first = useSelect(select => {
        const store = select('core/block-editor'),
              map = store.getBlockParentsByBlockName(clientId, 'phenix/map', true)[0],
              location = map && store.getClientIdsOfDescendants([map]).find(id => store.getBlockName(id) === 'phenix/map-location' && store.getBlockAttributes(id)?.address);
        return location ? store.getBlockAttributes(location) : null;
    }, [clientId]);
    const address = attributes.address || first?.address;
    if (!address) return <div className="px-map-empty">{__("Press Choose on Map in the toolbar to set the place.", "pds-blocks")}</div>;
    return <iframe src={mapUrl(address, !attributes.address && first?.zoom || attributes.zoom, attributes.mapType)} title={address} loading="lazy" tabIndex="-1" />;
}

/*====> Map Location <====*/
export const locationData = (attributes, blockProps = {}) => {
    const states = statesStyle(attributes.states);
    return {
        ...(attributes.address ? {'data-address': `${attributes.address}`} : {}),
        ...(attributes.zoom ? {'data-zoom': `${attributes.zoom}`} : {}),
        ...(Object.keys(states).length ? {style: {...(blockProps.style || {}), ...states}} : {}),
    };
};

export function LocationOptions({attributes, setAttributes}) {
    return (<><PlaceToolbar attributes={attributes} setAttributes={setAttributes} /><InspectorControls>
        <PanelBody className="pds-ui" title={__("Location", "pds-blocks")} initialOpen={true}>
            <AddressField attributes={attributes} setAttributes={setAttributes} />
            <PhenixNumber name="zoom" label={__("Zoom (0 uses the map's)", "pds-blocks")} min={0} max={20} value={attributes.zoom || 0} onChange={(target) => setAttributes({zoom: parseInt(target.value) > 0 ? `${target.value}` : ''})} />
            <p className='fs-12 color-gray mt-15 mb-0'>{__("In a query, connect the address to a custom field under Dynamic Values.", "pds-blocks")}</p>
        </PanelBody>
        <StatesPanel attributes={attributes} setAttributes={setAttributes} />
    </InspectorControls></>);
}
