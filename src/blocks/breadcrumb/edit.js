//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useState} from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import {PanelBody} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixSelect from '../px-controls/select';
import PhenixInput from '../px-controls/input';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import ScreensBar from '../px-controls/screens-bar';

//====> Phenix Options Sets <=====//
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Separators: "" keeps the theme's divider <====//
const SEPARATORS = ['/', '\\', '›', '»', '→', '•', '|', '-'];

//====> Edit Mode (PB-528): the items come from PHP; the editor shows sample items <====//
export default function Edit({attributes, setAttributes}) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const setting = attributes.setting || {};

    //==> Set Attributes Methods <==//
    const set_setting = (target) => PhenixBlocks.setObject(target, "", "setting", false, attributes, setAttributes);

    //===> Get Properties <===//
    const renderProps = PhenixBlocks.OptionsRenderer({attributes: attributes, blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;
    const {key, ...cleanProps} = blockProps;
    cleanProps.className = `${cleanProps.className || ''} pds-breadcrumb`.trim();

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Typography and Colors <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} panels="typography, colors" />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen styling → optional panels <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Breadcrumb Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Breadcrumb", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`separator-${setting.separator}`} name="separator" label={__("Separator", "pds-blocks")} placeholder={__("Theme default", "pds-blocks")} value={SEPARATORS.includes(setting.separator) ? setting.separator : ""} onChange={set_setting} options={SEPARATORS.map(item => ({label: item, value: item}))} /></div>
                    <div><PhenixInput key={`separator-text-${setting.separator}`} name="separator" label={__("Or Custom", "pds-blocks")} value={setting.separator || ""} onChange={set_setting} /></div>
                </div>
                <PhenixInput name="home_icon" label={__("Home Icon (classes)", "pds-blocks")} placeholder="far fa-home" value={setting.home_icon ?? ""} onChange={set_setting} />
                <OptionChips items={[
                    {name: "hide_home", value: "boolean", label: __("Hide Home", "pds-blocks"), checked: setting.hide_home || false, onChange: set_setting},
                    {name: "hide_current", value: "boolean", label: __("Hide Current Page", "pds-blocks"), checked: setting.hide_current || false, onChange: set_setting},
                    {name: "no_home_icon", value: "boolean", label: __("No Home Icon", "pds-blocks"), checked: setting.no_home_icon || false, onChange: set_setting},
                ]} />
            </PanelBody>
            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} panels="typography, colors, padding, margin, border, effects, animations" />
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className="fluid" /> : <div {...cleanProps} key={`${uniqueKey}`}>
            <ServerSideRender block="phenix/breadcrumb" attributes={{setting: attributes.setting}} />
        </div>}
    </>);
}
