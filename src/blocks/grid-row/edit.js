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
import SectionBar from '../px-controls/section-bar';
import MorePanels from '../px-controls/more-panels';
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
    const support = Array.isArray(attributes.style?.support) ? attributes.style.support : [];
    const hasExtraStyles = ["enable-radius", "enable-display", "enable-marquee"].some(flag => support.includes(flag));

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
        {/*====> Settings Toolbar <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Quick Settings", "pds-blocks")}>
                {/*===> Dropdown Button <===*/}
                {attributes.flexbox?.equals || attributes.flexbox?.slider ? <PxDropDown title={__("Columns Number", "pds-blocks")} button={`bg-transparent fs-16 square pxi-columns divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-180">
                    <li key="pds-styles" className='pdt-15 pdb-5 pdx-15 lineheight-150'>
                        <PhenixNumber name={"cols"} icon="pxi-mobile" min={0} max={13} value={attributes.flexbox?.cols || 0} onChange={(target) => set_flexbox(target)} />
                        <PhenixNumber name={"cols-sm"} icon="pxi-mobile" min={0} max={13} value={attributes.flexbox['cols-sm'] || 0} onChange={(target) => set_flexbox(target)} />
                        <PhenixNumber name={`cols-md`} icon="pxi-tablet" min={0} max={13} value={attributes.flexbox[`cols-md`] || 0} onChange={(target) => set_flexbox(target)} />
                        <PhenixNumber name={`cols-lg`} icon="pxi-desktop" min={0} max={13} value={attributes.flexbox[`cols-lg`] || 0} onChange={(target) => set_flexbox(target)} />
                        <PhenixNumber name={`cols-xl`} icon="pxi-stretch-full-width" min={0} max={13} value={attributes.flexbox[`cols-xl`] || 0} onChange={(target) => set_flexbox(target)} />
                    </li>
                </PxDropDown>:null}
                {/*===> Dropdown Button <===*/}
                <PxDropDown title={__("Sizes Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-aspect-ratio divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-320" >
                    <li key="sizes" className='pdy-15 pdx-15 lineheight-150'>
                        <ScreensTabs
                            sm={(screen) => <SizesSet attributes={attributes} mainSetter={set_style} />}
                            md={(screen) => <SizesSet screen={screen} attributes={attributes} mainSetter={set_style} />}
                            lg={(screen) => <SizesSet screen={screen} attributes={attributes} mainSetter={set_style} />}
                            xl={(screen) => <SizesSet screen={screen} attributes={attributes} mainSetter={set_style} />}
                        />
                    </li>
                </PxDropDown>
                {/*===> Dropdown Button <===*/}
                {attributes.flexbox['style-support'] ?<>
                    <PxDropDown title={__("Style Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-styles divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-styles" className='pdt-15 pdb-5 pdx-15 lineheight-150'>
                            <StylesSet key={`styles-${uniqueKey}`} attributes={attributes} setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} mainSetter={set_style} colorSetter={set_typography} options="text-colors, background" />
                        </li>
                    </PxDropDown>
                    {/*===> Dropdown Button <===*/}
                    <PxDropDown title={__("Typography Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-typography divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-typography" className='pdt-15 pdx-15 lineheight-150'>
                            <ScreensTabs
                                sm={(screen) => <TypographySet key={`typography-${uniqueKey}`} attributes={attributes} mainSetter={set_typography} />}
                                md={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" />}
                                lg={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" />}
                                xl={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" />}
                            />
                        </li>
                    </PxDropDown>
                </>: null}
                {/*===> Dropdown Button <===*/}
                {attributes.style?.support?.includes('enable-animations') ?
                    <PxDropDown title={__("Animation Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-play divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-animations" className='pdt-15 pdx-15 lineheight-150'>
                            {/*===> Animations <===*/}
                            <AnimationsSet attributes={attributes} mainSetter={set_style} />
                        </li>
                    </PxDropDown>
                :null}
                {/*===> Dropdown Button <===*/}
                {attributes.style?.support?.includes('enable-padding') ?
                    <PxDropDown title={__("Padding Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-sides-axial divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-padding" className='pdy-15 pdx-15 lineheight-150'>
                            <ScreensTabs
                                sm={(screen) => <PaddingSet attributes={attributes} attrSetter={setAttributes} screen="" mainSetter={target => set_style(target, "")} />}
                                md={(screen) => <PaddingSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                lg={(screen) => <PaddingSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                xl={(screen) => <PaddingSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                            />
                        </li>
                    </PxDropDown>
                :null}
                {/*===> Dropdown Button <===*/}
                {attributes.style?.support?.includes('enable-margin') ?
                    <PxDropDown title={__("Margin Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-sides-all divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-margin" className='pdy-15 pdx-15 lineheight-150'>
                            <ScreensTabs
                                sm={(screen) => <MarginSet attributes={attributes} attrSetter={setAttributes} screen="" mainSetter={target => set_style(target, "")} />}
                                md={(screen) => <MarginSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                lg={(screen) => <MarginSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                xl={(screen) => <MarginSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                            />
                        </li>
                    </PxDropDown>
                :null}
                {/*===> Dropdown Button <===*/}
                {attributes.style?.support?.includes('enable-position') ?
                    <PxDropDown title={__("Position Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-position-center divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-margin" className='pdy-15 pdx-15 lineheight-150'>
                            <ScreensTabs
                                sm={(screen) => <PositionSet attributes={attributes} attrSetter={setAttributes} screen="" mainSetter={target => set_style(target, "")} />}
                                md={(screen) => <PositionSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                lg={(screen) => <PositionSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                xl={(screen) => <PositionSet attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                            />
                        </li>
                    </PxDropDown>
                :null}
                {/*===> Dropdown Button <===*/}
                {attributes.style?.support?.includes('enable-border') ?
                    <PxDropDown title={__("Border Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-border divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-margin" className='pdy-15 pdx-15 lineheight-150'>
                            {/*===> Border Size <===*/}
                            <ScreensTabs
                                sm={(screen) => <BorderSet setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} attributes={attributes} attrSetter={setAttributes} screen="" mainSetter={target => set_style(target, "")} />}
                                md={(screen) => <BorderSet setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                lg={(screen) => <BorderSet setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                                xl={(screen) => <BorderSet setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} attributes={attributes} attrSetter={setAttributes} screen={`-${screen}`} mainSetter={target => set_style(target, "")} />}
                            />
                        </li>
                    </PxDropDown>
                :null}
                {/*===> Dropdown Button <===*/}
                {attributes.style?.support?.includes('enable-effects') ?
                    <PxDropDown title={__("Effects Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-shadow divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="pds-margin" className='pdy-15 pdx-15 lineheight-150'>
                            <EffectsSet attributes={attributes} mainSetter={set_style} />
                        </li>
                    </PxDropDown>
                :null}
            </ToolbarGroup>
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-382) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Grid Row Options <===*/}
            <SectionBar label={__("Grid Row Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Grid Row", "pds-blocks")} initialOpen={true}>
                <div className='flexbox flow-columns gpy-10'>
                    {/*===> Switch Button <===*/}
                    <OptionControl key="slider" name='slider' value="boolean" checked={attributes.flexbox.slider} onChange={set_flexbox} type='switch-checkbox' className='small'>{__("Slider", "pds-blocks")}</OptionControl>
                    {/*===> Switch Button <===*/}
                    <OptionControl key="style-support" name='style-support' value="boolean" checked={attributes.flexbox['style-support']} onChange={set_flexbox} type='switch-checkbox' className='small'>{__("Enable Style", "pds-blocks")}</OptionControl>
                    {/*===> Switch Button <===*/}
                    {!isSlider ? <OptionControl key="equals" name='equals' checked={attributes.flexbox.equals} onChange={(target) => set_flexbox(target, "")} type='switch-checkbox' className='small'>{__("Equal Columns", "pds-blocks")}</OptionControl> : null}
                    {/*===> Switch Button <===*/}
                    <OptionControl key="gpy-fix" name='gpy-fix' value="gpy-fix" checked={attributes.flexbox['gpy-fix']?.length > 0} onChange={(target) => set_flexbox(target, "")} type='switch-checkbox' className='small'>{__("Gap Y fix", "pds-blocks")}</OptionControl>
                </div>
            </PanelBody>
            {/*===> General Options <===*/}
            <PanelBody className="pds-ui" title={__("General", "pds-blocks")} initialOpen={true}>
                <PhenixInput name="id" label={__("HTML ID [Anchor]", "pds-blocks")} value={attributes.id} onChange={set_value} />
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
                    {isSlider || attributes.flexbox.equals ? <div className='row gpx-10 mb-15'>
                        {(screen ? [`cols-${screen}`] : ["cols", "cols-sm"]).map(name => <div className={screen ? 'col-12' : 'col-6'} key={name}>
                            <PhenixNumber name={name} label={`${isSlider ? __("Slides per view", "pds-blocks") : __("Columns", "pds-blocks")} (${name})`} min={0} max={13} value={attributes.flexbox[name] || 0} onChange={(target) => set_flexbox(target)} />
                        </div>)}
                    </div> : null}
                    {/*===> Alignment, Gaps and Flow <===*/}
                    <FlexboxSet screen={screen || undefined} attributes={attributes} mainSetter={set_flexbox} options={isSlider ? "flex-props, grid-props" : null} exclude="equals, gpy-fix" />
                </div>
            </PanelBody>
            {/*===> Sizes <===*/}
            <PanelBody className="pds-ui" title={screenTitle(__("Sizes", "pds-blocks"), screen)} initialOpen={false}>
                <SizesSet key={`sizes${screenPoint}`} screen={screen || undefined} attributes={attributes} mainSetter={set_style} />
            </PanelBody>
            {/*===> Typography: everything on the base screen, size and alignment per screen <===*/}
            {hasStyle ? <PanelBody className="pds-ui" title={screenTitle(__("Typography", "pds-blocks"), screen)} initialOpen={false}>
                {screen ? <TypographySet key={`typography${screenPoint}`} screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" />
                : <TypographySet key={`typography-base`} attributes={attributes} mainSetter={set_typography} />}
            </PanelBody> : null}
            {/*===> Colors & Background, Radius, Display and Marquee <===*/}
            {hasStyle || hasExtraStyles ? <PanelBody className="pds-ui" title={__("Colors & Background", "pds-blocks")} initialOpen={false}>
                <StylesSet key={`styles-${uniqueKey}`} attributes={attributes} setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} mainSetter={set_style} colorSetter={set_typography} options={hasStyle ? "text-colors, background, support" : "support"} exclude="support-select" />
            </PanelBody> : null}
            {/*===> Padding <===*/}
            {support.includes('enable-padding') ? <PanelBody className="pds-ui" title={screenTitle(__("Padding", "pds-blocks"), screen)} initialOpen={false}>
                <PaddingSet key={`padding${screenPoint}`} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
            </PanelBody> : null}
            {/*===> Margin <===*/}
            {support.includes('enable-margin') ? <PanelBody className="pds-ui" title={screenTitle(__("Margin", "pds-blocks"), screen)} initialOpen={false}>
                <MarginSet key={`margin${screenPoint}`} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
            </PanelBody> : null}
            {/*===> Position <===*/}
            {support.includes('enable-position') ? <PanelBody className="pds-ui" title={screenTitle(__("Position", "pds-blocks"), screen)} initialOpen={false}>
                <PositionSet key={`position${screenPoint}`} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
            </PanelBody> : null}
            {/*===> Border <===*/}
            {support.includes('enable-border') ? <PanelBody className="pds-ui" title={screenTitle(__("Border", "pds-blocks"), screen)} initialOpen={false}>
                <BorderSet key={`border${screenPoint}`} setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
            </PanelBody> : null}
            {/*===> Effects <===*/}
            {support.includes('enable-effects') ? <PanelBody className="pds-ui" title={__("Effects", "pds-blocks")} initialOpen={false}>
                <EffectsSet attributes={attributes} mainSetter={set_style} />
            </PanelBody> : null}
            {/*===> Animations <===*/}
            {support.includes('enable-animations') ? <PanelBody className="pds-ui" title={__("Animations", "pds-blocks")} initialOpen={false}>
                <AnimationsSet attributes={attributes} mainSetter={set_style} />
            </PanelBody> : null}
            {/*===> More Panels: turns the optional panels on and off (style.support) <===*/}
            <MorePanels attributes={attributes} setAttributes={setAttributes} />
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