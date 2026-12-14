//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect, useState} from '@wordpress/element';
import {PanelBody} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps, InnerBlocks} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixInput from '../px-controls/input';
import PhenixNumber from "../px-controls/number";
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import FlexboxSet from '../px-controls/sets/flexbox';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes }) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_flexbox = (target, screen) => PhenixBlocks.set_flexbox(target, screen, attributes, setAttributes);
    const set_setting = (target, screen) => PhenixBlocks.setObject(target, "", "setting", target.getAttribute("name"), attributes, setAttributes);

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const screenPoint = screen ? `-${screen}` : "";

    //===> View Script <===//
    useEffect(() => PhenixBlocks.viewScript(), []);

    //===> Get Block Properties <===//
    const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;

    //===> Full Width Editing <===//
    if (!attributes.align) setAttributes({ align: 'full' });

    //===> Layout Options <===//
    blockProps.className += ` px-modal ${renderProps.container.className}`;

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Sizes, Typography and Colors; every other option is in the sidebar (PB-500) <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → optional panels (PB-500) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Popup Options <===*/}
            <SectionBar label={__("Popup Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Popup", "pds-blocks")} initialOpen={true}>
                {/*===> Modal ID and Trigger ID <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixInput name="id" label={__("Modal ID", "pds-blocks")} value={attributes.id} onChange={set_value} /></div>
                    <div><PhenixInput name="showon" label={__("Trigger ID", "pds-blocks")} value={attributes.setting.showon} onChange={set_setting} /></div>
                </div>
                {/*===> Duration <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixNumber name="timeout" label={__("Duration", "pds-blocks")} value={attributes.setting.timeout || 500} onChange={set_setting} min={0} max={20000} steps={100}></PhenixNumber></div>
                </div>
                <OptionChips items={[
                    {name: "hash_url", value: attributes.setting.hash_url, label: __("Hash URL Opens", "pds-blocks"), checked: attributes.setting.hash_url, onChange: set_setting},
                    {name: "onload", value: attributes.setting.onload, label: __("Opens on Load", "pds-blocks"), checked: attributes.setting.onload, onChange: set_setting},
                    {name: "isFlexbox", value: "boolean", label: __("Flexbox Layout", "pds-blocks"), checked: attributes.isFlexbox || false, onChange: set_value},
                ]} />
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
        {/*===> Modal Component <===*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> :<div {...cleanProps} key={`${uniqueKey}`}>
            <InnerBlocks template={[
                ['phenix/group', {
                    "className": "model-content mgx-auto col",
                    "style": {
                        "max_size":"w-max-640",
                        "pdt": "30", "pdb": "30",
                        "pds": "30", "pde": "30",
                        "support":["enable-position"],
                        "position":"position-rv",
                        "z-index": "z-index-10",
                        "background":{"type":"color","rotate":null,"value":"bg-white"},
                    }
                },[
                    [ 'phenix/button', {"label":"Close Window","type":"btn square tooltip-bottom","icon":"pxi-close","typography":{"size":"fs-18"},"style":{"background":{"type":"color","rotate":null,"value":"bg-danger"},"support":["enable-radius","enable-position"],"radius":"radius-circle","position":"position-ab","z-index":"z-index-modal","pos-top":"15","pos-end":"15"},"className":"modal-close"} ],
                    [ 'core/paragraph', {"placeholder": "Modal Content"} ],
                ]],
            ]} />
        </div>}
        {/*===> // Modal Component <===*/}
    </>);
}