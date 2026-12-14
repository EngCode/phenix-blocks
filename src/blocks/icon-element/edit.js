//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody, ToolbarGroup} from '@wordpress/components';
import {useState} from '@wordpress/element';
import {BlockControls, InspectorControls, useBlockProps, __experimentalLinkControlSearchInput as LinkControlSearchInput} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import ScreensTabs from "../px-controls/tabs";
import PhenixIcons from '../px-controls/icons';
import PxDropDown from '../px-controls/dropdown';
import PhenixSelect from '../px-controls/select';
import PhenixNumber from "../px-controls/number";
import MediaUploader from '../px-controls/uploader';
import OptionControl from '../px-controls/switch';
import OptionChips from '../px-controls/option-chips';
import SuggestionsUrl from "../px-controls/dynamic-url";
import SectionBar from '../px-controls/section-bar';
import ScreensBar from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import PaddingSet from '../px-controls/sets/padding';
import MarginSet from '../px-controls/sets/margin';
import PositionSet from '../px-controls/sets/position';
import StylesSet from '../px-controls/sets/styles';
import TypographySet from '../px-controls/sets/typography';
import EffectsSet from '../px-controls/sets/effects';
import BorderSet from '../px-controls/sets/border';
import AnimationsSet from '../px-controls/sets/animations';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes }) {    
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_url = value => PhenixBlocks.setObject(value, "", "style", "url", attributes, setAttributes);
    const set_icon = value => PhenixBlocks.setObject(`${value.type} ${value.value}`, "", "style", "icon", attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_icon_img = value => PhenixBlocks.setObject(value.url, "", "style", "icon", attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);
    
    const types_options = [
        { "label": "FontAwesome", "value": "font"},
        { "label": "Icon Image", "value": "custom"},
    ];

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");

    //===> Get Block Properties <===//
    //===> A bound icon (phenix/data): the editor shows the field's value in place of the saved icon; an image address shows as an image (PB-500, PB-502) <===//
    const boundIcon = attributes.metadata?.bindings?.icon && attributes.icon ? attributes.icon : '';
    const boundImage = /^(https?:)?\/\//i.test(boundIcon);
    const renderAttributes = boundIcon ? {...attributes, type: boundImage ? "custom" : attributes.type, style: {...attributes.style, icon: boundIcon}} : attributes;

    const renderProps = OptionsRenderer({attributes: renderAttributes, blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;
    let iconURl = "https://placehold.co/50x50.webp";
    
    //===> Set Default Values <===//
    blockProps.className += ` tx-align-center inline-block`;
    blockProps.className += ` ${renderProps.container.className}`;
    if (renderAttributes.type === "font" && !renderAttributes.style.icon) blockProps.className += ` fas fa-icons`;

    const iconStyle = {
        height: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
        lineHeight: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42)
    }

    if (!attributes.style.freeWidth) {
        iconStyle.width = attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42);
    }

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Render <===//
    return (<>
        {/*====> Toolbar: the link only; every other option is in the sidebar (PB-386) <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Quick Settings", "pds-blocks")}>
                {/*===> Link Input <===*/}
                {attributes.style.isLink ? <PxDropDown title={__("URL Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-link color-success divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-260" >
                    <li key="link" className='pdx-15 pdt-10 pdb-0 mb-0'>
                        <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={ attributes.style.url || "#" } allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                        {/*===> Option Control <===*/}
                        <OptionControl key={`inNewTab-${uniqueKey}`} name={`inNewTab`} value={`boolean`} checked={attributes.style.inNewTab} onChange={set_style} type='checkbox' className='tiny me-15'>
                            <span className='pxi-check radius-circle'>{__("Open in New Tab", "pds-blocks")}</span>
                        </OptionControl>
                        {/*===> Disable Button <===*/}
                        <div className='fluid' style={{paddingBottom: 3}}>
                            <OptionControl key={`isLink-${uniqueKey}`} name={`isLink`} value={`boolean`} checked={attributes.style.isLink} onChange={set_style} type='checkbox' className='tiny fluid align-center-x divider-t mt-5'>
                                <span className='btn small fluid bg-transparent fs-12 color-danger'>{__("Disable URL Link", "pds-blocks")}</span>
                            </OptionControl>
                        </div>
                    </li>
                </PxDropDown> :
                /*===> Add Link <===*/
                <OptionControl key={`isLink-${uniqueKey}`} name={`isLink`} value={`boolean`} checked={attributes.style.isLink} onChange={set_style} type='button-checkbox' className='inline-block'>
                    <span className='btn bg-transparent fs-16 square tooltip-bottom pxi-link' data-title={__("Convert to Link", "pds-blocks")}></span>
                </OptionControl>}
            </ToolbarGroup>
            {/*===> Shortcuts to Sizes, Typography and Colors (PB-500) <===*/}
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} panels="typography, colors" />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-402) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Icon Options <===*/}
            <SectionBar label={__("Icon Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Icon", "pds-blocks")} initialOpen={true}>
                {/*===> Icon Type and Box Size <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`type-${attributes.type}`} name="type" label={__("Icon Type", "pds-blocks")} placeholder={__("FontAwesome", "pds-blocks")} value={attributes.type} onChange={set_value} options={types_options} /></div>
                    <div><PhenixNumber key={`dimensions-${uniqueKey}`} name="dimensions" label={__("Box Size", "pds-blocks")} min={0} max={1920} value={attributes.style.dimensions || 42} onChange={set_style} /></div>
                </div>
                {/*===> Icon: from the icon font, or an uploaded image <===*/}
                <div className='mb-15'>{attributes.type === "custom" ?
                    <MediaUploader key={`icon-uploader`} label={__("Upload Icon", "pds-blocks")} value={attributes.style?.icon} setValue={set_icon_img}></MediaUploader>
                :   <PhenixIcons key={`icon-${uniqueKey}`} value={attributes.style?.icon || "fas fa-icons"} onChange={set_icon} />
                }</div>
                <OptionChips items={[
                    attributes.type === "custom" ? {name: "freeWidth", value: "boolean", label: __("Free Width", "pds-blocks"), checked: attributes.style.freeWidth || false, onChange: set_style}
                    : {name: "icon-large", value: "icon-lg", label: __("Large icon", "pds-blocks"), checked: attributes.style['icon-large'] || false, onChange: set_style},
                    {name: "isLink", value: "boolean", label: __("Link", "pds-blocks"), checked: attributes.style.isLink || false, onChange: set_style},
                ]} />
            </PanelBody>
            {/*===> Link Options <===*/}
            {attributes.style.isLink ? <PanelBody className="pds-ui" title={__("Link", "pds-blocks")} initialOpen={true}>
                <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.style.url || "#"} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionChips items={[{name: "inNewTab", value: "boolean", label: __("Open in New Tab", "pds-blocks"), checked: attributes.style.inNewTab || false, onChange: set_style}]} />
            </PanelBody> : null}

            {/*===> Styling per Screen: Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} panels="typography, colors, padding, margin, position, border, effects, animations" />
        </InspectorControls>
        {/*===> Modal Component <===*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> :
            <i {...cleanProps} key={`${uniqueKey}`} style={iconStyle}>
                {renderAttributes.type === "custom" ? <img alt="icon" className='fluid' src={renderAttributes.style.icon?.includes("http") || boundImage ? renderAttributes.style.icon : iconURl} />
            : null}</i>
        }
    </>);
}