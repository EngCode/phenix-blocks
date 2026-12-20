//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody} from '@wordpress/components';
import {InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import {panelId} from '../tabs/design';
import PhenixInput from '../px-controls/input';

//====> Edit Mode: the Tabs block shows one panel at a time and keeps the IDs unique <====//
export default function Edit({attributes, setAttributes}) {
    const blockProps = useBlockProps({className: 'pds-tab-panel'}),
          innerBlocksProps = useInnerBlocksProps(blockProps, {template: [['phenix/text', {}]]});

    return (<>
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Tab Panel", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixInput key={`title-${attributes.title}`} name="title" label={__("Button Label", "pds-blocks")} value={attributes.title} onChange={(target) => setAttributes({title: target.value})} /></div>
                    <div><PhenixInput key={`id-${attributes.panelId}`} name="panelId" label={__("Panel ID", "pds-blocks")} value={attributes.panelId} onChange={(target) => setAttributes({panelId: panelId(target.value)})} /></div>
                </div>
            </PanelBody>
        </InspectorControls>
        <div {...innerBlocksProps} />
    </>);
}
