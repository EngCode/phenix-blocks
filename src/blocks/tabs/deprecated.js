/*
 * The first Tabs block (2.0.0-alpha, never released): a fixed design from a setting object, the buttons written from tabs [{id, title}].
 * Both saves migrate to the dedicated blocks (Tabs Navigation > Tab Button, Tabs Panels > Tab Panel) by migrateFixedTabs().
 * ===> 01 - Grid Layout save (08432e60)
 * ===> 02 - Vertical save (e59d312e)
*/

import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';
import {styleAttributes, tabsClasses} from './design';
import {migrateFixedTabs} from './parts';

//===> The Attributes of the First Block <===//
const attributes = {
    htmlAttributes: {type: 'array'},
    metadata: {type: 'object', default: {}},
    setting: {type: 'object', default: {}},
    tabs: {type: 'array', default: []},
    typography: {type: 'object', default: {}},
    style: {type: 'object', default: {}},
    responsive: {type: 'object', default: {}},
};
const supports = {html: false, renaming: true, __experimentalMetadata: true};

//===> Save: .px-tabs > .tabs-navigation (buttons from tabs) + .tabs-panels (the panels) <===//
const fixedSave = (classesOf, DEFAULTS) => ({attributes}) => {
    const setting = {...DEFAULTS, ...attributes.setting},
          classes = classesOf(setting),
          renderProps = window.PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps.save(), isSave: true}),
          blockProps = renderProps.blockProps;

    blockProps.className = `${blockProps.className} px-tabs ${classes.wrapper} ${renderProps.container.className}`.replace(/\s+/g, ' ').trim();
    if (parseInt(setting.active) > 0) blockProps['data-active'] = parseInt(setting.active);
    if (setting.hash) blockProps['data-hash'] = 'true';

    return (<div {...blockProps}>
        <div className={classes.nav}>
            {(attributes.tabs || []).map(tab => <button key={tab.id} type="button" className={classes.button} data-tab={tab.id}>{tab.title}</button>)}
        </div>
        <div className={classes.panels}>
            <InnerBlocks.Content />
        </div>
    </div>);
};

//===> 01 - Grid Layout <===//
const gridTabs = {
    attributes, supports,
    save: fixedSave(tabsClasses, {active: 0, hash: false, color: 'primary', size: 'small', shape: 'radius-md', align: '', grid: false, stacked: false, gap: ''}),
    migrate: migrateFixedTabs,
};

//===> 02 - Vertical: a flexbox wrapper <===//
const VERTICAL = {active: 0, hash: false, color: 'primary', size: 'small', shape: 'radius-md', align: '', vertical: false};
const verticalClasses = (setting = {}) => {
    const values = {...VERTICAL, ...setting}, vertical = !!values.vertical;
    return {
        wrapper : vertical ? 'flexbox align-start-y' : '',
        nav     : ['tabs-navigation custom flexbox', vertical ? 'flow-columns col-12 col-md-3 mb-20 mb-md-0 pde-md-30' : 'mb-20', vertical ? '' : values.align].filter(Boolean).join(' '),
        button  : ['btn outline', values.size, values.color, values.shape, vertical ? 'mb-10 tx-align-start' : 'me-10 mb-10'].filter(Boolean).join(' '),
        panels  : vertical ? 'tabs-panels col-12 col-md-9' : 'tabs-panels',
    };
};
const verticalTabs = {
    attributes, supports,
    isEligible: (attributes) => !!attributes.setting?.vertical,
    save: fixedSave(verticalClasses, VERTICAL),
    migrate: migrateFixedTabs,
};

export default [gridTabs, verticalTabs];
