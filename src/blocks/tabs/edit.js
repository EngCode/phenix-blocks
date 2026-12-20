//====> WP Modules <====//
import {__, sprintf} from '@wordpress/i18n';
import {useEffect, useState} from '@wordpress/element';
import {createBlock} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {PanelBody, ToolbarGroup, ToolbarButton} from '@wordpress/components';
import {BlockControls, InspectorControls, RichText, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import {convertTabs} from '../group/components';
import {DEFAULTS, panelContent, panelId, styleAttributes, tabsClasses} from './design';
import {gapOptions, sizeOptions} from './grid';
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Options Lists <====//
const colors = ['primary', 'secondary', 'dark', 'gray', 'success', 'danger', 'warning', 'info', 'light'].map(color => ({label: color.charAt(0).toUpperCase() + color.slice(1), value: color}));

const shapes = [
    {label: __("Rounded", "pds-blocks"), value: "radius-md"},
    {label: __("Pills", "pds-blocks"), value: "radius-height"},
    {label: __("Square", "pds-blocks"), value: "radius-none"},
];

const aligns = [
    {label: __("Start", "pds-blocks"), value: ""},
    {label: __("Center", "pds-blocks"), value: "align-center-x"},
    {label: __("End", "pds-blocks"), value: "align-end-x"},
];

//===> New Panel <===//
const newPanel = (title) => createBlock('phenix/tab-panel', {title}, panelContent().map(([name, attributes]) => createBlock(name, attributes)));

//====> Edit Mode <====//
export default function Edit({attributes, setAttributes, clientId}) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const setting = {...DEFAULTS, ...attributes.setting};
    const classes = tabsClasses(setting);

    //===> Setting Setter <===//
    const set_setting = (target) => {
        const name = target.getAttribute('name');
        setAttributes({setting: {...attributes.setting, [name]: target.type === 'checkbox' ? target.checked : (name === 'active' ? parseInt(target.value) || 0 : target.value)}});
    };

    //===> Show Every Panel in the Canvas (editor only), each with its label <===//
    const [showAll, setShowAll] = useState(false);

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const screenKey = (name) => screen ? `${name}-${screen}` : name;

    //===> Panels, and the one that holds the selection <===//
    const {panels, selectedPanel} = useSelect(select => {
        const store = select('core/block-editor'),
              selected = store.getSelectedBlockClientId(),
              path = selected ? [selected, ...store.getBlockParents(selected)] : [];
        const panels = store.getBlocks(clientId);
        return {panels, selectedPanel: panels.findIndex(panel => path.includes(panel.clientId))};
    }, [clientId]);

    const {insertBlock, replaceBlocks, updateBlockAttributes, __unstableMarkNextChangeAsNotPersistent} = useDispatch('core/block-editor');

    //===> The Panel Shown in the Canvas: follows the selection, else the first shown one <===//
    const activeIndex = Math.min(parseInt(setting.active) || 0, Math.max(panels.length - 1, 0));
    const [current, setCurrent] = useState(activeIndex);
    useEffect(() => { if (selectedPanel > -1) setCurrent(selectedPanel); }, [selectedPanel]);
    const shown = Math.min(current, Math.max(panels.length - 1, 0));

    //===> Keep the Panels in Step: unique IDs, the first shown panel, and the buttons list saved on the Tabs <===//
    useEffect(() => {
        const used = new Set(),
              tabs = panels.map((panel, index) => {
                  let id = panelId(panel.attributes.panelId);
                  if (!id || used.has(id)) id = `tab-${panel.clientId.slice(0, 8)}`;
                  used.add(id);
                  const isActive = index === activeIndex;
                  if (id !== panel.attributes.panelId || isActive !== panel.attributes.isActive) {
                      __unstableMarkNextChangeAsNotPersistent?.();
                      updateBlockAttributes(panel.clientId, {panelId: id, isActive});
                  }
                  return {id, title: panel.attributes.title || sprintf(__("Tab %d", "pds-blocks"), index + 1)};
              });
        if (JSON.stringify(tabs) !== JSON.stringify(attributes.tabs || [])) {
            __unstableMarkNextChangeAsNotPersistent?.();
            setAttributes({tabs});
        }
    }, [JSON.stringify(panels.map(panel => [panel.clientId, panel.attributes.panelId, panel.attributes.title, panel.attributes.isActive])), activeIndex]);

    //===> Add a Panel at the End and Show it <===//
    const addPanel = () => {
        insertBlock(newPanel(sprintf(__("Tab %d", "pds-blocks"), panels.length + 1)), panels.length, clientId, false);
        setCurrent(panels.length);
    };

    //===> Block Properties <===//
    const renderProps = PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    blockProps.className += ` pds-tabs-editor ${classes.wrapper} ${renderProps.container.className}`;

    //===> Panels Area <===//
    const innerBlocksProps = useInnerBlocksProps({className: `pds-tabs-panels ${classes.panels.replace('tabs-panels', '')}`}, {
        allowedBlocks: ['phenix/tab-panel'],
        template: [
            ['phenix/tab-panel', {title: __("Tab 1", "pds-blocks")}, panelContent()],
            ['phenix/tab-panel', {title: __("Tab 2", "pds-blocks")}, panelContent()],
        ],
        renderAppender: false,
    });

    //===> Render <===//
    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="update" label={__("Convert to Group Blocks", "pds-blocks")} onClick={() => replaceBlocks(clientId, convertTabs(attributes, wp.data.select('core/block-editor').getBlocks(clientId)))} />
                <ToolbarButton icon="plus" label={__("Add Tab", "pds-blocks")} onClick={addPanel} />
                <ToolbarButton icon="editor-ul" label={__("Show All Panels", "pds-blocks")} isPressed={showAll} onClick={() => setShowAll(!showAll)} />
            </ToolbarGroup>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        <InspectorControls>
            <SectionBar label={__("Tabs Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Tabs", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`active-${activeIndex}-${panels.length}`} name="active" label={__("Shown First", "pds-blocks")} value={`${activeIndex}`} onChange={set_setting} options={(attributes.tabs || []).map((tab, index) => ({label: tab.title, value: `${index}`}))} /></div>
                    <div><PhenixSelect key={`align-${setting.align}`} name="align" label={__("Alignment", "pds-blocks")} value={setting.align} onChange={set_setting} options={aligns} /></div>
                </div>
                <OptionChips items={[
                    {name: "hash", label: __("Hash URL", "pds-blocks"), checked: setting.hash, onChange: set_setting},
                    {name: "grid", label: __("Grid Layout", "pds-blocks"), checked: setting.grid, onChange: set_setting},
                    {name: "stacked", label: __("Stacked Buttons", "pds-blocks"), checked: setting.stacked, onChange: set_setting},
                ]} />
            </PanelBody>
            <PanelBody className="pds-ui" title={__("Buttons", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`color-${setting.color}`} name="color" label={__("Color", "pds-blocks")} value={setting.color} onChange={set_setting} options={colors} /></div>
                    <div><PhenixSelect key={`shape-${setting.shape}`} name="shape" label={__("Shape", "pds-blocks")} value={setting.shape} onChange={set_setting} options={shapes} /></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`size-${setting.size}`} name="size" label={__("Size", "pds-blocks")} value={setting.size} onChange={set_setting} options={[{label: __("Default", "pds-blocks"), value: ""}, ...PhenixBlocks.dataLists.button.sizes]} /></div>
                </div>
            </PanelBody>

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Layout: with Grid Layout the wrapper is a row, the buttons and the panels its columns <===*/}
            {setting.grid ? <PanelBody className="pds-ui" title={screenTitle(__("Layout", "pds-blocks"), screen)} initialOpen={true}>
                <div className='pds-field-pair' key={`layout-${screen}`}>
                    <div><PhenixSelect key={`nav-${screen}-${setting[screenKey('nav')]}`} name={screenKey('nav')} label={__("Buttons Column", "pds-blocks")} value={setting[screenKey('nav')] ?? ""} onChange={set_setting} options={sizeOptions()} /></div>
                    <div><PhenixSelect key={`panels-${screen}-${setting[screenKey('panels')]}`} name={screenKey('panels')} label={__("Panels Column", "pds-blocks")} value={setting[screenKey('panels')] ?? ""} onChange={set_setting} options={sizeOptions()} /></div>
                </div>
                {!screen ? <div className='pds-field-pair'>
                    <div><PhenixSelect key={`gap-${setting.gap}`} name="gap" label={__("Columns Gap", "pds-blocks")} value={setting.gap} onChange={set_setting} options={gapOptions()} /></div>
                </div> : null}
            </PanelBody> : null}
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>
        <div {...blockProps}>
            {/*===> Buttons: click to show a panel, type to rename it <===*/}
            <div className={`${classes.nav.replace('tabs-navigation custom ', 'pds-tabs-nav ')} pds-canvas-label`} data-pds-label={__("Tabs Buttons", "pds-blocks")} role="tablist">
                {panels.map((panel, index) => <div key={panel.clientId} role="tab" aria-selected={index === shown} className={`${classes.button}${index === shown ? ' active' : ''}`} onClick={() => setCurrent(index)}>
                    <RichText tagName="span" value={panel.attributes.title} allowedFormats={[]} placeholder={sprintf(__("Tab %d", "pds-blocks"), index + 1)} onChange={(title) => updateBlockAttributes(panel.clientId, {title})} />
                </div>)}
                <div role="button" tabIndex={0} className={`${classes.button.replace(/\b(primary|secondary|dark|gray|success|danger|warning|info|light)\b/, 'gray')}`} title={__("Add Tab", "pds-blocks")} onClick={addPanel} onKeyDown={(event) => event.key === 'Enter' && addPanel()}>+</div>
            </div>
            {/*===> Only the shown panel is visible in the canvas <===*/}
            {showAll ? null : <style>{`#block-${clientId} > .pds-tabs-panels > .wp-block-phenix-tab-panel:not(:nth-child(${shown + 1})) {display: none;}`}</style>}
            <div {...innerBlocksProps} />
        </div>
    </>);
}
