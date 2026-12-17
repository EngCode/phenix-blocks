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


//===> Component <===//
export default class TemplateMeta extends Component {
    //===> Render <===//
    render () {
        //===> Properties <===//
        const {className, attributes, mainSetter} = this.props;

        //===> Get the Meta Options and Features <===//
        const metaOptions = attributes['template_meta']['options'];
        const metaFeatures = attributes['template_meta']['features'];
        const TemplateOptionsSet = [];

        //===> Loop throgh the Options: text and number inputs, select and switch (PB-545: options added in Data Manager → Theme Parts) <===//
        if(metaOptions) Object.keys(metaOptions).map((key) => {
            //===> Option Data: type, default value and label (the key when the option has none) <===//
            const option       = metaOptions[key] || {},
                  optionType   = option['type'] || 'text',
                  defaultValue = option['value'] ?? '',
                  label        = option['label'] || key.replace(/[-_]/g, ' '),
                  current      = attributes['part_options'][key],
                  value        = (current === undefined || current === null || current === '') ? defaultValue : current;

            //===> Select <===//
            if (optionType === "select") {
                TemplateOptionsSet.push(<div key={key} className="mb-15"><PhenixSelect name={key} label={label} value={value} onChange={mainSetter} options={(option['choices'] || []).map(choice => ({label: choice.label || choice.value, value: choice.value}))} /></div>);
            }
            //===> Switch <===//
            else if (optionType === "switch") {
                TemplateOptionsSet.push(<OptionControl key={key} name={key} value="boolean" checked={value === true || value === 'true'} onChange={mainSetter} type="switch-checkbox" className="small mb-15">
                    <span className="fs-13">{label}</span>
                </OptionControl>);
            }
            //===> Text and Number Inputs <===//
            else if (optionType === "text" || optionType === "number") {
                TemplateOptionsSet.push(
                    <PhenixInput key={key} name={key} label={label} value={value} onChange={mainSetter} className="mb-15" />
                );
            }
        });

        //====> Return Options <====//
        return TemplateOptionsSet;
    }
}