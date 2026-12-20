//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody} from '@wordpress/components';
import {InspectorControls, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import {panelContent, panelId} from '../tabs/design';
import PhenixInput from '../px-controls/input';
import {ConvertParentButton, convertTabs} from '../group/components';

//====> Edit Mode: the Tabs block shows one panel at a time and keeps the IDs unique <====//
export default function Edit({attributes, setAttributes, clientId}) {
    //===> Canvas Label: the panel's #id and title <===//
    const blockProps = useBlockProps({className: 'pds-tab-panel pds-canvas-label', 'data-pds-label': [attributes.panelId ? `#${attributes.panelId}` : '', attributes.title].filter(Boolean).join(' - ') || __("Tab Panel", "pds-blocks")}),
          innerBlocksProps = useInnerBlocksProps(blockProps, {template: panelContent()});

    return (<>
        <ConvertParentButton clientId={clientId} parentName="phenix/tabs" convert={convertTabs} />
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
