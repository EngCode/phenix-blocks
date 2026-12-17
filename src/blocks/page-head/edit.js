//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useState} from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import {PanelBody, Button} from '@wordpress/components';
import {useDispatch} from '@wordpress/data';
import {store as blockEditorStore} from '@wordpress/block-editor';
import pageHeadBlocks from './convert';
import {BlockControls, InspectorControls, useBlockProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixSelect from '../px-controls/select';
import SectionBar from '../px-controls/section-bar';
import ScreensBar from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Edit Mode <====//
export default function Edit(props) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    
    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);

    //===> Get Properties <===//
    const {attributes, setAttributes, clientId} = props;
    const {replaceBlocks} = useDispatch(blockEditorStore);
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");

    //===> Optional Panels: this block has Effects and Animations only <===//
    const moreOptions = (PhenixBlocks.dataLists.styles?.support_options || []).filter(item => ["enable-effects", "enable-animations"].includes(item.value));

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Typography and Colors; every other option is in the sidebar (PB-500) <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} panels="typography, colors" />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → optional panels (PB-500) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Page Head Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Page Head", "pds-blocks")} initialOpen={true}>
                <PhenixSelect key={`mode-${attributes.mode}`} name="mode" label={__("Shows", "pds-blocks")} placeholder={__("Title and Breadcrumb", "pds-blocks")} value={attributes.mode} onChange={set_value} options={[
                    { "label": __("Title and Breadcrumb", "pds-blocks"), "value": "title-breadcrumb"},
                    { "label": __("Title Only", "pds-blocks"), "value": "title"},
                    { "label": __("Breadcrumb", "pds-blocks"), "value": "breadcrumb"},
                ]} />
                {/*===> To Phenix Blocks (PB-529) <===*/}
                <p className='fs-13 color-gray mt-15 mb-10'>{__("Edit the title and the breadcrumb as their own blocks: a Group with a Text bound to the Page Title and a Breadcrumb block. The page looks the same.", "pds-blocks")}</p>
                <Button variant="secondary" onClick={() => replaceBlocks(clientId, pageHeadBlocks(attributes))}>{__("Convert to Blocks", "pds-blocks")}</Button>
            </PanelBody>
            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} panels="typography, colors, effects, animations" moreOptions={moreOptions} />
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className="fluid" /> :<div {...cleanProps} key={`${uniqueKey}`}> 
            <ServerSideRender block="phenix/page-head" attributes={attributes} />
        </div>}
    </>);
}