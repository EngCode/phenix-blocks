//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useRef, useState} from '@wordpress/element';
import {PanelBody} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import {COLORS, DEFAULTS, progressClass, progressData, styleAttributes} from './design';
import PhenixInput from '../px-controls/input';
import PhenixNumber from '../px-controls/number';
import PhenixSelect from '../px-controls/select';
import SectionBar from '../px-controls/section-bar';
import ScreensBar from '../px-controls/screens-bar';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Options Lists <====//
const types = [
    {label: __("Bar", "pds-blocks"), value: "bar"},
    {label: __("Circle", "pds-blocks"), value: "circle"},
    {label: __("Radial", "pds-blocks"), value: "radial"},
];

const labels = [
    {label: __("Value (%)", "pds-blocks"), value: "value"},
    {label: __("Text", "pds-blocks"), value: "text"},
    {label: __("None", "pds-blocks"), value: "none"},
];

//====> Edit Mode <====//
export default function Edit({attributes, setAttributes}) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const setting = {...DEFAULTS, ...attributes.setting};
    const set_setting = (target) => setAttributes({setting: {...attributes.setting, [target.getAttribute('name')]: target.value}});

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");

    //===> Preview: the Phenix script draws into an element React leaves empty, again on every change <===//
    const preview = useRef(null),
          data = progressData(setting);
    useEffect(() => {
        const element = preview.current;
        if (!element || !window.Phenix) return;
        element.innerHTML = '';
        element.className = 'px-progress';
        Object.entries(data).forEach(([name, value]) => element.setAttribute(name, value));
        ['data-label', 'data-size'].forEach(name => !data[name] && element.removeAttribute(name));
        window.Phenix(element).progress();
    }, [JSON.stringify(data)]);

    //===> Block Properties <===//
    const renderProps = PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    blockProps.className += ` pds-progress-editor ${progressClass(attributes)} ${renderProps.container.className}`;

    //===> Render <===//
    return (<>
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        <InspectorControls>
            <SectionBar label={__("Progress Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Progress", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`type-${setting.type}`} name="type" label={__("Type", "pds-blocks")} value={setting.type} onChange={set_setting} options={types} /></div>
                    <div><PhenixNumber key={`value`} name="value" label={__("Value (%)", "pds-blocks")} value={parseInt(setting.value) || 0} onChange={set_setting} min={0} max={100} steps={5} /></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`color-${setting.color}`} name="color" label={__("Color", "pds-blocks")} value={setting.color} onChange={set_setting} options={COLORS.map(color => ({label: color.charAt(0).toUpperCase() + color.slice(1), value: color}))} /></div>
                    <div><PhenixNumber key={`size`} name="size" label={__("Thickness (px)", "pds-blocks")} value={parseInt(setting.size) || 0} onChange={set_setting} min={0} max={60} steps={1} /></div>
                </div>
                {setting.type !== 'circle' ? <div className='pds-field-pair'>
                    <div><PhenixSelect key={`label-${setting.label}`} name="label" label={__("Label", "pds-blocks")} value={setting.label} onChange={set_setting} options={labels} /></div>
                    {setting.label === 'text' ? <div><PhenixInput key={`text-${setting.text}`} name="text" label={__("Label Text", "pds-blocks")} value={setting.text} onChange={set_setting} /></div> : null}
                </div> : null}
            </PanelBody>

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>
        <div {...blockProps}>
            <div ref={preview} className="px-progress"></div>
        </div>
    </>);
}
