/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Component Output
*/

//===> WordPress Modules <===//
import React from '@wordpress/element';

//===> Option Chips: check chips for on/off options (PB-404). Plain label + checkbox with no Phenix .option-control classes, so only the .pds-option-chips styles apply (PB-500). <===//
//===> onChange gets the input (event.target), as OptionControl gives it, so the block setters (valueHandler) work unchanged. <===//
const OptionChips = ({items, className}) => <div className={`pds-ui pds-option-chips${className ? ` ${className}` : ""}`} role="group">
    {items.filter(Boolean).map(item => <label key={`${item.name}-${item.checked ? "on" : "off"}`} className="pds-chip-control">
        <input type="checkbox" name={item.name} defaultChecked={item.checked || false} onChange={(event) => item.onChange(event.target)} {...(item.value ? {value: item.value} : {})} />
        <span className="pds-chip">{item.label}</span>
    </label>)}
</div>;

export default OptionChips;
