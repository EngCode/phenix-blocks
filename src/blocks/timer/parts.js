/*
 * Countdown Timer built from dedicated blocks (owner review, 2026-12-23, the same pattern as Tabs and Accordion):
 * Countdown Timer > Timer Unit > Timer Number + Timer Label. The Timer and the Units are built on the Group (../group/edit.js, part),
 * the Number and the Label on the Text (../text/edit.js, part). The markup is the one timer() reads (src/scripts/components/timer.ts):
 * .px-timer with data-type, data-date, data-time and data-message, and a .days / .hours / .minutes / .seconds element per unit, which it fills.
 * Any other block (a separator Text, an icon) can sit between the units.
 * ===> 01 - Templates
 * ===> 02 - Timer Tools: type, date, time, message, Add Unit
 * ===> 03 - Conversions: the Countdown Timer Group variation and the first Countdown Timer block
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect} from '@wordpress/element';
import {cloneBlock, createBlock} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, ToolbarGroup, ToolbarButton, Dropdown, MenuGroup, MenuItem} from '@wordpress/components';
import {BlockControls, InspectorControls} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PhenixInput from '../px-controls/input';
import PhenixSelect from '../px-controls/select';
import {toBlocks} from '../group/components';

/*====> Templates <====*/
export const UNITS = () => [
    {name: 'days',    label: __("Days", "pds-blocks")},
    {name: 'hours',   label: __("Hours", "pds-blocks")},
    {name: 'minutes', label: __("Minutes", "pds-blocks")},
    {name: 'seconds', label: __("Seconds", "pds-blocks")},
];
const unitLabel = (name) => UNITS().find(unit => unit.name === name)?.label || name;

//===> A Unit: a box holding the number and the label <===//
export const UNIT_STYLE = (box = true) => box
    ? {support: ['enable-padding', 'enable-margin', 'enable-radius'], pds: 20, pde: 20, pdt: 15, pdb: 15, me: 10, mb: 10, radius: 'radius-md', background: {type: 'color', value: 'bg-alpha-05'}}
    : {support: ['enable-padding'], pds: 15, pde: 15};
export const timerUnit = (name, label = unitLabel(name), number = {}, box = true) => ['phenix/timer-unit', {typography: {align: 'tx-align-center'}, style: UNIT_STYLE(box)}, [
    ['phenix/timer-number', {unit: name, typography: {size: 'fs-30', weight: 'weight-bold', ...number}, style: {support: ['enable-margin'], mb: 0}}],
    ...(label ? [['phenix/timer-label', {content: label, typography: {size: 'fs-13', color: 'color-gray'}, style: {support: ['enable-margin'], mb: 0}}]] : []),
]];
export const timerTemplate = () => UNITS().map(unit => timerUnit(unit.name));

//===> The data-* attributes timer() reads <===//
export const timerData = (attributes) => {
    const data = {'data-type': attributes.type === 'stopwatch' ? 'stopwatch' : 'countdown', 'data-time': `${attributes.time || '00:00'}`};
    if (attributes.type !== 'stopwatch' && attributes.date) data['data-date'] = `${attributes.date}`;
    if (attributes.message) data['data-message'] = `${attributes.message}`;
    return data;
};

//===> A date 30 days from now, for a new countdown <===//
const nextMonth = () => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

/*====> Timer Tools <====*/
export function TimerTools({attributes, setAttributes, clientId}) {
    //===> A New Countdown Counts to a Month from Now <===//
    const justInserted = useSelect(select => select('core/block-editor').wasBlockJustInserted?.(clientId), [clientId]);
    useEffect(() => { if (justInserted && !attributes.date && attributes.type !== 'stopwatch') setAttributes({date: nextMonth()}); }, [justInserted]);

    //===> The Units in the Timer: their numbers <===//
    const units = useSelect(select => {
        const store = select('core/block-editor');
        return store.getClientIdsOfDescendants([clientId]).map(id => store.getBlock(id)).filter(block => block?.name === 'phenix/timer-number').map(block => block.attributes.unit);
    }, [clientId]);
    const children = useSelect(select => select('core/block-editor').getBlocks(clientId), [clientId]);
    const {insertBlock} = useDispatch('core/block-editor');
    const missing = UNITS().filter(unit => !units.includes(unit.name));

    //===> Add a Unit: a copy of a unit's styling (the first one), with this unit's number and label, at its place <===//
    const addUnit = (name) => {
        const model = children.find(block => block.name === 'phenix/timer-unit'),
              order = UNITS().map(unit => unit.name),
              index = children.findIndex(block => block.name === 'phenix/timer-unit' && order.indexOf(block.innerBlocks.find(child => child.name === 'phenix/timer-number')?.attributes.unit) > order.indexOf(name));
        const unit = model ? cloneBlock(model, {}, model.innerBlocks.map(child => child.name === 'phenix/timer-number' ? cloneBlock(child, {unit: name}) : child.name === 'phenix/timer-label' ? cloneBlock(child, {content: unitLabel(name)}) : cloneBlock(child))) : toBlocks([timerUnit(name)])[0];
        insertBlock(unit, index > -1 ? index : undefined, clientId, false);
    };

    const set_value = (target) => setAttributes({[target.getAttribute('name')]: target.value});
    const type = attributes.type === 'stopwatch' ? 'stopwatch' : 'countdown';
    return (<>
        {missing.length ? <BlockControls>
            <ToolbarGroup>
                <Dropdown renderToggle={({isOpen, onToggle}) => <ToolbarButton icon="plus" label={__("Add Unit", "pds-blocks")} onClick={onToggle} aria-expanded={isOpen} />}
                    renderContent={({onClose}) => <MenuGroup>{missing.map(unit => <MenuItem key={unit.name} onClick={() => { addUnit(unit.name); onClose(); }}>{unit.label}</MenuItem>)}</MenuGroup>} />
            </ToolbarGroup>
        </BlockControls> : null}
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Countdown Timer", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`type-${type}`} name="type" label={__("Type", "pds-blocks")} value={type} onChange={set_value} options={[{label: __("Countdown", "pds-blocks"), value: "countdown"}, {label: __("Stopwatch", "pds-blocks"), value: "stopwatch"}]} /></div>
                    {type === 'stopwatch'
                        ? <div><PhenixInput key={`time-sw-${attributes.time}`} name="time" label={__("Stop At (hh:mm:ss)", "pds-blocks")} value={attributes.time} onChange={set_value} placeholder="01:30" /></div>
                        : <div><PhenixInput key={`date-${attributes.date}`} type="date" name="date" label={__("Date", "pds-blocks")} value={attributes.date} onChange={set_value} /></div>}
                </div>
                <div className='pds-field-pair'>
                    {type !== 'stopwatch' ? <div><PhenixInput key={`time-${attributes.time}`} type="time" name="time" label={__("Time", "pds-blocks")} value={attributes.time} onChange={set_value} /></div> : null}
                    <div><PhenixInput key={`message-${attributes.message}`} name="message" label={__("Time Up Message", "pds-blocks")} value={attributes.message} onChange={set_value} placeholder={__("Time is up.", "pds-blocks")} /></div>
                </div>
                {type === 'stopwatch' ? <p className='fs-12 color-gray mb-10'>{__("A stopwatch shows the units of its time: hh:mm:ss hours, minutes and seconds; mm:ss minutes and seconds. Delete the units it does not use.", "pds-blocks")}</p> : null}
                {missing.length ? <p className='fs-12 color-gray mb-0'>{__("A deleted unit comes back from Add Unit in the toolbar.", "pds-blocks")}</p> : null}
            </PanelBody>
        </InspectorControls>
    </>);
}

//===> The Number's Unit (the class timer() fills) <===//
export function NumberUnit({attributes, setAttributes}) {
    return (<PanelBody className="pds-ui" title={__("Timer Number", "pds-blocks")} initialOpen={true}>
        <PhenixSelect key={`unit-${attributes.unit}`} name="unit" label={__("Unit", "pds-blocks")} value={attributes.unit || 'seconds'} onChange={(target) => setAttributes({unit: target.value})} options={UNITS().map(unit => ({label: unit.label, value: unit.name}))} />
    </PanelBody>);
}

/*====> Conversions <====*/
const GROUP_KEYS = ['htmlAttributes', 'visibility', 'metadata', 'id', 'tagName', 'isFlexbox', 'flexbox', 'typography', 'style', 'responsive'];
const TEXT_KEYS = ['htmlAttributes', 'metadata', 'id', 'type', 'tagName', 'content', 'setting', 'typography', 'style', 'responsive'];
const objectOf = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const pick = (attributes = {}, keys) => Object.fromEntries(keys.filter(key => attributes[key] !== undefined).map(key => [key, key === 'metadata' && Array.isArray(attributes[key]) ? {} : JSON.parse(JSON.stringify(attributes[key]))]));
const hasClass = (attributes, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(attributes?.className || '');
const stripClasses = (className, names) => `${className || ''}`.split(/\s+/).filter(name => name && !names.includes(name)).join(' ');
const blockDefaults = (name) => Object.fromEntries(Object.entries(wp.blocks.getBlockType(name)?.attributes || {}).filter(([key, value]) => 'default' in value).map(([key, value]) => [key, JSON.parse(JSON.stringify(value.default))]));

//===> The Countdown Timer Group Variation (2.0.0-alpha): a Group px-timer (options in data-*) of Groups holding a number Text (.days …) and a label Text <===//
export const convertGroupTimer = (block) => {
    const data = Object.fromEntries((Array.isArray(block.attributes.htmlAttributes) ? block.attributes.htmlAttributes : []).map(item => [item.name, item.value]));
    const htmlAttributes = (block.attributes.htmlAttributes || []).filter(item => !['data-type', 'data-date', 'data-time', 'data-message'].includes(item.name));
    const unitOf = (item) => UNITS().find(unit => hasClass(item.attributes, unit.name))?.name;
    const convertText = (item) => unitOf(item)
        ? createBlock('phenix/timer-number', {...pick(item.attributes, TEXT_KEYS), content: '00', unit: unitOf(item), className: stripClasses(item.attributes.className, [unitOf(item)])})
        : createBlock('phenix/timer-label', {...pick(item.attributes, TEXT_KEYS), className: item.attributes.className || ''});
    const convert = (item) => {
        if (item.name === 'phenix/group' && item.innerBlocks.some(unitOf)) return createBlock('phenix/timer-unit', {...pick(item.attributes, GROUP_KEYS), className: stripClasses(item.attributes.className, ['timer-unit'])}, item.innerBlocks.map(child => child.name === 'phenix/text' ? convertText(child) : cloneBlock(child)));
        if (item.name === 'phenix/text' && unitOf(item)) return createBlock('phenix/timer-unit', {}, [convertText(item)]);
        return cloneBlock(item);
    };
    return createBlock('phenix/timer', {
        ...pick(block.attributes, GROUP_KEYS), htmlAttributes: htmlAttributes.length ? htmlAttributes : undefined,
        type: data['data-type'] === 'stopwatch' ? 'stopwatch' : 'countdown', date: data['data-date'] || '', time: data['data-time'] || '00:00', message: data['data-message'] || '',
        className: stripClasses(block.attributes.className, ['px-timer']),
    }, block.innerBlocks.map(convert));
};

//===> The First Countdown Timer (2.0.0-alpha): setting (type, date, time, message, labels, boxed, size, weight, align) <===//
export const migrateFixedTimer = (attributes) => {
    const setting = {type: 'countdown', date: '', time: '00:00', message: '', labels: true, boxed: false, size: 'fs-30', weight: 'weight-bold', align: 'align-center-x', ...objectOf(attributes.setting)};
    let units = UNITS();
    if (setting.type === 'stopwatch') units = units.slice(4 - Math.min(Math.max(`${setting.time || ''}`.split(':').length, 1), 3));
    return [{
        ...blockDefaults('phenix/timer'), metadata: objectOf(attributes.metadata), htmlAttributes: attributes.htmlAttributes,
        type: setting.type === 'stopwatch' ? 'stopwatch' : 'countdown', date: setting.type === 'stopwatch' ? '' : `${setting.date || ''}`, time: `${setting.time || '00:00'}`, message: `${setting.message || ''}`,
        isFlexbox: true, flexbox: setting.align ? {align: setting.align} : {},
        style: objectOf(attributes.style), typography: objectOf(attributes.typography), responsive: objectOf(attributes.responsive),
    }, toBlocks(units.map(unit => timerUnit(unit.name, setting.labels ? unit.label : '', {size: setting.size, weight: setting.weight}, setting.boxed)))];
};
