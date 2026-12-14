/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Toggle a Support Flag
 * ===> 03 - Component Output
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import React from '@wordpress/element';
import { DropdownMenu, MenuGroup, MenuItem } from '@wordpress/components';
import { check, plus } from '@wordpress/icons';

//===> More Panels: the header of the optional panels (after Sizes, Typography and Colors), with a button that shows or hides them (PB-500) <===//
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
            <span className="pds-more-panels-label">{label || __("Optional panels", "pds-blocks")}</span>
            <DropdownMenu icon={plus} label={__("Show or hide panels", "pds-blocks")} text={__("Panels", "pds-blocks")} toggleProps={{variant: "secondary", size: "compact", showTooltip: false}} popoverProps={{placement: "bottom-end"}}>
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
