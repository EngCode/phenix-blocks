//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody, ToolbarGroup} from '@wordpress/components';
import {useState} from '@wordpress/element';
import {BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import SizesSet from '../px-controls/sets/sizes';
import PxDropDown from '../px-controls/dropdown';
import PhenixNumber from "../px-controls/number";
import PhenixSelect from '../px-controls/select';
import OptionControl from '../px-controls/switch';
import OptionChips from '../px-controls/option-chips';
import SelectFromData from '../px-controls/select-data';
import {isGridMode, renderedAttributes, gridClasses} from './render';

//====> Phenix Options Sets <=====//
import ScreensTabs from "../px-controls/tabs";
import SliderSet from '../px-controls/sets/slider';
import FlexboxSet from '../px-controls/sets/flexbox';
import StylingToolbar from '../px-controls/sets/styling-toolbar';
import SectionBar from '../px-controls/section-bar';
import ScreensBar, {screenTitle} from '../px-controls/screens-bar';

//====> Edit Mode <====//
export default function Edit(props) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;

    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_flexbox = (target, screen) => PhenixBlocks.set_flexbox(target, screen, attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_slider = (target, screen) => PhenixBlocks.setObject(target, screen, 'slider', false, attributes, setAttributes);
    const set_query = (target, screen) => PhenixBlocks.setObject(target, screen, "query", false, attributes, setAttributes);

    //===> Get Properties <===//
    const {attributes, setAttributes} = props;
    const hasCardTemplate = !!attributes.template_part;

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");
    const screenPoint = screen ? `-${screen}` : "";
    const isSlider = attributes.flexbox?.slider === true;

    //===> Block Properties: the same classes as save() <===//
    const renderProps = PhenixBlocks.OptionsRenderer({attributes: renderedAttributes(attributes), blockProps: useBlockProps(), isGrid: isGridMode(attributes)});
    const blockProps = renderProps.blockProps;
    const uniqueKey = blockProps.id;
    blockProps.className += gridClasses(attributes, renderProps);

    //===> The Card Block, Repeated per User (User Template: blocks saved before PB-503) <===//
    const innerBlocksProps = useInnerBlocksProps(blockProps, {
        allowedBlocks: ['phenix/card', 'phenix/user-template'],
        template: [['phenix/card']],
        templateLock: 'insert',
    });

    //====> Add Slider Class for Editor View <====//
    if (attributes.flexbox.slider && attributes.flexbox.slider === true) {
        innerBlocksProps.className += ' is-slider-view';
    }

    //====> Clean Props <===//
    const { key, ...cleanProps } = innerBlocksProps;

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Sizes, Typography and Colors; every other option is in the sidebar (PB-386, PB-500) <====*/}
        <BlockControls>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} panels="sizes" />
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen panels (PB-385) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Users Query Options <===*/}
            <SectionBar label={__("Users Query Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Users Query", "pds-blocks")} initialOpen={true}>
                <div className='row gpx-10'>
                    {/*===> User Roles <===*/}
                    <div className='col-12 mb-10'>
                        <SelectFromData name="role" options="users-roles" label={__("User Roles", "pds-blocks")} value={attributes.query?.role || null} valueSetter={(target) => set_query(target, false)} multiple />
                    </div>
                    {/*===> Order <===*/}
                    <div className='col-6 mb-10'>
                        <PhenixSelect key={`order-${attributes.query?.order}`} label={__("Order", "pds-blocks")} name="order" value={attributes.query?.order} onChange={set_query} options={[
                            { label: __('Oldest', "pds-blocks"), value: 'ASC' },
                            { label: __('Newest', "pds-blocks"),  value: 'DESC' },
                        ]} />
                    </div>
                    {/*===> Order By <===*/}
                    <div className='col-6 mb-10'>
                        <PhenixSelect key={`orderby-${attributes.query?.orderby}`} label={__("OrderBy", "pds-blocks")} name="orderby" value={attributes.query?.orderby} onChange={set_query} options={PhenixBlocks.dataLists.queries.usersOrderBy} />
                    </div>
                    {/*===> Max Items <===*/}
                    <div className='col-12 mb-10'>
                        <PhenixNumber name="number" label={__("Max Items", "pds-blocks")} value={attributes.query?.number} onChange={set_query} />
                    </div>
                    {/*===> Card Template <===*/}
                    <div className='col-12 mb-15'>
                        <SelectFromData label={__("Card Template", "pds-blocks")} name="template_part" options="template-parts" value={attributes.template_part} valueSetter={set_value} />
                        <p className='fs-12 color-gray mt-5 mb-0'>{hasCardTemplate ? __("Each user is shown with this theme template part. Clear it to design the card with the User Template block.", "pds-blocks") : __("Design the card in the User Template block, or pick a theme template part.", "pds-blocks")}</p>
                    </div>
                </div>
                {/*===> Has Posts, Grid and Slider modes <===*/}
                <OptionChips items={[
                    {name: "has_published_posts", value: "boolean", label: __("Has Posts", "pds-blocks"), checked: attributes.query['has_published_posts'] || false, onChange: set_query},
                    {name: "isFlexbox", value: "boolean", label: __("Grid Mode", "pds-blocks"), checked: attributes.isFlexbox || false, onChange: set_value},
                    {name: "slider", value: "boolean", label: __("Slider Mode", "pds-blocks"), checked: attributes.flexbox.slider || false, onChange: set_flexbox},
                ]} />
            </PanelBody>
            {/*===> Slider Options <===*/}
            {attributes.flexbox.slider ? <PanelBody className="pds-ui" title={__("Slider", "pds-blocks")} initialOpen={true}>
                <SliderSet attributes={attributes} mainSetter={set_slider} flexSetter={set_flexbox} />
            </PanelBody> : null}

            {/*===> Per Screen: Layout and Sizes <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            {/*===> Layout: columns or slides per view, then the grid options <===*/}
            {isSlider || attributes.flexbox?.equals || attributes.isFlexbox ? <PanelBody className="pds-ui" title={screenTitle(__("Layout", "pds-blocks"), screen)} initialOpen={true}>
                <div key={`layout${screenPoint}`}>
                    {isSlider || attributes.flexbox?.equals ? <div className={screen ? 'mb-15' : 'pds-field-pair'}>
                        {(screen ? [`cols-${screen}`] : ["cols", "cols-sm"]).map(name => <div key={name}>
                            <PhenixNumber name={name} label={`${isSlider ? __("Slides per view", "pds-blocks") : __("Columns", "pds-blocks")}${name === "cols" ? "" : ` (${name.replace("cols-", "")})`}`} min={0} max={13} value={attributes.flexbox[name] || 0} onChange={(target) => set_flexbox(target)} />
                        </div>)}
                    </div> : null}
                    {attributes.isFlexbox ? (screen ? <FlexboxSet screen={screen} attributes={attributes} mainSetter={set_flexbox} options={"grid-props, align"} />
                        : <FlexboxSet attributes={attributes} mainSetter={set_flexbox} />) : null}
                </div>
            </PanelBody> : null}
            {/*===> Sizes <===*/}
            <PanelBody className="pds-ui" title={screenTitle(__("Sizes", "pds-blocks"), screen)} initialOpen={false}>
                <SizesSet key={`sizes${screenPoint}`} screen={screen || undefined} attributes={attributes} mainSetter={set_style} />
            </PanelBody>
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> : <div {...cleanProps} key={`${uniqueKey}`} />}
    </>);
}