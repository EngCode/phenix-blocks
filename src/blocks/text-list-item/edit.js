//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useState} from '@wordpress/element';
import {PanelBody} from '@wordpress/components';
import {RichText, BlockControls, InspectorControls, useBlockProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixIcons from '../px-controls/icons';
import PhenixInput from '../px-controls/input';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import ScreensBar from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes, clientId }) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //===> Value Handler <===//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_content = content => setAttributes({ content });

    //==> Set Object Attributes Methods <==//
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_icon = value => PhenixBlocks.setObject(`${value.type} ${value.value}`, "", "style", "icon", attributes, setAttributes);

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");

    //===> Get Block Properties <===//
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;
    const TagName = attributes.tagName;

    //===> Layout Options <===//
    blockProps.className += `${renderProps.container.className}`;

    //===> Block Accessibility <===//
    const blockAccessibility = (event) => PhenixBlocks.blockAccessibility(event, clientId, { ...attributes, content: '' }, attributes.content, attributes);

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Sizes, Typography and Colors; every other option is in the sidebar (PB-500) <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → optional panels (PB-500) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("List Item Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("List Item", "pds-blocks")} initialOpen={true}>
                <OptionChips items={[{name: "hasIcon", value: "boolean", label: __("Icon", "pds-blocks"), checked: attributes.style?.hasIcon || false, onChange: set_style}]} />
                {/*===> HTML ID <===*/}
                <div className='pds-field-end'>
                    <PhenixInput name="id" label={__("HTML ID", "pds-blocks")} value={attributes.id} onChange={set_value} />
                </div>
            </PanelBody>
            {/*===> Icon <===*/}
            {attributes.style?.hasIcon ? <PanelBody className="pds-ui" title={__("Icon", "pds-blocks")} initialOpen={true}>
                <PhenixIcons key={`icon-${uniqueKey}`} value={attributes.style?.icon || "fas fa-icons"} onChange={set_icon} />
                <OptionChips items={[{name: "icon-large", value: "icon-lg", label: __("Large icon", "pds-blocks"), checked: attributes.style['icon-large'] || false, onChange: set_style}]} />
            </PanelBody> : null}
            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>

        {/*====> Edit Layout <====*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> :
            <RichText {...blockProps} onReplace={() => {}} splitting={""} onKeyDown={blockAccessibility} key={`${uniqueKey}`} tagName={TagName} value={attributes.content} onChange={set_content} placeholder={__("Enter Content", "pds-blocks")} />
        }
    </>);
}