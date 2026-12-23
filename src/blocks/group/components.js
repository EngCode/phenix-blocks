/*
 * Helpers for components built from Group blocks in 2.0.0-alpha (Tabs, Accordion, Countdown Timer variations, no longer in the inserter):
 * each converts to its dedicated blocks (../tabs, ../accordion, ../timer). Also the content of a new tab panel or accordion item.
 * ===> 01 - Templates
 * ===> 02 - Tabs Helper: panel ids, buttons, the panel shown, and Convert to Tabs Blocks
 * ===> 03 - Accordion Helper: Convert to Accordion Blocks
 * ===> 04 - Countdown Timer Helper: Convert to Countdown Timer Blocks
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
import {convertGroupTabs} from '../tabs/parts';
import {convertGroupAccordion} from '../accordion/parts';
import {convertGroupTimer} from '../timer/parts';

//====> Class Checks <====//
export const hasClass = (attributes, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(attributes?.className || '');
const toggleClass = (className, name, on) => {
    const list = (className || '').split(/\s+/).filter(item => item && item !== name);
    if (on) list.push(name);
    return list.join(' ');
};

/*====> Templates <====*/
//===> The Content of a New Panel or Item <===//
export const panelContent = () => [
    ['phenix/text', {type: 'headline', tagName: 'h3', content: __("Panel title", "pds-blocks"), typography: {size: 'fs-20', weight: 'weight-medium'}, style: {support: ['enable-margin'], mb: 10}}],
    ['phenix/text', {content: __("Panel content goes here. Replace this text with your own, or add any blocks.", "pds-blocks")}],
];
export const itemContent = () => [
    ['phenix/text', {content: __("The answer goes here. Replace this text with your own, or add any blocks.", "pds-blocks"), style: {support: ['enable-margin'], mb: 0}}],
];

//===> Block Arrays to Blocks <===//
export const toBlocks = (template) => template.map(([name, attributes, inner]) => createBlock(name, attributes, inner ? toBlocks(inner) : []));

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

    const {insertBlock, removeBlocks, replaceBlocks, updateBlockAttributes, __unstableMarkNextChangeAsNotPersistent} = useDispatch('core/block-editor');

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
                <ToolbarButton icon="update" label={__("Convert to Tabs Blocks", "pds-blocks")} onClick={() => replaceBlocks(clientId, convertGroupTabs(wp.data.select('core/block-editor').getBlock(clientId)))} />
            </ToolbarGroup>
        </BlockControls>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Tabs", "pds-blocks")} initialOpen={true}>
                <p className='fs-12 color-gray mb-10'>{__("These tabs are built from Groups. Convert them to the Tabs blocks (toolbar) for the navigation, button and panel options.", "pds-blocks")}</p>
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

/*====> Accordion Helper: an Accordion built from Groups (the variation of 2.0.0-alpha) converts to the Accordion blocks <====*/
export function AccordionHelper({clientId}) {
    const {replaceBlocks} = useDispatch('core/block-editor');
    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="update" label={__("Convert to Accordion Blocks", "pds-blocks")} onClick={() => replaceBlocks(clientId, convertGroupAccordion(wp.data.select('core/block-editor').getBlock(clientId)))} />
            </ToolbarGroup>
        </BlockControls>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Accordion", "pds-blocks")} initialOpen={true}>
                <p className='fs-12 color-gray mb-10'>{__("This accordion is built from Groups. Convert it to the Accordion blocks (toolbar) for the item, trigger and content options.", "pds-blocks")}</p>
            </PanelBody>
        </InspectorControls>
    </>);
}

/*====> Countdown Timer Helper: a Countdown Timer built from Groups (the variation of 2.0.0-alpha) converts to the Countdown Timer blocks <====*/
export function TimerHelper({clientId}) {
    const {replaceBlocks} = useDispatch('core/block-editor');
    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="update" label={__("Convert to Countdown Timer Blocks", "pds-blocks")} onClick={() => replaceBlocks(clientId, convertGroupTimer(wp.data.select('core/block-editor').getBlock(clientId)))} />
            </ToolbarGroup>
        </BlockControls>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Countdown Timer", "pds-blocks")} initialOpen={true}>
                <p className='fs-12 color-gray mb-10'>{__("This timer is built from Groups. Convert it to the Countdown Timer blocks (toolbar) for the unit, number and label options. It keeps counting until then.", "pds-blocks")}</p>
            </PanelBody>
        </InspectorControls>
    </>);
}
