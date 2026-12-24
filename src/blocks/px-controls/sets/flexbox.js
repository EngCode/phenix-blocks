/*
 * ===> 01 - Import Assets
 * ===> 02 - Import Block Functions
 * ===> 03 - Register Block
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import {Component} from '@wordpress/element';

//====> Phenix Modules <====//
import OptionControl from '../switch';
import OptionChips from '../option-chips';
import FlexAlignment from '../alignment';
import PhenixNumber from "../number";
import PhenixSelect from "../select";

//===> Options List
//=> align, flex-props, grid-props
//===> Exclude List (exclude="equals, gpy-fix"): hide single options that the block shows elsewhere

//===> Component <===//
export default class FlexboxSet extends Component {
    render () {
        //===> Properties <===//
        const {className, attributes, options, mainSetter, screen, exclude} = this.props;
        const isExcluded = (name) => exclude ? exclude.includes(name) : false;
        const screenPoint = screen ? `-${screen}` : "";
        const uniqueKey = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)+`-flexbox-${screenPoint}-option`;

        const align_options = [
            {label: __("Start", "pds-blocks"), value: `align-self${screenPoint}-start`},
            {label: __("Center", "pds-blocks"), value: `align-self${screenPoint}-center`},
            {label: __("End", "pds-blocks"), value: `align-self${screenPoint}-end`}
        ];

        //===> Output <===//
        return <>
            <div className={`row gpx-15 ${className ? className : ""}`} key={uniqueKey}>
                {/*===> Column <===*/}
                {!options || options.includes("align") ? <>
                    <div className='col-12 mb-15'>
                        {/*===> set_flexbox saves a screen alignment as align-md-md (screen added twice); read that key first (PB-500) <===*/}
                        <FlexAlignment screen={screen} label={__("Flexbox Alignment", "pds-blocks")} value={attributes.flexbox[`align${screenPoint}${screenPoint}`] || attributes.flexbox[`align${screenPoint}`] || ""} onChange={(target) => mainSetter(target, screen ? screen : "")}></FlexAlignment>
                        {/*====> Self Alignment <====*/}
                        {!options || options.includes('align-self') ? <>
                            <PhenixSelect className="mt-15" name={`align-self${screenPoint}`} size="normal" placeholder={__("None", "pds-blocks")} className="stacked-options" label={__("Self Align", "pds-blocks")} value={window.PhenixBlocks.alignSelfValue(attributes.flexbox, screenPoint)} onChange={mainSetter} options={align_options} />
                        </>:null}
                    </div>
                </>: null}
                {/*===> Group <===*/}
                {/*===> A nested .row had other gutters than the panel, so the two fields sat off the grid (PB-500) <===*/}
                <div className='col-12'><div className='pds-field-pair'>
                    {/*===> Column <===*/}
                    <div>
                        <PhenixNumber label={__("Gap-Y Space", "pds-blocks")} key={`gpy${screenPoint}`} name={`gpy${screenPoint}`} onChange={mainSetter} value={attributes.flexbox[`gpy${screenPoint}`] || 0} min={0} max={70} steps={10} />
                    </div>
                    {/*===> Column <===*/}
                    <div>
                        <PhenixNumber label={__("Gap-X Space", "pds-blocks")} key={`gpx${screenPoint}`} name={`gpx${screenPoint}`} onChange={mainSetter} value={attributes.flexbox[`gpx${screenPoint}`] || 0} min={0} max={70} steps={10} />
                    </div>
                    {/*===> // Column <===*/}
                </div></div>
                {/*===> Column <===*/}
                <div className='col-12'>
                    {/*===> Flow Options: check chips (PB-500); same names and values as before <===*/}
                    {!options || options.includes("flex-props") ? <p className='pds-ui pds-field-title'>{__("Flow options", "pds-blocks")}</p> : null}
                    <OptionChips items={[
                        (!options || options.includes("flex-props")) && {name: `flow${screenPoint}`, value: !attributes.flexbox[`stacked${screenPoint}`] || attributes.flexbox[`stacked${screenPoint}`] === "" ? `flow${screenPoint}-reverse` : `flow${screenPoint}-columns-reverse`, label: __("Reverse", "pds-blocks"), checked: attributes.flexbox[`flow${screenPoint}`]?.length > 0, onChange: (target) => mainSetter(target, screen ? screen : "")},
                        (!options || options.includes("flex-props") && !attributes.flexbox?.slider) && {name: `stacked${screenPoint}`, value: `flow${screenPoint}-columns`, label: __("Stacked", "pds-blocks"), checked: attributes.flexbox[`stacked${screenPoint}`]?.length > 0, onChange: (target) => mainSetter(target, screen ? screen : "")},
                        (!options || options.includes("flex-props") && !attributes.flexbox?.slider) && {name: `nowrap${screenPoint}`, value: `flow${screenPoint}-nowrap`, label: __("Nowrap", "pds-blocks"), checked: attributes.flexbox[`nowrap${screenPoint}`]?.length > 0, onChange: (target) => mainSetter(target, screen ? screen : "")},
                        ((!options || options.includes("grid-props") && !attributes.flexbox?.slider && !screen) && !isExcluded("equals")) && {name: `equals${screenPoint}`, label: __("Equal columns", "pds-blocks"), checked: attributes.flexbox.equals, onChange: (target) => mainSetter(target, screen ? screen : "")},
                        (!options || options.includes("grid-props") && !attributes.flexbox?.slider) && {name: `masonry${screenPoint}`, value: `px-masonry${screenPoint}`, label: __("Masonry", "pds-blocks"), checked: attributes.flexbox[`masonry${screenPoint}`]?.length > 0, onChange: (target) => mainSetter(target, screen ? screen : "")},
                        ((!options || options.includes("grid-props")) && !isExcluded("gpy-fix")) && {name: "gpy-fix", value: "gpy-fix", label: __("Gap Y fix", "pds-blocks"), checked: attributes.flexbox["gpy-fix"]?.length > 0, onChange: (target) => mainSetter(target, screen ? screen : "")},
                    ]} />
                    {this.props.children ? this.props.children : null}
                </div>
                {/*===> // Column <===*/}
            </div>
        </>
    }
}