//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useState} from '@wordpress/element';
import {PanelBody, TextControl, ToolbarGroup, SelectControl} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import ScreensTabs from "../px-controls/tabs";
import PhenixInput from "../px-controls/input";
import PxDropDown from '../px-controls/dropdown';
import PhenixNumber from "../px-controls/number";
import PhenixSelect from '../px-controls/select';
import OptionControl from '../px-controls/switch';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import VisibilityControl from '../px-controls/visibility';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import SizesSet from '../px-controls/sets/sizes';
import StylesSet from '../px-controls/sets/styles';
import FlexboxSet from '../px-controls/sets/flexbox';
import TypographySet from '../px-controls/sets/typography';
import AnimationsSet from '../px-controls/sets/animations';
import PaddingSet from '../px-controls/sets/padding';
import MarginSet from '../px-controls/sets/margin';
import PositionSet from '../px-controls/sets/position';
import EffectsSet from '../px-controls/sets/effects';
import BorderSet from '../px-controls/sets/border';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes }) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_flexbox = (target, screen) => PhenixBlocks.set_flexbox(target, screen, attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);
    const set_responsive = (target, screen) => PhenixBlocks.setObject(target, screen, 'responsive', false, attributes, setAttributes);

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const screenPoint = screen ? `-${screen}` : "";

    //===> Get Block Properties <===//
    const TagName = attributes.tagName;
    const innerBlocksProps = useInnerBlocksProps();
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps(), isColumn: true});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;
    
    //===> Flexbox Layouts <===//
    if (attributes.isFlexbox) innerBlocksProps.className += ` ${renderProps.container.className}`;
    else {blockProps.className += ` ${renderProps.container.className}`;}
    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;
    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Sizes, Typography and Colors; every other option is in the sidebar (PB-386, PB-500) <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-385) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Grid Column Options <===*/}
            <SectionBar label={__("Grid Column Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Grid Column", "pds-blocks")} initialOpen={true}>
                {/*===> HTML Tag and HTML ID <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`tag-${attributes.tagName}`} name="tagName" label={__("HTML Tag", "pds-blocks")} placeholder={__("div", "pds-blocks")} value={attributes.tagName} onChange={set_value} options={PhenixBlocks.dataLists.html_tags} /></div>
                    <div><PhenixInput name="id" label={__("HTML ID", "pds-blocks")} value={attributes.id} onChange={set_value} /></div>
                </div>
                <VisibilityControl attributes={attributes} onChange={set_value} />
                <OptionChips items={[{name: "isFlexbox", value: "boolean", label: __("Flexbox Layout", "pds-blocks"), checked: attributes.isFlexbox || false, onChange: set_value}]} />
            </PanelBody>

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Layout: column size, self alignment and the flexbox options <===*/}
            <PanelBody className="pds-ui" title={screenTitle(__("Layout", "pds-blocks"), screen)} initialOpen={true}>
                <div key={`layout${screenPoint}`}>
                    {/*===> Column Size: "size" on the base screen, responsive size-* on the others <===*/}
                    <div className='row gpx-10 mb-15'>
                        {screen ? <div className='col-12'>
                            <PhenixNumber name={`size-${screen}`} label={`${__("Column Size", "pds-blocks")} (size-${screen})`} min={0} max={13} value={attributes.responsive[`size-${screen}`] || 0} onChange={(target) => set_responsive(target)} />
                        </div> : <>
                            <div className='col-6'><PhenixNumber name="size" label={`${__("Column Size", "pds-blocks")} (size)`} min={0} max={13} value={attributes.size || 0} onChange={set_value} /></div>
                            <div className='col-6'><PhenixNumber name="size-sm" label={`${__("Column Size", "pds-blocks")} (sm)`} min={0} max={13} value={attributes.responsive['size-sm'] || 0} onChange={(target) => set_responsive(target)} /></div>
                        </>}
                    </div>
                    {/*===> Self Align <===*/}
                    <PhenixSelect name={`align-self${screenPoint}`} size="normal" placeholder={__("None", "pds-blocks")} className="stacked-options" label={__("Self Align", "pds-blocks")} value={PhenixBlocks.alignSelfValue(attributes.flexbox, screenPoint)} onChange={set_flexbox} options={[
                        {label: __("Start", "pds-blocks"), value: `align-self${screenPoint}-start`},
                        {label: __("Center", "pds-blocks"), value: `align-self${screenPoint}-center`},
                        {label: __("End", "pds-blocks"), value: `align-self${screenPoint}-end`}
                    ]} />
                    {/*===> Flexbox Layout <===*/}
                    {attributes.isFlexbox ? <div className='mt-20'>
                        <FlexboxSet screen={screen || undefined} attributes={attributes} mainSetter={set_flexbox} options={screen ? "flex-props, align" : "align, flex-props, grid-props"} />
                    </div> : null}
                </div>
            </PanelBody>
            {/*===> Sizes, Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>

        {/*====> Edit Layout <====*/}
        {attributes.preview ?
            <img src={PreviewImage} alt="" className="fluid" />
        :
        <TagName {...cleanProps} key={`${uniqueKey}`}>
            <div {...innerBlocksProps}></div>
        </TagName>
        }
    </>);
}