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
import PhenixInput from '../px-controls/input';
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

//====> Menu Item Blocks from a Source (PB-531, PB-533): a classic menu, the top terms of a taxonomy (with their children
//====> when "With Terms" is on) or the latest posts of a post type, read from the core REST API <====//
const item = (label, url, children = [], inNewTab = false) => createBlock('phenix/menu-item', {label, url, inNewTab, submenu: children.length > 0}, children);
export const menuItemBlocks = async (attributes) => {
    const type = attributes.items_source || attributes.menu_type, count = parseInt(attributes.items_count) || 10;
    if (type === 'taxonomies') {
        const base = (await apiFetch({path: `/wp/v2/taxonomies/${encodeURIComponent(attributes.menu_id)}`}).catch(() => ({})))?.rest_base;
        if (!base) return null;
        const terms = await apiFetch({path: `/wp/v2/${base}?parent=0&per_page=${Math.min(count, 100)}&hide_empty=false&_fields=id,name,link`});
        return Promise.all(terms.map(async (term) => {
            const children = attributes.withTerms ? await apiFetch({path: `/wp/v2/${base}?parent=${term.id}&per_page=100&hide_empty=false&_fields=name,link`}) : [];
            return item(term.name, term.link, children.map(child => item(child.name, child.link)));
        }));
    }
    if (type === 'posts') {
        const base = (await apiFetch({path: `/wp/v2/types/${encodeURIComponent(attributes.menu_id)}`}).catch(() => ({})))?.rest_base;
        if (!base) return null;
        const posts = await apiFetch({path: `/wp/v2/${base}?per_page=${Math.min(count, 100)}&_fields=title,link`});
        return posts.map(post => item(post.title?.rendered || '', post.link));
    }
    return classicMenuBlocks(attributes.menu_id);
};

//====> A WordPress Menu as Menu Item Blocks: from a menu location or a menu ID, nested by parent <====//
const classicMenuBlocks = async (source) => {
    let menuId = parseInt(source) || 0;
    if (!menuId && source) menuId = (await apiFetch({path: `/wp/v2/menu-locations/${encodeURIComponent(source)}`}).catch(() => ({})))?.menu || 0;
    if (!menuId) return null;
    const items = await apiFetch({path: `/wp/v2/menu-items?menus=${menuId}&per_page=100&orderby=menu_order&order=asc&context=edit`});
    const build = (parent) => items.filter(entry => (entry.parent || 0) === parent).map(entry => item(entry.title?.rendered ?? entry.title?.raw ?? '', entry.url || '', build(entry.id), entry.target === '_blank'));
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

    //===> Dropdown and Toggle Button Options (PB-190) <===//
    const set_dropdown = (target) => PhenixBlocks.setObject(target, "", "dropdown", false, attributes, setAttributes);
    const set_dropdown_value = (key, value) => setAttributes({dropdown: {...(attributes.dropdown || {}), [key]: value}});
    const set_toggle = (target) => PhenixBlocks.setObject(target, "", "toggle", false, attributes, setAttributes);
    const set_toggle_icon = icon => setAttributes({toggle: {...(attributes.toggle || {}), icon: `${icon.type} ${icon.value}`}});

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
        menuItemBlocks(attributes).then((blocks) => {
            if (!blocks) return setImporting('none');
            replaceInnerBlocks(clientId, blocks);
            setAttributes({menu_type: 'custom', items_source: attributes.items_source || attributes.menu_type});
            setImporting('');
        }).catch(() => setImporting('none'));
    };

    //===> The "Edit the Items Here" / "Refresh from …" Button and its Note <===//
    const importButton = (label, note) => <div className='mt-10 mb-10'>
        <Button variant="secondary" isBusy={importing === 'loading'} disabled={importing === 'loading'} onClick={toCustomItems}>{label}</Button>
        <p className='fs-12 color-gray mt-5 mb-0'>{importing === 'none' ? __("Nothing was found for this source.", "pds-blocks") : note}</p>
    </div>;
    const sourceName = {classic: __("Menu", "pds-blocks"), taxonomies: __("Terms", "pds-blocks"), posts: __("Posts", "pds-blocks")}[attributes.items_source] || '';
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;
    const dropdown = attributes.dropdown || {};
    const dropdownToggle = attributes.toggle || {};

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
                        { label: __("Classic", "pds-blocks"),  value: 'classic' },
                        { label: __("Taxonomies", "pds-blocks"),  value: 'taxonomies' },
                        { label: __("Posts List", "pds-blocks"),  value: 'posts' },
                        { label: __("Custom Items", "pds-blocks"),  value: 'custom' },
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
                    {attributes.menu_id ? importButton(__("Edit the Items Here", "pds-blocks"), __("Saves the items in this block as Custom Items, so the links are in the page. Count badges are not copied.", "pds-blocks")) : null}
                </> : attributes.menu_type === "custom" ? <>
                    <p className='fs-13 color-gray mb-10'>{__("Add and edit the items in the block. Select an item for its link, icon and dropdown.", "pds-blocks")}</p>
                    {sourceName && attributes.menu_id ? importButton(__("Refresh from ", "pds-blocks") + sourceName, __("Reads the items again from their source and replaces the items in this block, with any changes made here.", "pds-blocks")) : null}
                </> : <div className='mb-10'>
                    <SelectFromData key={`data-id-${uniqueKey}`} options="menu-locations" name="menu_id" label={__("Menu Location", "pds-blocks")} value={attributes.menu_id} valueSetter={set_value} />
                    {attributes.menu_id ? importButton(__("Edit the Items Here", "pds-blocks"), __("Copies the menu into Custom Items in this block, so the links are in the page. The menu itself is not changed.", "pds-blocks")) : null}
                </div>}
                {/*===> Direction <===*/}
                <PhenixSelect name="direction" key={`direction-${attributes.direction}`} label={__("Direction", "pds-blocks")} value={attributes.direction} onChange={set_value} options={[
                    { label: __("Vertical", "pds-blocks"),  value: 'px-vertical' },
                    { label: __("Horizontal", "pds-blocks"),  value: 'flexbox' },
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
                        { label: __("Default", "pds-blocks"), value: '' },
                        { label: __("Dropdown", "pds-blocks"), value: 'dropdown' },
                        { label: __("Offcanvas", "pds-blocks"), value: 'custom' },
                    ]}/></div>
                    <div><PhenixSelect name="effect" key={`effect-${attributes.effect}`} label={__("Effect", "pds-blocks")} value={attributes.effect} onChange={set_value} options={[
                        { label: __("Default", "pds-blocks"), value: '' },
                        { label: __("Sliding", "pds-blocks"), value: 'slide' },
                        { label: __("Fading", "pds-blocks"), value: 'fade' },
                        { label: __("Custom", "pds-blocks"), value: 'custom' },
                    ]}/></div>
                </div>
                <PhenixSelect name="collapse" key={`collapse-${attributes.collapse}`} label={__("Collapse Below", "pds-blocks")} value={attributes.collapse || "md"} onChange={set_value} options={[
                    { label: __('Tablet (md)', 'pds-blocks'), value: 'md' },
                    { label: __('Desktop (lg)', 'pds-blocks'), value: 'lg' },
                ]}/>
                <OptionChips items={[{name: "show", value: "boolean", label: __("Toggle Button", "pds-blocks"), checked: dropdownToggle.show || false, onChange: set_toggle}]} />
                {dropdownToggle.show ? <>
                    <div className='pds-field-pair'>
                        <div><PhenixInput name="label" label={__("Button Text", "pds-blocks")} placeholder={__("None", "pds-blocks")} value={dropdownToggle.label || ""} onChange={set_toggle} /></div>
                        <div><PhenixInput name="className" label={__("Button Classes", "pds-blocks")} placeholder="btn square small primary" value={dropdownToggle.className ?? ""} onChange={set_toggle} /></div>
                    </div>
                    <PhenixIcons key="toggle_icon" label={__("Button Icon", "pds-blocks")} value={dropdownToggle.icon || "fas fa-bars"} onChange={set_toggle_icon} />
                    <p className='fs-12 color-gray mt-5 mb-0'>{__("The button shows only where the menu is collapsed, and opens it.", "pds-blocks")}</p>
                </> : null}
            </PanelBody> : null}
            {/*===> Styling: one set for the whole menu <===*/}
            <SectionBar label={__("Styling", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Typography", "pds-blocks")} initialOpen={false}>{typographyFields}</PanelBody>
            <PanelBody className="pds-ui" title={__("Colors & Background", "pds-blocks")} initialOpen={false}>{colorsFields}</PanelBody>
            <PanelBody className="pds-ui" title={__("Dropdowns", "pds-blocks")} initialOpen={false}>
                <label className='mb-5'>{__("Text Color", "pds-blocks")}</label>
                <div className='pds-field-pair'>
                    <div><PhenixColor key="dd-color" placeholder={__("Normal","pds-blocks")} isSmall={true} onChange={value => set_dropdown_value('color', value)} value={dropdown.color || ""} /></div>
                    <div><PhenixColor key="dd-color-hvr" placeholder={__("Hover","pds-blocks")} isSmall={true} onChange={value => set_dropdown_value('color_hvr', value)} value={dropdown.color_hvr || ""} /></div>
                </div>
                <label className='mb-5'>{__("Background Color", "pds-blocks")}</label>
                <div className='pds-field-pair'>
                    <div><PhenixBackground key="dd-bg" placeholder={__("Normal","pds-blocks")} isSmall={true} colorsOnly={true} onChange={value => set_dropdown_value('background', value?.value ?? value)} type="color" value={dropdown.background || ""} /></div>
                    <div><PhenixBackground key="dd-bg-hvr" placeholder={__("Item Hover","pds-blocks")} isSmall={true} colorsOnly={true} onChange={value => set_dropdown_value('background_hvr', value?.value ?? value)} type="color" value={dropdown.background_hvr || ""} /></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixNumber name="width" label={__("Min Width (px)", "pds-blocks")} value={dropdown.width ?? 190} onChange={set_dropdown} min={0}></PhenixNumber></div>
                    <div><PhenixNumber name="height" label={__("Item Height (px)", "pds-blocks")} value={dropdown.height ?? 30} onChange={set_dropdown} min={0}></PhenixNumber></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixNumber name="padding" label={__("Item Padding (px)", "pds-blocks")} value={dropdown.padding ?? 15} onChange={set_dropdown} min={0}></PhenixNumber></div>
                    <div><PhenixNumber name="radius" label={__("Radius (px)", "pds-blocks")} value={dropdown.radius ?? 5} onChange={set_dropdown} min={0}></PhenixNumber></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixNumber name="border" label={__("Border (px)", "pds-blocks")} value={dropdown.border ?? 0} onChange={set_dropdown} min={0}></PhenixNumber></div>
                    <div><PhenixSelect name="shadow" key={`dd-shadow-${dropdown.shadow}`} label={__("Shadow", "pds-blocks")} placeholder={__("Default", "pds-blocks")} value={dropdown.shadow || ""} onChange={set_dropdown} options={[
                        { label: __('None', 'pds-blocks'), value: 'none' },
                        { label: __('Small', 'pds-blocks'), value: 'small' },
                        { label: __('Medium', 'pds-blocks'), value: 'medium' },
                        { label: __('Large', 'pds-blocks'), value: 'large' },
                    ]}/></div>
                </div>
                {dropdown.border > 0 ? <><label className='mb-5'>{__("Border Color", "pds-blocks")}</label>
                    <PhenixColor key="dd-border" placeholder={__("Color","pds-blocks")} isSmall={true} onChange={value => set_dropdown_value('border_color', value)} value={dropdown.border_color || ""} /></> : null}
            </PanelBody>
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ? <img src={PreviewImage} alt="" className="fluid" /> : <div {...cleanProps} key={`${uniqueKey}`}>
            {attributes.menu_type === "custom" ? <CustomItems attributes={attributes} /> : <ServerSideRender block="phenix/navigation" attributes={attributes} />}
        </div>}
    </>);
}