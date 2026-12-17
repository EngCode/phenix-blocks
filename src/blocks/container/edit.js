//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useState} from '@wordpress/element';
import {PanelBody} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import PhenixInput from "../px-controls/input";
import SectionBar from '../px-controls/section-bar';
import VisibilityControl from '../px-controls/visibility';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import FlexboxSet from '../px-controls/sets/flexbox';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes}) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //==> Set Object Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_flexbox = (target, screen) => PhenixBlocks.set_flexbox(target, screen, attributes, setAttributes);

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const screenPoint = screen ? `-${screen}` : "";

    //===> View Script <===//
    useEffect(() => PhenixBlocks.viewScript(), []);

    //===> Get Block Properties <===//
    const TagName = attributes.tagName;
    const innerBlocksProps = useInnerBlocksProps();
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;

    //===> Layout Options <===//
    if (attributes.isSection) {
        innerBlocksProps.className += ` ${renderProps.container.className}`; 
    } else {
        blockProps.className += ` ${renderProps.container.className}`;
    }

    //===> Full Width Editing <===//
    if (!attributes.align) setAttributes({ align: 'full' });

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Sizes, Typography and Colors; every other option is in the sidebar (PB-500) <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → optional panels (PB-500) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Container Options <===*/}
            <SectionBar label={__("Container Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Container", "pds-blocks")} initialOpen={true}>
                {/*===> HTML Tag and Container Size <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`tag-${attributes.tagName}`} name="tagName" label={__("HTML Tag", "pds-blocks")} placeholder={__("div", "pds-blocks")} value={attributes.tagName} onChange={set_value} options={PhenixBlocks.dataLists.container_tags} /></div>
                    <div><PhenixSelect key={`size-${attributes.size}`} name="size" label={__("Container Size", "pds-blocks")} placeholder={__("None", "pds-blocks")} value={attributes.size} onChange={set_value} options={PhenixBlocks.dataLists.container_sizes} /></div>
                </div>
                <OptionChips items={[
                    {name: "isSection", value: "boolean", label: __("Container Wrapper", "pds-blocks"), checked: attributes.isSection || false, onChange: set_value},
                    {name: "isFlexbox", value: "boolean", label: __("Flexbox Layout", "pds-blocks"), checked: attributes.isFlexbox || false, onChange: set_value},
                ]} />
                {/*===> HTML ID <===*/}
                <div className='pds-field-end'>
                    <PhenixInput name="id" label={__("HTML ID", "pds-blocks")} value={attributes.id} onChange={set_value} />
                </div>
                <VisibilityControl attributes={attributes} onChange={set_value} />
            </PanelBody>

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Layout: the flexbox options, when Flexbox Layout is on <===*/}
            {attributes.isFlexbox ? <PanelBody className="pds-ui" title={screenTitle(__("Layout", "pds-blocks"), screen)} initialOpen={true}>
                <div key={`layout${screenPoint}`}>
                    <FlexboxSet screen={screen || undefined} attributes={attributes} mainSetter={set_flexbox} options={screen ? "flex-props, align" : null} />
                </div>
            </PanelBody> : null}
            {/*===> Sizes, Typography, Colors, then the optional panels <===*/}
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>

        {/*====> Edit Layout <====*/}
        {attributes.preview ?
            <img src={PreviewImage} alt="" className="fluid" />
        :
            <TagName {...blockProps} key={uniqueKey}>
                <div {...innerBlocksProps}></div>
            </TagName>
        }
    </>);
}
