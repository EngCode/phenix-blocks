//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useState} from '@wordpress/element';
import {PanelBody, ToolbarGroup} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps, __experimentalLinkControlSearchInput as LinkControlSearchInput} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.png';
import ScreensTabs from "../px-controls/tabs";
import PxDropDown from '../px-controls/dropdown';
import PhenixSelect from '../px-controls/select';
import OptionControl from '../px-controls/switch';
import OptionChips from '../px-controls/option-chips';
import PhenixInput from '../px-controls/input';
import PhenixNumber from '../px-controls/number';
import SuggestionsUrl from "../px-controls/dynamic-url";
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
import {AccordionHelper, TabsHelper, TimerHelper, hasClass} from './components';

//====> Edit Mode.
// part: a block built on the Group (the Tabs and Accordion parts) {
//   classes(attributes): its fixed classes, containerClasses(attributes): classes of the layout box,
//   own: its own attributes the renderer skips, inner: useInnerBlocksProps options, columnSize: the Column Size option, props(attributes, blockProps): extra attributes (data-*, style),
//   content: what the block shows in place of inner blocks (the Map View),
//   helper / toolbar / panels: extra elements } <====//
export default function Edit({ attributes, setAttributes, clientId, part }) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_url = value => PhenixBlocks.setObject(value, "", "style", "url", attributes, setAttributes);
    const set_flexbox = (target, screen) => PhenixBlocks.set_flexbox(target, screen, attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);
    const set_responsive = (target) => PhenixBlocks.setObject(target, "", 'responsive', false, attributes, setAttributes);

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const screenPoint = screen ? `-${screen}` : "";

    //===> View Script <===//
    useEffect(() => PhenixBlocks.viewScript(), []);

    //===> Get Block Properties <===//
    const TagName = attributes.tagName;
    const renderProps = OptionsRenderer({attributes: part?.own ? {...attributes, ...Object.fromEntries(part.own.map(key => [key, null]))} : attributes, blockProps: useBlockProps(), isColumn: !!part?.columnSize});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;
    const innerBlocksProps = useInnerBlocksProps({}, part?.inner || {});
    if (part?.classes) blockProps.className += ` ${part.classes(attributes)}`;
    if (part?.containerClasses) innerBlocksProps.className += ` ${part.containerClasses(attributes)}`;
    if (part?.props) Object.assign(blockProps, part.props(attributes, blockProps));

    //===> Layout Options <===//
    if (attributes.isFlexbox) {
        innerBlocksProps.className += `${renderProps.container.className} flexbox`; 
    } else {
        blockProps.className += ` ${renderProps.container.className}`;
    }

    //===> Render <===//
    return (<>
        {/*====> First: Tabs and Accordion Tools: a Group with px-tabs or px-accordion (./components.js) <====*/}
        {hasClass(attributes, 'px-tabs') ? <TabsHelper attributes={attributes} setAttributes={setAttributes} clientId={clientId} /> : null}
        {hasClass(attributes, 'px-accordion') ? <AccordionHelper attributes={attributes} setAttributes={setAttributes} clientId={clientId} /> : null}
        {hasClass(attributes, 'px-timer') ? <TimerHelper attributes={attributes} setAttributes={setAttributes} clientId={clientId} /> : null}
        {part?.helper || null}

        {/*====> Toolbar: the link only; every other option is in the sidebar (PB-386) <====*/}
        <BlockControls>
            {part?.toolbar || null}
            {!part ? <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Quick Settings", "pds-blocks")}>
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
            </ToolbarGroup> : null}
            {/*===> Shortcuts to Sizes, Typography and Colors (PB-500) <===*/}
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-385) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {part?.panels || null}
            {/*===> Group Options <===*/}
            <SectionBar label={part?.label || __("Group Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={part?.title || __("Group", "pds-blocks")} initialOpen={!part}>
                {/*===> HTML Tag and HTML ID <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`tag-${attributes.tagName}`} name="tagName" label={__("HTML Tag", "pds-blocks")} placeholder={__("div", "pds-blocks")} value={attributes.tagName} onChange={set_value} options={PhenixBlocks.dataLists.html_tags} /></div>
                    <div><PhenixInput name="id" label={__("HTML ID", "pds-blocks")} value={attributes.id} onChange={set_value} /></div>
                </div>
                <VisibilityControl attributes={attributes} onChange={set_value} />
                <OptionChips items={[
                    {name: "isFlexbox", value: "boolean", label: __("Flexbox Layout", "pds-blocks"), checked: attributes.isFlexbox || false, onChange: set_value},
                    ...(part ? [] : [{name: "isLink", value: "boolean", label: __("Link", "pds-blocks"), checked: attributes.style.isLink || false, onChange: set_style}]),
                ]} />
            </PanelBody>
            {/*===> Link Options <===*/}
            {attributes.style.isLink && !part ? <PanelBody className="pds-ui" title={__("Link", "pds-blocks")} initialOpen={true}>
                <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.style.url || "#"} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionChips items={[{name: "inNewTab", value: "boolean", label: __("Open in New Tab", "pds-blocks"), checked: attributes.style.inNewTab || false, onChange: set_style}]} />
            </PanelBody> : null}

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Layout: self alignment and the flexbox options <===*/}
            <PanelBody className="pds-ui" title={screenTitle(__("Layout", "pds-blocks"), screen)} initialOpen={true}>
                <div key={`layout${screenPoint}`}>
                    {/*===> Column Size (parts in a side layout): "size" on the base screen, responsive size-* on the others <===*/}
                    {part?.columnSize ? <div className='row gpx-10 mb-15'>
                        {screen ? <div className='col-12'>
                            <PhenixNumber name={`size-${screen}`} label={`${__("Column Size", "pds-blocks")} (size-${screen})`} min={0} max={13} value={attributes.responsive[`size-${screen}`] || 0} onChange={(target) => set_responsive(target)} />
                        </div> : <>
                            <div className='col-6'><PhenixNumber name="size" label={`${__("Column Size", "pds-blocks")} (size)`} min={0} max={13} value={attributes.size || 0} onChange={set_value} /></div>
                            <div className='col-6'><PhenixNumber name="size-sm" label={`${__("Column Size", "pds-blocks")} (sm)`} min={0} max={13} value={attributes.responsive['size-sm'] || 0} onChange={(target) => set_responsive(target)} /></div>
                        </>}
                    </div> : null}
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
        <TagName key={`${uniqueKey}`} {...blockProps}>
            {part?.content || <div {...innerBlocksProps}></div>}
        </TagName>
        }
    </>);
}