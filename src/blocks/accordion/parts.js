/*
 * Accordion built from dedicated blocks (owner review, 2026-12-23, the same pattern as Tabs):
 * Accordion > Accordion Item > Accordion Trigger + Accordion Content. The Accordion, the Item and the Content are built
 * on the Group (../group/edit.js, part) and the Trigger on the Text (../text/edit.js, part), so they keep the shared option sets.
 * The markup is the one collapse() reads (src/scripts/features/collapse.ts, started in src/scripts/integration/wordpress.ts):
 * .px-accordion > … .accordion-btn + .accordion-content siblings. In the Grid layout the Accordion is a row and each item sits in a Grid Column.
 * ===> 01 - Templates
 * ===> 02 - Accordion Tools: layout, Open on Hover, Add Item
 * ===> 03 - Item Tools: Open on Load, kept on the trigger and the content
 * ===> 04 - Conversions: the Accordion Group variation and the first Accordion blocks
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect} from '@wordpress/element';
import {cloneBlock, createBlock} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, ToolbarGroup, ToolbarButton} from '@wordpress/components';
import {BlockControls, InspectorControls} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import {itemContent, toBlocks} from '../group/components';

/*====> Templates <====*/
//===> The Trigger's Fixed Classes: the icon (its ::before) at the end; collapse() swaps plus/minus and down/up <===//
export const triggerClasses = (attributes) => `accordion-btn mouse-pointer display-flex flow-reverse flow-nowrap align-center-y align-between icon-end${attributes.open ? ' px-collapse-active' : ''}`;
export const contentClasses = (attributes) => `accordion-content${attributes.open ? ' px-collapse-active' : ' hidden'}`;

//===> Styles of a New Item (boxed), its Trigger and its Content <===//
export const ITEM_STYLE = () => ({support: ['enable-margin', 'enable-radius', 'enable-border'], mb: 15, radius: 'radius-md', background: {type: 'color', value: 'bg-white'}, 'border-top': 1, 'border-bottom': 1, 'border-start': 1, 'border-end': 1, 'border-style': 'border-solid', 'border-color': {type: 'color', value: 'border-alpha-10'}});
const TRIGGER = () => ({typography: {size: 'fs-16', weight: 'weight-medium'}, style: {hasIcon: true, icon: 'fas fa-plus', support: ['enable-padding', 'enable-margin'], pdt: 15, pdb: 15, pds: 20, pde: 20, mb: 0}});
const CONTENT = () => ({style: {support: ['enable-padding'], pds: 20, pde: 20, pdb: 20}});

export const accordionItem = (title, open = false, content = itemContent()) => ['phenix/accordion-item', {open, style: ITEM_STYLE()}, [
    ['phenix/accordion-trigger', {content: title, open, ...TRIGGER()}],
    ['phenix/accordion-content', {open, ...CONTENT()}, content],
]];
export const accordionTemplate = () => [
    accordionItem(__("First question", "pds-blocks"), true),
    accordionItem(__("Second question", "pds-blocks")),
];

//===> The Styling Copy Style to All copies <===//
export const TEXT_STYLE = ['tagName', 'typography', 'style', 'responsive'];

//===> The Defaults of a Block's Current Attributes (a migrated block gets them too) <===//
export const blockDefaults = (name) => Object.fromEntries(Object.entries(wp.blocks.getBlockType(name)?.attributes || {}).filter(([key, value]) => 'default' in value).map(([key, value]) => [key, JSON.parse(JSON.stringify(value.default))]));

//===> A Grid Column for an item in the Grid layout: 12, 6 from tablets up <===//
const itemColumn = (item, size = '12', responsive = {'size-md': '6'}) => createBlock('phenix/column', {size, responsive}, [item]);

/*====> Accordion Tools <====*/
export function AccordionTools({attributes, setAttributes, clientId}) {
    //===> The Items: children, or in a Grid Column child <===//
    const children = useSelect(select => select('core/block-editor').getBlocks(clientId), [clientId]);
    const items = children.flatMap(block => block.name === 'phenix/accordion-item' ? [{item: block, column: null}] : block.innerBlocks.filter(child => child.name === 'phenix/accordion-item').map(child => ({item: child, column: block})));
    const {insertBlock, replaceInnerBlocks} = useDispatch('core/block-editor');

    //===> Layout: Grid puts each item in a Grid Column and makes the Accordion a row; Stacked takes them out <===//
    const set_layout = (target) => {
        const grid = target.value === 'grid';
        setAttributes({layout: grid ? 'grid' : ''});
        replaceInnerBlocks(clientId, items.map(({item, column}) => grid
            ? (column ? cloneBlock(column) : itemColumn(cloneBlock(item)))
            : cloneBlock(item)), false);
    };

    //===> Add an Item: a copy of the last one (and of its column), closed, with new text <===//
    const addItem = () => {
        const last = items[items.length - 1];
        if (!last) {
            const item = toBlocks([accordionItem(__("New question", "pds-blocks"))])[0];
            return insertBlock(attributes.layout === 'grid' ? itemColumn(item) : item, undefined, clientId, false);
        }
        const item = cloneBlock(last.item, {open: false}, last.item.innerBlocks.map(child => {
            if (child.name === 'phenix/accordion-trigger') return cloneBlock(child, {content: __("New question", "pds-blocks"), open: false});
            if (child.name === 'phenix/accordion-content') return cloneBlock(child, {open: false}, toBlocks(itemContent()));
            return cloneBlock(child);
        }));
        insertBlock(last.column ? cloneBlock(last.column, {}, [item]) : item, undefined, clientId, false);
    };

    //===> Open on Hover: px-accordion-hover <===//
    const set_hover = (target) => setAttributes({hover: !!target.checked});

    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="plus" label={__("Add Item", "pds-blocks")} onClick={addItem} />
            </ToolbarGroup>
        </BlockControls>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Accordion", "pds-blocks")} initialOpen={true}>
                <div className='mb-15'><PhenixSelect key={`layout-${attributes.layout}`} name="layout" label={__("Layout", "pds-blocks")} value={attributes.layout || 'stacked'} onChange={set_layout} options={[{label: __("Stacked", "pds-blocks"), value: 'stacked'}, {label: __("Grid (items in columns)", "pds-blocks"), value: 'grid'}]} /></div>
                <OptionChips items={[{name: "hover", label: __("Open on Hover", "pds-blocks"), checked: !!attributes.hover, onChange: set_hover}]} />
            </PanelBody>
        </InspectorControls>
    </>);
}

/*====> Item Tools: Open on Load is saved on the item, and copied to its trigger and content (their classes) <====*/
export function ItemTools({attributes, setAttributes, clientId}) {
    const parts = useSelect(select => select('core/block-editor').getBlocks(clientId).filter(block => ['phenix/accordion-trigger', 'phenix/accordion-content'].includes(block.name)).map(block => [block.clientId, !!block.attributes.open]), [clientId]);
    const {updateBlockAttributes, __unstableMarkNextChangeAsNotPersistent} = useDispatch('core/block-editor');
    const open = !!attributes.open;
    useEffect(() => {
        const changed = parts.filter(([id, value]) => value !== open).map(([id]) => id);
        if (!changed.length) return;
        __unstableMarkNextChangeAsNotPersistent?.();
        updateBlockAttributes(changed, {open});
    }, [open, JSON.stringify(parts)]);

    return (<InspectorControls>
        <PanelBody className="pds-ui" title={__("Accordion Item", "pds-blocks")} initialOpen={true}>
            <OptionChips items={[{name: "open", label: __("Open on Load", "pds-blocks"), checked: open, onChange: (target) => setAttributes({open: !!target.checked})}]} />
        </PanelBody>
    </InspectorControls>);
}

/*====> Conversions <====*/
const GROUP_KEYS = ['htmlAttributes', 'visibility', 'metadata', 'id', 'tagName', 'isFlexbox', 'flexbox', 'typography', 'style', 'responsive'];
const TEXT_KEYS = ['htmlAttributes', 'metadata', 'id', 'tagName', 'content', 'setting', 'typography', 'style', 'responsive'];
const objectOf = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const pick = (attributes = {}, keys) => Object.fromEntries(keys.filter(key => attributes[key] !== undefined).map(key => [key, key === 'metadata' && Array.isArray(attributes[key]) ? {} : JSON.parse(JSON.stringify(attributes[key]))]));
const hasClass = (attributes, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(attributes?.className || '');
const stripClasses = (className, names) => `${className || ''}`.split(/\s+/).filter(name => name && !names.includes(name)).join(' ');
const TRIGGER_CLASSES = ['accordion-btn', 'mouse-pointer', 'display-flex', 'flow-reverse', 'flow-nowrap', 'align-center-y', 'align-between', 'icon-end', 'px-collapse-active'];

//===> The Accordion Group Variation (2.0.0-alpha): a Group px-accordion of Groups holding a Text accordion-btn and a Group accordion-content (items may sit in Grid Columns) <===//
export const convertGroupAccordion = (block) => {
    const isItem = (item) => (item.innerBlocks || []).some(child => hasClass(child.attributes, 'accordion-btn'));
    const convertItem = (item) => {
        const trigger = item.innerBlocks.find(child => hasClass(child.attributes, 'accordion-btn')),
              content = item.innerBlocks.find(child => hasClass(child.attributes, 'accordion-content')),
              open = hasClass(trigger?.attributes, 'px-collapse-active') || hasClass(content?.attributes, 'px-collapse-active');
        return createBlock('phenix/accordion-item', {...pick(item.attributes, GROUP_KEYS), open, className: stripClasses(item.attributes.className, ['accordion-item'])}, [
            createBlock('phenix/accordion-trigger', {...pick(trigger?.attributes, TEXT_KEYS), type: 'headline', open, className: stripClasses(trigger?.attributes.className, TRIGGER_CLASSES)}),
            createBlock('phenix/accordion-content', {...pick(content?.attributes, GROUP_KEYS), open, className: stripClasses(content?.attributes.className, ['accordion-content', 'px-collapse-active', 'hidden'])}, (content?.innerBlocks || []).map(child => cloneBlock(child))),
        ]);
    };

    //===> Items, or Grid Columns holding an item (in a Grid Row, or directly in the Accordion) <===//
    let grid = false;
    const collect = (blocks, found = []) => {
        blocks.forEach(child => {
            if (isItem(child)) found.push(convertItem(child));
            else if (child.name === 'phenix/column' && child.innerBlocks.some(isItem)) { grid = true; found.push(createBlock('phenix/column', pick(child.attributes, ['size', 'responsive', 'style', 'typography', 'flexbox', 'isFlexbox']), child.innerBlocks.filter(isItem).map(convertItem))); }
            else collect(child.innerBlocks || [], found);
        });
        return found;
    };
    const items = collect(block.innerBlocks);
    return createBlock('phenix/accordion', {...pick(block.attributes, GROUP_KEYS), layout: grid ? 'grid' : '', hover: hasClass(block.attributes, 'px-accordion-hover'), className: stripClasses(block.attributes.className, ['px-accordion', 'px-accordion-hover'])}, items);
};

//===> The First Accordion Item (2.0.0-alpha): title, open and the design copied from its Accordion (design, icon, tagName, size, weight) <===//
const DESIGN_STYLES = () => ({
    boxed: ITEM_STYLE(),
    lined: {support: ['enable-border'], 'border-bottom': 1, 'border-style': 'border-solid', 'border-color': {type: 'color', value: 'border-alpha-10'}},
    plain: {support: ['enable-margin'], mb: 10},
});
export const migrateFixedItem = (attributes, innerBlocks) => {
    const design = {design: 'boxed', icon: 'fas fa-plus', tagName: 'h3', size: 'fs-16', weight: 'weight-medium', ...(Array.isArray(attributes.design) ? {} : attributes.design)},
          padding = {boxed: [15, 20], lined: [15, 0], plain: [10, 0]}[design.design] || [15, 20],
          open = !!attributes.open,
          styles = DESIGN_STYLES();
    const trigger = createBlock('phenix/accordion-trigger', {
        content: attributes.title || '', tagName: design.tagName || 'h3', open,
        typography: {size: design.size, weight: design.weight},
        style: {...(design.icon ? {hasIcon: true, icon: design.icon} : {hasIcon: false}), support: ['enable-padding', 'enable-margin'], pdt: padding[0], pdb: padding[0], ...(padding[1] ? {pds: padding[1], pde: padding[1]} : {}), mb: 0},
    });
    const content = createBlock('phenix/accordion-content', {open, style: {support: ['enable-padding'], pdb: padding[0] + 5, ...(padding[1] ? {pds: padding[1], pde: padding[1]} : {})}}, innerBlocks);
    return [{...blockDefaults('phenix/accordion-item'), metadata: objectOf(attributes.metadata), open, style: styles[design.design] || styles.boxed}, [trigger, content]];
};

//===> The First Accordion (2.0.0-alpha): setting (hover, grid, item, item-sm … item-xl, design keys) and its items (already migrated) <===//
const columnSize = (value) => /^\d+$/.test(`${value}`) ? `${value}` : undefined;
export const migrateFixedAccordion = (attributes, innerBlocks) => {
    const setting = attributes.setting || {}, grid = !!setting.grid;
    const responsive = {};
    ['sm', 'md', 'lg', 'xl'].forEach(screen => { const size = columnSize(setting[`item-${screen}`]); if (size) responsive[`size-${screen}`] = size; });
    const items = grid ? innerBlocks.map(item => itemColumn(item, columnSize(setting.item) || '12', responsive)) : innerBlocks;
    return [{...blockDefaults('phenix/accordion'), metadata: objectOf(attributes.metadata), htmlAttributes: attributes.htmlAttributes, layout: grid ? 'grid' : '', hover: !!setting.hover, style: attributes.style || {}, typography: attributes.typography || {}, responsive: attributes.responsive || {}}, items];
};
