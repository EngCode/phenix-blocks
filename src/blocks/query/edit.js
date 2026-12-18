/*
 * ===> Posts Query Edit (PB-504): data settings only. The layout is a Grid Row inside it (grid or slider), and the
 * Card inside that is repeated per post on the server. A Posts Query saved before PB-504 is converted when opened
 * (see ./convert.js and the deprecation in ./index.js).
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody} from '@wordpress/components';
import {InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.png';
import PhenixNumber from "../px-controls/number";
import PhenixSelect from '../px-controls/select';
import PhenixInput from '../px-controls/input';
import OptionChips from '../px-controls/option-chips';
import SelectFromData from '../px-controls/select-data';
import SectionBar from '../px-controls/section-bar';

//===> New Blocks: a three-column Grid Row holding the Card <===//
const TEMPLATE = [['phenix/row', {flexbox: {equals: 'on', cols: '1', 'cols-md': '2', 'cols-lg': '3', gpy: '30'}}, [['phenix/card']]]];

//====> Edit Mode <====//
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
        {/*====> Controls Layout: the query settings only; layout and styling are on the Grid Row and the Card <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Posts Query Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Posts Query", "pds-blocks")} initialOpen={true}>
                <div className='row gpx-10'>
                    {/*===> Post Type <===*/}
                    <div className='col-12 mb-10'>
                        <SelectFromData key="post_type" name="post_type" options="post-types" label={__("Post-Type", "pds-blocks")} value={query.post_type || "default"} valueSetter={(target) => set_query(target, false)} multiple />
                    </div>
                    {/*===> Order and Order By <===*/}
                    <div className='col-12 mb-10'>
                        <div className='pds-field-pair'>
                            <div><PhenixSelect key={`order-${query.order}`} label={__("Order", "pds-blocks")} name="order" value={query.order} onChange={set_query} options={[
                                { label: __('Oldest', "pds-blocks"), value: 'ASC' },
                                { label: __('Newest', "pds-blocks"),  value: 'DESC' },
                            ]} /></div>
                            <div><PhenixSelect key={`orderby-${query.orderby}`} label={__("OrderBy", "pds-blocks")} name="orderby" value={query.orderby} onChange={set_query} options={PhenixBlocks.dataLists.queries.orderBy} /></div>
                        </div>
                    </div>
                    {/*===> Meta Key: the custom field a Meta Value order sorts by (PB-189) <===*/}
                    {query.orderby === 'meta_value' || query.orderby === 'meta_value_num' ? <div className='col-12 mb-10'>
                        <PhenixInput name="meta_key" label={__("Meta Key", "pds-blocks")} placeholder="price" value={query.meta_key || ''} onChange={set_query} />
                        <p className='fs-12 color-gray mt-5 mb-0'>{__("Posts without this field are left out. Meta Value Num sorts the values as numbers.", "pds-blocks")}</p>
                    </div> : null}
                    {/*===> Per Page <===*/}
                    <div className='col-12 mb-10'>
                        <PhenixNumber name="per_page" label={__("Per Page", "pds-blocks")} value={query.per_page || 5} onChange={set_query} />
                    </div>
                    {/*===> Card Template <===*/}
                    <div className='col-12 mb-15'>
                        <SelectFromData label={__("Card Template", "pds-blocks")} key="template_part" name="template_part" options="template-parts" value={attributes.template_part} valueSetter={set_value} />
                        <p className='fs-12 color-gray mt-5 mb-0'>{hasCardTemplate ? __("Each post is shown with this theme template part. Clear it to design the card with the Card block.", "pds-blocks") : __("Design the card in the Card block, or pick a theme template part.", "pds-blocks")}</p>
                    </div>
                </div>
                {/*===> Pagination and Search Results <===*/}
                <OptionChips items={[
                    {name: "pagination", value: "boolean", label: __("Pagination", "pds-blocks"), checked: query.pagination || false, onChange: set_query},
                    {name: "s", value: "boolean", label: __("Search Results", "pds-blocks"), checked: query.s || false, onChange: set_query},
                ]} />
            </PanelBody>

            {/*===> Pagination (PB-193): the pagination() parameters; empty fields keep the defaults <===*/}
            {query.pagination ? <PanelBody className="pds-ui" title={__("Pagination", "pds-blocks")} initialOpen={false}>
                <div className='row gpx-10'>
                    <div className='col-12 mb-10'>
                        <PhenixInput name="pagination_container" label={__("List Classes", "pds-blocks")} placeholder="flexbox align-center mb-30" value={query.pagination_container} onChange={set_query} />
                    </div>
                    <div className='col-12 mb-10'>
                        <PhenixInput name="pagination_buttons" label={__("Button Classes", "pds-blocks")} placeholder="btn small square border-1 border-solid border-alpha-10 me-10" value={query.pagination_buttons} onChange={set_query} />
                    </div>
                    <div className='col-12 mb-10'>
                        <div className='pds-field-pair'>
                            <div><PhenixInput name="pagination_normal_btn" label={__("Page Button", "pds-blocks")} placeholder="light" value={query.pagination_normal_btn} onChange={set_query} /></div>
                            <div><PhenixInput name="pagination_active_btn" label={__("Current Page", "pds-blocks")} placeholder="primary active" value={query.pagination_active_btn} onChange={set_query} /></div>
                        </div>
                    </div>
                    <div className='col-12 mb-10'>
                        <div className='pds-field-pair'>
                            <div><PhenixInput name="pagination_prev_icon" label={__("Previous Icon", "pds-blocks")} placeholder="pxi-chevron-left" value={query.pagination_prev_icon} onChange={set_query} /></div>
                            <div><PhenixInput name="pagination_next_icon" label={__("Next Icon", "pds-blocks")} placeholder="pxi-chevron-right" value={query.pagination_next_icon} onChange={set_query} /></div>
                        </div>
                    </div>
                </div>
            </PanelBody> : null}

            {/*===> Filter Bar (PB-124): buttons of a taxonomy's terms above the posts, filtered on the page by the Phenix grid filter <===*/}
            <PanelBody className="pds-ui" title={__("Filter Bar", "pds-blocks")} initialOpen={false}>
                <SelectFromData key={`filter-taxonomy-${query.filter_taxonomy}`} name="filter_taxonomy" options="taxonomies" label={__("Filter by", "pds-blocks")} value={query.filter_taxonomy || ""} valueSetter={(target) => set_query(target, false)} />
                <p className='fs-12 color-gray mt-5 mb-10'>{__("Shows the terms of the posts on the page as buttons; a click shows only that term's posts, without reloading. Not shown in slider mode.", "pds-blocks")}</p>
                {query.filter_taxonomy && query.filter_taxonomy !== "none" ? <div className='row gpx-10'>
                    <div className='col-12 mb-10'>
                        <PhenixInput name="filter_all" label={__("All Button Text", "pds-blocks")} placeholder={__("All", "pds-blocks")} value={query.filter_all} onChange={set_query} />
                    </div>
                    <div className='col-12 mb-10'>
                        <PhenixInput name="filter_container" label={__("Bar Classes", "pds-blocks")} placeholder="flexbox flow-wrap align-center mb-20" value={query.filter_container} onChange={set_query} />
                    </div>
                    <div className='col-12 mb-10'>
                        <PhenixInput name="filter_button" label={__("Button Classes", "pds-blocks")} placeholder="btn small radius-sm me-10 mb-10" value={query.filter_button} onChange={set_query} />
                    </div>
                    <div className='col-12 mb-10'>
                        <div className='pds-field-pair'>
                            <div><PhenixInput name="filter_normal" label={__("Button", "pds-blocks")} placeholder="light" value={query.filter_normal} onChange={set_query} /></div>
                            <div><PhenixInput name="filter_active" label={__("Active Button", "pds-blocks")} placeholder="primary" value={query.filter_active} onChange={set_query} /></div>
                        </div>
                    </div>
                </div> : null}
            </PanelBody>

            {/*===> Query by Taxonomies <===*/}
            <PanelBody className="pds-ui" title={__("Query by Taxonomies", "pds-blocks")} initialOpen={false}>
                <div className='mb-15' key={`taxonomies-types-wrapper`}>
                    <SelectFromData key={`taxonomies-types`} name="taxonomies-types" options="taxonomies" multiple={true}
                        label={__("Taxonomies Types", "pds-blocks")}
                        value={query['taxonomies-types'] || []}
                        valueSetter={(target) => set_query(target, false)}
                    />
                </div>
                {query['taxonomies-types'] ? query['taxonomies-types'].map((tax_type) => {
                    if (tax_type === "" || tax_type === "none") return null;
                    return (
                        <div key={`${tax_type}-wrapper`} className='mb-15'>
                            <SelectFromData key={`${tax_type}-terms-${uniqueKey}`} name={`${tax_type}-terms`} options="taxonomies-terms" termType={tax_type} multiple={true}
                                label={__(`Terms of "${tax_type}"`, "pds-blocks")}
                                value={query[`${tax_type}-terms`] || ["none"]}
                                valueSetter={(target) => set_query(target, false)}
                            />
                        </div>
                    );
                }) : null}
            </PanelBody>
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className='fluid' /> : <div {...cleanProps} key={`${uniqueKey}`} />}
    </>);
}
