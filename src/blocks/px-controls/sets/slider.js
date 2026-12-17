/*
 * ===> 01 - Import Assets
 * ===> 02 - Import Block Functions
 * ===> 03 - Register Block
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import {Component} from '@wordpress/element';

//====> Phenix Modules <====//
import PhenixInput from '../input';
import PhenixSelect from '../select';
import OptionControl from '../switch';
import OptionChips from '../option-chips';
import PhenixNumber from "../number";

//===> Options List
//=> basic: leaves out "Sync with" and the class fields (the block shows them in an Advanced modal)

//===> Component <===//
export default class SliderSet extends Component {
    render () {
        //===> Properties <===//
        const {className, attributes, options, mainSetter} = this.props;

        //===> Define Controls Options <===//
        const slider_types = [
            { label: __('Loop', "pds-blocks"), value: 'loop' },
            { label: __('Fading', "pds-blocks"),  value: 'fade' },
            { label: __('Sliding', "pds-blocks"),  value: 'slide' },
        ];

        const slider_directions = [
            { label: __('Default', "pds-blocks"), value: '' },
            { label: __('LTR', "pds-blocks"), value: 'ltr' },
            { label: __('RTL', "pds-blocks"), value: 'rtl' },
            { label: __('Vertical', "pds-blocks"),  value: 'ttb' },
        ];

        //===> Output <===//
        return <>
            <div className={`row gpx-20 gpy-15 gpy-fix ${className}`}>
                {/*===> Column <===*/}
                <div className='col-6'>
                    <PhenixSelect key="type" name="type" placeholder={__("Default", "pds-blocks")} label={__("Effect Type", "pds-blocks")} value={attributes.slider.type} onChange={mainSetter} options={slider_types} />
                </div>
                {/*===> Column <===*/}
                <div className='col-6'>
                    <PhenixSelect key="type" name="direction" placeholder={__("Default", "pds-blocks")} label={__("Direction", "pds-blocks")} value={attributes.slider.direction} onChange={mainSetter} options={slider_directions} />
                </div>
                {/*===> Column <===*/}
                <div className='col-6'>
                    <PhenixNumber key="steps" name="steps" label={__("Steps", "pds-blocks")} value={attributes.slider.steps || 1} onChange={mainSetter} min={1} max={12}></PhenixNumber>
                </div>
                {/*===> Column <===*/}
                <div className='col-6'>
                    <PhenixNumber key="duration" name="duration" label={__("Duration", "pds-blocks")} value={attributes.slider.duration || 6000} onChange={mainSetter} min={3000} max={20000} steps={100}></PhenixNumber>
                </div>
                {/*===> Column <===*/}
                <div className='col-6'>
                    <PhenixNumber key="speed" name="speed" label={__("Speed", "pds-blocks")} value={attributes.slider.speed || 700} onChange={mainSetter} min={300} max={3000} steps={100}></PhenixNumber>
                </div>
                {/*===> Column <===*/}
                <div className='col-12 pdt-10 divider-t'>
                    <OptionChips items={[
                        {name: "autoplay", value: "boolean", label: __("Autoplay", "pds-blocks"), checked: attributes.slider.autoplay ?? true, onChange: mainSetter},
                        {name: "controls", value: "boolean", label: __("Arrows", "pds-blocks"), checked: attributes.slider.controls || false, onChange: mainSetter},
                        {name: "pagination", value: "boolean", label: __("Pagination", "pds-blocks"), checked: attributes.slider.pagination || false, onChange: mainSetter},
                        {name: "is-navigation", value: "boolean", label: __("Navigation", "pds-blocks"), checked: attributes.slider['is-navigation'] || false, onChange: mainSetter},
                        {name: "center", value: "boolean", label: __("Center Mode", "pds-blocks"), checked: attributes.slider.center || false, onChange: mainSetter},
                        {name: "autoWidth", value: "boolean", label: __("Free Width", "pds-blocks"), checked: attributes.slider.autoWidth || false, onChange: mainSetter},
                        {name: "autoHeight", value: "boolean", label: __("Free Height", "pds-blocks"), checked: attributes.slider.autoHeight || false, onChange: mainSetter},
                    ]} />
                </div>
                {/*===> Column <===*/}
                {options && options.includes("basic") ? null : <>
                <div className='col-12'>
                    <PhenixInput key="sync" name="sync" label={__("Sync with", "pds-blocks")} className="mb-15" value={attributes.slider.sync} onChange={mainSetter} />
                </div>
                {/*===> Column <===*/}
                {attributes.slider.pagination ? <div className='col-12'>
                    <PhenixInput key="page" name="page" label={__("Pagination Buttons Classes", "pds-blocks")} className="mb-15" value={attributes.slider.page} onChange={mainSetter} />
                    <PhenixInput key="pagination" name="pagination" label={__("Pagination Wrapper Classes", "pds-blocks")} value={attributes.slider.pagination} onChange={mainSetter} />
                </div> : null}
                {/*===> Column <===*/}
                {attributes.slider.controls || attributes.slider.controls === "" ? <div className='col-12'>
                    <PhenixInput key="arrow" name="arrow" label={__("Arrows Buttons Classes", "pds-blocks")} className="mb-15" value={attributes.slider.arrow} onChange={mainSetter} />
                    <PhenixInput key="controls" name="controls" label={__("Arrows Wrapper Classes", "pds-blocks")} value={attributes.slider.controls} onChange={mainSetter} />
                </div> : null}
                </>}
                {/*===> // Column <===*/}
            </div>
        </>}
}