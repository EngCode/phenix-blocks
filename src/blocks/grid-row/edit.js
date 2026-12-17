//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useState} from '@wordpress/element';
import {PanelBody, Toolbar, ToolbarGroup} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixInput from "../px-controls/input";
import ScreensTabs from "../px-controls/tabs";
import PxDropDown from '../px-controls/dropdown';
import PhenixNumber from "../px-controls/number";
import OptionControl from '../px-controls/switch';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import AdvancedModal from '../px-controls/advanced-modal';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import SizesSet from '../px-controls/sets/sizes';
import StylesSet from '../px-controls/sets/styles';
import FlexboxSet from '../px-controls/sets/flexbox';
import SliderSet from '../px-controls/sets/slider';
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
    const set_slider = (target, screen) => PhenixBlocks.setObject(target, screen, 'slider', false, attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);

    //===> Sidebar State: the screen the per-screen panels edit, and the panels that are on <===//
    const [screen, setScreen] = useState("");
    const screenPoint = screen ? `-${screen}` : "";
    const isSlider = attributes.flexbox?.slider ? true : false;
    const hasStyle = attributes.flexbox?.['style-support'] ? true : false;

    //===> Slider Fields of the Advanced Modal (wrapper classes share their name with the on/off switch, so only text values show) <===//
    const textValue = (value) => typeof value === "string" ? value : "";
    const sliderAdvanced = {
        arrow: textValue(attributes.slider?.arrow), controls: textValue(attributes.slider?.controls),
        page: textValue(attributes.slider?.page), pagination: textValue(attributes.slider?.pagination),
        sync: textValue(attributes.slider?.sync),
    };

    //===> View Script <===//
    useEffect(() => PhenixBlocks.viewScript(), []);

    //===> Get Block Properties <===//
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps(), isGrid: true});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;
    const innerBlocksProps = useInnerBlocksProps();

    //===> Set Properties <===//
    innerBlocksProps.className += ' row';
    innerBlocksProps.className += ` ${renderProps.blockProps.className}`;
    innerBlocksProps.className += ` ${renderProps.container.className}`;

    //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
    if (attributes.flexbox?.slider?.type === "fade") innerBlocksProps.className.replace('row', '');

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Sizes, Typography and Colors; every other option is in the sidebar (PB-386, PB-500) <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} hasStyle={hasStyle} />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-382) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Grid Row Options <===*/}
            <SectionBar label={__("Grid Row Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Grid Row", "pds-blocks")} initialOpen={true}>
                <OptionChips items={[
                    {name: "slider", value: "boolean", label: __("Slider", "pds-blocks"), checked: attributes.flexbox.slider, onChange: set_flexbox},
                    {name: "style-support", value: "boolean", label: __("Enable Style", "pds-blocks"), checked: attributes.flexbox['style-support'], onChange: set_flexbox},
                    !isSlider && {name: "equals", label: __("Equal Columns", "pds-blocks"), checked: attributes.flexbox.equals, onChange: (target) => set_flexbox(target, "")},
                    {name: "gpy-fix", value: "gpy-fix", label: __("Gap Y fix", "pds-blocks"), checked: attributes.flexbox['gpy-fix']?.length > 0, onChange: (target) => set_flexbox(target, "")},
                ]} />
                {/*===> HTML ID <===*/}
                <div className='pds-field-end'><PhenixInput name="id" label={__("HTML ID", "pds-blocks")} value={attributes.id} onChange={set_value} /></div>
            </PanelBody>
            {/*===> Slider Options: not per screen; slides per view are the columns below <===*/}
            {isSlider ? <PanelBody className="pds-ui" title={__("Slider", "pds-blocks")} initialOpen={true}>
                <SliderSet attributes={attributes} mainSetter={set_slider} flexSetter={set_flexbox} options="basic" />
                {/*===> Advanced: class fields and sync <===*/}
                <AdvancedModal title={__("Grid Row · Advanced slider settings", "pds-blocks")} values={sliderAdvanced} onApply={(changed) => setAttributes({slider: {...attributes.slider, ...changed}})} help={__("Class fields for the arrows and the pagination show when they are on.", "pds-blocks")}>
                    {(draft, setField) => <>
                        {attributes.slider.controls ? <>
                            <div><PhenixInput name="arrow" label={__("Arrows Buttons Classes", "pds-blocks")} value={draft.arrow} onChange={setField} /></div>
                            <div><PhenixInput name="controls" label={__("Arrows Wrapper Classes", "pds-blocks")} value={draft.controls} onChange={setField} /></div>
                        </> : null}
                        {attributes.slider.pagination ? <>
                            <div><PhenixInput name="page" label={__("Pagination Buttons Classes", "pds-blocks")} value={draft.page} onChange={setField} /></div>
                            <div><PhenixInput name="pagination" label={__("Pagination Wrapper Classes", "pds-blocks")} value={draft.pagination} onChange={setField} /></div>
                        </> : null}
                        <div className="is-wide"><PhenixInput name="sync" label={__("Sync with", "pds-blocks")} placeholder="#thumbs-slider" value={draft.sync} onChange={setField} /></div>
                    </>}
                </AdvancedModal>
            </PanelBody> : null}

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Layout <===*/}
            <PanelBody className="pds-ui" title={screenTitle(__("Layout", "pds-blocks"), screen)} initialOpen={true}>
                <div key={`layout${screenPoint}`}>
                    {/*===> Columns: equal columns, or the slides per view <===*/}
                    {isSlider || attributes.flexbox.equals ? <div className={screen ? 'mb-15' : 'pds-field-pair'}>
                        {(screen ? [`cols-${screen}`] : ["cols", "cols-sm"]).map(name => <div key={name}>
                            <PhenixNumber name={name} label={`${isSlider ? __("Slides per view", "pds-blocks") : __("Columns", "pds-blocks")}${name === "cols" ? "" : ` (${name.replace("cols-", "")})`}`} min={0} max={13} value={attributes.flexbox[name] || 0} onChange={(target) => set_flexbox(target)} />
                        </div>)}
                    </div> : null}
                    {/*===> Alignment, Gaps and Flow <===*/}
                    <FlexboxSet screen={screen || undefined} attributes={attributes} mainSetter={set_flexbox} options={isSlider ? "flex-props, grid-props" : null} exclude="equals, gpy-fix" />
                </div>
            </PanelBody>
            {/*===> Sizes, Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} hasStyle={hasStyle} />
        </InspectorControls>

        {/*====> Edit Layout <====*/}
        {attributes.preview ?
            <img src={PreviewImage} alt="" className="fluid" />
        :
        <div {...cleanProps} key={`${uniqueKey}`}>
            <div {...innerBlocksProps}></div>
        </div>
        }
    </>);
}