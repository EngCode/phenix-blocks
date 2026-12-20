/*
 * ===> 01 - Defaults
 * ===> 02 - Panel IDs
 * ===> 03 - Navigation Classes
*/

//===> Defaults of the setting object <===//
export const DEFAULTS = {active: 0, hash: false, color: 'primary', size: 'small', shape: 'radius-md', align: '', vertical: false};

//===> Renderer Attributes: only the styling options go through OptionsRenderer <===//
export const styleAttributes = (attributes) => ({...attributes, setting: null, tabs: null});

//===> Panel ID: a valid #id for tabs() (letters, digits, - and _; starts with a letter) <===//
export const panelId = (value) => {
    const id = `${value || ''}`.toLowerCase().trim().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    return !id ? '' : /^[a-z]/.test(id) ? id : `tab-${id}`;
};

//===> Classes of the wrapper, the navigation, its buttons and the panels <===//
export const tabsClasses = (setting = {}) => {
    const values = {...DEFAULTS, ...setting},
          vertical = !!values.vertical;

    return {
        wrapper : vertical ? 'flexbox align-start-y' : '',
        nav     : ['tabs-navigation custom flexbox', vertical ? 'flow-columns col-12 col-md-3 mb-20 mb-md-0 pde-md-30' : 'mb-20', vertical ? '' : values.align].filter(Boolean).join(' '),
        button  : ['btn outline', values.size, values.color, values.shape, vertical ? 'mb-10 tx-align-start' : 'me-10 mb-10'].filter(Boolean).join(' '),
        panels  : vertical ? 'tabs-panels col-12 col-md-9' : 'tabs-panels',
    };
};
