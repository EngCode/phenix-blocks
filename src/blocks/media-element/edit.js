//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useState} from '@wordpress/element';
import {PanelBody, TextControl, ToolbarGroup} from '@wordpress/components';
import {MediaUpload, BlockControls, InspectorControls, useBlockProps, InnerBlocks, __experimentalLinkControlSearchInput as LinkControlSearchInput} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import ScreensTabs from "../px-controls/tabs";
import PhenixIcons from '../px-controls/icons';
import PxDropDown from '../px-controls/dropdown';
import PhenixSelect from '../px-controls/select';
import PhenixInput from '../px-controls/input';
import MediaUploader from '../px-controls/uploader';
import OptionControl from '../px-controls/switch';
import OptionChips from '../px-controls/option-chips';
import SuggestionsUrl from "../px-controls/dynamic-url";
import SectionBar from '../px-controls/section-bar';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import SizesSet from '../px-controls/sets/sizes';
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
    const set_url = url => setAttributes({ url });
    const set_setting = target => PhenixBlocks.setObject(target, "", "setting", target.getAttribute('name'),attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_icon = value => PhenixBlocks.setObject(`${value.type} ${value.value}`, "", "style", "icon", attributes, setAttributes);
    const set_source = value => PhenixBlocks.setObject(`${value.url}`, "", "setting", "src", attributes, setAttributes);
    const set_cover = value => PhenixBlocks.setObject(`${value.url}`, "", "setting", "cover", attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const sizeKey = screen ? `size-${screen}` : "size";
    const hasUploader = !attributes.setting.type || attributes.setting.type === "image" || attributes.setting.embed === "video" || attributes.setting.type === "3d-viewer" || attributes.setting.type === "embed" && !attributes.setting.embed;

    //===> View Script <===//
    useEffect(() => PhenixBlocks.viewScript());

    //===> Get Block Properties <===//
    //===> A bound image (phenix/data): the editor shows the field's value in place of the saved source (PB-500) <===//
    const boundSrc = attributes.metadata?.bindings?.src && attributes.src ? attributes.src : '';

    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;

    //===> Layout Options <===//
    blockProps.className += ` ${renderProps.container.className}`;

    //===> Default Options <===//
    if(!attributes.setting.type) blockProps['data-type'] = "image";

    if(!attributes.setting.src) {
        blockProps['data-src'] = "https://placehold.co/1024x768.webp";
        blockProps.style.backgroundImage = "https://placehold.co/1024x768.webp";
    }

    if(!attributes.setting.size) blockProps.className += " ratio-none";
    if(attributes.setting.type === "video" && !attributes.setting.embed) attributes.setting.embed = "video";

    //===> Render <===//
    return (<>
        {/*====> Toolbar: the link only; every other option is in the sidebar (PB-386) <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" label={__("Quick Settings", "pds-blocks")}>
                {/*===> Link Input <===*/}
                {attributes.style.isLink ? <PxDropDown title={__("URL Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-link color-success divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-260" dataPosition={`bottom, end`}>
                    <li key="link" className='pdx-15 pdt-10 pdb-0 mb-0'>
                        <LinkControlSearchInput key={`url`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.url === "#none" ? "" : attributes.url} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                        {/*===> Option Control <===*/}
                        <OptionControl key={`inNewTab`} name={`inNewTab`} value={`boolean`} checked={attributes.style.inNewTab} onChange={set_style} type='checkbox' className='tiny me-15'>
                            <span className='pxi-check radius-circle'>{__("Open in New Tab", "pds-blocks")}</span>
                        </OptionControl>
                        {/*===> Disable Button <===*/}
                        <div className='fluid' style={{paddingBottom: 3}}>
                            <OptionControl key={`isLink`} name={`isLink`} value={`boolean`} checked={attributes.style.isLink} onChange={set_style} type='checkbox' className='tiny fluid align-center-x divider-t mt-5'>
                                <span className='btn small fluid bg-transparent fs-12 color-danger'>{__("Disable URL Link", "pds-blocks")}</span>
                            </OptionControl>
                        </div>
                    </li>
                </PxDropDown> :
                /*===> Add Link <===*/
                <OptionControl key={`isLink`} name={`isLink`} value={`boolean`} checked={attributes.style.isLink} onChange={set_style} type='button-checkbox' className='inline-block'>
                    <span className='btn bg-transparent fs-16 square tooltip-bottom pxi-link' data-title={__("Convert to Link", "pds-blocks")}></span>
                </OptionControl>}
            </ToolbarGroup>
            {/*===> Shortcuts to Sizes, Typography and Colors (PB-500) <===*/}
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} stylesOptions="text-colors" />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-401) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Media Options <===*/}
            <SectionBar label={__("Media Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Media", "pds-blocks")} initialOpen={true}>
                {/*===> Media Type and Embed Source <===*/}
                <div className={attributes.setting.type === "embed" ? 'pds-field-pair' : 'mb-15'}>
                    <div><PhenixSelect key={`type-${attributes.setting.type}`} name="type" label={__("Type", "pds-blocks")} placeholder={__("Image", "pds-blocks")} value={attributes.setting.type} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.types} /></div>
                    {attributes.setting.type === "embed" ? <div><PhenixSelect key={`embed-${attributes.setting.embed}`} name="embed" label={__("Embed Source", "pds-blocks")} placeholder={__("Video", "pds-blocks")} value={attributes.setting.embed} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.embeds} /></div> : null}
                </div>
                {/*===> Media Source: an upload for files, an address for embeds <===*/}
                <div className='mb-15'>{hasUploader ? <>
                    <MediaUploader key={`src-uploader`} label={__("Upload File", "pds-blocks")} value={attributes.setting?.src} setValue={set_source}></MediaUploader>
                    {attributes.setting.embed === "video" ? <MediaUploader key="upload-cover-file" label={__("Cover File", "pds-blocks")} size="small mt-15" value={attributes.setting.cover} setValue={set_cover}></MediaUploader> : null}
                </> : <PhenixInput key={`src-${attributes.setting.type}`} name="src" label={__("Source URL", "pds-blocks")} value={attributes.setting.src} onChange={set_setting} />}</div>
                {/*===> Switches <===*/}
                <OptionChips items={[
                    {name: "lazyloading", value: "true", label: __("Lazy Loading", "pds-blocks"), checked: attributes.setting.lazyloading || false, onChange: set_setting},
                    {name: "inner-blocks", value: "boolean", label: __("Inner Content", "pds-blocks"), checked: attributes.style['inner-blocks'] || false, onChange: set_style},
                    ...(attributes.setting.type === 'embed' ? [
                    {name: "controls", value: "true", label: __("Controls", "pds-blocks"), checked: attributes.setting.controls || false, onChange: set_setting},
                    {name: "autoplay", value: "true", label: __("Autoplay", "pds-blocks"), checked: attributes.setting.autoplay || false, onChange: set_setting},
                    {name: "loop", value: "true", label: __("Loop", "pds-blocks"), checked: attributes.setting.loop || false, onChange: set_setting},
                    {name: "muted", value: "true", label: __("Muted", "pds-blocks"), checked: attributes.setting.muted || false, onChange: set_setting},
                    ] : []),
                    {name: "isLink", value: "boolean", label: __("Link", "pds-blocks"), checked: attributes.style.isLink || false, onChange: set_style},
                    {name: "isLightBox", value: "boolean", label: __("Lightbox", "pds-blocks"), checked: attributes.isLightBox || false, onChange: set_value},
                    {name: "hasIcon", value: "boolean", label: __("Icon", "pds-blocks"), checked: attributes.style.hasIcon || false, onChange: set_style},
                ]} />
            </PanelBody>
            {/*===> Link Options <===*/}
            {attributes.style.isLink ? <PanelBody className="pds-ui" title={__("Link", "pds-blocks")} initialOpen={true}>
                <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.url === "#none" ? "" : attributes.url} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionChips items={[{name: "inNewTab", value: "boolean", label: __("Open in New Tab", "pds-blocks"), checked: attributes.style.inNewTab || false, onChange: set_style}]} />
            </PanelBody> : null}
            {/*===> Lightbox Options <===*/}
            {attributes.isLightBox ? <PanelBody className="pds-ui" title={__("Lightbox", "pds-blocks")} initialOpen={true}>
                <div className='mb-15'>
                    <PhenixSelect key={`lightbox-type-${attributes.lightbox_type}`} name="lightbox_type" label={__("Source Type", "pds-blocks")} placeholder={__("Source Type", "pds-blocks")} value={attributes.lightbox_type} onChange={set_value} options={PhenixBlocks.dataLists.lightbox.types} />
                </div>
                <div className='mb-10'>{attributes.lightbox_src ?
                    <MediaUploader key={`lightbox-src`} label={__("Upload Source", "pds-blocks")} type={attributes.lightbox_type} value={attributes.url} setValue={(file => {setAttributes({url: file.url})})}></MediaUploader>
                    :
                    <TextControl key={`lightbox-src-input`} label={__("Source URL", "pds-blocks")} value={attributes.url === "#none" ? "" : attributes.url} onChange={set_url}/>
                }</div>
                <OptionChips items={[{name: "lightbox_src", value: "boolean", label: __("Upload Source", "pds-blocks"), checked: attributes.lightbox_src || false, onChange: set_value}]} />
            </PanelBody> : null}
            {/*===> Icon Options <===*/}
            {attributes.style.hasIcon ? <PanelBody className="pds-ui" title={__("Icon", "pds-blocks")} initialOpen={true}>
                <PhenixIcons key={`icon-${uniqueKey}`} value={attributes.style?.icon || "fas fa-icons"} onChange={set_icon} />
                <OptionChips items={[{name: "icon-large", value: "icon-lg", label: __("Large icon", "pds-blocks"), checked: attributes.style['icon-large'] || false, onChange: set_style}]} />
            </PanelBody> : null}

            {/*===> Styling per Screen: Ratio, Sizes, Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Ratio Size [the base value and one per screen] opens the Sizes panel <===*/}
            <StylingPanels sizesExtra={<PhenixSelect key={`ratio-${sizeKey}-${attributes.setting[sizeKey]}`} name={sizeKey} label={__("Ratio Size", "pds-blocks")} placeholder={__("Default", "pds-blocks")} value={attributes.setting[sizeKey]} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.size} />} attributes={attributes} setAttributes={setAttributes} screen={screen} panels="sizes, typography, colors, margin, position, border, effects, animations" stylesOptions="text-colors" moreOptions={PhenixBlocks.dataLists.styles.support_options.filter(option => option.value !== 'enable-padding')} />
        </InspectorControls>
        {/*===> Modal Component <===*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> : 

        <div {...blockProps}>
            {/*===> Image Type <===*/}
            {attributes.setting.type === "image" || !attributes.setting.type ? <img src={boundSrc || attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
            {/*===> Inner Content <===*/}
            {attributes.style['inner-blocks'] === true ? <InnerBlocks template={[
                ['phenix/group', {
                    "className": "px-media-element",
                    "style": {"min_size":"w-min-280"}
                },[
                    [ 'core/paragraph', { placeholder: 'Book Content' } ],
                ]],
            ]} /> : null}
        </div>}
    </>);
}