/*
 * ===> 01 - Modules
 * ===> 02 - Block Output
 * ===> 03 - Register Block
*/

//===> Modules <===//
import Edit from './edit';
import metadata from './block.json';
import {DEFAULTS, styleAttributes, timerClasses, timerData, timerUnits} from './design';
import {registerBlockType} from '@wordpress/blocks';
import {convertTimer} from '../group/components';
import {useBlockProps} from '@wordpress/block-editor';

//===> Block Output: .px-timer with a .days/.hours/.minutes/.seconds number per unit; the Phenix script counts every second <===//
const save = ({attributes}) => {
    const setting = {...DEFAULTS, ...attributes.setting},
          classes = timerClasses(setting),
          renderProps = window.PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps.save(), isSave: true}),
          blockProps = {...renderProps.blockProps, ...timerData(setting)};

    blockProps.className = `${blockProps.className} px-timer ${classes.wrapper} ${renderProps.container.className}`.replace(/\s+/g, ' ').trim();

    return (<div {...blockProps}>
        {timerUnits(setting).map(unit => <span key={unit.name} className={classes.unit}>
            <span className={`${unit.name} ${classes.number}`} data-label={unit.name}>00</span>
            {setting.labels ? <span className={classes.label}>{unit.label}</span> : null}
        </span>)}
    </div>);
};

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>,
    edit : Edit,
    save,
    //===> Convert to Group Blocks: the Countdown Timer variation of Group (owner review, 2026-12-20) <===//
    transforms: {to: [{type: 'block', blocks: ['phenix/group'], transform: (attributes) => convertTimer(attributes)}]},
});
