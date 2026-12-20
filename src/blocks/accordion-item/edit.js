//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useEffect} from '@wordpress/element';
import {useSelect} from '@wordpress/data';
import {PanelBody} from '@wordpress/components';
import {InspectorControls, RichText, useBlockProps, useInnerBlocksProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import {DESIGN_KEYS, itemClasses, itemContent} from '../accordion/design';
import OptionChips from '../px-controls/option-chips';
import {ConvertParentButton, convertAccordion} from '../group/components';

//===> The Accordion's Design, without the options that stay on the Accordion <===//
const designOf = (setting = {}) => Object.fromEntries(Object.entries(setting).filter(([key]) => DESIGN_KEYS.includes(key)));

//====> Edit Mode <====//
export default function Edit({attributes, setAttributes, clientId, context, isSelected}) {
    //===> Copy the Accordion's Design (saved with the item, as save() has no context) <===//
    const design = designOf(context['phenix/accordion']);
    //===> An empty object can come back from the server as [] (PHP JSON), which is the same design <===//
    const savedDesign = attributes.design && !Array.isArray(attributes.design) ? attributes.design : {};
    useEffect(() => {
        if (JSON.stringify(design) !== JSON.stringify(savedDesign)) setAttributes({design});
    }, [JSON.stringify(design), JSON.stringify(savedDesign)]);

    //===> The Content Shows while the Item or a Block in it is Selected, or when it Opens on Load <===//
    const hasChildSelected = useSelect(select => select('core/block-editor').hasSelectedInnerBlock(clientId, true), [clientId]);
    const isOpen = isSelected || hasChildSelected || attributes.open;

    //===> Classes: the saved ones, without the hooks of the front-end script <===//
    const classes = itemClasses(design),
          TagName = classes.tagName,
          itemProps = {className: `pds-accordion-item pds-canvas-label pds-label-bottom ${classes.item}`, 'data-pds-label': __("Accordion Item", "pds-blocks")},
          blockProps = useBlockProps(classes.column ? {className: classes.column} : itemProps),
          innerBlocksProps = useInnerBlocksProps({className: `pds-accordion-content pds-canvas-label ${classes.content}`, 'data-pds-label': __("Content", "pds-blocks")}, {template: itemContent()});

    //===> The Item: the trigger (with its label) and the content, kept in the canvas while closed so the inner blocks stay mounted <===//
    const item = (<>
        <TagName className={`pds-canvas-label pds-label-start ${classes.button.replace(/\bfa-plus\b/, isOpen ? 'fa-minus' : 'fa-plus').replace(/\b(fa-[a-z]+)-down\b/, isOpen ? '$1-up' : '$1-down')}`} data-pds-label={__("Trigger", "pds-blocks")}>
            <RichText tagName="span" value={attributes.title} onChange={(title) => setAttributes({title})} placeholder={__("Item title", "pds-blocks")} allowedFormats={['core/bold', 'core/italic']} />
        </TagName>
        <div {...innerBlocksProps} hidden={!isOpen} />
    </>);

    //===> Render: with Grid Layout the block is the column and the item is inside it <===//
    return (<>
        <ConvertParentButton clientId={clientId} parentName="phenix/accordion" convert={convertAccordion} />
        <InspectorControls>
            <PanelBody className="pds-ui" title={__("Item", "pds-blocks")} initialOpen={true}>
                <OptionChips items={[
                    {name: "open", label: __("Open on Load", "pds-blocks"), checked: attributes.open, onChange: (target) => setAttributes({open: target.checked})},
                ]} />
            </PanelBody>
        </InspectorControls>
        {classes.column ? <div {...blockProps}><div {...itemProps}>{item}</div></div> : <div {...blockProps}>{item}</div>}
    </>);
}
