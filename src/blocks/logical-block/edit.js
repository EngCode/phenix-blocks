//====> WP Modules <====//
import { __ } from '@wordpress/i18n';
import {PanelBody, Button} from '@wordpress/components';
import {useDispatch, useSelect} from '@wordpress/data';
import {switchToBlockType} from '@wordpress/blocks';
import {InnerBlocks, useBlockProps, InspectorControls, store as blockEditorStore} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixSelect from '../px-controls/select';
import SectionBar from '../px-controls/section-bar';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes, clientId }) {
    const {replaceBlocks} = useDispatch(blockEditorStore);
    const block = useSelect((select) => select(blockEditorStore).getBlock(clientId), [clientId]);
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const OptionsRenderer = PhenixBlocks.OptionsRenderer;

    //===> Set Attributes <===//
    const set_logic = (target, screen) => PhenixBlocks.setObject(target, screen, "logic", false, attributes, setAttributes);

    //===> Get Block Properties <===//
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;

    //===> Visibility Options <===//
    const visibility_opts = [
        { label: __("All", "pds-blocks"), value: '' },
        { label: __("Users Only", "pds-blocks"), value: 'users-only' },
        { label: __("Visitors Only", "pds-blocks"), value: 'visitors-only' }
    ];

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Render <===//
    return (<>
        {/*====> Controls Layout: who sees the content (PB-500) <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Logical Block Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Visibility", "pds-blocks")} initialOpen={true}>
                {/*===> Visibility Rule <===*/}
                <PhenixSelect key={`visibility`} name="visibility" placeholder={__("All", "pds-blocks")} label={__("Show Only For", "pds-blocks")} value={attributes.logic?.visibility} onChange={set_logic} options={visibility_opts} />
                {/*===> PB-523: the option is now on Group, Container and Grid Column <===*/}
                <p className='fs-13 color-gray mt-15 mb-10'>{__("Group, Container and Grid Column now have this option (Visible to). Logic Content keeps working; convert it to a Group to use the new option. A Group adds a wrapper element around the content.", "pds-blocks")}</p>
                <Button variant="secondary" onClick={() => block && replaceBlocks(clientId, switchToBlockType(block, 'phenix/group'))}>{__("Convert to Group", "pds-blocks")}</Button>
            </PanelBody>
        </InspectorControls>

        {/*====> Edit Layout <====*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> :<div {...cleanProps} key={`${uniqueKey}`}>
            <InnerBlocks />
        </div>}
    </>);
}