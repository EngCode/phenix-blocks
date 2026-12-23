/*
 * The first Countdown Timer block (2.0.0-alpha, never released): a fixed design from a setting object (./design.js).
 * It migrates to the dedicated blocks (Timer Unit > Timer Number + Timer Label) by migrateFixedTimer().
*/

import {useBlockProps} from '@wordpress/block-editor';
import {DEFAULTS, styleAttributes, timerClasses, timerData, timerUnits} from './design';
import {migrateFixedTimer} from './parts';

const fixedTimer = {
    attributes: {
        htmlAttributes: {type: 'array'},
        metadata: {type: 'object', default: {}},
        setting: {type: 'object', default: {}},
        typography: {type: 'object', default: {}},
        style: {type: 'object', default: {}},
        responsive: {type: 'object', default: {}},
    },
    supports: {html: false, renaming: true, __experimentalMetadata: true},
    save: ({attributes}) => {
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
    },
    migrate: migrateFixedTimer,
};

export default [fixedTimer];
