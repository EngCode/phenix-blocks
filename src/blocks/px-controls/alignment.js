/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Values per Axis
 * ===> 03 - Component
*/

//===> WordPress Modules <===//
import { __, isRTL } from '@wordpress/i18n';
import * as components from '@wordpress/components';
import { justifyLeft, justifyCenter, justifyRight, justifySpaceBetween, justifySpaceAround, justifyTop, justifyCenterVertical, justifyBottom } from '@wordpress/icons';

//===> Toggle Group: stable name in newer WordPress, __experimental before (PB-500) <===//
const ToggleGroupControl = components.ToggleGroupControl || components.__experimentalToggleGroupControl;
const ToggleGroupControlOptionIcon = components.ToggleGroupControlOptionIcon || components.__experimentalToggleGroupControlOptionIcon;

//===> Flexbox Alignment: the WordPress icon toggle groups (as in the core Row block) for the horizontal and the vertical alignment. <===//
//===> Saves the same space-separated classes as before (align[-md]-start-x … align[-md]-end-y); "align-reset" clears it, as the old reset button did. <===//
const FlexAlignment = (props) => {
    //===> Properties <===//
    const {label, value, onChange, screen} = props;
    const point = screen ? `-${screen}` : "";
    const rtl = isRTL();

    //===> Values per Axis: start/end icons follow the writing direction <===//
    const axisX = [
        {value: `align${point}-start-x`, label: __("Start", "pds-blocks"), icon: rtl ? justifyRight : justifyLeft},
        {value: `align${point}-center-x`, label: __("Center", "pds-blocks"), icon: justifyCenter},
        {value: `align${point}-end-x`, label: __("End", "pds-blocks"), icon: rtl ? justifyLeft : justifyRight},
        {value: `align${point}-between`, label: __("Space between", "pds-blocks"), icon: justifySpaceBetween},
        {value: `align${point}-around`, label: __("Space around", "pds-blocks"), icon: justifySpaceAround},
    ];
    const axisY = [
        {value: `align${point}-start-y`, label: __("Top", "pds-blocks"), icon: justifyTop},
        {value: `align${point}-center-y`, label: __("Middle", "pds-blocks"), icon: justifyCenterVertical},
        {value: `align${point}-end-y`, label: __("Bottom", "pds-blocks"), icon: justifyBottom},
    ];

    //===> Current Tokens: other classes in the value (if any) are kept <===//
    const tokens = (typeof(value) === "string" ? value : "").trim().split(/\s+/).filter(Boolean);
    const current = (axis) => tokens.find(token => axis.some(option => option.value === token)) || "";

    //===> Set one Axis: replace its token, keep the rest <===//
    const setAxis = (axis, selected) => {
        const next = tokens.filter(token => !axis.some(option => option.value === token));
        if (selected) next.push(selected);
        onChange(next.length ? next.join(" ") : "align-reset");
    };

    //===> Output <===//
    const group = (axis, title) => <ToggleGroupControl __nextHasNoMarginBottom __next40pxDefaultSize isBlock isDeselectable label={title} value={current(axis)} onChange={(selected) => setAxis(axis, selected)}>
        {axis.map(option => <ToggleGroupControlOptionIcon key={option.value} value={option.value} icon={option.icon} label={option.label} />)}
    </ToggleGroupControl>;

    return (<div className='pds-ui pds-flex-alignment'>
        {label ? <p className='pds-flex-alignment-title'>{label}</p> : null}
        {group(axisX, __("Horizontal", "pds-blocks"))}
        {group(axisY, __("Vertical", "pds-blocks"))}
    </div>);
}

export default FlexAlignment;
