/*
 * ===> 01 - Color Values
 * ===> 02 - States Style
 * ===> 03 - Hover & Active Panel
*/

//===> WordPress Modules <===//
import {__} from '@wordpress/i18n';
import {useState} from '@wordpress/element';
import {PanelBody} from '@wordpress/components';

//===> Phenix Modules <===//
import PhenixColors from '../colors/text';

//===> Color Values: a palette class (color-primary) or a color (var(--…), #hex) to a CSS value; anything else is dropped <===//
export const colorValue = (value) => {
    const color = `${value || ''}`.trim();
    if (/^var\(--[a-z0-9-]+\)$/i.test(color) || /^#[0-9a-f]{3,8}$/i.test(color)) return color;
    const name = (color.match(/^color-([a-z0-9-]+)$/) || [])[1];
    if (!name) return '';
    if (['inherit', 'transparent'].includes(name)) return name;
    if (name === 'white') return '#fff';
    return name.endsWith('-dark') ? `var(--${name})` : `var(--${name}-color)`;
};

//===> States Style: the CSS variables the Phenix button reads on hover and on .active (src/sass/components/_buttons.scss) <===//
export const STATES = {
    hover : {color: '--color-hvr', background: '--background-hvr', border: '--border-hvr'},
    active: {color: '--color-active', background: '--background-active', border: '--border-active'},
};

export const statesStyle = (states = {}) => {
    const style = {};
    Object.entries(STATES).forEach(([state, props]) => Object.entries(props).forEach(([prop, variable]) => {
        const value = colorValue(states?.[state]?.[prop]);
        if (value) style[variable] = value;
    }));
    return style;
};

//===> Hover & Active Panel: text, background and border colors for each state; Active falls back to Hover <===//
export default function StatesPanel({attributes, setAttributes, initialOpen = false}) {
    const [state, setState] = useState('hover');
    const states = attributes.states || {},
          values = states[state] || {};

    //===> Set a Color: an empty value removes it, and an empty state is removed <===//
    const set_color = (prop, value) => {
        const next = {...values, [prop]: value || undefined};
        Object.keys(next).forEach(key => !next[key] && delete next[key]);
        const all = {...states, [state]: next};
        if (!Object.keys(next).length) delete all[state];
        setAttributes({states: all});
    };

    const hasValues = (name) => Object.keys(states[name] || {}).length > 0;

    return (<PanelBody className="pds-ui" title={__("Hover & Active", "pds-blocks")} initialOpen={initialOpen || hasValues('hover') || hasValues('active')}>
        {/*===> State Switcher <===*/}
        <div className='flexbox gpx-5 mb-10'>
            {[['hover', __("Hover", "pds-blocks")], ['active', __("Active", "pds-blocks")]].map(([name, label]) => <button key={name} type="button" onClick={() => setState(name)} className={`btn tiny radius-sm ${state === name ? 'primary' : 'light'}`}>{label}{hasValues(name) ? ' •' : ''}</button>)}
        </div>
        <p className='fs-12 color-gray mb-10'>{state === 'hover'
            ? __("Used on hover, and on the current tab or menu item unless Active is set.", "pds-blocks")
            : __("Used only on the current tab or item (the active class); empty colors use Hover.", "pds-blocks")}</p>
        <div className='pds-field-pair' key={`state-${state}`}>
            <div><PhenixColors key={`color-${state}`} label={__("Text", "pds-blocks")} isSmall={true} value={values.color || ''} onChange={value => set_color('color', value)} /></div>
            <div><PhenixColors key={`background-${state}`} label={__("Background", "pds-blocks")} isSmall={true} value={values.background || ''} onChange={value => set_color('background', value)} /></div>
        </div>
        <div className='pds-field-pair'>
            <div><PhenixColors key={`border-${state}`} label={__("Border", "pds-blocks")} isSmall={true} value={values.border || ''} onChange={value => set_color('border', value)} /></div>
        </div>
    </PanelBody>);
}
