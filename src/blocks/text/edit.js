//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody, ToolbarGroup} from '@wordpress/components';
import {RichText, BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps,__experimentalLinkControlSearchInput as LinkControlSearchInput} from '@wordpress/block-editor';
import {createBlock} from '@wordpress/blocks';
import {useDispatch, useSelect} from '@wordpress/data';
import {useEffect, useRef, useState} from '@wordpress/element';
import {LIST_TYPES, tagForType, savedTag, itemsFromContent, contentFromItems, textFromItems} from './utils';

//====> List Items Editor: One Rich Text per <li> (RichText "multiline" is Gone from WordPress) <====//
function ListItems({ tagName, content, onChange, blockProps, placeholder }) {
    //===> Items [an Empty List Shows One Empty Item] <===//
    const items = itemsFromContent(content);
    if (!items.length) items.push('');
    const refs = useRef([]);
    const [focusIndex, setFocusIndex] = useState(null);

    //===> Move the Caret to the End of the Item to Focus <===//
    useEffect(() => {
        if (focusIndex === null) return;
        const element = refs.current[focusIndex];
        if (element) {
            element.focus();
            const selection = element.ownerDocument.defaultView.getSelection(), range = element.ownerDocument.createRange();
            range.selectNodeContents(element);
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
        }
        setFocusIndex(null);
    }, [focusIndex, content]);

    //===> Save the Items [and Focus One] <===//
    const update = (next, focus) => {
        onChange(contentFromItems(next));
        if (focus !== undefined) setFocusIndex(focus);
    };

    //===> Enter: New Item After; Backspace on an Empty Item: Remove It [Shift+Enter Keeps a Line Break] <===//
    const onKeyDown = index => event => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            const next = [...items];
            next.splice(index + 1, 0, '');
            update(next, index + 1);
        } else if (event.key === 'Backspace' && items[index] === '' && items.length > 1) {
            event.preventDefault();
            const next = [...items];
            next.splice(index, 1);
            update(next, Math.max(0, index - 1));
        }
    };

    //===> Render <===//
    const Tag = tagName;
    return (<Tag {...blockProps}>
        {items.map((item, index) => <RichText key={index} identifier={`content-${index}`} ref={element => (refs.current[index] = element)} tagName="li" value={item} onKeyDown={onKeyDown(index)} placeholder={index === 0 ? placeholder : ''} onChange={value => { const next = [...items]; next[index] = value; update(next); }} />)}
    </Tag>);
}

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import ScreensTabs from "../px-controls/tabs";
import PhenixIcons from '../px-controls/icons';
import PxDropDown from '../px-controls/dropdown';
import PhenixSelect from '../px-controls/select';
import PhenixInput from '../px-controls/input';
import OptionControl from '../px-controls/switch';
import SuggestionsUrl from "../px-controls/dynamic-url";
import SectionBar from '../px-controls/section-bar';
import ScreensBar from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import SizesSet from '../px-controls/sets/sizes';
import PaddingSet from '../px-controls/sets/padding';
import MarginSet from '../px-controls/sets/margin';
import PositionSet from '../px-controls/sets/position';
import StylesSet from '../px-controls/sets/styles';
import TypographySet from '../px-controls/sets/typography';
import AnimationsSet from '../px-controls/sets/animations';
import EffectsSet from '../px-controls/sets/effects';
import BorderSet from '../px-controls/sets/border';
import StylingPanels from '../px-controls/sets/styling-panels';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes, clientId }) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //===> Value Handler <===//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_url = value => PhenixBlocks.setObject(value, "", "style", "url", attributes, setAttributes);
    const set_content = content => setAttributes({ content });

    //==> Set Object Attributes Methods <==//
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_icon = value => PhenixBlocks.setObject(`${value.type} ${value.value}`, "", "style", "icon", attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);

    //===> Type Switch: Reset the Tag and Carry the Text Over [Text <-> List <-> Custom List] <===//
    const innerBlocks = useSelect(select => select('core/block-editor').getBlocks(clientId), [clientId]);
    const { replaceInnerBlocks } = useDispatch('core/block-editor');
    const set_type = target => {
        const type = (target instanceof HTMLElement ? PhenixBlocks.valueHandler(target) : target) || 'paragraph';
        const from = attributes.type || 'paragraph';
        if (type === from) return;

        //===> The Current Text as Items <===//
        const content = attributes.content || '';
        const items = from === 'list-custom' ? innerBlocks.map(block => block.attributes.content || '')
            : LIST_TYPES.includes(from) ? itemsFromContent(content)
            : content ? [content] : [];

        //===> New Attributes <===//
        const next = { type, tagName: tagForType(type, from === 'headline' ? attributes.tagName : '') };
        if (type === 'list-custom') {
            replaceInnerBlocks(clientId, (items.length ? items : ['']).map(item => createBlock('phenix/text-list-item', { content: item })));
            next.content = '';
        } else {
            if (from === 'list-custom') replaceInnerBlocks(clientId, []);
            next.content = LIST_TYPES.includes(type) ? contentFromItems(items)
                : (LIST_TYPES.includes(from) || from === 'list-custom') ? textFromItems(items)
                : content;
        }
        setAttributes(next);
    };

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");

    //===> Get Block Properties <===//
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    const innerBlocksProps = useInnerBlocksProps(blockProps, {allowedBlocks: ['phenix/text-list-item']});
    const uniqueKey = blockProps.id;
    const getTagName = () => savedTag(attributes);

    //===> Tag Name <===//
    const TagName = getTagName();

    //===> Layout Options <===//
    if (attributes.type === "list-custom") {
        innerBlocksProps.className += ` ${renderProps.container.className} reset-list`;
    } else {
        blockProps.className += ` ${renderProps.container.className}`;
    }

    //===> Block Accessibility <===//
    const blockAccessibility = (event, editor) => PhenixBlocks.blockAccessibility(event, clientId, {content: ''}, attributes.content, attributes);

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Render <===//
    return (<>
        {/*====> Settings Toolbar <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Quick Settings", "pds-blocks")}>
                {/*===> Select Control <===*/}
                <div className='inline-block inline-select tooltip-bottom w-150' data-title={__("Text Type", "pds-blocks")}>
                    <PhenixSelect name="type" placeholder={__("Paragraph", "pds-blocks")} className={`tx-align-center weight-medium`} value={attributes.type} onChange={set_type} options={PhenixBlocks.dataLists.textElements.types} />
                </div>
                {/*===> Select Control <===*/}
                {attributes.type === "headline" ?
                    <div className='inline-block inline-select tooltip-bottom w-75' data-title={__("HTML Tag", "pds-blocks")}>
                        <PhenixSelect name="tagName" placeholder={__("H2", "pds-blocks")} className={`weight-bold fs-20 tx-align-center`} value={attributes.tagName} onChange={set_value} options={PhenixBlocks.dataLists.textElements.headlines} />
                    </div>
                : null}
                {/*===> Dropdown Button <===*/}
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
                {/*===> Icon Control <===*/}
                {!attributes.style?.hasIcon ? 
                    <OptionControl key={`hasIcon-${uniqueKey}`} name={`hasIcon`} value={`boolean`} checked={attributes.style?.hasIcon} onChange={set_style} type='button-checkbox' className='inline-block divider-e border-alpha-25'>
                        <span className='btn bg-transparent fs-16 square tooltip-bottom pxi-symbol h-min-100' style={{paddingTop: 2}} data-title={__("Add Icon", "pds-blocks")}></span>
                    </OptionControl>
                :
                    <PxDropDown title={__("Text Icon", "pds-blocks")} button={`bg-transparent fs-16 square ${attributes.style?.icon || "fas fa-icons"} divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                        <li key="icons" className='pdx-10 pdt-5'>
                            {/*===> Icon Selector <===*/}
                            <PhenixIcons key={`icon-${uniqueKey}`} value={ attributes.style?.icon || "fas fa-icons" } onChange={set_icon} />
                            {/*===> Option Control <===*/}
                            <OptionControl key={`icon-large-${uniqueKey}`} name={`icon-large`} value="icon-lg" checked={attributes.style['icon-large'] || false} onChange={set_style} type='switch-checkbox' className='tiny mt-5'>{__("Large icon", "pds-blocks")}</OptionControl>
                            {/*===> Disable Button <===*/}
                            <div className='fluid' style={{paddingBottom: 3}}>
                                <OptionControl key={`hasIcon-${uniqueKey}`} name={`hasIcon`} value={`boolean`} checked={attributes.style?.hasIcon} onChange={set_style} type='checkbox' className='tiny fluid align-center-x divider-t mt-5'>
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
        {/*====> Controls Layout: own options → screens bar → per-screen styling → More panels (PB-400) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Text Options <===*/}
            <SectionBar label={__("Text Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Text", "pds-blocks")} initialOpen={true}>
                {/*===> Text Type <===*/}
                <div className='mb-15'>
                    <PhenixSelect key={`type-${attributes.type}`} name="type" label={__("Text Type", "pds-blocks")} placeholder={__("Paragraph", "pds-blocks")} value={attributes.type} onChange={set_type} options={PhenixBlocks.dataLists.textElements.types} />
                </div>
                {/*===> Heading Tag <===*/}
                {attributes.type === "headline" ? <div className='mb-15'>
                    <PhenixSelect key={`tag-${attributes.tagName}`} name="tagName" label={__("HTML Tag", "pds-blocks")} placeholder={__("H2", "pds-blocks")} value={attributes.tagName} onChange={set_value} options={PhenixBlocks.dataLists.textElements.headlines} />
                </div> : null}
                <div className='flexbox flow-columns gpy-10'>
                    {/*===> Switch Button <===*/}
                    <OptionControl key={`isLink-${attributes.style.isLink}`} name='isLink' value="boolean" checked={attributes.style.isLink || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Link", "pds-blocks")}</OptionControl>
                    {/*===> Switch Button <===*/}
                    <OptionControl key={`hasIcon-${attributes.style.hasIcon}`} name='hasIcon' value="boolean" checked={attributes.style.hasIcon || false} onChange={set_style} type='switch-checkbox' className='small'>{__("Icon", "pds-blocks")}</OptionControl>
                </div>
            </PanelBody>
            {/*===> Link Options <===*/}
            {attributes.style.isLink ? <PanelBody className="pds-ui" title={__("Link", "pds-blocks")} initialOpen={true}>
                <LinkControlSearchInput key={`url-${uniqueKey}`} name="url" placeholder={__("URL or Page Name", "pds-blocks")} onChange={set_url} value={attributes.style.url || "#"} allowDirectEntry={false} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionControl key={`inNewTab-${attributes.style.inNewTab}`} name='inNewTab' value="boolean" checked={attributes.style.inNewTab || false} onChange={set_style} type='switch-checkbox' className='small mt-10'>{__("Open in New Tab", "pds-blocks")}</OptionControl>
            </PanelBody> : null}
            {/*===> Icon Options <===*/}
            {attributes.style.hasIcon ? <PanelBody className="pds-ui" title={__("Icon", "pds-blocks")} initialOpen={true}>
                <PhenixIcons key={`icon-${uniqueKey}`} value={attributes.style?.icon || "fas fa-icons"} onChange={set_icon} />
                <OptionControl key={`icon-large-${attributes.style['icon-large']}`} name='icon-large' value="icon-lg" checked={attributes.style['icon-large'] || false} onChange={set_style} type='switch-checkbox' className='small mt-10'>{__("Large icon", "pds-blocks")}</OptionControl>
            </PanelBody> : null}
            {/*===> General Options <===*/}
            <PanelBody className="pds-ui" title={__("General", "pds-blocks")} initialOpen={true}>
                <PhenixInput name="id" label={__("HTML ID [Anchor]", "pds-blocks")} value={attributes.id} onChange={set_value} />
            </PanelBody>

            {/*===> Styling per Screen: Sizes, Typography, Colors, Spacing, Position, Border, Effects, Animations and More Panels <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>

        {/*====> Edit Layout <====*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> :
            <>{LIST_TYPES.includes(attributes.type) ?
                <ListItems key={`${uniqueKey}`} blockProps={cleanProps} tagName={attributes.type === "list-numbers" ? "ol" : "ul"} content={attributes.content} onChange={set_content} placeholder={__("Enter Content", "pds-blocks")} />
            : attributes.type === "list-custom" ?
                <ul key={`${uniqueKey}`} {...innerBlocksProps}></ul>
            : 
                <RichText {...cleanProps} key={`${uniqueKey}`} tagName={TagName} value={attributes.content} onReplace={() => {}} splitting={""} onKeyDown={blockAccessibility} onChange={set_content} placeholder={__("Enter Content", "pds-blocks")} />
            }</>
        }
    </>);
}