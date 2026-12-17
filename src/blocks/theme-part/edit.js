//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { useEffect } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import {PanelBody, Button} from '@wordpress/components';
import {useDispatch} from '@wordpress/data';
import {InspectorControls, useBlockProps, store as blockEditorStore} from '@wordpress/block-editor';

//====> Preview Image <====//
import PreviewImage from './preview.jpg';

//====> Phenix Components <====//
import TemplateMeta from '../px-controls/sets/template-meta';
import AnimationsSet from '../px-controls/sets/animations';
import SelectFromData from '../px-controls/select-data';
import SectionBar from '../px-controls/section-bar';
import {POST_PARTS, postPartBlocks} from './post-parts';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes, clientId }) {
    const {replaceBlocks} = useDispatch(blockEditorStore);
    const postPart = POST_PARTS[attributes.part_name];
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;

    //===> Get Properties <===//
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;

    //===> Value Handler <===//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_meta_options = (target, screen) => PhenixBlocks.setObject(target, screen, "part_options", false, attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Get Template Part Meta Option <===//
    useEffect(() => {
        //===> Fetch Template Part Meta <===//
        apiFetch({path: 'pds-blocks/v2/options'}).then(Response => {
            //===> Get Templates Meta List <===//
            let templates_meta_list = Response['templates_meta'];

            //====> Check if the Template part has the correct current template part name meta <====//
            if (templates_meta_list[`${attributes.part_name}`]) {
                //===> Ensure Meta Data and the Current Data are Different <===//
                //=====> By Compare them using JSON.stringify for deep equality check
                if (JSON.stringify(templates_meta_list[`${attributes.part_name}`]) === JSON.stringify(attributes.template_meta)) return;

                //===> Define Template Meta <===//
                const part_options = {};

                //===> Loop through the Meta Options <===//
                Object.keys(templates_meta_list[`${attributes.part_name}`]['options']).forEach((key) => {
                    //===> Get Default Value <===//
                    const defaultValue = templates_meta_list[`${attributes.part_name}`]['options'][key]['value'] || '';

                    //===> Set the Default Value <===//
                    part_options[key] = attributes.part_options[key] || defaultValue;
                });

                //===> Set the Attributes <===//
                setAttributes({template_meta: templates_meta_list[`${attributes.part_name}`], part_options: part_options});
            }
        });
    }, [attributes.part_name, attributes.template_meta, attributes.part_options, setAttributes]);

    //===> Render <===//
    return (<>
        {/*====> Controls Layout: the template part and its own options (PB-500). The block has no toolbar options. <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Theme Part Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Theme Part", "pds-blocks")} initialOpen={true}>
                <SelectFromData key={`${uniqueKey}-part_name`} label={__("Template Part", "pds-blocks")} placeholder={__("Template Part", "pds-blocks")} name="part_name" options="template-parts" value={attributes.part_name} valueSetter={set_value} className="mb-15" />
                {/*===> The template part's own options (from its meta) <===*/}
                <TemplateMeta key={`${uniqueKey}-template_meta`} attributes={attributes} mainSetter={set_meta_options} />
            </PanelBody>
            {/*===> post/info, post/tags, post/thumbnail: the same part as Phenix blocks with dynamic values (PB-520) <===*/}
            {postPart ? <PanelBody className="pds-ui" title={__("Edit as Blocks", "pds-blocks")} initialOpen={true}>
                <p className='fs-13 color-gray mb-10'>{__("This part is also available as Phenix blocks bound to the post's fields, which you can style in the editor. The theme's file is not changed.", "pds-blocks")}</p>
                <Button variant="secondary" onClick={() => replaceBlocks(clientId, postPartBlocks(attributes.part_name))}>{__("Replace with ", "pds-blocks") + postPart.title}</Button>
            </PanelBody> : null}
            {/*===> Animations (PB-189): data-* on the part's first element, as the other blocks print them <===*/}
            <PanelBody className="pds-ui" title={__("Animations", "pds-blocks")} initialOpen={false}>
                <AnimationsSet attributes={attributes} mainSetter={set_style} />
            </PanelBody>
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> : <div {...cleanProps} key={`${uniqueKey}`}>
            <ServerSideRender block="phenix/theme-part" attributes={attributes}  />
        </div>}
    </>);
}