/*
 * ===> Taxonomies Edit (PB-505): data settings only. The layout is a Grid Row inside it (grid or slider), and the
 * Card inside that is repeated per term on the server. A Taxonomies block saved before PB-505 is converted when
 * opened (see ../query/convert.js and the deprecation in ./index.js).
*/

//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody} from '@wordpress/components';
import {InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.png';
import PhenixNumber from "../px-controls/number";
import PhenixSelect from '../px-controls/select';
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
            <SectionBar label={__("Taxonomies Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Taxonomies Query", "pds-blocks")} initialOpen={true}>
                <div className='row gpx-10'>
                    {/*===> Taxonomy <===*/}
                    <div className='col-12 mb-10'>
                        <SelectFromData name="taxonomy" options="taxonomies" label={__("Taxonomies", "pds-blocks")} value={query.taxonomy || null} valueSetter={(target) => set_query(target, false)} />
                    </div>
                    {/*===> Post Type <===*/}
                    <div className='col-12 mb-10'>
                        <SelectFromData name="post_type" options="post-types" label={__("Post-Type", "pds-blocks")} value={query.post_type || null} valueSetter={(target) => set_query(target, false)} />
                    </div>
                    {/*===> Order and Order By <===*/}
                    <div className='col-12 mb-10'>
                        <div className='pds-field-pair'>
                            <div><PhenixSelect key={`order-${query.order}`} label={__("Order", "pds-blocks")} name="order" value={query.order} onChange={set_query} options={[
                                { label: __('Oldest', "pds-blocks"), value: 'ASC' },
                                { label: __('Newest', "pds-blocks"),  value: 'DESC' },
                            ]} /></div>
                            <div><PhenixSelect key={`orderby-${query.orderby}`} label={__("OrderBy", "pds-blocks")} name="orderby" value={query.orderby} onChange={set_query} options={PhenixBlocks.dataLists.queries.taxOrderBy} /></div>
                        </div>
                    </div>
                    {/*===> Max Items <===*/}
                    <div className='col-12 mb-10'>
                        <PhenixNumber name="number" label={__("Max Items", "pds-blocks")} value={query.number} onChange={set_query} />
                    </div>
                    {/*===> Card Template <===*/}
                    <div className='col-12 mb-15'>
                        <SelectFromData label={__("Card Template", "pds-blocks")} name="template_part" options="template-parts" value={attributes.template_part} valueSetter={set_value} />
                        <p className='fs-12 color-gray mt-5 mb-0'>{hasCardTemplate ? __("Each term is shown with this theme template part. Clear it to design the card with the Card block.", "pds-blocks") : __("Design the card in the Card block, or pick a theme template part.", "pds-blocks")}</p>
                    </div>
                </div>
                {/*===> Hide Empty and Sub Terms <===*/}
                <OptionChips items={[
                    {name: "hide_empty", value: "boolean", label: __("Hide Empty", "pds-blocks"), checked: query.hide_empty || false, onChange: set_query},
                    {name: "withTerms", value: "boolean", label: __("Sub Terms", "pds-blocks"), checked: query.withTerms || false, onChange: set_query},
                    {name: "current_post", value: "boolean", label: __("Current Post", "pds-blocks"), checked: query.current_post || false, onChange: set_query},
                ]} />
            </PanelBody>
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className='fluid' /> : <div {...cleanProps} key={`${uniqueKey}`} />}
    </>);
}
