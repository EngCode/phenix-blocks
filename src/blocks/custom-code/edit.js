//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody, Button} from '@wordpress/components';
import {useDispatch, useSelect} from '@wordpress/data';
import {switchToBlockType} from '@wordpress/blocks';
import ServerSideRender from '@wordpress/server-side-render';
import {InspectorControls, useBlockProps, store as blockEditorStore} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import PhenixTextarea from '../px-controls/textarea';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes, clientId }) {
    const {replaceBlocks} = useDispatch(blockEditorStore);
    const block = useSelect((select) => select(blockEditorStore).getBlock(clientId), [clientId]);
    const coreBlock = {html: ['core/html', __("Custom HTML", "pds-blocks")], shortcode: ['core/shortcode', __("Shortcode", "pds-blocks")]}[attributes.type || 'html'];
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    
    //===> Value Handler <===//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);

    //===> Get Block Properties <===//
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;

    //===> Wrapper Style <===//
    if (!blockProps.style) blockProps.style = {};
    if (!attributes.dev_preview || !attributes.code_preview) {
        blockProps.className += ' col pd-15';
        blockProps.style.backgroundColor = "#111111";
    }

    //===> Render <===//
    return (<>
        {/*====> Controls Layout: the code type and the preview modes (PB-500). The block has no toolbar options. <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Custom Code Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Custom Code", "pds-blocks")} initialOpen={true}>
                <PhenixSelect key={`type-${attributes.type}`} label={__("Code Type", "pds-blocks")} name="type" value={attributes.type} onChange={set_value} options={[
                    { label: __('HTML', "pds-blocks"), value: 'html' },
                    { label: __('CSS', "pds-blocks"),  value: 'css' },
                    { label: __('JS', "pds-blocks"),  value: 'javascript' },
                    { label: __('Shortcode', "pds-blocks"), value: 'shortcode' },
                ]} />
                {/*===> Print In (PB-524): where the code goes on the front end; shortcodes print in place <===*/}
                {attributes.type !== 'shortcode' ? <PhenixSelect key={`print-in-${attributes.print_in}`} label={__("Print In", "pds-blocks")} name="print_in" placeholder={__("Here (where the block is)", "pds-blocks")} value={attributes.print_in || ""} onChange={set_value} options={[
                    { label: __('Here', "pds-blocks"), value: '' },
                    { label: __('Page Head', "pds-blocks"), value: 'head' },
                    { label: __('Body Open', "pds-blocks"), value: 'body' },
                    { label: __('Page Footer', "pds-blocks"), value: 'footer' },
                ]} /> : null}
                <OptionChips items={[
                    {name: "code_preview", value: "boolean", label: __("Preview", "pds-blocks"), checked: attributes.code_preview || false, onChange: set_value},
                    {name: "dev_preview", value: "boolean", label: __("Developer Mode", "pds-blocks"), checked: attributes.dev_preview || false, onChange: set_value},
                ]} />
                {/*===> HTML and Shortcode: the core block does the same (PB-524). Only users who may post unfiltered HTML (administrators) keep scripts. <===*/}
                {coreBlock ? <>
                    <p className='fs-13 color-gray mt-15 mb-10'>{attributes.type === 'shortcode' ? __("The core Shortcode block does the same.", "pds-blocks") : __("The core Custom HTML block does the same. Scripts (for example a Google tag) are kept only for users who may post unfiltered HTML, such as administrators.", "pds-blocks")}</p>
                    <Button variant="secondary" onClick={() => block && replaceBlocks(clientId, switchToBlockType(block, coreBlock[0]))}>{__("Switch to ", "pds-blocks") + coreBlock[1]}</Button>
                </> : null}
            </PanelBody>
        </InspectorControls>
        {/*===> Modal Component <===*/}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> : <div {...blockProps} key={uniqueKey}>
            {/*===> Preview Mode <===*/}
            {attributes.dev_preview || attributes.code_preview ? <ServerSideRender block="phenix/custom-code" attributes={attributes}  /> : null}
            {/*===> Coding Mode <===*/}
            <PhenixTextarea placeholder={__("Custom Code", "pds-blocks")} name="code" onChange={set_value} value={attributes.code} style={{padding:"15px 20px", backgroundColor: "#1c1c1c", borderRadius: "3px", direction: "ltr", appearance: "none"}} className={`position-rv z-index-3 ltr color-gray border-gray ${attributes.dev_preview || attributes.code_preview ? 'mt-15':''}`} />
        </div>}
    </>);
}