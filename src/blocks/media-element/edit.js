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
        {/*====> Settings Toolbar <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" label={__("Quick Settings", "pds-blocks")}>
                {/*===> Select Control <===*/}
                <div className='inline-block inline-select tooltip-bottom w-100' data-title={__("Type", "pds-blocks")}>
                    <PhenixSelect name="type" placeholder={__("Image", "pds-blocks")} className={`tx-align-center weight-medium`} value={attributes.setting.type} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.types} />
                </div>
                {/*===> Select Control <===*/}
                <div className='inline-block inline-select tooltip-bottom w-100' data-title={__("Ratio Size", "pds-blocks")}>
                    <PhenixSelect key={`ratio-size`} name="size" placeholder={__("Ratio Size", "pds-blocks")} className={`tx-align-center weight-medium`} value={attributes.setting.size} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.size} />
                </div>
                {/*===> Select Control <===*/}
                {attributes.setting.type === "embed" ? <div className='inline-block inline-select tooltip-bottom w-100' data-title={__("Embed Source", "pds-blocks")}>
                    <PhenixSelect name="embed" placeholder={__("Video", "pds-blocks")} className={`tx-align-center weight-medium`} value={attributes.setting['embed']} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.embeds} />
                </div> : null}
                {/*===> Dropdown Control <===*/}
                <PxDropDown title={__("Media Source", "pds-blocks")} button={`bg-transparent fs-16 square pxi-image divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="dropdown-item" className='pd-10'>
                        {/*===> Uploader <===*/}
                        {!attributes.setting.type || attributes.setting.type === "image" || attributes.setting['embed'] === "video" || attributes.setting.type === "3d-viewer" || attributes.setting.type === "embed" && !attributes.setting['embed']? 
                            <>
                                <MediaUploader label={__("Upload File","pds-blocks")} value={attributes.setting?.src} setValue={set_source}></MediaUploader>
                                {/* ===> Cover File <=== */}
                                {attributes.setting['embed'] === "video" ? <>
                                    <MediaUploader label="Cover File" key="upload-cover-file" size="small mt-15" value={attributes.setting.cover} setValue={set_cover}></MediaUploader>
                                </> : null }
                            </>
                            :
                            <PhenixInput key="src" name="src" label={__("Source URL", "pds-blocks")} value={attributes.setting.src} onChange={set_setting} />
                        }
                    </li>
                </PxDropDown>
                {/*===> Dropdown Control <===*/}
                <PxDropDown title={__("Media Settings", "pds-blocks")} button={`bg-transparent fs-16 square pxi-cog divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="dropdown-item" className='pdx-15 pdy-15'>
                        <ScreensTabs
                            md={(screen) => <PhenixSelect key={`ratio-size-${screen}`} name={`size-${screen}`} label={__("Ratio Size", "pds-blocks")} className={`weight-medium mb-15`} value={attributes.setting[`size-${screen}`]} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.size} />}
                            lg={(screen) => <PhenixSelect key={`ratio-size-${screen}`} name={`size-${screen}`} label={__("Ratio Size", "pds-blocks")} className={`weight-medium mb-15`} value={attributes.setting[`size-${screen}`]} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.size} />}
                            xl={(screen) => <PhenixSelect key={`ratio-size-${screen}`} name={`size-${screen}`} label={__("Ratio Size", "pds-blocks")} className={`weight-medium mb-15`} value={attributes.setting[`size-${screen}`]} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.size} />}
                        />
                        {/*===> Option Controller <===*/}
                        <div className='flexbox'>
                            <OptionControl key={`lazyloading`} name={`lazyloading`} value="true" checked={attributes.setting.lazyloading} onChange={set_setting} type='switch-checkbox' className='small me-10 mb-10'>{__("LazyLoading", "pds-blocks")}</OptionControl>
                            <OptionControl key={`inner-blocks`} name={`inner-blocks`} value="boolean" checked={attributes.style['inner-blocks']} onChange={set_style} type='switch-checkbox' className='small mb-10'>{__("innerBlocks", "pds-blocks")}</OptionControl>
                            {attributes.setting.type === 'embed' ? <>
                                <OptionControl key={`controls`} name={`controls`} value="true" checked={attributes.setting.controls} onChange={set_setting} type='switch-checkbox' className='small mb-10 me-10'>{__("Controls", "pds-blocks")}</OptionControl>
                                <OptionControl key={`autoplay`}  name={`autoplay`} value="true" checked={attributes.setting.autoplay} onChange={set_setting} type='switch-checkbox' className='small mb-10 me-10'>{__("Autoplay", "pds-blocks")}</OptionControl>
                                <OptionControl key={`loop`} name={`loop`} value="true" checked={attributes.setting.loop} onChange={set_setting} type='switch-checkbox' className='small mb-10 me-10'>{__("Video Loop", "pds-blocks")}</OptionControl>
                                <OptionControl key={`muted`} name={`muted`} value="true" checked={attributes.setting.muted} onChange={set_setting} type='switch-checkbox' className='small mb-10'>{__("Muted Audio", "pds-blocks")}</OptionControl>
                            </>:null}
                        </div>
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
                {/*===> Dropdown Button <===*/}
                {attributes.isLightBox ? <PxDropDown title={__("Lightbox Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi pxi-lightbox-btn active divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-260" dataPosition={`bottom, end`}>
                    <li key="lightbox" className='pdx-15 pdt-15 pdb-0 mb-0'>
                        {/*===> Column <===*/}
                        <div className='col-12 mb-10'><PhenixSelect key={`lightbox-type`} name="lightbox_type" placeholder={__("Source Type", "pds-blocks")} value={attributes.lightbox_type} onChange={set_value} options={PhenixBlocks.dataLists.lightbox.types} /></div>
                        {/*===> Column <===*/}
                        <div className='col-12'>{attributes.lightbox_src ?  
                            <MediaUploader key={`lightbox-src`} label={__("Upload Source", "pds-blocks")} type={attributes.lightbox_type} value={attributes.url} setValue={(file => {setAttributes({url: file.url})})}></MediaUploader>
                            :
                            <TextControl key={`lightbox-src-input`} label={__("Source URL", "pds-blocks")} value={ attributes.url } onChange={set_url}/>
                        }</div>
                        {/*===> Column <===*/}
                        <div className='col-12'><OptionControl key={`lightbox_src`} name={`lightbox_src`} value="boolean" checked={attributes.lightbox_src || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Upload Source", "pds-blocks")}</OptionControl></div>
                        {/*===> Disable Button <===*/}
                        <div className='fluid' style={{paddingBottom: 3}}>
                            <OptionControl key={`isLightBox`} name={`isLightBox`} value={`boolean`} checked={attributes.isLightBox || false} onChange={set_value} type='checkbox' className='tiny fluid align-center-x divider-t mt-5'>
                                <span className='btn small fluid bg-transparent fs-12 color-danger'>{__("Disable Lightbox", "pds-blocks")}</span>
                            </OptionControl>
                        </div>
                    </li>
                </PxDropDown> :
                /*===> Option Control <===*/
                <OptionControl key={`isLightBox`} name={`isLightBox`} value={`boolean`} checked={attributes.isLightBox || false} onChange={set_value} type='button-checkbox' className='inline-block divider-e border-alpha-25'>
                    <span className='btn bg-transparent fs-16 square tooltip-bottom pxi pxi-lightbox-btn' data-title={__("View Source in Lightbox", "pds-blocks")}></span>
                </OptionControl>}
                {/*===> Dropdown Button <===*/}
                <PxDropDown title={__("Style Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-styles divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="pds-styles" className='pdt-15 pdb-5 pdx-15 lineheight-150'>
                        {/*===> Styles <===*/}
                        <StylesSet key={`styles`} attributes={attributes} setAttributes={setAttributes} mainSetter={set_style} objectSetter={PhenixBlocks.setObject} colorSetter={set_typography} options="text-colors" />
                    </li>
                </PxDropDown>
                {/*===> Dropdown Button <===*/}
                <PxDropDown title={__("Typography Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-typography divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="pds-typography" className='pdt-15 pdx-15 lineheight-150'>
                        <ScreensTabs
                            sm={(screen) => <TypographySet key={`typography`} attributes={attributes} mainSetter={set_typography} options="size, other" />}
                            md={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size" />}
                            lg={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size" />}
                            xl={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size" />}
                        />
                    </li>
                </PxDropDown>
                {/*===> Icon Control <===*/}
                {!attributes.style?.hasIcon ? 
                    <OptionControl key={`hasIcon`} name={`hasIcon`} value={`boolean`} checked={attributes.style?.hasIcon} onChange={set_style} type='button-checkbox' className='inline-block divider-e border-alpha-25'>
                        <span className='btn bg-transparent fs-16 square tooltip-bottom pxi-symbol h-min-100' style={{paddingTop: 2}} data-title={__("Add Icon", "pds-blocks")}></span>
                    </OptionControl>
                :
                    <PxDropDown title={__("Text Icon", "pds-blocks")} button={`bg-transparent fs-16 square ${attributes.style?.icon || "fas fa-icons"} divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="icons" className='pdx-10 pdt-5'>
                            {/*===> Icon Selector <===*/}
                            <PhenixIcons key={`icon`} value={ attributes.style?.icon || "fas fa-icons" } onChange={set_icon} />
                            {/*===> Option Control <===*/}
                            <OptionControl key={`icon-large`} name={`icon-large`} value="icon-lg" checked={attributes.style['icon-large'] || false} onChange={set_style} type='switch-checkbox' className='tiny mt-5'>{__("Large icon", "pds-blocks")}</OptionControl>
                            {/*===> Disable Button <===*/}
                            <div className='fluid' style={{paddingBottom: 3}}>
                                <OptionControl key={`hasIcon`} name={`hasIcon`} value={`boolean`} checked={attributes.style?.hasIcon} onChange={set_style} type='checkbox' className='tiny fluid align-center-x divider-t mt-5'>
                                    <span className='btn small fluid bg-transparent fs-12 color-danger'>{__("Remove Icon", "pds-blocks")}</span>
                                </OptionControl>
                            </div>
                        </li>
                    </PxDropDown>
                }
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
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-401) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Media Options <===*/}
            <SectionBar label={__("Media Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Media", "pds-blocks")} initialOpen={true}>
                {/*===> Media Type <===*/}
                <div className='mb-15'>
                    <PhenixSelect key={`type-${attributes.setting.type}`} name="type" label={__("Type", "pds-blocks")} placeholder={__("Image", "pds-blocks")} value={attributes.setting.type} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.types} />
                </div>
                {/*===> Embed Source <===*/}
                {attributes.setting.type === "embed" ? <div className='mb-15'>
                    <PhenixSelect key={`embed-${attributes.setting.embed}`} name="embed" label={__("Embed Source", "pds-blocks")} placeholder={__("Video", "pds-blocks")} value={attributes.setting.embed} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.embeds} />
                </div> : null}
                {/*===> Media Source: an upload for files, an address for embeds <===*/}
                <div className='mb-15'>{hasUploader ? <>
                    <MediaUploader key={`src-uploader`} label={__("Upload File", "pds-blocks")} value={attributes.setting?.src} setValue={set_source}></MediaUploader>
                    {attributes.setting.embed === "video" ? <MediaUploader key="upload-cover-file" label={__("Cover File", "pds-blocks")} size="small mt-15" value={attributes.setting.cover} setValue={set_cover}></MediaUploader> : null}
                </> : <PhenixInput key={`src-${attributes.setting.type}`} name="src" label={__("Source URL", "pds-blocks")} value={attributes.setting.src} onChange={set_setting} />}</div>
                {/*===> Switches <===*/}
                <div className='flexbox flow-columns gpy-10'>
                    <OptionControl key={`lazyloading-${attributes.setting.lazyloading}`} name='lazyloading' value="true" checked={attributes.setting.lazyloading || false} onChange={set_setting} type='switch-checkbox' className='small'>{__("Lazy Loading", "pds-blocks")}</OptionControl>
                    <OptionControl key={`inner-blocks-${attributes.style['inner-blocks']}`} name='inner-blocks' value="boolean" checked={attributes.style['inner-blocks'] || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Content over the Media", "pds-blocks")}</OptionControl>
                    {attributes.setting.type === 'embed' ? <>
                        <OptionControl key={`controls-${attributes.setting.controls}`} name='controls' value="true" checked={attributes.setting.controls || false} onChange={set_setting} type='switch-checkbox' className='small'>{__("Controls", "pds-blocks")}</OptionControl>
                        <OptionControl key={`autoplay-${attributes.setting.autoplay}`} name='autoplay' value="true" checked={attributes.setting.autoplay || false} onChange={set_setting} type='switch-checkbox' className='small'>{__("Autoplay", "pds-blocks")}</OptionControl>
                        <OptionControl key={`loop-${attributes.setting.loop}`} name='loop' value="true" checked={attributes.setting.loop || false} onChange={set_setting} type='switch-checkbox' className='small'>{__("Video Loop", "pds-blocks")}</OptionControl>
                        <OptionControl key={`muted-${attributes.setting.muted}`} name='muted' value="true" checked={attributes.setting.muted || false} onChange={set_setting} type='switch-checkbox' className='small'>{__("Muted Audio", "pds-blocks")}</OptionControl>
                    </> : null}
                    <OptionControl key={`isLink-${attributes.style.isLink}`} name='isLink' value="boolean" checked={attributes.style.isLink || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Link", "pds-blocks")}</OptionControl>
                    <OptionControl key={`isLightBox-${attributes.isLightBox}`} name='isLightBox' value="boolean" checked={attributes.isLightBox || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Lightbox", "pds-blocks")}</OptionControl>
                    <OptionControl key={`hasIcon-${attributes.style.hasIcon}`} name='hasIcon' value="boolean" checked={attributes.style.hasIcon || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Icon", "pds-blocks")}</OptionControl>
                </div>
            </PanelBody>
            {/*===> Link Options <===*/}
            {attributes.style.isLink ? <PanelBody className="pds-ui" title={__("Link", "pds-blocks")} initialOpen={true}>
                <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.url === "#none" ? "" : attributes.url} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionControl key={`inNewTab-${attributes.style.inNewTab}`} name='inNewTab' value="boolean" checked={attributes.style.inNewTab || false} onChange={set_style} type='switch-checkbox' className='small mt-10'>{__("Open in New Tab", "pds-blocks")}</OptionControl>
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
                <OptionControl key={`lightbox_src-${attributes.lightbox_src}`} name='lightbox_src' value="boolean" checked={attributes.lightbox_src || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Upload Source", "pds-blocks")}</OptionControl>
            </PanelBody> : null}
            {/*===> Icon Options <===*/}
            {attributes.style.hasIcon ? <PanelBody className="pds-ui" title={__("Icon", "pds-blocks")} initialOpen={true}>
                <PhenixIcons key={`icon-${uniqueKey}`} value={attributes.style?.icon || "fas fa-icons"} onChange={set_icon} />
                <OptionControl key={`icon-large-${attributes.style['icon-large']}`} name='icon-large' value="icon-lg" checked={attributes.style['icon-large'] || false} onChange={set_style} type='switch-checkbox' className='small mt-10'>{__("Large icon", "pds-blocks")}</OptionControl>
            </PanelBody> : null}

            {/*===> Styling per Screen: Ratio, Sizes, Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Ratio Size: the base value and one per screen <===*/}
            <PanelBody className="pds-ui" title={screenTitle(__("Ratio Size", "pds-blocks"), screen)} initialOpen={true}>
                <PhenixSelect key={`ratio-${sizeKey}-${attributes.setting[sizeKey]}`} name={sizeKey} label={__("Ratio Size", "pds-blocks")} placeholder={__("Default", "pds-blocks")} value={attributes.setting[sizeKey]} onChange={set_setting} options={PhenixBlocks.dataLists.media_options.size} />
            </PanelBody>
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} panels="sizes, typography, colors, margin, position, border, effects, animations" stylesOptions="text-colors" moreOptions={PhenixBlocks.dataLists.styles.support_options.filter(option => option.value !== 'enable-padding')} />
        </InspectorControls>
        {/*===> Modal Component <===*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> : 

        <div {...blockProps}>
            {/*===> Image Type <===*/}
            {attributes.setting.type === "image" || !attributes.setting.type ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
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