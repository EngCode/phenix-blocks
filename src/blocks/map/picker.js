/*
 * Choose on Map (PB-183): a popup in the editor to find a place on an OpenStreetMap map and take its coordinates.
 * Google's embedded map cannot tell where it was clicked, so the popup uses Leaflet (assets/lib/leaflet, loaded when it opens).
 * The services come from PHP (pds_map_picker_data() in inc/pds-assets.php, filter pds_map_picker). OpenStreetMap's rules:
 * - one search per second at most, sent by the user (Enter or the Search button), never while typing;
 * - a search is not sent twice, and the © OpenStreetMap link stays visible on the map.
 * ===> 01 - Load Leaflet
 * ===> 02 - Search
 * ===> 03 - The Map
 * ===> 04 - Popup and its Button
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useRef, useState} from '@wordpress/element';
import {Button, Modal, TextControl, ToolbarButton} from '@wordpress/components';

const settings = () => window.pdsMapPicker || {};

/*====> Load Leaflet: once, on the first opening <====*/
let leaflet = null;
const loadLeaflet = () => leaflet = leaflet || new Promise((resolve, reject) => {
    const style = document.createElement('link'), script = document.createElement('script');
    style.rel = 'stylesheet';
    style.href = `${settings().library}leaflet.css?ver=1.9.4`;
    script.src = `${settings().library}leaflet.min.js?ver=1.9.4`;
    script.onload = () => resolve(window.L.noConflict());
    script.onerror = () => { leaflet = null; script.remove(); style.remove(); reject(new Error('leaflet')); };
    document.head.append(style, script);
});

/*====> Search <====*/
const found = new Map();
let lastSearch = 0;
const search = async (text) => {
    const key = text.trim().toLowerCase();
    if (found.has(key)) return found.get(key);
    const wait = lastSearch + 1100 - Date.now();
    lastSearch = Math.max(Date.now(), lastSearch + 1100);
    if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
    const url = new URL(settings().search);
    Object.entries({format: 'jsonv2', limit: 5, 'accept-language': document.documentElement.lang || 'en', q: text.trim()}).forEach(([name, value]) => url.searchParams.set(name, value));
    const response = await fetch(url, {referrerPolicy: 'strict-origin-when-cross-origin', credentials: 'omit'});
    if (!response.ok) throw new Error(`${response.status}`);
    const places = (await response.json()).map(item => ({name: `${item.display_name}`, lat: parseFloat(item.lat), lng: parseFloat(item.lon)})).filter(item => isFinite(item.lat) && isFinite(item.lng));
    found.set(key, places);
    return places;
};

//===> "30.0444, 31.2357" to a point <===//
const toPoint = (address) => {
    const match = `${address || ''}`.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    const point = match ? {lat: parseFloat(match[1]), lng: parseFloat(match[2])} : null;
    return point && Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180 ? point : null;
};
const toAddress = (point) => `${parseFloat(point.lat.toFixed(6))}, ${parseFloat(point.lng.toFixed(6))}`;

/*====> The Map: click it or drag the pin to change the point <====*/
function PickerMap({point, onPoint, onError}) {
    const box = useRef(null), map = useRef(null), pin = useRef(null), library = useRef(null), latest = useRef(point);
    latest.current = point;

    //===> Move the Pin to the Point; the view follows when the point came from a search <===//
    const show = (target) => {
        if (!map.current || !target) return;
        if (!pin.current) {
            const icon = library.current.divIcon({className: 'pds-map-pin', iconSize: [32, 42], iconAnchor: [16, 42], html: '<svg viewBox="0 0 32 42" width="32" height="42" aria-hidden="true"><path d="M16 41S3 26 3 15.500a13 13 0 0 1 26 0C29 26 16 41 16 41z" fill="#d63638" stroke="#fff" stroke-width="2"/><circle cx="16" cy="15.500" r="5" fill="#fff"/></svg>'});
            pin.current = library.current.marker(target, {icon, draggable: true, keyboard: false}).addTo(map.current);
            pin.current.on('dragend', () => onPoint(pin.current.getLatLng().wrap()));
        } else pin.current.setLatLng(target);
        if (target.move) map.current.setView(target, Math.max(map.current.getZoom(), 16));
    };

    useEffect(() => {
        let closed = false, observer;
        loadLeaflet().then(L => {
            if (closed || !box.current) return;
            library.current = L;
            const start = latest.current;
            map.current = L.map(box.current).setView(start || [25, 20], start ? 16 : 2);
            map.current.attributionControl.setPrefix(false);
            L.tileLayer(settings().tiles, {maxZoom: 19, attribution: settings().attribution, crossOrigin: 'anonymous', referrerPolicy: 'strict-origin-when-cross-origin'}).addTo(map.current);
            map.current.on('click', event => onPoint(event.latlng.wrap()));
            show(start);
            //===> The popup grows while it opens <===//
            observer = new ResizeObserver(() => map.current?.invalidateSize());
            observer.observe(box.current);
        }).catch(onError);
        return () => { closed = true; observer?.disconnect(); map.current?.remove(); map.current = null; pin.current = null; };
    }, []);

    useEffect(() => show(point), [point]);

    return <div ref={box} className="pds-map-canvas" dir="ltr" />;
}

/*====> Popup <====*/
function PickerModal({address, onPick, onClose}) {
    const start = toPoint(address);
    const [text, setText] = useState(start ? '' : address || ''),
          [point, setPoint] = useState(start),
          [places, setPlaces] = useState([]),
          [busy, setBusy] = useState(false),
          [message, setMessage] = useState('');

    const find = async (value) => {
        if (!value.trim() || busy) return;
        setBusy(true); setMessage(''); setPlaces([]);
        try {
            const results = await search(value);
            if (results.length) setPoint({...results[0], move: true});
            else setMessage(__("No place found. Try a shorter name, or click the map.", "pds-blocks"));
            setPlaces(results.length > 1 ? results : []);
        } catch {
            setMessage(__("The search is not available now. Click the map to choose the place.", "pds-blocks"));
        }
        setBusy(false);
    };

    //===> A Typed Address: start at its place <===//
    useEffect(() => { if (!start && address) find(address); }, []);

    return (<Modal title={__("Choose on Map", "pds-blocks")} onRequestClose={onClose} className="pds-ui pds-map-picker" size="large">
        <form className="pds-map-search" onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); find(text); }}>
            <TextControl __nextHasNoMarginBottom __next40pxDefaultSize type="search" label={__("Search for a place", "pds-blocks")} hideLabelFromVision placeholder={__("Place and city, then press Enter", "pds-blocks")} value={text} onChange={setText} />
            <Button __next40pxDefaultSize variant="secondary" type="submit" isBusy={busy} disabled={busy || !text.trim()} accessibleWhenDisabled>{__("Search", "pds-blocks")}</Button>
        </form>
        <p className="pds-map-message" role="status">{message}</p>
        <div className="pds-map-box">
            {places.length ? <ul className="pds-map-places" aria-label={__("Places found", "pds-blocks")}>
                {places.map((place, index) => <li key={index}><Button onClick={() => { setPoint({...place, move: true}); setPlaces([]); }}><span dir="auto">{place.name}</span></Button></li>)}
            </ul> : null}
            <PickerMap point={point} onPoint={(target) => { setPoint({lat: target.lat, lng: target.lng}); setPlaces([]); }} onError={() => setMessage(__("The map could not be loaded.", "pds-blocks"))} />
        </div>
        <div className="pds-map-actions">
            <span className="pds-map-point">{point ? <bdi dir="ltr">{toAddress(point)}</bdi> : __("Click the map to place the pin.", "pds-blocks")}</span>
            <Button __next40pxDefaultSize variant="tertiary" onClick={onClose}>{__("Cancel", "pds-blocks")}</Button>
            <Button __next40pxDefaultSize variant="primary" disabled={!point} accessibleWhenDisabled onClick={() => { onPick(toAddress(point)); onClose(); }}>{__("Use This Location", "pds-blocks")}</Button>
        </div>
    </Modal>);
}

/*====> The Button that Opens the Popup: in the toolbar or in the sidebar <====*/
export default function MapPicker({address, onPick, toolbar}) {
    const [isOpen, setOpen] = useState(false);
    if (!settings().tiles) return null;
    return <>
        {toolbar
            ? <ToolbarButton onClick={() => setOpen(true)}>{__("Choose on Map", "pds-blocks")}</ToolbarButton>
            : <Button variant="secondary" onClick={() => setOpen(true)}>{__("Choose on Map", "pds-blocks")}</Button>}
        {isOpen ? <PickerModal address={address} onPick={onPick} onClose={() => setOpen(false)} /> : null}
    </>;
}
