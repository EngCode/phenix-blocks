//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useState} from '@wordpress/element';
import {createBlock} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, ToolbarGroup, ToolbarButton} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import {convertAccordion} from '../group/components';
import {DEFAULTS, itemContent, styleAttributes, wrapperClasses} from './design';
import {gapOptions, sizeOptions} from '../tabs/grid';
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Options Lists <====//
const designs = [
    {label: __("Boxed", "pds-blocks"), value: "boxed"},
    {label: __("Lined", "pds-blocks"), value: "lined"},
    {label: __("Plain", "pds-blocks"), value: "plain"},
];

const icons = [
    {label: __("Plus / Minus", "pds-blocks"), value: "fas fa-plus"},
    {label: __("Chevron", "pds-blocks"), value: "fas fa-chevron-down"},
    {label: __("Angle", "pds-blocks"), value: "fas fa-angle-down"},
    {label: __("Caret", "pds-blocks"), value: "fas fa-caret-down"},
    {label: __("None", "pds-blocks"), value: "none"},
];

const tags = ['h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div'].map(tag => ({label: tag.toUpperCase(), value: tag}));

//===> New Item: an empty title and placeholder content <===//
export const newItem = (title = "") => createBlock('phenix/accordion-item', {title}, itemContent().map(([name, attributes]) => createBlock(name, attributes)));

//====> Edit Mode <====//
export default function Edit({attributes, setAttributes, clientId}) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const setting = {...DEFAULTS, ...attributes.setting};

    //===> Setting Setter: "none" clears the icon <===//
    const set_setting = (target) => {
        const name = target.getAttribute('name'),
              value = target.type === 'checkbox' ? target.checked : (name === 'icon' && target.value === 'none' ? '' : target.value);
        setAttributes({setting: {...attributes.setting, [name]: value}});
    };

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const screenKey = (name) => screen ? `${name}-${screen}` : name;

    //===> Add an Item at the End <===//
    const count = useSelect(select => select('core/block-editor').getBlockCount(clientId), [clientId]);
    const {insertBlock, replaceBlocks} = useDispatch('core/block-editor');
    const addItem = () => insertBlock(newItem(), count, clientId);

    //===> Block Properties <===//
    const renderProps = PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    blockProps.className += ` pds-accordion-editor pds-canvas-label ${wrapperClasses({grid: setting.grid, gap: setting.gap})} ${renderProps.container.className}`;
    blockProps['data-pds-label'] = __("Accordion Wrapper", "pds-blocks");

    //===> Inner Blocks: items only <===//
    const innerBlocksProps = useInnerBlocksProps(blockProps, {
        allowedBlocks: ['phenix/accordion-item'],
        template: [
            ['phenix/accordion-item', {title: __("First question", "pds-blocks"), open: true}, itemContent()],
            ['phenix/accordion-item', {title: __("Second question", "pds-blocks")}, itemContent()],
        ],
        renderAppender: false,
    });

    //===> Render <===//
    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="update" label={__("Convert to Group Blocks", "pds-blocks")} onClick={() => replaceBlocks(clientId, convertAccordion(attributes, wp.data.select('core/block-editor').getBlocks(clientId)))} />
                <ToolbarButton icon="plus" label={__("Add Item", "pds-blocks")} onClick={addItem} />
            </ToolbarGroup>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        <InspectorControls>
            {/*===> Accordion Options: the design every item uses <===*/}
            <SectionBar label={__("Accordion Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Items Design", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`design-${setting.design}`} name="design" label={__("Design", "pds-blocks")} value={setting.design} onChange={set_setting} options={designs} /></div>
                    <div><PhenixSelect key={`icon-${setting.icon}`} name="icon" label={__("Icon", "pds-blocks")} value={setting.icon || "none"} onChange={set_setting} options={icons} /></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`size-${setting.size}`} name="size" label={__("Title Size", "pds-blocks")} value={setting.size} onChange={set_setting} options={PhenixBlocks.dataLists.sizes_range.font_sizes.filter(size => typeof size === 'number').map(size => ({label: `${size}`, value: `fs-${size}`}))} /></div>
                    <div><PhenixSelect key={`weight-${setting.weight}`} name="weight" label={__("Title Weight", "pds-blocks")} value={setting.weight} onChange={set_setting} options={PhenixBlocks.dataLists.typography.weights} /></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`tag-${setting.tagName}`} name="tagName" label={__("Title Tag", "pds-blocks")} value={setting.tagName} onChange={set_setting} options={tags} /></div>
                </div>
                <OptionChips items={[
                    {name: "hover", label: __("Open on Hover", "pds-blocks"), checked: setting.hover || false, onChange: set_setting},
                    {name: "grid", label: __("Grid Layout", "pds-blocks"), checked: setting.grid || false, onChange: set_setting},
                ]} />
            </PanelBody>

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Layout: with Grid Layout the Accordion is a row and each item sits in a column <===*/}
            {setting.grid ? <PanelBody className="pds-ui" title={screenTitle(__("Layout", "pds-blocks"), screen)} initialOpen={true}>
                <div className='pds-field-pair' key={`layout-${screen}`}>
                    <div><PhenixSelect key={`item-${screen}-${setting[screenKey('item')]}`} name={screenKey('item')} label={__("Items Column", "pds-blocks")} value={setting[screenKey('item')] ?? ""} onChange={set_setting} options={sizeOptions()} /></div>
                    {!screen ? <div><PhenixSelect key={`gap-${setting.gap}`} name="gap" label={__("Columns Gap", "pds-blocks")} value={setting.gap || ""} onChange={set_setting} options={gapOptions()} /></div> : null}
                </div>
            </PanelBody> : null}
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>
        <div {...innerBlocksProps} />
    </>);
}
