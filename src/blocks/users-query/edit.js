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
import SelectFromData from '../px-controls/select-data';
import {isGridMode, renderedAttributes, gridClasses} from './render';

//====> Phenix Options Sets <=====//
import ScreensTabs from "../px-controls/tabs";
import SliderSet from '../px-controls/sets/slider';
import FlexboxSet from '../px-controls/sets/flexbox';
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

    //===> The User Template Block, Repeated per User <===//
    const innerBlocksProps = useInnerBlocksProps(blockProps, {
        allowedBlocks: ['phenix/user-template'],
        template: [['phenix/user-template']],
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
        {/*====> Settings Toolbar <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Quick Settings", "pds-blocks")}>
                {/*===> Dropdown Button <===*/}
                {attributes.flexbox?.equals || attributes.flexbox?.slider ? <PxDropDown title={__("Columns Number", "pds-blocks")} button={`bg-transparent fs-16 square pxi-columns divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-180">
                    <li key="pds-styles" className='pdt-15 pdb-5 pdx-15 lineheight-150'>
                        <PhenixNumber name={"cols"} icon="pxi-mobile" min={0} max={13} value={attributes.flexbox?.cols || 0} onChange={(target) => set_flexbox(target, '')} />
                        <PhenixNumber name={"cols-sm"} icon="pxi-mobile" min={0} max={13} value={attributes.flexbox['cols-sm'] || 0} onChange={(target) => set_flexbox(target)} />
                        <PhenixNumber name={`cols-md`} icon="pxi-tablet" min={0} max={13} value={attributes.flexbox[`cols-md`] || 0} onChange={(target) => set_flexbox(target, '')} />
                        <PhenixNumber name={`cols-lg`} icon="pxi-desktop" min={0} max={13} value={attributes.flexbox[`cols-lg`] || 0} onChange={(target) => set_flexbox(target, '')} />
                        <PhenixNumber name={`cols-xl`} icon="pxi-stretch-full-width" min={0} max={13} value={attributes.flexbox[`cols-xl`] || 0} onChange={(target) => set_flexbox(target, '')} />
                    </li>
                </PxDropDown>: null} 
                {/*===> Dropdown Button <===*/}
                {attributes.isFlexbox ? <PxDropDown title={__("Grid Options", "pds-blocks")} button={`bg-transparent fs-16 square pxi-columns divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="layouts" className='pdt-15 pdx-15 lineheight-150'>
                        <ScreensTabs
                            sm={(screen) => <FlexboxSet attributes={attributes} mainSetter={set_flexbox}></FlexboxSet>}
                            md={(screen) => <FlexboxSet screen={screen} attributes={attributes} mainSetter={set_flexbox} options={"grid-props, align"}></FlexboxSet>}
                            lg={(screen) => <FlexboxSet screen={screen} attributes={attributes} mainSetter={set_flexbox} options={"grid-props, align"}></FlexboxSet>}
                            xl={(screen) => <FlexboxSet screen={screen} attributes={attributes} mainSetter={set_flexbox} options={"grid-props, align"}></FlexboxSet>}
                        />
                    </li>
                </PxDropDown>:null}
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
            </ToolbarGroup>
        </BlockControls>
        {/*====> Controls Layout: own options → screens bar → per-screen panels (PB-385) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            {/*===> Users Query Options <===*/}
            <SectionBar label={__("Users Query Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Query", "pds-blocks")} initialOpen={true}>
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
                    {/*===> Has Posts <===*/}
                    <div className='col-12'>
                        <OptionControl key={`has_published_posts-${attributes.query['has_published_posts']}`} name='has_published_posts' value="boolean" checked={attributes.query['has_published_posts'] || false} onChange={set_query} type='switch-checkbox' className='small'>{__("Has Posts", "pds-blocks")}</OptionControl>
                    </div>
                </div>
            </PanelBody>
            {/*===> Card Template <===*/}
            <PanelBody className="pds-ui" title={__("Card", "pds-blocks")} initialOpen={true}>
                <SelectFromData label={__("Card Template", "pds-blocks")} name="template_part" options="template-parts" value={attributes.template_part} valueSetter={set_value} />
                <p className='fs-12 color-gray mt-5 mb-0'>{hasCardTemplate ? __("Each user is shown with this theme template part. Clear it to design the card with the User Template block.", "pds-blocks") : __("Design the card in the User Template block, or pick a theme template part.", "pds-blocks")}</p>
            </PanelBody>
            {/*===> Display: Grid and Slider modes <===*/}
            <PanelBody className="pds-ui" title={__("Display", "pds-blocks")} initialOpen={true}>
                <div className='flexbox flow-columns gpy-10'>
                    <OptionControl key={`isFlexbox-${attributes.isFlexbox}`} name='isFlexbox' value="boolean" checked={attributes.isFlexbox || false} onChange={set_value} type='switch-checkbox' className='small'>{__("Grid Mode", "pds-blocks")}</OptionControl>
                    <OptionControl key={`slider-${attributes.flexbox.slider}`} name='slider' value="boolean" checked={attributes.flexbox.slider || false} onChange={set_flexbox} type='switch-checkbox' className='small'>{__("Slider Mode", "pds-blocks")}</OptionControl>
                </div>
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
                    {isSlider || attributes.flexbox?.equals ? <div className='row gpx-10 mb-15'>
                        {(screen ? [`cols-${screen}`] : ["cols", "cols-sm"]).map(name => <div className={screen ? 'col-12' : 'col-6'} key={name}>
                            <PhenixNumber name={name} label={`${isSlider ? __("Slides per view", "pds-blocks") : __("Columns", "pds-blocks")} (${name})`} min={0} max={13} value={attributes.flexbox[name] || 0} onChange={(target) => set_flexbox(target)} />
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