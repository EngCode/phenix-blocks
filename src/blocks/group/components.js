/*
 * Tabs and Accordion built from Phenix blocks (owner review, 2026-12-20)
 * ===> 01 - Templates: the blocks a Tabs or an Accordion starts with
 * ===> 02 - Group Variations: Tabs, Vertical Tabs, Accordion
 * ===> 03 - Tabs Helper: panel ids, buttons, the panel shown in the canvas
 * ===> 04 - Accordion Helper: Add Item, Open on Hover
 * ===> 05 - Countdown Timer: the units as Groups with a number and a label Text, the timer options
 *
 * The markup is the one the Phenix scripts read: tabs() (.px-tabs, .tabs-navigation, [href="#id"], .tab-panel)
 * and collapse() (.px-accordion, .accordion-btn, .accordion-content). Every part is a Group, Grid Column,
 * Button or Text block with its full options; the helpers only add editor tools.
*/

//====> WP Modules <====//
import {__, sprintf} from '@wordpress/i18n';
import {useEffect, useRef, useState} from '@wordpress/element';
import {cloneBlock, createBlock, registerBlockVariation} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, ToolbarGroup, ToolbarButton} from '@wordpress/components';
import {BlockControls, InspectorControls} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PhenixSelect from '../px-controls/select';
import PhenixInput from '../px-controls/input';
import OptionChips from '../px-controls/option-chips';

//====> Class Checks <====//
export const hasClass = (attributes, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(attributes?.className || '');
const toggleClass = (className, name, on) => {
    const list = (className || '').split(/\s+/).filter(item => item && item !== name);
    if (on) list.push(name);
    return list.join(' ');
};

/*====> Templates <====*/
//===> A Tab Button: a Phenix outline button linked to its panel <===//
export const tabButton = (label, id = '', extra = {}) => ['phenix/button', {
    isLink: true, url: id ? `#${id}` : '', label, outline: 'outline', size: 'small',
    style: {background: {type: 'color', value: 'bg-primary'}, support: ['enable-margin', 'enable-radius'], me: 10, mb: 10, radius: 'radius-md'},
    ...extra,
}];

//===> The Content of a New Panel or Item <===//
export const panelContent = () => [
    ['phenix/text', {type: 'headline', tagName: 'h3', content: __("Panel title", "pds-blocks"), typography: {size: 'fs-20', weight: 'weight-medium'}, style: {support: ['enable-margin'], mb: 10}}],
    ['phenix/text', {content: __("Panel content goes here. Replace this text with your own, or add any blocks.", "pds-blocks")}],
];
export const itemContent = () => [
    ['phenix/text', {content: __("The answer goes here. Replace this text with your own, or add any blocks.", "pds-blocks"), style: {support: ['enable-margin'], mb: 0}}],
];

//===> A Tab Panel: a Group with the tab-panel class and the id its button links to <===//
export const tabPanel = (id = '', hidden = false, content = panelContent()) => ['phenix/group', {
    className: `tab-panel${hidden ? ' hidden' : ''}`, id, metadata: {name: __("Tab Panel", "pds-blocks")},
}, content];

//===> An Accordion Item: a Group holding the trigger (Text) and the content (Group) <===//
export const accordionItem = (title, open = false, content = itemContent()) => ['phenix/group', {
    className: 'accordion-item', metadata: {name: __("Accordion Item", "pds-blocks")},
    style: {support: ['enable-margin', 'enable-radius', 'enable-border'], mb: 15, radius: 'radius-md', background: {type: 'color', value: 'bg-white'}, 'border-top': 1, 'border-bottom': 1, 'border-start': 1, 'border-end': 1, 'border-style': 'border-solid', 'border-color': {type: 'color', value: 'border-alpha-10'}},
}, [
    ['phenix/text', {
        type: 'headline', tagName: 'h3', content: title, metadata: {name: __("Accordion Trigger", "pds-blocks")},
        className: `accordion-btn mouse-pointer display-flex flow-reverse flow-nowrap align-center-y align-between icon-end${open ? ' px-collapse-active' : ''}`,
        typography: {size: 'fs-16', weight: 'weight-medium'},
        style: {hasIcon: true, icon: 'fas fa-plus', support: ['enable-padding', 'enable-margin'], pdt: 15, pdb: 15, pds: 20, pde: 20, mb: 0},
    }],
    ['phenix/group', {
        className: `accordion-content${open ? ' px-collapse-active' : ' hidden'}`, metadata: {name: __("Accordion Content", "pds-blocks")},
        style: {support: ['enable-padding'], pds: 20, pde: 20, pdb: 20},
    }, content],
]];

//===> Tabs: the buttons Group and the panels Group <===//
export const tabsTemplate = () => [
    ['phenix/group', {className: 'tabs-navigation custom', isFlexbox: true, metadata: {name: __("Tabs Buttons", "pds-blocks")}, style: {support: ['enable-margin'], mb: 10}}, [
        tabButton(__("Tab 1", "pds-blocks")),
        tabButton(__("Tab 2", "pds-blocks")),
    ]],
    ['phenix/group', {className: 'tabs-panels', metadata: {name: __("Tabs Panels", "pds-blocks")}}, [tabPanel(), tabPanel('', true)]],
];

//===> Vertical Tabs: a Grid Row, the buttons in a 3/12 column, the panels in a 9/12 column (full width on phones) <===//
export const verticalTabsTemplate = () => [
    ['phenix/row', {flexbox: {gpx: '20'}}, [
        ['phenix/column', {className: 'tabs-navigation custom', size: '12', responsive: {'size-md': '3'}, isFlexbox: true, flexbox: {stacked: 'flow-columns'}, metadata: {name: __("Tabs Buttons", "pds-blocks")}, style: {support: ['enable-margin'], mb: 20, 'mb-md': 0}}, [
            tabButton(__("Tab 1", "pds-blocks"), '', {style: {background: {type: 'color', value: 'bg-primary'}, support: ['enable-margin', 'enable-radius'], mb: 10, radius: 'radius-md'}}),
            tabButton(__("Tab 2", "pds-blocks"), '', {style: {background: {type: 'color', value: 'bg-primary'}, support: ['enable-margin', 'enable-radius'], mb: 10, radius: 'radius-md'}}),
        ]],
        ['phenix/column', {className: 'tabs-panels', size: '12', responsive: {'size-md': '9'}, metadata: {name: __("Tabs Panels", "pds-blocks")}}, [tabPanel(), tabPanel('', true)]],
    ]],
];

//===> Accordion: two items, the first open <===//
export const accordionTemplate = () => [
    accordionItem(__("First question", "pds-blocks"), true),
    accordionItem(__("Second question", "pds-blocks")),
];

//===> Countdown Timer: a unit is a Group holding the number (a Text with the unit class timer() fills) and its label (a Text) <===//
export const TIMER_UNITS = () => [
    {name: 'days',    label: __("Days", "pds-blocks")},
    {name: 'hours',   label: __("Hours", "pds-blocks")},
    {name: 'minutes', label: __("Minutes", "pds-blocks")},
    {name: 'seconds', label: __("Seconds", "pds-blocks")},
];
export const timerUnit = (name, label, number = {}, box = true) => ['phenix/group', {
    className: `timer-unit`, metadata: {name: label}, typography: {align: 'tx-align-center'},
    style: box ? {support: ['enable-padding', 'enable-margin', 'enable-radius'], pds: 20, pde: 20, pdt: 15, pdb: 15, me: 10, mb: 10, radius: 'radius-md', background: {type: 'color', value: 'bg-alpha-05'}} : {support: ['enable-padding'], pds: 15, pde: 15},
}, [
    ['phenix/text', {content: '00', className: name, metadata: {name: __("Number", "pds-blocks")}, typography: {size: 'fs-30', weight: 'weight-bold', ...number}, style: {support: ['enable-margin'], mb: 0}}],
    ...(label ? [['phenix/text', {content: label, metadata: {name: __("Label", "pds-blocks")}, typography: {size: 'fs-13', color: 'color-gray'}, style: {support: ['enable-margin'], mb: 0}}]] : []),
]];

//===> A date 30 days from now, for a new countdown <===//
const nextMonth = () => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
export const timerTemplate = () => TIMER_UNITS().map(unit => timerUnit(unit.name, unit.label));

//===> Block Arrays to Blocks <===//
export const toBlocks = (template) => template.map(([name, attributes, inner]) => createBlock(name, attributes, inner ? toBlocks(inner) : []));

/*====> Group Variations <====*/
const variationIcon = (path) => <svg viewBox="0 0 24 24"><path d={path} /></svg>;
//===> Called by ./index.js after the Group is registered <===//
export const registerComponentVariations = () => {
    registerBlockVariation('phenix/group', {
        name: 'phenix-tabs', title: __("Tabs", "pds-blocks"),
        description: __("Panels shown one at a time from a row of buttons, built from Group and Button blocks.", "pds-blocks"),
        keywords: ['tabs', 'panels'], scope: ['inserter'],
        icon: variationIcon('M3 5h6v3H3zm7 0h5v3h-5zM3 9h18v10H3z'),
        attributes: {className: 'px-tabs', metadata: {name: __("Tabs", "pds-blocks")}},
        innerBlocks: tabsTemplate(),
        isActive: (attributes) => hasClass(attributes, 'px-tabs'),
    });
    registerBlockVariation('phenix/group', {
        name: 'phenix-vertical-tabs', title: __("Vertical Tabs", "pds-blocks"),
        description: __("Tabs with the buttons in a column beside the panels, built from Grid, Group and Button blocks.", "pds-blocks"),
        keywords: ['tabs', 'vertical', 'panels'], scope: ['inserter'],
        icon: variationIcon('M3 4h6v4H3zm0 5h6v4H3zm7-5h11v16H10z'),
        attributes: {className: 'px-tabs', metadata: {name: __("Vertical Tabs", "pds-blocks")}},
        innerBlocks: verticalTabsTemplate(),
        isActive: () => false,
    });
    registerBlockVariation('phenix/group', {
        name: 'phenix-accordion', title: __("Accordion", "pds-blocks"),
        description: __("Questions and answers, one item open at a time, built from Group and Text blocks.", "pds-blocks"),
        keywords: ['accordion', 'faq', 'collapse', 'toggle'], scope: ['inserter'],
        icon: variationIcon('M3 4h18v4H3zm0 5h18v6H3zm0 7h18v4H3z'),
        attributes: {className: 'px-accordion', metadata: {name: __("Accordion", "pds-blocks")}},
        innerBlocks: accordionTemplate(),
        isActive: (attributes) => hasClass(attributes, 'px-accordion'),
    });
    registerBlockVariation('phenix/group', {
        name: 'phenix-timer', title: __("Countdown Timer", "pds-blocks"),
        description: __("Counts down to a date and time, or up as a stopwatch, built from Group and Text blocks.", "pds-blocks"),
        keywords: ['timer', 'countdown', 'stopwatch', 'clock'], scope: ['inserter'],
        icon: variationIcon('M12 4a8 8 0 100 16 8 8 0 000-16zm0 2a6 6 0 110 12 6 6 0 010-12zm-1 2v5l4 2 .8-1.5-2.8-1.4V8z'),
        attributes: {className: 'px-timer', isFlexbox: true, flexbox: {align: 'align-center-x'}, metadata: {name: __("Countdown Timer", "pds-blocks")}, htmlAttributes: [{name: 'data-type', value: 'countdown'}, {name: 'data-date', value: nextMonth()}, {name: 'data-time', value: '00:00'}]},
        innerBlocks: timerTemplate(),
        isActive: (attributes) => hasClass(attributes, 'px-timer'),
    });
};

//====> Read the Parts: blocks under a wrapper, without entering a nested Tabs or Accordion <====//
const findParts = (blocks, test, stop, found = [], path = []) => {
    blocks.forEach(block => {
        if (test(block)) found.push({block, path});
        else if (!stop(block)) findParts(block.innerBlocks || [], test, stop, found, [...path, block.clientId]);
    });
    return found;
};
const isNested = (block) => hasClass(block.attributes, 'px-tabs') || hasClass(block.attributes, 'px-accordion');

//====> HTML Attributes: read and write one data-* value <====//
const htmlAttribute = (attributes, name) => (Array.isArray(attributes.htmlAttributes) ? attributes.htmlAttributes : []).find(item => item.name === name)?.value;
const withHtmlAttribute = (attributes, name, value) => {
    const list = (Array.isArray(attributes.htmlAttributes) ? attributes.htmlAttributes : []).filter(item => item.name !== name);
    if (value !== '' && value !== undefined && value !== null) list.push({name, value: `${value}`});
    return list.length ? list : undefined;
};

/*====> Tabs Helper <====*/
export function TabsHelper({attributes, setAttributes, clientId}) {
    //===> Read the Buttons and Panels <===//
    const {buttons, panels, navId, panelsParent, selectedPath} = useSelect(select => {
        const store = select('core/block-editor'),
              tree = store.getBlocks(clientId),
              nav = findParts(tree, block => hasClass(block.attributes, 'tabs-navigation'), isNested)[0]?.block,
              panels = findParts(tree, block => hasClass(block.attributes, 'tab-panel'), isNested).map(part => part.block),
              buttons = nav ? findParts(nav.innerBlocks, block => block.name === 'phenix/button', isNested).map(part => part.block) : [],
              selected = store.getSelectedBlockClientId();
        return {
            buttons, panels, navId: nav?.clientId,
            panelsParent: panels.length ? store.getBlockRootClientId(panels[panels.length - 1].clientId) : null,
            selectedPath: selected ? [selected, ...store.getBlockParents(selected)] : [],
        };
    }, [clientId]);

    const {insertBlock, removeBlocks, updateBlockAttributes, __unstableMarkNextChangeAsNotPersistent} = useDispatch('core/block-editor');

    //===> Delete in Pairs: a deleted panel takes its button with it, and a deleted button its panel.
    // Pairs are a button and the panel its #id links to; a block moved elsewhere in the page is not deleted, so its pair stays <===//
    const pairs = useRef(null);
    useEffect(() => {
        const store = wp.data.select('core/block-editor'),
              buttonIds = new Set(buttons.map(button => button.clientId)),
              panelIds = new Set(panels.map(panel => panel.clientId)),
              orphans = [];
        (pairs.current || []).forEach(([button, panel]) => {
            if (!buttonIds.has(button) && !store.getBlock(button) && panelIds.has(panel)) orphans.push(panel);
            if (!panelIds.has(panel) && !store.getBlock(panel) && buttonIds.has(button)) orphans.push(button);
        });
        pairs.current = buttons.map(button => {
            const id = `${button.attributes.url || ''}`.replace(/^#/, ''),
                  panel = id ? panels.find(item => item.attributes.id === id) : null;
            return panel ? [button.clientId, panel.clientId] : null;
        }).filter(pair => pair && !orphans.includes(pair[0]) && !orphans.includes(pair[1]));
        if (orphans.length) {
            __unstableMarkNextChangeAsNotPersistent?.();
            removeBlocks(orphans, false);
        }
    }, [buttons.map(button => button.clientId).join(), panels.map(panel => panel.clientId).join(), JSON.stringify(buttons.map(button => button.attributes.url)), JSON.stringify(panels.map(panel => panel.attributes.id))]);

    //===> Options: the panel shown first and the hash URL, saved as data-active / data-hash <===//
    const active = Math.min(parseInt(htmlAttribute(attributes, 'data-active')) || 0, Math.max(panels.length - 1, 0));
    const hash = htmlAttribute(attributes, 'data-hash') === 'true';
    const set_option = (target) => {
        const name = target.getAttribute('name');
        if (name === 'active') setAttributes({htmlAttributes: withHtmlAttribute(attributes, 'data-active', parseInt(target.value) ? target.value : '')});
        if (name === 'hash') setAttributes({htmlAttributes: withHtmlAttribute(attributes, 'data-hash', target.checked ? 'true' : '')});
    };

    //===> The Panel Shown in the Canvas: the one holding the selection, or the selected button's panel <===//
    const selectedIndex = Math.max(panels.findIndex(panel => selectedPath.includes(panel.clientId)), buttons.findIndex(button => selectedPath.includes(button.clientId)));
    const [current, setCurrent] = useState(active);
    useEffect(() => { if (selectedIndex > -1) setCurrent(selectedIndex); }, [selectedIndex]);
    const shown = Math.min(current, Math.max(panels.length - 1, 0));
    const [showAll, setShowAll] = useState(false);

    //===> Keep the Parts in Step: unique panel ids, the hidden class on the panels not shown first, each button linked to its panel <===//
    useEffect(() => {
        const used = new Set(), ids = [];
        panels.forEach((panel, index) => {
            let id = `${panel.attributes.id || ''}`.trim();
            if (!/^[A-Za-z][\w-]*$/.test(id) || used.has(id)) id = `tab-${panel.clientId.slice(0, 8)}`;
            used.add(id);
            ids.push(id);
            const className = toggleClass(panel.attributes.className, 'hidden', index !== active);
            if (id !== panel.attributes.id || className !== panel.attributes.className) {
                __unstableMarkNextChangeAsNotPersistent?.();
                updateBlockAttributes(panel.clientId, {id, className});
            }
        });
        buttons.forEach((button, index) => {
            //===> Only a button with no link: one linked to a deleted panel is removed with it (above) <===//
            const target = `${button.attributes.url || ''}`.replace(/^#/, '');
            if (!ids[index] || (button.attributes.isLink && !['', 'none'].includes(target))) return;
            __unstableMarkNextChangeAsNotPersistent?.();
            updateBlockAttributes(button.clientId, {isLink: true, url: `#${ids[index]}`});
        });
    }, [JSON.stringify(panels.map(panel => [panel.clientId, panel.attributes.id, panel.attributes.className])), JSON.stringify(buttons.map(button => [button.clientId, button.attributes.url, button.attributes.isLink])), active]);

    //===> Add a Tab: a copy of the last button and of the last panel (its styling kept, its content new) <===//
    const addTab = () => {
        const lastPanel = panels[panels.length - 1], lastButton = buttons[buttons.length - 1];
        const label = sprintf(__("Tab %d", "pds-blocks"), panels.length + 1);
        if (lastButton && navId) {
            const buttonParent = wp.data.select('core/block-editor').getBlockRootClientId(lastButton.clientId);
            insertBlock(cloneBlock(lastButton, {label, url: ''}), undefined, buttonParent, false);
        }
        if (lastPanel) insertBlock(cloneBlock(lastPanel, {id: '', className: toggleClass(lastPanel.attributes.className, 'hidden', true)}, toBlocks(panelContent())), undefined, panelsParent, false);
        setCurrent(panels.length);
    };

    //===> Render: the toolbar, the options, and the rule that hides the other panels in the canvas <===//
    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="plus" label={__("Add Tab", "pds-blocks")} onClick={addTab} />
                <ToolbarButton icon="editor-ul" label={__("Show All Panels", "pds-blocks")} isPressed={showAll} onClick={() => setShowAll(!showAll)} />
            </ToolbarGroup>
        </BlockControls>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Tabs", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`active-${active}-${panels.length}`} name="active" label={__("Shown First", "pds-blocks")} value={`${active}`} onChange={set_option} options={panels.map((panel, index) => ({label: buttons[index]?.attributes.label?.replace(/<[^>]+>/g, '') || sprintf(__("Tab %d", "pds-blocks"), index + 1), value: `${index}`}))} /></div>
                </div>
                <OptionChips items={[{name: "hash", label: __("Hash URL", "pds-blocks"), checked: hash, onChange: set_option}]} />
            </PanelBody>
        </InspectorControls>
        {showAll || panels.length < 2 ? null : <style>{panels.filter((panel, index) => index !== shown).map(panel => `[data-block="${panel.clientId}"]`).join(', ') + ' {display: none !important;}'}</style>}
        <style>{panels.map(panel => `[data-block="${panel.clientId}"]::before {content: "#${`${panel.attributes.id || ''}`.replace(/[^\w-]/g, '')}" !important;}`).join(' ')}</style>
        {buttons[shown] ? <style>{`[data-block="${buttons[shown].clientId}"] {outline: 2px solid currentColor; outline-offset: 2px;}`}</style> : null}
    </>);
}

/*====> Accordion Helper <====*/
export function AccordionHelper({attributes, setAttributes, clientId}) {
    //===> Read the Items: the blocks that hold a trigger <===//
    const items = useSelect(select => findParts(select('core/block-editor').getBlocks(clientId), block => (block.innerBlocks || []).some(child => hasClass(child.attributes, 'accordion-btn')), isNested).map(part => part.block), [clientId]);
    const {insertBlock} = useDispatch('core/block-editor');

    //===> Add an Item: a copy of the last one (its wrapper too when it is in a column), closed, with new text <===//
    const addItem = () => {
        const store = wp.data.select('core/block-editor'), last = items[items.length - 1];
        if (!last) return insertBlock(toBlocks([accordionItem(__("New question", "pds-blocks"))])[0], undefined, clientId, false);
        const copyItem = (item) => cloneBlock(item, {}, item.innerBlocks.map(child => {
            if (hasClass(child.attributes, 'accordion-btn')) return cloneBlock(child, {content: __("New question", "pds-blocks"), className: toggleClass(child.attributes.className, 'px-collapse-active', false)});
            if (hasClass(child.attributes, 'accordion-content')) return cloneBlock(child, {className: toggleClass(toggleClass(child.attributes.className, 'px-collapse-active', false), 'hidden', true)}, toBlocks(itemContent()));
            return cloneBlock(child);
        }));
        const parent = store.getBlockRootClientId(last.clientId);
        //===> The item is wrapped (a Grid Column, or a Group) inside the accordion: copy the wrapper <===//
        if (parent && parent !== clientId && store.getBlock(parent).innerBlocks.length === 1) {
            const wrapper = store.getBlock(parent);
            return insertBlock(cloneBlock(wrapper, {}, [copyItem(last)]), undefined, store.getBlockRootClientId(parent), false);
        }
        insertBlock(copyItem(last), undefined, parent, false);
    };

    //===> Open on Hover: the px-accordion-hover class <===//
    const hover = hasClass(attributes, 'px-accordion-hover');
    const set_hover = (target) => setAttributes({className: toggleClass(attributes.className, 'px-accordion-hover', target.checked)});

    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="plus" label={__("Add Item", "pds-blocks")} onClick={addItem} />
            </ToolbarGroup>
        </BlockControls>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Accordion", "pds-blocks")} initialOpen={true}>
                <OptionChips items={[{name: "hover", label: __("Open on Hover", "pds-blocks"), checked: hover, onChange: set_hover}]} />
            </PanelBody>
        </InspectorControls>
    </>);
}

/*====> Convert the First Tabs and Accordion Blocks (2.0.0-alpha, not released) to Group Blocks <====*/
//===> Shared Styling Attributes the old wrappers had <===//
const styling = (attributes) => ({style: attributes.style || {}, typography: attributes.typography || {}, responsive: attributes.responsive || {}, metadata: attributes.metadata || {}});
const columnSize = (value) => /^\d+$/.test(`${value}`) ? `${value}` : undefined;

//===> Tabs: setting (color, size, shape, align, active, hash, grid, stacked, nav*, panels*, gap) and the Tab Panel blocks <===//
export const convertTabs = (attributes, panels) => {
    const setting = {active: 0, hash: false, color: 'primary', size: 'small', shape: 'radius-md', align: '', ...attributes.setting};
    const active = Math.min(parseInt(setting.active) || 0, Math.max(panels.length - 1, 0));
    const buttonStyle = {background: {type: 'color', value: `bg-${setting.color || 'primary'}`}, support: ['enable-margin', 'enable-radius'], mb: 10, radius: setting.shape || 'radius-md', ...(setting.stacked ? {} : {me: 10})};
    const buttons = panels.map((panel, index) => createBlock('phenix/button', {isLink: true, url: `#${panel.attributes.panelId || ''}`, label: panel.attributes.title || sprintf(__("Tab %d", "pds-blocks"), index + 1), outline: 'outline', size: setting.size || 'normal', style: buttonStyle}));
    const panelBlocks = panels.map((panel, index) => createBlock('phenix/group', {className: `tab-panel${index === active ? '' : ' hidden'}`, id: panel.attributes.panelId || '', metadata: {name: __("Tab Panel", "pds-blocks")}}, panel.innerBlocks));
    const navFlexbox = {...(setting.stacked ? {stacked: 'flow-columns'} : {}), ...(setting.align && !setting.stacked ? {align: setting.align} : {})};
    const wrapper = {...styling(attributes), className: 'px-tabs', htmlAttributes: [...(active ? [{name: 'data-active', value: `${active}`}] : []), ...(setting.hash ? [{name: 'data-hash', value: 'true'}] : [])]};
    if (!wrapper.htmlAttributes.length) delete wrapper.htmlAttributes;

    //===> Grid Layout: a Grid Row with the buttons and the panels in columns <===//
    if (setting.grid || setting.vertical) {
        const sizes = (key, fallback) => {
            const responsive = {};
            ['sm', 'md', 'lg', 'xl'].forEach(screen => {
                const size = columnSize(setting[`${key}-${screen}`] ?? (screen === 'md' ? fallback : undefined));
                if (size) responsive[`size-${screen}`] = size;
            });
            return {size: columnSize(setting[key]) || '12', responsive};
        };
        return createBlock('phenix/group', wrapper, [createBlock('phenix/row', {flexbox: setting.gap ? {gpx: `${setting.gap}`.replace('gpx-', '')} : {}}, [
            createBlock('phenix/column', {...sizes('nav', '3'), className: 'tabs-navigation custom', isFlexbox: true, flexbox: navFlexbox, metadata: {name: __("Tabs Buttons", "pds-blocks")}, style: {support: ['enable-margin'], mb: 20, 'mb-md': 0}}, buttons),
            createBlock('phenix/column', {...sizes('panels', '9'), className: 'tabs-panels', metadata: {name: __("Tabs Panels", "pds-blocks")}}, panelBlocks),
        ])]);
    }

    return createBlock('phenix/group', wrapper, [
        createBlock('phenix/group', {className: 'tabs-navigation custom', isFlexbox: true, flexbox: navFlexbox, metadata: {name: __("Tabs Buttons", "pds-blocks")}, style: {support: ['enable-margin'], mb: 10}}, buttons),
        createBlock('phenix/group', {className: 'tabs-panels', metadata: {name: __("Tabs Panels", "pds-blocks")}}, panelBlocks),
    ]);
};

//===> Accordion: setting (design, icon, size, weight, tagName, hover, grid, item*, gap) and the Accordion Item blocks <===//
export const convertAccordion = (attributes, items) => {
    const setting = {design: 'boxed', icon: 'fas fa-plus', tagName: 'h3', size: 'fs-16', weight: 'weight-medium', ...attributes.setting};
    const itemStyles = {
        boxed: accordionItem('')[1].style,
        lined: {support: ['enable-border'], 'border-bottom': 1, 'border-style': 'border-solid', 'border-color': {type: 'color', value: 'border-alpha-10'}},
        plain: {support: ['enable-margin'], mb: 10},
    };
    const padding = {boxed: [15, 20], lined: [15, 0], plain: [10, 0]}[setting.design] || [15, 20];

    const itemBlocks = items.map(item => {
        const open = !!item.attributes.open;
        const block = createBlock('phenix/group', {className: 'accordion-item', metadata: {name: __("Accordion Item", "pds-blocks")}, style: itemStyles[setting.design] || itemStyles.boxed}, [
            createBlock('phenix/text', {
                type: 'headline', tagName: setting.tagName || 'h3', content: item.attributes.title || '', metadata: {name: __("Accordion Trigger", "pds-blocks")},
                className: `accordion-btn mouse-pointer display-flex flow-reverse flow-nowrap align-center-y align-between icon-end${open ? ' px-collapse-active' : ''}`,
                typography: {size: setting.size, weight: setting.weight},
                style: {...(setting.icon ? {hasIcon: true, icon: setting.icon} : {}), support: ['enable-padding', 'enable-margin'], pdt: padding[0], pdb: padding[0], ...(padding[1] ? {pds: padding[1], pde: padding[1]} : {}), mb: 0},
            }),
            createBlock('phenix/group', {className: `accordion-content${open ? ' px-collapse-active' : ' hidden'}`, metadata: {name: __("Accordion Content", "pds-blocks")}, style: {support: ['enable-padding'], pdb: padding[0] + 5, ...(padding[1] ? {pds: padding[1], pde: padding[1]} : {})}}, item.innerBlocks),
        ]);
        if (!setting.grid) return block;
        const responsive = {};
        ['sm', 'md', 'lg', 'xl'].forEach(screen => { const size = columnSize(setting[`item-${screen}`]); if (size) responsive[`size-${screen}`] = size; });
        return createBlock('phenix/column', {size: columnSize(setting.item) || '12', responsive}, [block]);
    });

    const className = `px-accordion${setting.hover ? ' px-accordion-hover' : ''}`;
    if (!setting.grid) return createBlock('phenix/group', {...styling(attributes), className}, itemBlocks);
    return createBlock('phenix/group', {...styling(attributes), className}, [createBlock('phenix/row', {flexbox: setting.gap ? {gpx: `${setting.gap}`.replace('gpx-', '')} : {}}, itemBlocks)]);
};

//===> Convert to Group Blocks from a child of the first blocks (Tab Panel, Accordion Item): converts its Tabs or Accordion <===//
export function ConvertParentButton({clientId, parentName, convert}) {
    const {replaceBlocks} = useDispatch('core/block-editor');
    const parentId = useSelect(select => select('core/block-editor').getBlockParentsByBlockName(clientId, parentName, true)[0], [clientId]);
    if (!parentId) return null;
    const run = () => {
        const store = wp.data.select('core/block-editor');
        replaceBlocks(parentId, convert(store.getBlockAttributes(parentId), store.getBlocks(parentId)));
    };
    return (<BlockControls>
        <ToolbarGroup>
            <ToolbarButton icon="update" label={__("Convert to Group Blocks", "pds-blocks")} onClick={run} />
        </ToolbarGroup>
    </BlockControls>);
}

/*====> Countdown Timer Helper: the options timer() reads, saved as data-* attributes <====*/
export function TimerHelper({attributes, setAttributes, clientId}) {
    const type = htmlAttribute(attributes, 'data-type') === 'stopwatch' ? 'stopwatch' : 'countdown',
          date = htmlAttribute(attributes, 'data-date') || '',
          time = htmlAttribute(attributes, 'data-time') || '',
          message = htmlAttribute(attributes, 'data-message') || '';
    const set_option = (target) => setAttributes({htmlAttributes: withHtmlAttribute(attributes, `data-${target.getAttribute('name')}`, target.value)});

    //===> The Units in the Timer: a number Text with the days, hours, minutes or seconds class <===//
    const units = useSelect(select => findParts(select('core/block-editor').getBlocks(clientId), block => TIMER_UNITS().some(unit => hasClass(block.attributes, unit.name)), () => false).map(part => TIMER_UNITS().find(unit => hasClass(part.block.attributes, unit.name)).name), [clientId]);
    const {insertBlock} = useDispatch('core/block-editor');
    const missing = TIMER_UNITS().filter(unit => !units.includes(unit.name));

    return (<>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Countdown Timer", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`type-${type}`} name="type" label={__("Type", "pds-blocks")} value={type} onChange={set_option} options={[{label: __("Countdown", "pds-blocks"), value: "countdown"}, {label: __("Stopwatch", "pds-blocks"), value: "stopwatch"}]} /></div>
                    {type === 'stopwatch'
                        ? <div><PhenixInput key={`time-sw-${time}`} name="time" label={__("Stop At (hh:mm:ss)", "pds-blocks")} value={time} onChange={set_option} placeholder="01:30" /></div>
                        : <div><PhenixInput key={`date-${date}`} type="date" name="date" label={__("Date", "pds-blocks")} value={date} onChange={set_option} /></div>}
                </div>
                <div className='pds-field-pair'>
                    {type !== 'stopwatch' ? <div><PhenixInput key={`time-${time}`} type="time" name="time" label={__("Time", "pds-blocks")} value={time} onChange={set_option} /></div> : null}
                    <div><PhenixInput key={`message-${message}`} name="message" label={__("Time Up Message", "pds-blocks")} value={message} onChange={set_option} placeholder={__("Time is up.", "pds-blocks")} /></div>
                </div>
                {type === 'stopwatch' ? <p className='fs-12 color-gray mb-10'>{__("A stopwatch shows the units of its time: hh:mm:ss hours, minutes and seconds; mm:ss minutes and seconds. Delete the units it does not use.", "pds-blocks")}</p> : null}
                {missing.length ? <div className='flexbox gpx-5'>{missing.map(unit => <button key={unit.name} type="button" className='btn tiny light radius-sm me-5 mb-5' onClick={() => insertBlock(toBlocks([timerUnit(unit.name, unit.label)])[0], TIMER_UNITS().findIndex(item => item.name === unit.name), clientId, false)}>{`+ ${unit.label}`}</button>)}</div> : null}
            </PanelBody>
        </InspectorControls>
    </>);
}

//===> Countdown Timer of 2.0.0-alpha: setting (type, date, time, message, labels, boxed, size, weight, align) <===//
export const convertTimer = (attributes) => {
    const setting = {type: 'countdown', date: '', time: '00:00', message: '', labels: true, boxed: false, size: 'fs-30', weight: 'weight-bold', align: 'align-center-x', ...attributes.setting};
    const htmlAttributes = [{name: 'data-type', value: setting.type === 'stopwatch' ? 'stopwatch' : 'countdown'}, {name: 'data-time', value: `${setting.time || '00:00'}`}];
    if (setting.type !== 'stopwatch' && setting.date) htmlAttributes.push({name: 'data-date', value: `${setting.date}`});
    if (setting.message) htmlAttributes.push({name: 'data-message', value: `${setting.message}`});
    let units = TIMER_UNITS();
    if (setting.type === 'stopwatch') units = units.slice(4 - Math.min(Math.max(`${setting.time || ''}`.split(':').length, 1), 3));
    return createBlock('phenix/group', {...styling(attributes), className: 'px-timer', isFlexbox: true, flexbox: setting.align ? {align: setting.align} : {}, htmlAttributes},
        toBlocks(units.map(unit => timerUnit(unit.name, setting.labels ? unit.label : '', {size: setting.size, weight: setting.weight}, setting.boxed))));
};
