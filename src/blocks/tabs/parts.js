/*
 * Tabs built from dedicated blocks (owner review, 2026-12-21): Tabs > Tabs Navigation > Tab Button, Tabs > Tabs Panels > Tab Panel.
 * The containers are built on the Group (../group/edit.js, part) and the button on the Button (../button/edit.js, part),
 * so they keep the shared option sets. The markup is the one tabs() reads (src/scripts/components/tabs.ts).
 * ===> 01 - Templates
 * ===> 02 - Copy Style to All
 * ===> 03 - Tabs Tools: pairs, panel ids, Add Tab, layout, the panel shown in the canvas
 * ===> 04 - Conversions: the Tabs Group variation and the first Tabs block
*/

//====> WP Modules <====//
import {__, sprintf} from '@wordpress/i18n';
import {useEffect, useRef, useState} from '@wordpress/element';
import {cloneBlock, createBlock} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, ToolbarGroup, ToolbarButton} from '@wordpress/components';
import {BlockControls, InspectorControls} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import {panelContent, toBlocks} from '../group/components';

/*====> Templates <====*/
//===> A Tab Button: an outline Phenix button; its link to the panel is set by the Tabs block <===//
export const tabButton = (label) => ['phenix/tab-button', {
    label, outline: 'outline', size: 'small',
    style: {background: {type: 'color', value: 'bg-primary'}, support: ['enable-margin', 'enable-radius'], me: 10, mb: 10, radius: 'radius-md'},
}];
export const tabPanel = (content = panelContent()) => ['phenix/tab-panel', {}, content];
export const tabsTemplate = () => [
    ['phenix/tabs-navigation', {isFlexbox: true, style: {support: ['enable-margin'], mb: 20}}, [tabButton(__("Tab 1", "pds-blocks")), tabButton(__("Tab 2", "pds-blocks"))]],
    ['phenix/tabs-panels', {}, [tabPanel(), tabPanel()]],
];

/*====> Copy Style to All: the styling of this block to the others of its kind in the same wrapper (or, with within, under the nearest block of that name), in one undo step <====*/
export const BUTTON_STYLE = ['type', 'size', 'outline', 'icon', 'iconEnd', 'iconLabel', 'style', 'typography', 'responsive', 'states'];
export const GROUP_STYLE = ['tagName', 'isFlexbox', 'flexbox', 'style', 'typography', 'responsive'];
const pick = (attributes, keys) => Object.fromEntries(keys.filter(key => attributes[key] !== undefined).map(key => [key, key === 'metadata' && Array.isArray(attributes[key]) ? {} : JSON.parse(JSON.stringify(attributes[key]))]));

export function CopyStyleButton({clientId, keys, label, within}) {
    const {updateBlockAttributes} = useDispatch('core/block-editor');
    const copy = () => {
        const store = wp.data.select('core/block-editor'),
              block = store.getBlock(clientId),
              scope = within ? store.getBlockParentsByBlockName(clientId, within, true)[0] : store.getBlockRootClientId(clientId),
              others = within ? store.getClientIdsOfDescendants([scope]).map(id => store.getBlock(id)) : store.getBlocks(scope),
              siblings = others.filter(item => item && item.name === block.name && item.clientId !== clientId).map(item => item.clientId);
        if (siblings.length) updateBlockAttributes(siblings, pick(block.attributes, keys));
    };
    return (<ToolbarGroup>
        <ToolbarButton icon="admin-appearance" label={label || __("Copy Style to All", "pds-blocks")} onClick={copy} />
    </ToolbarGroup>);
}

//====> HTML Attributes: read and write one data-* value <====//
const htmlAttribute = (attributes, name) => (Array.isArray(attributes.htmlAttributes) ? attributes.htmlAttributes : []).find(item => item.name === name)?.value;
const withHtmlAttribute = (attributes, name, value) => {
    const list = (Array.isArray(attributes.htmlAttributes) ? attributes.htmlAttributes : []).filter(item => item.name !== name);
    if (value !== '' && value !== undefined && value !== null) list.push({name, value: `${value}`});
    return list.length ? list : undefined;
};
const validId = (id) => /^[A-Za-z][\w-]*$/.test(id);
const newId = () => `tab-${Math.random().toString(36).slice(2, 10)}`;

/*====> Tabs Tools <====*/
export function TabsTools({attributes, setAttributes, clientId}) {
    //===> Read the Parts <===//
    const {nav, wrap, buttons, panels, selectedPath} = useSelect(select => {
        const store = select('core/block-editor'),
              tree = store.getBlocks(clientId),
              nav = tree.find(block => block.name === 'phenix/tabs-navigation'),
              wrap = tree.find(block => block.name === 'phenix/tabs-panels'),
              selected = store.getSelectedBlockClientId();
        return {
            nav, wrap,
            buttons: (nav?.innerBlocks || []).filter(block => block.name === 'phenix/tab-button'),
            panels: (wrap?.innerBlocks || []).filter(block => block.name === 'phenix/tab-panel'),
            selectedPath: selected ? [selected, ...store.getBlockParents(selected)] : [],
        };
    }, [clientId]);
    const {insertBlock, removeBlocks, moveBlockToPosition, updateBlockAttributes, __unstableMarkNextChangeAsNotPersistent} = useDispatch('core/block-editor');
    const quiet = () => __unstableMarkNextChangeAsNotPersistent?.();

    //===> Options: the panel shown first and the hash URL (data-active / data-hash), and the layout <===//
    const active = Math.min(parseInt(htmlAttribute(attributes, 'data-active')) || 0, Math.max(panels.length - 1, 0));
    const hash = htmlAttribute(attributes, 'data-hash') === 'true';
    const set_option = (target) => {
        const name = target.getAttribute('name');
        if (name === 'active') setAttributes({htmlAttributes: withHtmlAttribute(attributes, 'data-active', parseInt(target.value) ? target.value : '')});
        if (name === 'hash') setAttributes({htmlAttributes: withHtmlAttribute(attributes, 'data-hash', target.checked ? 'true' : '')});
    };

    //===> Layout: Side makes the wrapper a row, the navigation a 3/12 column of stacked buttons and the panels 9/12 (from tablets up); Stacked removes them <===//
    const set_layout = (target) => {
        const side = target.value === 'side';
        setAttributes({layout: side ? 'side' : ''});
        if (nav) {
            const flexbox = {...(nav.attributes.flexbox || {})};
            if (side) flexbox.stacked = 'flow-columns'; else delete flexbox.stacked;
            const responsive = {...(nav.attributes.responsive || {})};
            if (side) responsive['size-md'] = responsive['size-md'] || '3'; else delete responsive['size-md'];
            updateBlockAttributes(nav.clientId, {size: side ? (nav.attributes.size || '12') : '', responsive, flexbox, isFlexbox: true});
        }
        if (wrap) {
            const responsive = {...(wrap.attributes.responsive || {})};
            if (side) responsive['size-md'] = responsive['size-md'] || '9'; else delete responsive['size-md'];
            updateBlockAttributes(wrap.clientId, {size: side ? (wrap.attributes.size || '12') : '', responsive});
        }
    };

    //===> The Panel Shown in the Canvas: the one holding the selection, or the selected button's panel <===//
    const selectedIndex = Math.max(panels.findIndex(panel => selectedPath.includes(panel.clientId)), buttons.findIndex(button => selectedPath.includes(button.clientId)));
    const [current, setCurrent] = useState(active);
    useEffect(() => { if (selectedIndex > -1) setCurrent(selectedIndex); }, [selectedIndex]);
    const shown = Math.min(current, Math.max(panels.length - 1, 0));
    const [showAll, setShowAll] = useState(false);

    //===> Keep the Parts in Step (not persistent, so one undo covers the change that caused it):
    // 1. a deleted button takes its panel with it, and a deleted panel its button (pairs kept from the last run; a block moved elsewhere is not deleted);
    // 2. each panel has a unique id and isActive on the one shown first;
    // 3. a button links to its panel by #id; a button with no panel (inserted, or a copy) gets the next free panel or a new one, and a panel with no button gets a new button, at the same position;
    // 4. the panels follow the order of the buttons, or the buttons the order of the panels (the one the user moved) <===//
    const pairs = useRef(null), order = useRef(null);
    useEffect(() => {
        if (!nav || !wrap) return;
        const store = wp.data.select('core/block-editor'),
              buttonIds = new Set(buttons.map(button => button.clientId)),
              panelIds = new Set(panels.map(panel => panel.clientId)),
              orphans = [];
        (pairs.current || []).forEach(([button, panel]) => {
            if (!buttonIds.has(button) && !store.getBlock(button) && panelIds.has(panel)) orphans.push(panel);
            if (!panelIds.has(panel) && !store.getBlock(panel) && buttonIds.has(button)) orphans.push(button);
        });
        if (orphans.length) {
            pairs.current = (pairs.current || []).filter(([button, panel]) => !orphans.includes(button) && !orphans.includes(panel));
            quiet();
            removeBlocks(orphans, false);
            return;
        }

        //===> Panel Ids and the Panel Shown First <===//
        const used = new Set(), ids = panels.map(panel => {
            let id = `${panel.attributes.id || ''}`.trim();
            if (!validId(id) || used.has(id)) id = `tab-${panel.clientId.slice(0, 8)}`;
            used.add(id);
            return id;
        });
        panels.forEach((panel, index) => {
            const isActive = index === active;
            if (ids[index] !== panel.attributes.id || isActive !== !!panel.attributes.isActive) {
                quiet();
                updateBlockAttributes(panel.clientId, {id: ids[index], isActive});
            }
        });

        //===> Buttons to Panels <===//
        const claimed = new Set(), links = new Map(), unlinked = [];
        buttons.forEach(button => {
            const target = `${button.attributes.url || ''}`.replace(/^#/, '');
            if (ids.includes(target) && !claimed.has(target)) { claimed.add(target); links.set(button.clientId, target); }
            else unlinked.push(button);
        });
        const free = ids.filter(id => !claimed.has(id));
        let changed = false;
        unlinked.forEach(button => {
            const id = free.shift() || newId();
            if (!ids.includes(id)) {
                const last = panels[panels.length - 1];
                quiet();
                insertBlock(last ? cloneBlock(last, {id, isActive: false}, toBlocks(panelContent())) : createBlock('phenix/tab-panel', {id}, toBlocks(panelContent())), buttons.indexOf(button), wrap.clientId, false);
                changed = true;
            }
            quiet();
            updateBlockAttributes(button.clientId, {isLink: true, url: `#${id}`});
            changed = true;
        });
        free.forEach(id => {
            const last = buttons[buttons.length - 1], index = ids.indexOf(id), label = sprintf(__("Tab %d", "pds-blocks"), index + 1);
            const button = last ? cloneBlock(last, {label, url: `#${id}`}) : toBlocks([tabButton(label)])[0];
            button.attributes.url = `#${id}`;
            quiet();
            insertBlock(button, index, nav.clientId, false);
            changed = true;
        });
        if (changed) return;

        //===> Order: the side whose order changed since the last run leads <===//
        const buttonOrder = buttons.map(button => links.get(button.clientId)), panelOrder = [...ids];
        if (order.current && buttonOrder.join() !== panelOrder.join()) {
            const buttonsMoved = order.current.buttons !== buttonOrder.join();
            if (buttonsMoved) buttonOrder.forEach((id, index) => {
                const panel = panels[ids.indexOf(id)];
                if (panel && wp.data.select('core/block-editor').getBlockIndex(panel.clientId) !== index) { quiet(); moveBlockToPosition(panel.clientId, wrap.clientId, wrap.clientId, index); }
            });
            else panelOrder.forEach((id, index) => {
                const button = buttons.find(item => links.get(item.clientId) === id);
                if (button && wp.data.select('core/block-editor').getBlockIndex(button.clientId) !== index) { quiet(); moveBlockToPosition(button.clientId, nav.clientId, nav.clientId, index); }
            });
            return;
        }
        order.current = {buttons: buttonOrder.join(), panels: panelOrder.join()};

        //===> Remember the Pairs <===//
        pairs.current = [...links.entries()].map(([button, id]) => [button, panels[ids.indexOf(id)]?.clientId]).filter(pair => pair[1]);
    }, [nav?.clientId, wrap?.clientId, JSON.stringify(buttons.map(button => [button.clientId, button.attributes.url])), JSON.stringify(panels.map(panel => [panel.clientId, panel.attributes.id, panel.attributes.isActive])), active]);

    //===> Add a Tab: a copy of the last button and of the last panel (its styling kept, its content new) <===//
    const addTab = () => {
        const id = newId(), label = sprintf(__("Tab %d", "pds-blocks"), buttons.length + 1),
              lastButton = buttons[buttons.length - 1], lastPanel = panels[panels.length - 1];
        const button = lastButton ? cloneBlock(lastButton, {label, url: `#${id}`}) : toBlocks([tabButton(label)])[0];
        button.attributes.url = `#${id}`;
        const panel = lastPanel ? cloneBlock(lastPanel, {id, isActive: false}, toBlocks(panelContent())) : createBlock('phenix/tab-panel', {id}, toBlocks(panelContent()));
        if (wrap) insertBlock(panel, undefined, wrap.clientId, false);
        if (nav) { quiet(); insertBlock(button, undefined, nav.clientId, false); }
        setCurrent(panels.length);
    };

    //===> Render: the toolbar, the options, and the rules that show one panel in the canvas <===//
    const tabLabel = (index) => buttons[index]?.attributes.label?.replace(/<[^>]+>/g, '') || sprintf(__("Tab %d", "pds-blocks"), index + 1);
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
                    <div><PhenixSelect key={`layout-${attributes.layout}`} name="layout" label={__("Layout", "pds-blocks")} value={attributes.layout || 'stacked'} onChange={set_layout} options={[{label: __("Stacked", "pds-blocks"), value: 'stacked'}, {label: __("Side (Vertical Tabs)", "pds-blocks"), value: 'side'}]} /></div>
                    <div><PhenixSelect key={`active-${active}-${panels.length}`} name="active" label={__("Shown First", "pds-blocks")} value={`${active}`} onChange={set_option} options={panels.map((panel, index) => ({label: tabLabel(index), value: `${index}`}))} /></div>
                </div>
                <OptionChips items={[{name: "hash", label: __("Hash URL", "pds-blocks"), checked: hash, onChange: set_option}]} />
            </PanelBody>
        </InspectorControls>
        {showAll || panels.length < 2 ? null : <style>{panels.filter((panel, index) => index !== shown).map(panel => `[data-block="${panel.clientId}"]`).join(', ') + ' {display: none !important;}'}</style>}
        <style>{panels.map((panel, index) => `[data-block="${panel.clientId}"]::before {content: "${tabLabel(index).replace(/["\\]/g, '')} · #${`${panel.attributes.id || ''}`.replace(/[^\w-]/g, '')}" !important;}`).join(' ')}</style>
        {buttons[shown] ? <style>{`[data-block="${buttons[shown].clientId}"] {outline: 2px dashed currentColor; outline-offset: 3px;}`}</style> : null}
    </>);
}

/*====> Conversions <====*/
const GROUP_KEYS = ['htmlAttributes', 'visibility', 'metadata', 'tagName', 'isFlexbox', 'flexbox', 'typography', 'style', 'responsive'];
const groupPart = (attributes = {}, extra = {}) => ({...pick(attributes, GROUP_KEYS), ...extra});
const stripClasses = (className, names) => `${className || ''}`.split(/\s+/).filter(name => name && !names.includes(name)).join(' ');

//===> The Tabs Group Variation (2.0.0-alpha): a Group px-tabs holding a navigation (Group or Column) of Buttons and Tab Panel Groups <===//
export const convertGroupTabs = (block) => {
    const walk = (blocks, test, found = []) => { blocks.forEach(item => test(item) ? found.push(item) : walk(item.innerBlocks || [], test, found)); return found; };
    const has = (item, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(item.attributes?.className || '');
    const nav = walk(block.innerBlocks, item => has(item, 'tabs-navigation'))[0],
          panels = walk(block.innerBlocks, item => has(item, 'tab-panel')),
          buttons = nav ? walk(nav.innerBlocks, item => item.name === 'phenix/button') : [],
          wrap = walk(block.innerBlocks, item => has(item, 'tabs-panels'))[0],
          side = nav?.name === 'phenix/column';
    const column = (item) => item?.name === 'phenix/column' ? {size: `${item.attributes.size || ''}`, responsive: item.attributes.responsive || {}} : {};
    const navigation = createBlock('phenix/tabs-navigation', groupPart(nav?.attributes, {isFlexbox: true, className: stripClasses(nav?.attributes.className, ['tabs-navigation', 'custom']), ...column(nav)}),
        buttons.map(button => createBlock('phenix/tab-button', pick(button.attributes, ['label', 'url', 'className', 'metadata', 'htmlAttributes', ...BUTTON_STYLE]))));
    const panelsWrap = createBlock('phenix/tabs-panels', groupPart(wrap?.attributes, {className: stripClasses(wrap?.attributes.className, ['tabs-panels']), ...column(wrap)}),
        panels.map(panel => createBlock('phenix/tab-panel', groupPart(panel.attributes, {id: panel.attributes.id || '', className: stripClasses(panel.attributes.className, ['tab-panel', 'hidden'])}), panel.innerBlocks.map(item => cloneBlock(item)))));
    return createBlock('phenix/tabs', groupPart(block.attributes, {layout: side ? 'side' : '', className: stripClasses(block.attributes.className, ['px-tabs'])}), [navigation, panelsWrap]);
};

//===> The First Tabs Block (2.0.0-alpha): setting (active, hash, color, size, shape, align, grid, stacked, gap) and tabs [{id, title}] <===//
export const migrateFixedTabs = (attributes, innerBlocks) => {
    const setting = {active: 0, hash: false, color: 'primary', size: 'small', shape: 'radius-md', align: '', grid: false, stacked: false, gap: '', ...attributes.setting};
    const side = !!(setting.grid || setting.vertical), stacked = !!(setting.stacked || setting.vertical);
    const htmlAttributes = [];
    if (parseInt(setting.active) > 0) htmlAttributes.push({name: 'data-active', value: `${parseInt(setting.active)}`});
    if (setting.hash) htmlAttributes.push({name: 'data-hash', value: 'true'});
    const titles = attributes.tabs || [];
    const buttons = innerBlocks.map((panel, index) => createBlock('phenix/tab-button', {
        label: titles[index]?.title || panel.attributes.metadata?.name || sprintf(__("Tab %d", "pds-blocks"), index + 1),
        url: `#${panel.attributes.id || titles[index]?.id || ''}`, outline: 'outline', size: setting.size || 'small',
        style: {background: {type: 'color', value: `bg-${setting.color || 'primary'}`}, support: ['enable-margin', 'enable-radius'], ...(stacked ? {mb: 10} : {me: 10, mb: 10}), ...(setting.shape ? {radius: setting.shape} : {})},
    }));
    const flexbox = {...(stacked ? {stacked: 'flow-columns'} : {}), ...(!stacked && setting.align ? {align: setting.align} : {})};
    const navigation = createBlock('phenix/tabs-navigation', {isFlexbox: true, flexbox, style: {support: ['enable-margin'], mb: 20}, ...(side ? {size: '12', responsive: {'size-md': '3'}} : {})}, buttons);
    const panels = createBlock('phenix/tabs-panels', side ? {size: '12', responsive: {'size-md': '9'}} : {}, innerBlocks);
    const defaults = Object.fromEntries(Object.entries(wp.blocks.getBlockType('phenix/tabs')?.attributes || {}).filter(([key, value]) => 'default' in value).map(([key, value]) => [key, JSON.parse(JSON.stringify(value.default))]));
    return [{...defaults, metadata: attributes.metadata && !Array.isArray(attributes.metadata) ? attributes.metadata : {}, htmlAttributes: htmlAttributes.length ? htmlAttributes : undefined, layout: side ? 'side' : '', style: attributes.style || {}, typography: attributes.typography || {}, responsive: attributes.responsive || {}}, [navigation, panels]];
};
