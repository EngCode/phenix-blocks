/*
 * ===> 01 - Screens and Options
 * ===> 02 - Column Classes
*/

//===> Translations <===//
import {__} from '@wordpress/i18n';

//===> Screens and Options: a column size per screen ("" is the base), as the Grid Column block writes them <===//
export const SCREENS = ['', 'sm', 'md', 'lg', 'xl'];

export const sizeOptions = () => [
    {label: __("Default", "pds-blocks"), value: ""},
    {label: __("Auto", "pds-blocks"), value: "auto"},
    {label: __("Fill", "pds-blocks"), value: "fill"},
    ...Array.from({length: 12}, (item, index) => ({label: `${index + 1}/12`, value: `${index + 1}`})),
];

export const gapOptions = () => [
    {label: __("Default", "pds-blocks"), value: ""},
    ...[0, 10, 20, 30, 40, 50].map(size => ({label: `${size}`, value: `gpx-${size}`})),
];

//===> Column Classes: values[key], values[key-sm] … give col-6, col-md-3, col-auto, col (fill); fallback fills the screens never set <===//
export const columnClasses = (values = {}, key, fallback = {}) => SCREENS.map(screen => {
    const name = screen ? `${key}-${screen}` : key,
          size = values[name] !== undefined ? `${values[name]}` : fallback[screen],
          infix = screen ? `-${screen}` : '';
    if (!size) return '';
    return size === 'fill' ? `col${infix}` : size === 'auto' ? `col${infix}-auto` : /^\d+$/.test(size) && parseInt(size) <= 12 ? `col${infix}-${parseInt(size)}` : '';
}).filter(Boolean).join(' ');
