//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import ServerSideRender from '@wordpress/server-side-render';
import {PanelBody, ToolbarGroup} from '@wordpress/components';
import {BlockControls, InspectorControls, useBlockProps, useInnerBlocksProps, store as blockEditorStore} from '@wordpress/block-editor';
import {useDispatch} from '@wordpress/data';
import {useState} from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import {createBlock} from '@wordpress/blocks';
import {Button} from '@wordpress/components';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import PxDropDown from '../px-controls/dropdown';
import PhenixNumber from "../px-controls/number";
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';

//====> Phenix Options Sets <=====//
import SelectFromData from "../px-controls/select-data";
import TypographySet from '../px-controls/sets/typography';

//====> Phenix Modules <====//
import PhenixIcons from '../px-controls/icons';
import PhenixColor from '../px-controls/colors/text';
import PhenixBackground from '../px-controls/colors/background';

//====> Custom Items (PB-532): the Menu Item blocks, edited in place <====//
const CustomItems = ({attributes}) => {
    const innerBlocksProps = useInnerBlocksProps({className: `reset-list ${attributes.direction === 'flexbox' ? 'flexbox' : ''}`}, {
        allowedBlocks: ['phenix/menu-item'],
        template: [['phenix/menu-item', {label: __('Home', 'pds-blocks'), url: '/'}]],
        orientation: attributes.direction === 'flexbox' ? 'horizontal' : 'vertical',
    });
    return <nav className={`px-navigation ${attributes.direction === 'px-vertical' ? 'px-vertical' : ''}`}><ul {...innerBlocksProps} /></nav>;
};

//====> A WordPress Menu as Menu Item Blocks (PB-533): from a menu location or a menu ID, nested by parent <====//
export const menuItemBlocks = async (source) => {
    let menuId = parseInt(source) || 0;
    if (!menuId && source) menuId = (await apiFetch({path: `/wp/v2/menu-locations/${encodeURIComponent(source)}`}).catch(() => ({})))?.menu || 0;
    if (!menuId) return null;
    const items = await apiFetch({path: `/wp/v2/menu-items?menus=${menuId}&per_page=100&orderby=menu_order&order=asc&context=edit`});
    const build = (parent) => items.filter(item => (item.parent || 0) === parent).map(item => {
        const children = build(item.id);
        return createBlock('phenix/menu-item', {
            label: item.title?.rendered ?? item.title?.raw ?? '', url: item.url || '', inNewTab: item.target === '_blank', submenu: children.length > 0,
        }, children);
    });
    return build(0);
};

//====> Edit Mode <====//
export default function Edit(props) {
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;

    //==> Set Attributes Methods <==//
    const set_value = (target) => PhenixBlocks.set_value(target, attributes, setAttributes);
    const set_style = (target, screen) => PhenixBlocks.setObject(target, screen, "style", false, attributes, setAttributes);
    const set_typography = (target, screen) => PhenixBlocks.setObject(target, screen, "typography", false, attributes, setAttributes);

    //===> Set icons <===//
    const set_arrow_icon = icon => setAttributes({ arrow_icon: `${icon.type} ${icon.value}`});
    const set_items_icon = icon => setAttributes({ items_icon: `${icon.type} ${icon.value}`});

    //==> Set Colors <==//
    const set_color = value => {
        //==> Get Current <==//
        let typography = attributes.typography;

        //==> Set Value <==//
        typography.color = value;
        setAttributes({ typography : {...typography} });
    };

    const set_color_hvr = value => {
        //==> Get Current <==//
        let typography = attributes.typography;

        //==> Set Value <==//
        typography.color_hvr = value;
        setAttributes({ typography : {...typography} });
    };

    //===> Set Backgrounds <===//
    const set_background = background => {
        //==> Get Current <==//
        let styles = attributes.style;

        //==> Set Value <==//
        styles.background = background;
        setAttributes({ style : {...styles} });
    };

    const set_background_hvr = background => {
        //==> Get Current <==//
        let styles = attributes.style;

        //==> Set Value <==//
        styles.background_hvr = background;
        setAttributes({ style : {...styles} });
    };
    
    //===> Get Properties <===//
    const {attributes, setAttributes, clientId} = props;
    const {replaceInnerBlocks} = useDispatch(blockEditorStore);
    const [importing, setImporting] = useState('');

    //===> Copy the Menu into Custom Items (PB-533): the menu stays; this block keeps its own copy <===//
    const toCustomItems = () => {
        setImporting('loading');
        menuItemBlocks(attributes.menu_id).then((blocks) => {
            if (!blocks) return setImporting('none');
            replaceInnerBlocks(clientId, blocks);
            setAttributes({menu_type: 'custom'});
            setImporting('');
        }).catch(() => setImporting('none'));
    };
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;

    //====> Clean Props <===//
    const { key, ...cleanProps } = blockProps;

    //===> Colors: text and background, normal and hover (used in the sidebar and the toolbar) <===//
    const colorsFields = <>
        <label className='mb-5'>{__("Text Color", "pds-blocks")}</label>
        <div className='pds-field-pair'>
            <div><PhenixColor key="px-color" placeholder={__("Normal","pds-blocks")} isSmall={true} onChange={set_color} value={attributes.typography.color || ""} /></div>
            <div><PhenixColor key="px-color-hvr" placeholder={__("Hover","pds-blocks")} isSmall={true} onChange={set_color_hvr} value={attributes.typography.color_hvr || ""} /></div>
        </div>
        <label className='mb-5'>{__("Background Color", "pds-blocks")}</label>
        <div className='pds-field-pair'>
            <div><PhenixBackground key="px-bg" placeholder={__("Normal","pds-blocks")} isSmall={true} colorsOnly={true} onChange={set_background} type={attributes.style.background?.type || "color"} value={attributes.style.background?.value || ""} rotate={attributes.style.background?.rotate || null} /></div>
            <div><PhenixBackground key="px-bg-hvr" placeholder={__("Hover","pds-blocks")} isSmall={true} colorsOnly={true} onChange={set_background_hvr} type={attributes.style.background_hvr?.type || "color"} value={attributes.style.background_hvr?.value || ""} rotate={attributes.style.background_hvr?.rotate || null} /></div>
        </div>
    </>;

    //===> Typography: the text options, the line height and the items padding <===//
    const typographyFields = <TypographySet key={`typography-${uniqueKey}`} attributes={attributes} mainSetter={set_typography}>
        <div className='col-6 mb-15'>
            <PhenixNumber name="height" label={__("Line Height (px)", "pds-blocks")} value={attributes.typography[`height`] ? attributes.typography[`height`] : 34} onChange={set_typography} min={0}></PhenixNumber>
        </div>
        <div className='col-6 mb-15'>
            <PhenixNumber name="padding" label={__("Padding (px)", "pds-blocks")} value={attributes.style[`padding`] ? attributes.style[`padding`] : 12} onChange={set_style} min={0}></PhenixNumber>
        </div>
    </TypographySet>;

    //===> Render <===//
    return (<>
        {/*====> Toolbar: shortcuts to Typography and Colors; every other option is in the sidebar (PB-500) <====*/}
        <BlockControls>
            <ToolbarGroup className="pds-ui" key={`${uniqueKey}-toolbar`} label={__("Styling", "pds-blocks")}>
                <PxDropDown title={__("Typography", "pds-blocks")} button={`bg-transparent fs-16 square pxi-typography divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280">
                    <li key="pds-typography" className='pdt-15 pdx-15 lineheight-150'>{typographyFields}</li>
                </PxDropDown>
                <PxDropDown title={__("Colors & Background", "pds-blocks")} button={`bg-transparent fs-16 square pxi-styles divider-e border-alpha-25 h-100`} dropList="fs-14 w-min-280" dataPosition={`bottom, end`}>
                    <li key="pds-styles" className='pdt-15 pdb-5 pdx-15 lineheight-150'>{colorsFields}</li>
                </PxDropDown>
            </ToolbarGroup>
        </BlockControls>
        {/*====> Controls Layout: the menu, then the responsive options, then the styling (PB-500). Not per screen: the menu styles are one set. <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Navigation Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Navigation", "pds-blocks")} initialOpen={true}>
                {/*===> HTML Wrapper and Menu Type <===*/}
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`tag-${attributes.tagName}`} name="tagName" label={__("HTML Wrapper", "pds-blocks")} placeholder={__("div", "pds-blocks")} value={attributes.tagName} onChange={set_value} options={PhenixBlocks.dataLists.nav_tags} /></div>
                    <div><PhenixSelect key={`type-${attributes.menu_type}`} name="menu_type" label={__("Menu Type", "pds-blocks")} placeholder={__("Menu Type", "pds-blocks")} value={attributes.menu_type} onChange={set_value} options={[
                        { label: 'Classic',  value: 'classic' },
                        { label: 'Taxonomies',  value: 'taxonomies' },
                        { label: 'Posts List',  value: 'posts' },
                        { label: 'Custom Items',  value: 'custom' },
                    ]} /></div>
                </div>
                {/*===> Menu Source: a menu location, or a taxonomy / post type <===*/}
                {attributes.menu_type === "posts" || attributes.menu_type === "taxonomies" ? <>
                    <div className='mb-10'>
                        {attributes.menu_type === "taxonomies" ? <SelectFromData key={`data-id-${uniqueKey}`} options="taxonomies" name="menu_id" label={__("Taxonomy", "pds-blocks")} value={attributes.menu_id} valueSetter={set_value} /> :
                            <SelectFromData key={`data-id-${uniqueKey}`} options="post-types" name="menu_id" label={__("Post Type", "pds-blocks")} value={attributes.menu_id} valueSetter={set_value} />}
                    </div>
                    <div className='pds-field-pair'>
                        {attributes.menu_type === "taxonomies" ? <div><SelectFromData key={`data-type-${uniqueKey}`} options="post-types" name="post_type" label={__("Post Type", "pds-blocks")} value={attributes.post_type} valueSetter={set_value} /></div> : null}
                        <div><PhenixNumber name="items_count" label={__("Max Items", "pds-blocks")} value={attributes.items_count} onChange={set_value} min={0}></PhenixNumber></div>
                    </div>
                </> : attributes.menu_type === "custom" ? <p className='fs-13 color-gray mb-10'>{__("Add and edit the items in the block. Select an item for its link, icon and dropdown.", "pds-blocks")}</p> : <div className='mb-10'>
                    <SelectFromData key={`data-id-${uniqueKey}`} options="menu-locations" name="menu_id" label={__("Menu Location", "pds-blocks")} value={attributes.menu_id} valueSetter={set_value} />
                    {attributes.menu_id ? <div className='mt-10'>
                        <Button variant="secondary" isBusy={importing === 'loading'} disabled={importing === 'loading'} onClick={toCustomItems}>{__("Edit the Items Here", "pds-blocks")}</Button>
                        <p className='fs-12 color-gray mt-5 mb-0'>{importing === 'none' ? __("No menu is assigned to this location.", "pds-blocks") : __("Copies the menu into Custom Items in this block. The menu itself is not changed.", "pds-blocks")}</p>
                    </div> : null}
                </div>}
                {/*===> Direction <===*/}
                <PhenixSelect name="direction" key={`direction-${attributes.direction}`} label={__("Direction", "pds-blocks")} value={attributes.direction} onChange={set_value} options={[
                    { label: 'Vertical',  value: 'px-vertical' },
                    { label: 'Horizontal',  value: 'flexbox' },
                ]} />
                <OptionChips items={[
                    {name: "hover", value: "boolean", label: __("Open on Hover", "pds-blocks"), checked: attributes.hover || false, onChange: set_value},
                    {name: "responsive", value: "boolean", label: __("Responsive", "pds-blocks"), checked: attributes.responsive || false, onChange: set_value},
                    {name: "items_icon_op", value: "boolean", label: __("Item Icons", "pds-blocks"), checked: attributes.items_icon_op || false, onChange: set_value},
                    {name: "count_badge", value: "boolean", label: __("Count Items", "pds-blocks"), checked: attributes.count_badge || false, onChange: set_value},
                    {name: "withTerms", value: "boolean", label: __("With Terms", "pds-blocks"), checked: attributes.withTerms || false, onChange: set_value},
                ]} />
            </PanelBody>
            {/*===> Icons <===*/}
            <PanelBody className="pds-ui" title={__("Icons", "pds-blocks")} initialOpen={false}>
                <PhenixIcons key="arrow_icon" label={__("Dropdown Icon", "pds-blocks")} value={attributes.arrow_icon} onChange={set_arrow_icon} />
                {attributes.items_icon_op ? <PhenixIcons key="items_icon" label={__("Items Icon", "pds-blocks")} value={attributes.items_icon} onChange={set_items_icon} /> : null}
            </PanelBody>
            {/*===> Responsive Options <===*/}
            {attributes.responsive ? <PanelBody className="pds-ui" title={__("Responsive", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect name="mobile_mode" key={`mode-${attributes.mobile_mode}`} label={__("Mode", "pds-blocks")} value={attributes.mobile_mode} onChange={set_value} options={[
                        { label: 'Default', value: '' },
                        { label: 'Dropdown', value: 'dropdown' },
                        { label: 'Offcanvas', value: 'custom' },
                    ]}/></div>
                    <div><PhenixSelect name="effect" key={`effect-${attributes.effect}`} label={__("Effect", "pds-blocks")} value={attributes.effect} onChange={set_value} options={[
                        { label: 'Default', value: '' },
                        { label: 'Sliding', value: 'slide' },
                        { label: 'Fading', value: 'fade' },
                        { label: 'Custom', value: 'custom' },
                    ]}/></div>
                </div>
                <OptionChips items={[{name: "trigger", value: "boolean", label: __("Trigger Button", "pds-blocks"), checked: attributes.trigger || false, onChange: set_value}]} />
            </PanelBody> : null}
            {/*===> Styling: one set for the whole menu <===*/}
            <SectionBar label={__("Styling", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Typography", "pds-blocks")} initialOpen={false}>{typographyFields}</PanelBody>
            <PanelBody className="pds-ui" title={__("Colors & Background", "pds-blocks")} initialOpen={false}>{colorsFields}</PanelBody>
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className="fluid" /> : <div {...cleanProps} key={`${uniqueKey}`}>
            {attributes.menu_type === "custom" ? <CustomItems attributes={attributes} /> : <ServerSideRender block="phenix/navigation" attributes={attributes} />}
        </div>}
    </>);
}