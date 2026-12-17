/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Section Bar
*/

//===> WordPress Modules <===//
import React from '@wordpress/element';

//===> Section Bar: a grey heading row that splits the sidebar into parts (block options, per-screen styling) <===//
const SectionBar = (props) => {
    //===> Properties <===//
    const {label, className} = props;

    //===> Render <===//
    return <div className={`pds-ui pds-section-bar ${className || ""}`} role="heading" aria-level="2">{label}</div>;
};

export default SectionBar;
