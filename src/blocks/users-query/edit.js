//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody} from '@wordpress/components';
import {InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixNumber from "../px-controls/number";
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import SelectFromData from '../px-controls/select-data';
import SectionBar from '../px-controls/section-bar';

//===> New Blocks: a three-column Grid Row holding the Card (PB-125 follow-up, as Posts Query PB-504) <===//
const TEMPLATE = [['phenix/row', {flexbox: {equals: 'on', cols: '1', 'cols-md': '2', 'cols-lg': '3', gpy: '30'}}, [['phenix/card']]]];

//====> Edit Mode: the query settings only; the layout is the Grid Row inside, the card design the Card <====//
export default function Edit(props) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;

    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_query = (target, screen) => PhenixBlocks.setObject(target, screen, "query", false, attributes, setAttributes);

    //===> Get Properties <===//
    const {attributes, setAttributes} = props;
    const hasCardTemplate = !!attributes.template_part;
    const query = attributes.query || {};

    //===> The Grid Row and the Card Inside <===//
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;
    const innerBlocksProps = useInnerBlocksProps(blockProps, {template: TEMPLATE, templateLock: false});
    const { key, ...cleanProps } = innerBlocksProps;

    //===> Render <===//
    return (<>
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Users Query Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Users Query", "pds-blocks")} initialOpen={true}>
                <div className='row gpx-10'>
                    {/*===> User Roles <===*/}
                    <div className='col-12 mb-10'>
                        <SelectFromData name="role" options="users-roles" label={__("User Roles", "pds-blocks")} value={query.role || null} valueSetter={(target) => set_query(target, false)} multiple />
                    </div>
                    {/*===> Order and Order By <===*/}
                    <div className='col-12 mb-10'>
                        <div className='pds-field-pair'>
                            <div><PhenixSelect key={`order-${query.order}`} label={__("Order", "pds-blocks")} name="order" value={query.order} onChange={set_query} options={[
                                { label: __('Oldest', "pds-blocks"), value: 'ASC' },
                                { label: __('Newest', "pds-blocks"),  value: 'DESC' },
                            ]} /></div>
                            <div><PhenixSelect key={`orderby-${query.orderby}`} label={__("OrderBy", "pds-blocks")} name="orderby" value={query.orderby} onChange={set_query} options={PhenixBlocks.dataLists.queries.usersOrderBy} /></div>
                        </div>
                    </div>
                    {/*===> Max Items <===*/}
                    <div className='col-12 mb-10'>
                        <PhenixNumber name="number" label={__("Max Items", "pds-blocks")} value={query.number} onChange={set_query} />
                    </div>
                    {/*===> Card Template <===*/}
                    <div className='col-12 mb-15'>
                        <SelectFromData label={__("Card Template", "pds-blocks")} name="template_part" options="template-parts" value={attributes.template_part} valueSetter={set_value} />
                        <p className='fs-12 color-gray mt-5 mb-0'>{hasCardTemplate ? __("Each user is shown with this theme template part. Clear it to design the card with the Card block.", "pds-blocks") : __("Design the card in the Card block, or pick a theme template part.", "pds-blocks")}</p>
                    </div>
                </div>
                {/*===> Has Posts <===*/}
                <OptionChips items={[
                    {name: "has_published_posts", value: "boolean", label: __("Has Posts", "pds-blocks"), checked: query.has_published_posts || false, onChange: set_query},
                ]} />
            </PanelBody>
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className='fluid' /> : <div {...cleanProps} key={`${uniqueKey}`} />}
    </>);
}
