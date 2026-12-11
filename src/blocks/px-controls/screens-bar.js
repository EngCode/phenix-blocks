/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Screens List
 * ===> 03 - Panel Title with a Screen Badge
 * ===> 04 - Screens Bar
*/

//===> WordPress Modules <===//
import { __, sprintf } from '@wordpress/i18n';
import React from '@wordpress/element';

//===> Screens List: the same breakpoints as ScreensTabs (tabs.js); "" is the base (mobile, all screens) <===//
export const screensList = [
    {value: "",   icon: "mobile",             label: __("Mobile", "pds-blocks"),  badge: __("Base", "pds-blocks"), note: __("Mobile (base, every screen)", "pds-blocks")},
    {value: "md", icon: "tablet",             label: __("Tablet", "pds-blocks"),  badge: "MD", note: __("Tablet (md and up)", "pds-blocks")},
    {value: "lg", icon: "desktop",            label: __("Desktop", "pds-blocks"), badge: "LG", note: __("Desktop (lg and up)", "pds-blocks")},
    {value: "xl", icon: "stretch-full-width", label: __("XL", "pds-blocks"),      badge: "XL", note: __("XL screens (xl and up)", "pds-blocks")},
];

//===> Panel Title with a Screen Badge: marks a panel whose values follow the screens bar <===//
export const screenTitle = (title, screen) => {
    const current = screensList.find(item => item.value === (screen || "")) || screensList[0];
    return <>{title}<span className="pds-screen-badge" title={__("Follows the screen tabs", "pds-blocks")}>{current.badge}</span></>;
};

//===> Screens Bar: one set of screen tabs at the top of the per-screen panels; the block keeps the screen in its state <===//
const ScreensBar = (props) => {
    //===> Properties <===//
    const {value, onChange, className} = props;
    const current = screensList.find(item => item.value === (value || "")) || screensList[0];

    //===> Render <===//
    return (
        <div className={`pds-ui pds-screens-bar ${className || ""}`}>
            {/*===> Tabs <===*/}
            <div className="pds-screens-tabs" role="tablist" aria-label={__("Screen size", "pds-blocks")}>
                {screensList.map(item => {
                    const isActive = item.value === current.value;
                    return <button key={item.value || "base"} type="button" role="tab" aria-selected={isActive} className={`pds-screens-tab ${isActive ? "is-active" : ""}`} onClick={() => onChange(item.value)}>
                        <span className={`pxi-${item.icon}`} aria-hidden="true"></span>
                        <span className="pds-screens-label">{item.label}</span>
                    </button>;
                })}
            </div>
            {/*===> Note <===*/}
            <p className="pds-screens-note">{sprintf(__("Editing: %s. Panels with a screen badge follow this.", "pds-blocks"), current.note)}</p>
        </div>
    );
};

export default ScreensBar;
