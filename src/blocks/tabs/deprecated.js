/*
 * ===> 01 - Vertical Tabs (e59d312e, before Grid Layout)
*/

import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';
import metadata from './block.json';
import {styleAttributes} from './design';

//===> The first save had a "Vertical" option (a flexbox wrapper); it becomes Grid Layout with stacked buttons <===//
const DEFAULTS = {active: 0, hash: false, color: 'primary', size: 'small', shape: 'radius-md', align: '', vertical: false};

const oldClasses = (setting = {}) => {
    const values = {...DEFAULTS, ...setting}, vertical = !!values.vertical;
    return {
        wrapper : vertical ? 'flexbox align-start-y' : '',
        nav     : ['tabs-navigation custom flexbox', vertical ? 'flow-columns col-12 col-md-3 mb-20 mb-md-0 pde-md-30' : 'mb-20', vertical ? '' : values.align].filter(Boolean).join(' '),
        button  : ['btn outline', values.size, values.color, values.shape, vertical ? 'mb-10 tx-align-start' : 'me-10 mb-10'].filter(Boolean).join(' '),
        panels  : vertical ? 'tabs-panels col-12 col-md-9' : 'tabs-panels',
    };
};

const verticalTabs = {
    attributes: metadata.attributes,
    supports: metadata.supports,
    isEligible: (attributes) => !!attributes.setting?.vertical,
    migrate: (attributes) => {
        const {vertical, ...setting} = attributes.setting || {};
        return {...attributes, setting: {...setting, grid: true, stacked: true}};
    },
    save: ({attributes}) => {
        const setting = {...DEFAULTS, ...attributes.setting},
              classes = oldClasses(setting),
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
    },
};

export default [verticalTabs];
