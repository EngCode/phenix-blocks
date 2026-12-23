//===> Translations <===//
import {__} from '@wordpress/i18n';

//===> Defaults of the setting object <===//
export const DEFAULTS = {type: 'countdown', date: '', time: '00:00', message: '', labels: true, boxed: false, size: 'fs-30', weight: 'weight-bold', align: 'align-center-x'};

//===> Renderer Attributes: only the styling options go through OptionsRenderer <===//
export const styleAttributes = (attributes) => ({...attributes, setting: null});

//===> Units: a countdown shows all four; a stopwatch the ones its time format has (hh:mm:ss, mm:ss or ss) <===//
export const timerUnits = (setting = {}) => {
    const values = {...DEFAULTS, ...setting},
          all = [
              {name: 'days',    label: __("Days", "pds-blocks")},
              {name: 'hours',   label: __("Hours", "pds-blocks")},
              {name: 'minutes', label: __("Minutes", "pds-blocks")},
              {name: 'seconds', label: __("Seconds", "pds-blocks")},
          ];
    if (values.type !== 'stopwatch') return all;
    const parts = `${values.time || ''}`.split(':').length;
    return all.slice(4 - Math.min(Math.max(parts, 1), 3));
};

//===> The data-* attributes timer() reads, and the classes of the parts <===//
export const timerData = (setting = {}) => {
    const values = {...DEFAULTS, ...setting},
          data = {'data-type': values.type === 'stopwatch' ? 'stopwatch' : 'countdown', 'data-time': `${values.time || '00:00'}`};
    if (values.type !== 'stopwatch' && values.date) data['data-date'] = `${values.date}`;
    if (values.message) data['data-message'] = `${values.message}`;
    return data;
};

export const timerClasses = (setting = {}) => {
    const values = {...DEFAULTS, ...setting};
    return {
        wrapper : ['flexbox', values.align].filter(Boolean).join(' '),
        unit    : ['tx-align-center', values.boxed ? 'bg-alpha-05 radius-md pdx-20 pdy-15 me-10 mb-10' : 'pdx-15'].join(' '),
        number  : ['display-block lineheight-1', values.size, values.weight].filter(Boolean).join(' '),
        label   : 'display-block fs-13 opacity-75 mt-5',
    };
};
