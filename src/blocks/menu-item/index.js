/*
 * ===> 01 - Block Data
 * ===> 02 - Register Block
 * ===> 03 - Block Save Mode [Output]
*/

//===> Block Data <===//
import Edit from './edit';
import metadata from './block.json';
import {registerBlockType} from '@wordpress/blocks';
import {InnerBlocks, RichText, useBlockProps} from '@wordpress/block-editor';

//===> Register Block: a Custom Items menu entry (PB-532). Static: the links are in the saved HTML. <===//
registerBlockType(metadata, {
    icon: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 7h16v2H4zm0 4h10v2H4zm0 4h16v2H4z" fill="currentColor"/></svg>,

    /**===> @see ./edit.js <===*/
    edit: Edit,

    /**===> Block Output: <li><a>label</a><ul class="sub-menu">…</ul></li>, the markup the Phenix menu script reads <===*/
    //===> "submenu" mirrors whether the item has children: validation runs save() without the inner blocks <===//
    save: ({attributes}) => {
        const hasChildren = !!attributes.submenu;
        const blockProps = useBlockProps.save({className: hasChildren ? 'menu-item-has-children' : undefined});
        return (
            <li {...blockProps}>
                <a href={attributes.url || '#'} className={attributes.icon ? `${attributes.icon} tx-icon` : undefined} target={attributes.inNewTab ? '_blank' : undefined} rel={attributes.inNewTab ? 'noopener' : undefined}>
                    <RichText.Content value={attributes.label} />
                </a>
                {hasChildren ? <ul className="sub-menu"><InnerBlocks.Content /></ul> : null}
            </li>
        );
    },
});
