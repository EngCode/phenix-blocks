/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Toggle a Support Flag
 * ===> 03 - Component Output
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import React from '@wordpress/element';
import { DropdownMenu, MenuGroup, MenuItem } from '@wordpress/components';
import { check, moreVertical } from '@wordpress/icons';

//===> More Panels: the menu at the end of the sidebar that shows or hides the optional panels <===//
//===> It writes the same attributes.style.support enable-* values as the "Style Properties" select (styles.js), so saved markup is the same. <===//
const MorePanels = (props) => {
    //===> Properties <===//
    const {attributes, setAttributes, options, label} = props;
    const supportList = options || window.PhenixBlocks.dataLists.styles.support_options;
    const current = Array.isArray(attributes.style?.support) ? attributes.style.support : [];

    //===> Toggle a Support Flag <===//
    const toggle = (flag) => {
        const support = current.includes(flag) ? current.filter(item => item !== flag) : [...current, flag];
        setAttributes({style: {...attributes.style, support: support}});
    };

    //===> Render <===//
    return (
        <div className="pds-ui pds-more-panels">
            <span className="pds-more-panels-label">{label || __("More panels", "pds-blocks")}</span>
            <DropdownMenu icon={moreVertical} label={__("Show or hide panels", "pds-blocks")} popoverProps={{placement: "left-start"}}>
                {() => (
                    <MenuGroup label={__("Show panels", "pds-blocks")}>
                        {supportList.map(item => {
                            const isOn = current.includes(item.value);
                            return <MenuItem key={item.value} role="menuitemcheckbox" isSelected={isOn} icon={isOn ? check : null} onClick={() => toggle(item.value)}>{item.label}</MenuItem>;
                        })}
                    </MenuGroup>
                )}
            </DropdownMenu>
        </div>
    );
};

export default MorePanels;
