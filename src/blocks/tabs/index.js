/*
 * ===> 01 - Modules
 * ===> 02 - Block Output
 * ===> 03 - Register Block
*/

//===> Modules <===//
import Edit from './edit';
import deprecated from './deprecated';
import metadata from './block.json';
import {DEFAULTS, styleAttributes, tabsClasses} from './design';
import {registerBlockType} from '@wordpress/blocks';
import {convertTabs} from '../group/components';
import {InnerBlocks, useBlockProps} from '@wordpress/block-editor';

//===> Block Output: .px-tabs > .tabs-navigation (a button per panel, from the panels' titles) + the .tab-panel blocks <===//
const save = ({attributes}) => {
    const setting = {...DEFAULTS, ...attributes.setting},
          classes = tabsClasses(setting),
          renderProps = window.PhenixBlocks.OptionsRenderer({attributes: styleAttributes(attributes), blockProps: useBlockProps.save(), isSave: true}),
          blockProps = renderProps.blockProps;

    //===> Wrapper: tabs() reads data-active (the panel shown first) and data-hash (write the panel #id to the URL) <===//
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

//===> Register Block <===//
registerBlockType(metadata, {
    icon : <svg viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.5"><path d="M3 9h18v11H3zM3 9V5h6v4M9 5h6v4"/></svg>,
    edit : Edit,
    save,
    deprecated,
    //===> Convert to Group Blocks: the Tabs variation of Group (owner review, 2026-12-20) <===//
    transforms: {to: [{type: 'block', blocks: ['phenix/group'], transform: (attributes, innerBlocks) => convertTabs(attributes, innerBlocks)}]},
});
