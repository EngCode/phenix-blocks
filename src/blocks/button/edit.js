//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody, TextControl, ToolbarGroup} from '@wordpress/components';
import {useState} from '@wordpress/element';
import {BlockControls, RichText, useBlockProps, InspectorControls, __experimentalLinkControlSearchInput as LinkControlSearchInput} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import ScreensTabs from "../px-controls/tabs";
import PhenixIcons from '../px-controls/icons';
import SizesSet from '../px-controls/sets/sizes';
import PxDropDown from '../px-controls/dropdown';
import PhenixSelect from '../px-controls/select';
import OptionControl from '../px-controls/switch';
import MediaUploader from '../px-controls/uploader';
import SelectFromData from "../px-controls/select-data";
import SuggestionsUrl from "../px-controls/dynamic-url";
import PhenixInput from "../px-controls/input";
import SectionBar from '../px-controls/section-bar';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import MarginSet from '../px-controls/sets/margin';
import StylesSet from '../px-controls/sets/styles';
import PaddingSet from '../px-controls/sets/padding';
import PositionSet from '../px-controls/sets/position';
import TypographySet from '../px-controls/sets/typography';
import ResponsiveSet from '../px-controls/sets/responsive';
import AnimationsSet from '../px-controls/sets/animations';
import EffectsSet from '../px-controls/sets/effects';
import BorderSet from '../px-controls/sets/border';
import StylingPanels from '../px-controls/sets/styling-panels';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes, clientId }) {    
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //===> Get Sizes <===//
    const getSizes = (screen) => {
        //===> Break Point fix <===//
        const screenPoint =  screen === "sm" ? "" : screen ? `-${screen}` : "";
        //===> Define Controls Options <===//
        const component_sizes = [];
        PhenixBlocks.dataLists.component_sizes.forEach(item => component_sizes.push({label: item.label, value: item.value === "" ? "" :`${item.value}${screenPoint}`}));
        //===> Output <===//
        return component_sizes;
    }

    //==> Set Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);
    const set_responsive = (target, screen) => PhenixBlocks.setObject(target, screen, 'responsive', false, attributes, setAttributes);

    //===> Set Settings <===//
    const set_url = url => setAttributes({ url });
    const set_label = label => setAttributes({ label });
    const set_data_modal = data_modal => setAttributes({ data_modal });
    const set_icon = value => setAttributes({ icon: `${value.type} ${value.value}`});

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const hasIcon = attributes.type.includes('icon') || attributes.type.includes('square');
    //===> Button Size: the old screen tabs saved size-md-md (screen added twice), read both <===//
    const btnSize = screen ? (attributes.responsive[`size-${screen}-${screen}`] || attributes.responsive[`size-${screen}`] || "") : (attributes.responsive.size || "");

    //===> Get Block Properties <===//
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps(), hasColors: true});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;

    //===> Set Layout Options <===//
    blockProps.className += ` ${renderProps.container.className}`;

    //===> Set Links/Lightbox URL <===//
    if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";

    //===> Create Label Element <===//
    const labelControl = <RichText key={`btn-text-${uniqueKey}`} value={ attributes.label } onChange={set_label} allowedFormats={[]} tagName="span" placeholder="TXT" className="mg-0 pd-0" onReplace={() => {}} splitting={""} />;

    //===> Block Accessibility <===//
    const blockAccessibility = (event) => PhenixBlocks.blockAccessibility(event, clientId, { ...attributes, label: 'Button' }, attributes.label, attributes);

    //===> Render <===//
    return (<> 
        {/*====> Settings Toolbar <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Quick Settings", "pds-blocks")}>
                {/*===> Dropdown Button <===*/}
                {attributes.type.includes('icon') || attributes.type.includes('square') ?
                <PxDropDown title={__("Button Icon", "pds-blocks")} button={`bg-transparent fs-16 square ${attributes.icon} divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="icons" className='pd-10'>
                        {/*===> Icon Selector <===*/}
                        <PhenixIcons key={`icon-${uniqueKey}`} value={ attributes.icon } onChange={set_icon} />
                        {/*===> Options Group <===*/}
                        <div className='flexbox gpy-5 gpy-fix pdx-5'>
                            {/*===> Option Control <===*/}
                            <OptionControl key={`icon-large-${uniqueKey}`} name={`icon-large`} value="icon-lg" checked={attributes.style['icon-large'] || false} onChange={set_style} type='checkbox' className='small me-10'>
                                <span className='pxi-check radius-circle'>{__("Large", "pds-blocks")}</span>
                            </OptionControl>
                            {attributes.type.includes('icon') || attributes.type.includes('square') ? <>
                                {/*===> Option Control <===*/}
                                <OptionControl key={`iconLabel-${uniqueKey}`} name={`iconLabel`} value="boolean" checked={attributes.iconLabel || false} onChange={set_value} type='checkbox' className='small me-10'>
                                    <span className='pxi-check radius-circle'>{__("Labeled", "pds-blocks")}</span>
                                </OptionControl>
                                {/*===> Option Control <===*/}
                                <OptionControl key={`responsive-btn-${uniqueKey}`} name={`responsive-btn`} value="responsive-btn" checked={attributes.style['responsive-btn'] || false} onChange={set_style} type='checkbox' className='small'>
                                    <span className='pxi-check radius-circle'>{__("Responsive", "pds-blocks")}</span>
                                </OptionControl>
                                {/*===> Option Control <===*/}
                                <OptionControl key={`iconEnd-${uniqueKey}`} name={`iconEnd`} value="boolean" checked={attributes.iconEnd || false} onChange={set_value} type='checkbox' className='small me-10'>
                                    <span className='pxi-check radius-circle'>{__("Reverse Position", "pds-blocks")}</span>
                                </OptionControl>
                            </> : null }
                        </div>
                        {/*===> Label Input <===*/}
                        {attributes.type.includes('square') ? <div className='mb-15 mt-15'>
                            <TextControl key={`label-${uniqueKey}`} label={__("Label Text", "pds-blocks")} value={ attributes.label } onChange={set_label} />
                        </div> : null }
                    </li>
                </PxDropDown>: null}
                {/*===> Dropdown Button <===*/}
                <PxDropDown title={__("Style Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-styles divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="pds-styles" className='pdt-15 pdb-5 pdx-15 lineheight-150'>
                        <StylesSet key={`styles-${uniqueKey}`} attributes={attributes} mainSetter={set_style} colorSetter={set_typography} bgOnly="onlyCG" options="text-colors, background" />
                    </li>
                </PxDropDown>
                {/*===> Dropdown Button <===*/}
                <PxDropDown title={__("Typography Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-typography divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="pds-typography" className='pdt-15 pdx-15 lineheight-150'>
                        <ScreensTabs
                            sm={(screen) => <TypographySet key={`typography-${uniqueKey}`} attributes={attributes} mainSetter={set_typography} exclude={`align`} />} 
                            md={(screen) => <TypographySet key={`typography-${uniqueKey}`} attributes={attributes} mainSetter={set_typography} exclude={`align`} options="size" screen={screen} />} 
                            lg={(screen) => <TypographySet key={`typography-${uniqueKey}`} attributes={attributes} mainSetter={set_typography} exclude={`align`} options="size" screen={screen} />} 
                            xl={(screen) => <TypographySet key={`typography-${uniqueKey}`} attributes={attributes} mainSetter={set_typography} exclude={`align`} options="size" screen={screen} />} 
                        />
                    </li>
                </PxDropDown>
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
                {/*===> Link Input <===*/}
                {attributes.isLink ? <PxDropDown title={__("URL Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-link color-success divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-260">
                    <li key="link" className='pdx-15 pdt-10 pdb-0 mb-0'>
                        <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={ attributes.url } allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                        {/*===> Option Control <===*/}
                        <OptionControl key={`inNewTab-${uniqueKey}`} name={`inNewTab`} value={`boolean`} checked={attributes.inNewTab || false} onChange={set_value} type='checkbox' className='tiny me-15'>
                            <span className='pxi-check radius-circle'>{__("Open in New Tab", "pds-blocks")}</span>
                        </OptionControl>
                        {/*===> Disable Button <===*/}
                        <div className='fluid' style={{paddingBottom: 3}}>
                            <OptionControl key={`isLink-${uniqueKey}`} name={`isLink`} value={`boolean`} checked={attributes.isLink || false} onChange={set_value} type='checkbox' className='tiny fluid align-center-x divider-t mt-5'>
                                <span className='btn small fluid bg-transparent fs-12 color-danger'>{__("Disable URL Link", "pds-blocks")}</span>
                            </OptionControl>
                        </div>
                    </li>
                </PxDropDown> :
                /*===> Add Link <===*/
                <OptionControl key={`isLink-${uniqueKey}`} name={`isLink`} value={`boolean`} checked={attributes.isLink || false} onChange={set_value} type='button-checkbox' className='inline-block'>
                    <span className='btn bg-transparent fs-16 square tooltip-bottom pxi-link' data-title={__("Convert to Link", "pds-blocks")}></span>
                </OptionControl>}
                {/*===> Option Control <===*/}
                <OptionControl key={`hover-style-${uniqueKey}`} name={`hover-style`} value={`boolean`} checked={attributes.style['hover-style'] || false} onChange={set_style} type='button-checkbox' className='inline-block'>
                    <span className='btn bg-transparent fs-16 square tooltip-bottom pxi-button' data-title={__("Custom Hover Style", "pds-blocks")}></span>
                </OptionControl>
                {/*===> Option Control <===*/}
                <OptionControl key={`outline-${uniqueKey}`} name={`outline`} value={`outline`} checked={attributes.outline || false} onChange={set_value} type='button-checkbox' className='inline-block'>
                    <span className='btn bg-transparent fs-16 square tooltip-bottom pxi pxi-outline-btn' data-title={__("Outline Style", "pds-blocks")}></span>
                </OptionControl>
                {/*===> Dropdown Button <===*/}
                {attributes.isLightBox ? <PxDropDown title={__("Lightbox Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi pxi-lightbox-btn active divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-260" dataPosition={`bottom, end`}>
                    <li key="lightbox" className='pdx-15 pdt-15 pdb-0 mb-0'>
                        {/*===> Column <===*/}
                        <div className='col-12 mb-10'><PhenixSelect key={`lightbox-type-${uniqueKey}`} name="lightbox_type" placeholder={__("Source Type", "pds-blocks")} value={attributes.lightbox_type} onChange={set_value} options={PhenixBlocks.dataLists.lightbox.types} /></div>
                        {/*===> Column <===*/}
                        <div className='col-12'>{attributes.lightbox_src ?
                            <MediaUploader key={`lightbox-src-${uniqueKey}`} label={__("Upload Source", "pds-blocks")} type={attributes.lightbox_type} value={attributes.url} setValue={(file => {setAttributes({url: file.url})})}></MediaUploader>
                            :
                            <TextControl key={`lightbox-src-input-${uniqueKey}`} label={__("Source URL", "pds-blocks")} value={ attributes.url } onChange={set_url}/>
                        }</div>
                        {/*===> Column <===*/}
                        <div className='col-12'><OptionControl key={`lightbox_src-${uniqueKey}`} name={`lightbox_src`} value="boolean" checked={attributes.lightbox_src || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Upload Source", "pds-blocks")}</OptionControl></div>
                        {/*===> Disable Button <===*/}
                        <div className='fluid' style={{paddingBottom: 3}}>
                            <OptionControl key={`isLightBox-${uniqueKey}`} name={`isLightBox`} value={`boolean`} checked={attributes.isLightBox || false} onChange={set_value} type='checkbox' className='tiny fluid align-center-x divider-t mt-5'>
                                <span className='btn small fluid bg-transparent fs-12 color-danger'>{__("Disable Lightbox", "pds-blocks")}</span>
                            </OptionControl>
                        </div>
                    </li>
                </PxDropDown> :
                /*===> Option Control <===*/
                <OptionControl key={`isLightBox-${uniqueKey}`} name={`isLightBox`} value={`boolean`} checked={attributes.isLightBox || false} onChange={set_value} type='button-checkbox' className='inline-block divider-e border-alpha-25'>
                    <span className='btn bg-transparent fs-16 square tooltip-bottom pxi pxi-lightbox-btn' data-title={__("View Source in Lightbox", "pds-blocks")}></span>
                </OptionControl>}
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
                    <PxDropDown title={__("Effects Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-shadow divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-320">
                        <li key="pds-margin" className='pdy-15 pdx-15 lineheight-150'>
                            <EffectsSet attributes={attributes} mainSetter={set_style} />
                        </li>
                    </PxDropDown>
                :null}
            </ToolbarGroup>
        </BlockControls>

        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-384) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Button Options <===*/}
            <SectionBar label={__("Button Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Button", "pds-blocks")} initialOpen={true}>
                {/*===> Button Type <===*/}
                <div className='mb-15'>
                    <PhenixSelect key={`btn-type-${attributes.type}`} name="type" label={__("Type", "pds-blocks")} placeholder={__("Default", "pds-blocks")} value={attributes.type} onChange={set_value} options={PhenixBlocks.dataLists.button.types} />
                </div>
                {/*===> Button Label: icon-only buttons have no visible text in the block <===*/}
                {attributes.type.includes('square') ? <div className='mb-15'>
                    <TextControl key={`label-${uniqueKey}`} label={__("Button Label", "pds-blocks")} value={attributes.label} onChange={set_label} />
                </div> : null}
                {/*===> Switches <===*/}
                <div className='flexbox flow-columns gpy-10'>
                    <OptionControl key={`outline-${attributes.outline}`} name='outline' value="outline" checked={attributes.outline || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Outline Style", "pds-blocks")}</OptionControl>
                    <OptionControl key={`hover-style-${attributes.style['hover-style']}`} name='hover-style' value="boolean" checked={attributes.style['hover-style'] || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Custom Hover Style", "pds-blocks")}</OptionControl>
                </div>
            </PanelBody>
            {/*===> Action: what a click does <===*/}
            <PanelBody className="pds-ui" title={__("Action", "pds-blocks")} initialOpen={true}>
                <div className='flexbox flow-columns gpy-10 mb-15'>
                    <OptionControl key={`isLink-${attributes.isLink}`} name='isLink' value="boolean" checked={attributes.isLink || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Link", "pds-blocks")}</OptionControl>
                    <OptionControl key={`isLightBox-${attributes.isLightBox}`} name='isLightBox' value="boolean" checked={attributes.isLightBox || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Lightbox", "pds-blocks")}</OptionControl>
                </div>
                {/*===> Trigger: opens a menu or a modal <===*/}
                <div className='row gpx-15 gpy-10'>
                    <div className='col-12'><SelectFromData key={`data-id-${uniqueKey}`} options="menu-locations" name="data_id" label={__("Menu (ID)", "pds-blocks")} value={attributes.data_id} valueSetter={set_value} /></div>
                    <div className='col-12'><TextControl key={`data-modal-${uniqueKey}`} label={__("Modal (ID)", "pds-blocks")} value={attributes.data_modal} onChange={set_data_modal} /></div>
                </div>
            </PanelBody>
            {/*===> Link Options <===*/}
            {attributes.isLink ? <PanelBody className="pds-ui" title={__("Link", "pds-blocks")} initialOpen={true}>
                <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.url === "#none" ? "" : attributes.url} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionControl key={`inNewTab-${attributes.inNewTab}`} name='inNewTab' value="boolean" checked={attributes.inNewTab || false} onChange={set_value} type='switch-checkbox' className='small mt-10'>{__("Open in New Tab", "pds-blocks")}</OptionControl>
            </PanelBody> : null}
            {/*===> Lightbox Options <===*/}
            {attributes.isLightBox ? <PanelBody className="pds-ui" title={__("Lightbox", "pds-blocks")} initialOpen={true}>
                <div className='mb-15'>
                    <PhenixSelect key={`lightbox-type-${attributes.lightbox_type}`} name="lightbox_type" label={__("Source Type", "pds-blocks")} placeholder={__("Source Type", "pds-blocks")} value={attributes.lightbox_type} onChange={set_value} options={PhenixBlocks.dataLists.lightbox.types} />
                </div>
                <div className='mb-10'>{attributes.lightbox_src ?
                    <MediaUploader key={`lightbox-src-${uniqueKey}`} label={__("Upload Source", "pds-blocks")} type={attributes.lightbox_type} value={attributes.url} setValue={(file => {setAttributes({url: file.url})})}></MediaUploader>
                    :
                    <TextControl key={`lightbox-src-input-${uniqueKey}`} label={__("Source URL", "pds-blocks")} value={attributes.url === "#none" ? "" : attributes.url} onChange={set_url}/>
                }</div>
                <OptionControl key={`lightbox_src-${attributes.lightbox_src}`} name='lightbox_src' value="boolean" checked={attributes.lightbox_src || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Upload Source", "pds-blocks")}</OptionControl>
            </PanelBody> : null}
            {/*===> Icon Options: for the icon and icon-only types <===*/}
            {hasIcon ? <PanelBody className="pds-ui" title={__("Icon", "pds-blocks")} initialOpen={true}>
                <PhenixIcons key={`icon-${uniqueKey}`} value={attributes.icon} onChange={set_icon} />
                <div className='flexbox flow-columns gpy-10 mt-10'>
                    <OptionControl key={`icon-large-${attributes.style['icon-large']}`} name='icon-large' value="icon-lg" checked={attributes.style['icon-large'] || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Large icon", "pds-blocks")}</OptionControl>
                    <OptionControl key={`iconLabel-${attributes.iconLabel}`} name='iconLabel' value="boolean" checked={attributes.iconLabel || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Labeled", "pds-blocks")}</OptionControl>
                    <OptionControl key={`responsive-btn-${attributes.style['responsive-btn']}`} name='responsive-btn' value="responsive-btn" checked={attributes.style['responsive-btn'] || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Responsive", "pds-blocks")}</OptionControl>
                    <OptionControl key={`iconEnd-${attributes.iconEnd}`} name='iconEnd' value="boolean" checked={attributes.iconEnd || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Reverse Position", "pds-blocks")}</OptionControl>
                </div>
            </PanelBody> : null}
            {/*===> General Options <===*/}
            <PanelBody className="pds-ui" title={__("General", "pds-blocks")} initialOpen={true}>
                <PhenixInput name="id" label={__("HTML ID [Anchor]", "pds-blocks")} value={attributes.id} onChange={set_value} />
            </PanelBody>

            {/*===> Styling per Screen: Button Size, Sizes, Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Button Size: the base value and one per screen [screens keep the keys the old tabs saved] <===*/}
            <PanelBody className="pds-ui" title={screenTitle(__("Button Size", "pds-blocks"), screen)} initialOpen={true}>
                {screen ? <PhenixSelect key={`size-${screen}-${btnSize}`} name={`size-${screen}`} placeholder={__("Default", "pds-blocks")} label={__("Size", "pds-blocks")} value={btnSize} onChange={(target) => set_responsive(target, screen)} options={getSizes(screen)} />
                : <PhenixSelect key={`size-${btnSize}`} name="size" placeholder={__("Default", "pds-blocks")} label={__("Size", "pds-blocks")} value={btnSize} onChange={(target) => set_responsive(target, "")} options={getSizes("")} />}
            </PanelBody>
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} bgOnly="onlyCG" typographyExclude="align" />
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className="fluid" /> : <>
            <a key={`btn-${uniqueKey}-preview`} onKeyDown={blockAccessibility} onClick={(event) => event.preventDefault()} { ...blockProps }>{!attributes.type.includes("square") ? labelControl : ''}</a>
        </>}
    </>);
}