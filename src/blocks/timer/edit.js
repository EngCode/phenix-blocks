//====> WP Modules <====//
import {__} from '@wordpress/i18n';
import {useState} from '@wordpress/element';
import {PanelBody, ToolbarGroup, ToolbarButton} from '@wordpress/components';
import {useDispatch} from '@wordpress/data';
import {BlockControls, InspectorControls, useBlockProps} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import {DEFAULTS, styleAttributes, timerClasses, timerUnits} from './design';
import {convertTimer} from '../group/components';
import PhenixInput from '../px-controls/input';
import PhenixSelect from '../px-controls/select';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';
import ScreensBar from '../px-controls/screens-bar';
import StylingPanels from '../px-controls/sets/styling-panels';
import StylingToolbar from '../px-controls/sets/styling-toolbar';

//====> Options Lists <====//
const types = [
    {label: __("Countdown", "pds-blocks"), value: "countdown"},
    {label: __("Stopwatch", "pds-blocks"), value: "stopwatch"},
];

const aligns = [
    {label: __("Start", "pds-blocks"), value: "align-start-x"},
    {label: __("Center", "pds-blocks"), value: "align-center-x"},
    {label: __("End", "pds-blocks"), value: "align-end-x"},
];

//===> Days to the Date, for the canvas preview (the timer does not run in the editor) <===//
const daysLeft = (setting) => {
    if (setting.type === 'stopwatch' || !setting.date) return null;
    const left = new Date(`${setting.date}T${setting.time || '00:00'}`).getTime() - Date.now();
    return isNaN(left) ? null : Math.max(0, Math.floor(left / 86400000));
};

//====> Edit Mode <====//
export default function Edit({attributes, setAttributes, clientId}) {
    const {replaceBlocks} = useDispatch('core/block-editor');
    //====> Attributes Renderers <====//
    const PhenixBlocks = window.PhenixBlocks;
    const setting = {...DEFAULTS, ...attributes.setting};
    const classes = timerClasses(setting);
    const set_setting = (target) => setAttributes({setting: {...attributes.setting, [target.getAttribute('name')]: target.type === 'checkbox' ? target.checked : target.value}});

    //===> Sidebar State: the screen the per-screen panels edit <===//
    const [screen, setScreen] = useState("");

    //===> Block Properties <===//
    const renderProps = PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps()});
    const blockProps = renderProps.blockProps;
    blockProps.className += ` pds-timer-editor ${classes.wrapper} ${renderProps.container.className}`;
    const days = daysLeft(setting);

    //===> Render <===//
    return (<>
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton icon="update" label={__("Convert to Group Blocks", "pds-blocks")} onClick={() => replaceBlocks(clientId, convertTimer(attributes))} />
            </ToolbarGroup>
            <StylingToolbar attributes={attributes} setAttributes={setAttributes} />
        </BlockControls>
        <InspectorControls>
            <SectionBar label={__("Timer Options", "pds-blocks")} />
            <PanelBody className="pds-ui" title={__("Timer", "pds-blocks")} initialOpen={true}>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`type-${setting.type}`} name="type" label={__("Type", "pds-blocks")} value={setting.type} onChange={set_setting} options={types} /></div>
                    {setting.type === 'stopwatch'
                        ? <div><PhenixInput key={`time-sw-${setting.time}`} name="time" label={__("Stop At (hh:mm:ss)", "pds-blocks")} value={setting.time} onChange={set_setting} placeholder="01:30" /></div>
                        : <div><PhenixInput key={`date-${setting.date}`} type="date" name="date" label={__("Date", "pds-blocks")} value={setting.date} onChange={set_setting} /></div>}
                </div>
                <div className='pds-field-pair'>
                    {setting.type !== 'stopwatch' ? <div><PhenixInput key={`time-${setting.time}`} type="time" name="time" label={__("Time", "pds-blocks")} value={setting.time} onChange={set_setting} /></div> : null}
                    <div><PhenixInput key={`message-${setting.message}`} name="message" label={__("Time Up Message", "pds-blocks")} value={setting.message} onChange={set_setting} placeholder={__("Time is up.", "pds-blocks")} /></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`size-${setting.size}`} name="size" label={__("Number Size", "pds-blocks")} value={setting.size} onChange={set_setting} options={PhenixBlocks.dataLists.sizes_range.font_sizes.filter(size => typeof size === 'number').map(size => ({label: `${size}`, value: `fs-${size}`}))} /></div>
                    <div><PhenixSelect key={`weight-${setting.weight}`} name="weight" label={__("Number Weight", "pds-blocks")} value={setting.weight} onChange={set_setting} options={PhenixBlocks.dataLists.typography.weights} /></div>
                </div>
                <div className='pds-field-pair'>
                    <div><PhenixSelect key={`align-${setting.align}`} name="align" label={__("Alignment", "pds-blocks")} value={setting.align} onChange={set_setting} options={aligns} /></div>
                </div>
                <OptionChips items={[
                    {name: "labels", label: __("Unit Labels", "pds-blocks"), checked: setting.labels, onChange: set_setting},
                    {name: "boxed", label: __("Boxed Units", "pds-blocks"), checked: setting.boxed, onChange: set_setting},
                ]} />
            </PanelBody>

            {/*===> Styling per Screen <===*/}
            <SectionBar label={__("Styling · Per Screen", "pds-blocks")} />
            <ScreensBar value={screen} onChange={setScreen} />
            <StylingPanels attributes={attributes} setAttributes={setAttributes} screen={screen} />
        </InspectorControls>
        <div {...blockProps}>
            {timerUnits(setting).map(unit => <span key={unit.name} className={classes.unit}>
                <span className={classes.number}>{unit.name === 'days' && days !== null ? `${days}`.padStart(2, '0') : '00'}</span>
                {setting.labels ? <span className={classes.label}>{unit.label}</span> : null}
            </span>)}
        </div>
    </>);
}
