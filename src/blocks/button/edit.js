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
import OptionChips from '../px-controls/option-chips';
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
import StylingToolbar from '../px-controls/sets/styling-toolbar';
import StatesPanel, {statesStyle} from '../px-controls/sets/states';

//====> Edit Mode <====//
//===> part: a block built on the Button (Tab Button, Language Link) { hideLink: hides the link, trigger and lightbox options, own: its own attributes the renderer skips,
//   classes(attributes): its fixed classes, contents: what the button shows in place of the typed label, one entry per copy (the first is the block), toolbar / panels: extra elements } <===//
export default function Edit({ attributes, setAttributes, clientId, part }) {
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
    const renderProps = OptionsRenderer({attributes: {...attributes, states: null, ...Object.fromEntries((part?.own || []).map(key => [key, null]))}, blockProps: useBlockProps(), hasColors: true});
    const blockProps = renderProps.blockProps;
    const states = statesStyle(attributes.states);
    if (Object.keys(states).length) blockProps.style = {...(blockProps.style || {}), ...states};
    const hideLink = !!part?.hideLink;
    const uniqueKey = blockProps.id;

    //===> Set Layout Options <===//
    blockProps.className += ` ${renderProps.container.className}`;
    if (part?.classes) blockProps.className += ` ${part.classes(attributes)}`;
    //===> The Copies of a Repeated Button: its classes without the editor's own <===//
    const copyClass = part?.contents ? blockProps.className.split(/\s+/).filter(name => name && !/^(block-editor-|wp-block$|is-|has-child-)/.test(name)).join(' ') : '';

    //===> Set Links/Lightbox URL <===//
    if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";

    //===> Create Label Element <===//
    const labelControl = <RichText key={`btn-text-${uniqueKey}`} value={ attributes.label } onChange={set_label} allowedFormats={[]} tagName="span" placeholder="TXT" className="mg-0 pd-0" onReplace={() => {}} splitting={""} />;

    //===> Block Accessibility <===//
    const blockAccessibility = (event) => PhenixBlocks.blockAccessibility(event, clientId, { ...attributes, label: 'Button' }, attributes.label, attributes);

    //===> Render <===//
    return (<> 
        {/*====> Toolbar: the link only; every other option is in the sidebar (PB-386) <====*/}
        <BlockControls>
            {part?.toolbar || null}
            {!hideLink ? <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Quick Settings", "pds-blocks")}>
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
            </ToolbarGroup> : null}
            {/*===> Shortcuts to Sizes, Typography and Colors (PB-500) <===*/}
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} bgOnly="onlyCG" typographyExclude="align" />
        </BlockControls>

        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-384) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Button Options <===*/}
            {part?.panels || null}
            <SectionBar label={__("Button Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Button", "pds-blocks")} initialOpen={true}>
                {/*===> Button Type and HTML ID <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`btn-type-${attributes.type}`} name="type" label={__("Type", "pds-blocks")} placeholder={__("Default", "pds-blocks")} value={attributes.type} onChange={set_value} options={PhenixBlocks.dataLists.button.types} /></div>
                    <div><PhenixInput name="id" label={__("HTML ID", "pds-blocks")} value={attributes.id} onChange={set_value} /></div>
                </div>
                {/*===> Button Label: icon-only buttons have no visible text in the block <===*/}
                {attributes.type.includes('square') && !part?.contents ? <div className='mb-15'>
                    <TextControl key={`label-${uniqueKey}`} label={__("Button Label", "pds-blocks")} value={attributes.label} onChange={set_label} />
                </div> : null}
                {/*===> Switches <===*/}
                <OptionChips items={[
                    {name: "outline", value: "outline", label: __("Outline", "pds-blocks"), checked: attributes.outline || false, onChange: set_value},
                    {name: "hover-style", value: "boolean", label: __("Hover Style", "pds-blocks"), checked: attributes.style['hover-style'] || false, onChange: set_style},
                    ...(hideLink ? [] : [
                        {name: "isLink", value: "boolean", label: __("Link", "pds-blocks"), checked: attributes.isLink || false, onChange: set_value},
                        {name: "isLightBox", value: "boolean", label: __("Lightbox", "pds-blocks"), checked: attributes.isLightBox || false, onChange: set_value},
                    ]),
                ]} />
            </PanelBody>
            {/*===> Hover & Active Colors <===*/}
            <StatesPanel attributes={attributes} setAttributes={setAttributes} initialOpen={!!part} />
            {/*===> Trigger: opens a menu or a modal <===*/}
            {!hideLink ? <PanelBody className="pds-ui" title={__("Trigger", "pds-blocks")} initialOpen={!!(attributes.data_id || attributes.data_modal)}>
                <div className='pds-field-pair'>
                    <div><SelectFromData key={`data-id-${uniqueKey}`} options="menu-locations" name="data_id" label={__("Menu (ID)", "pds-blocks")} value={attributes.data_id} valueSetter={set_value} /></div>
                    <div><TextControl key={`data-modal-${uniqueKey}`} label={__("Modal (ID)", "pds-blocks")} value={attributes.data_modal} onChange={set_data_modal} /></div>
                </div>
            </PanelBody> : null}
            {/*===> Link Options <===*/}
            {attributes.isLink && !hideLink ? <PanelBody className="pds-ui" title={__("Link", "pds-blocks")} initialOpen={true}>
                <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.url === "#none" ? "" : attributes.url} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionChips items={[{name: "inNewTab", value: "boolean", label: __("Open in New Tab", "pds-blocks"), checked: attributes.inNewTab || false, onChange: set_value}]} />
            </PanelBody> : null}
            {/*===> Lightbox Options <===*/}
            {attributes.isLightBox && !hideLink ? <PanelBody className="pds-ui" title={__("Lightbox", "pds-blocks")} initialOpen={true}>
                <div className='mb-15'>
                    <PhenixSelect key={`lightbox-type-${attributes.lightbox_type}`} name="lightbox_type" label={__("Source Type", "pds-blocks")} placeholder={__("Source Type", "pds-blocks")} value={attributes.lightbox_type} onChange={set_value} options={PhenixBlocks.dataLists.lightbox.types} />
                </div>
                <div className='mb-10'>{attributes.lightbox_src ?
                    <MediaUploader key={`lightbox-src-${uniqueKey}`} label={__("Upload Source", "pds-blocks")} type={attributes.lightbox_type} value={attributes.url} setValue={(file => {setAttributes({url: file.url})})}></MediaUploader>
                    :
                    <TextControl key={`lightbox-src-input-${uniqueKey}`} label={__("Source URL", "pds-blocks")} value={attributes.url === "#none" ? "" : attributes.url} onChange={set_url}/>
                }</div>
                <OptionChips items={[{name: "lightbox_src", value: "boolean", label: __("Upload Source", "pds-blocks"), checked: attributes.lightbox_src || false, onChange: set_value}]} />
            </PanelBody> : null}
            {/*===> Icon Options: for the icon and icon-only types <===*/}
            {hasIcon ? <PanelBody className="pds-ui" title={__("Icon", "pds-blocks")} initialOpen={true}>
                <PhenixIcons key={`icon-${uniqueKey}`} value={attributes.icon} onChange={set_icon} />
                <OptionChips items={[
                    {name: "icon-large", value: "icon-lg", label: __("Large icon", "pds-blocks"), checked: attributes.style['icon-large'] || false, onChange: set_style},
                    {name: "iconLabel", value: "boolean", label: __("Labeled", "pds-blocks"), checked: attributes.iconLabel || false, onChange: set_value},
                    {name: "responsive-btn", value: "responsive-btn", label: __("Responsive", "pds-blocks"), checked: attributes.style['responsive-btn'] || false, onChange: set_style},
                    {name: "iconEnd", value: "boolean", label: __("Reverse Position", "pds-blocks"), checked: attributes.iconEnd || false, onChange: set_value},
                ]} />
            </PanelBody> : null}

            {/*===> Styling per Screen: Button Size, Sizes, Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Button Size [the base value and one per screen; screens keep the keys the old tabs saved] opens the Sizes panel <===*/}
            <StylingPanels sizesExtra={screen ? <PhenixSelect key={`size-${screen}-${btnSize}`} name={`size-${screen}`} placeholder={__("Default", "pds-blocks")} label={__("Button Size", "pds-blocks")} value={btnSize} onChange={(target) => set_responsive(target, screen)} options={getSizes(screen)} />
                : <PhenixSelect key={`size-${btnSize}`} name="size" placeholder={__("Default", "pds-blocks")} label={__("Button Size", "pds-blocks")} value={btnSize} onChange={(target) => set_responsive(target, "")} options={getSizes("")} />} attributes={attributes} setAttributes={setAttributes} screen={screen} bgOnly="onlyCG" typographyExclude="align" />
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className="fluid" /> : <>
            <a key={`btn-${uniqueKey}-preview`} onKeyDown={blockAccessibility} onClick={(event) => event.preventDefault()} { ...blockProps }>{part?.contents ? part.contents[0] : !attributes.type.includes("square") ? labelControl : ''}</a>
            {(part?.contents || []).slice(1).map((content, index) => <span key={`copy-${index}`} aria-hidden="true" className={copyClass} style={blockProps.style}>{content}</span>)}
        </>}
    </>);
}