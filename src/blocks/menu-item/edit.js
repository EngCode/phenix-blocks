//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {PanelBody, Button} from '@wordpress/components';
import {useDispatch, useSelect} from '@wordpress/data';
import {createBlock} from '@wordpress/blocks';
import {useEffect} from '@wordpress/element';
import {InspectorControls, RichText, useBlockProps, useInnerBlocksProps, store as blockEditorStore, __experimentalLinkControlSearchInput as LinkControlSearchInput} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PhenixIcons from '../px-controls/icons';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import SuggestionsUrl from "../px-controls/dynamic-url";

//====> Edit Mode (PB-532): the label is typed in place; the link, icon and dropdown are in the sidebar <====//
export default function Edit({attributes, setAttributes, clientId, isSelected}) {
    const {insertBlock} = useDispatch(blockEditorStore);
    const {count, open} = useSelect((select) => {
        const store = select(blockEditorStore);
        return {count: store.getBlockCount(clientId), open: isSelected || store.hasSelectedInnerBlock(clientId, true)};
    }, [clientId, isSelected]);

    //===> Keep "submenu" in step with the children (the saved <ul class="sub-menu">) <===//
    useEffect(() => { if (!!count !== !!attributes.submenu) setAttributes({submenu: !!count}); }, [count, attributes.submenu]);

    //===> Item and Dropdown <===//
    const blockProps = useBlockProps({className: count ? 'menu-item-has-children' : undefined});
    const innerBlocksProps = useInnerBlocksProps({className: 'sub-menu', style: open ? {display: 'block', opacity: 1, visibility: 'visible'} : undefined}, {allowedBlocks: ['phenix/menu-item'], renderAppender: false});
    const addChild = () => insertBlock(createBlock('phenix/menu-item', {label: __('Sub Item', 'pds-blocks'), url: '#'}), count, clientId);

    //===> Render <===//
    return (<>
        <InspectorControls>
            <SectionBar label={__("Menu Item Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Menu Item", "pds-blocks")} initialOpen={true}>
                <label className='tx-capitalize fs-13 mb-5'>{__("Link", "pds-blocks")}</label>
                <LinkControlSearchInput placeholder={__("URL or Page Name", "pds-blocks")} onChange={(value) => setAttributes({url: typeof value === 'string' ? value : value?.url || ''})} value={attributes.url || ''} allowDirectEntry={true} withURLSuggestion={false} withCreateSuggestion={false} renderSuggestions={(props) => SuggestionsUrl(props)} />
                <OptionChips items={[{name: "inNewTab", value: "boolean", label: __("Open in New Tab", "pds-blocks"), checked: attributes.inNewTab || false, onChange: (input) => setAttributes({inNewTab: !!input.checked})}]} />
                <PhenixIcons key="icon" label={__("Icon", "pds-blocks")} value={attributes.icon} onChange={(icon) => setAttributes({icon: `${icon.type} ${icon.value}`.trim()})} />
                {attributes.icon ? <Button variant="link" isDestructive onClick={() => setAttributes({icon: ''})}>{__("Remove Icon", "pds-blocks")}</Button> : null}
                <div className='mt-15'><Button variant="secondary" onClick={addChild}>{count ? __("Add Dropdown Item", "pds-blocks") : __("Add a Dropdown", "pds-blocks")}</Button></div>
            </PanelBody>
        </InspectorControls>

        <li {...blockProps}>
            <a href={attributes.url || '#'} className={attributes.icon ? `${attributes.icon} tx-icon` : undefined} onClick={(event) => event.preventDefault()}>
                <RichText tagName="span" value={attributes.label} onChange={(label) => setAttributes({label})} placeholder={__("Menu Item", "pds-blocks")} allowedFormats={['core/bold', 'core/italic']} withoutInteractiveFormatting />
            </a>
            {count || open ? <ul {...innerBlocksProps} /> : null}
        </li>
    </>);
}
