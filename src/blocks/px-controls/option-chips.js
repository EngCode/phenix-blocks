//===> WordPress Modules <===//
import React from '@wordpress/element';

//====> Phenix Modules <====//
import OptionControl from './switch';

//===> Option Chips: a block's on/off options as small check chips, two per row (PB-404). <===//
//===> items: [{name, label, checked, onChange, value}] (value as the old switch had it: "boolean" saves true/false) — falsy items are skipped, so options can be added with a condition. <===//
const OptionChips = ({items, className}) => <div className={`pds-ui pds-option-chips${className ? ` ${className}` : ""}`} role="group">
    {items.filter(Boolean).map(item => <OptionControl key={`${item.name}-${item.checked ? "on" : "off"}`} name={item.name} value={item.value} checked={item.checked || false} onChange={item.onChange} type="checkbox" className="pds-chip-control">
        <span className="pds-chip">{item.label}</span>
    </OptionControl>)}
</div>;

export default OptionChips;
