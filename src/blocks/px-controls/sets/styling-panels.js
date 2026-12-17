/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Phenix Modules
 * ===> 03 - Setters and Flags
 * ===> 04 - Panels Output
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import React from '@wordpress/element';
import { PanelBody } from '@wordpress/components';

//====> Phenix Modules <====//
import MorePanels from '../more-panels';
import { screenTitle } from '../screens-bar';
import SizesSet from './sizes';
import StylesSet from './styles';
import TypographySet from './typography';
import AnimationsSet from './animations';
import PaddingSet from './padding';
import MarginSet from './margin';
import PositionSet from './position';
import EffectsSet from './effects';
import BorderSet from './border';

//===> Panels List
//=> sizes, typography, colors, padding, margin, position, border, effects, animations

//===> Styling Panels: the shared panels under a block's screens bar (PB-385), in the order of the design, then More panels. <===//
//===> Per-screen panels follow "screen" ("" is the base); the optional ones show when their style.support flag is on. <===//
const StylingPanels = (props) => {
    //===> Properties <===//
    const {attributes, setAttributes, screen, panels, hasStyle, stylesOptions, bgOnly, typographyExclude, moreOptions, sizesExtra} = props;
    const PhenixBlocks = window.PhenixBlocks;
    const list = panels || "sizes, typography, colors, padding, margin, position, border, effects, animations";
    const screenPoint = screen ? `-${screen}` : "";

    //===> Setters and Flags <===//
    const set_style = (target, point) => PhenixBlocks.setObject(target, point, "style", false, attributes, setAttributes);
    const set_typography = (target, point) => PhenixBlocks.setObject(target, point, "typography", false, attributes, setAttributes);
    const showStyle = hasStyle === undefined ? true : hasStyle;
    const support = Array.isArray(attributes.style?.support) ? attributes.style.support : [];
    const hasExtraStyles = ["enable-radius", "enable-display", "enable-marquee"].some(flag => support.includes(flag));
    const isOn = (panel, flag) => list.includes(panel) && (!flag || support.includes(flag));

    //===> Render <===//
    return <>
        {/*===> Sizes <===*/}
        {/*===> sizesExtra: the block's own per-screen size control (Media ratio, Button size), shown first and keeping the panel open <===*/}
        {isOn("sizes") ? <PanelBody className="pds-ui" title={screenTitle(__("Sizes", "pds-blocks"), screen)} initialOpen={!!sizesExtra}>
            {sizesExtra ? <div className='mb-15'>{sizesExtra}</div> : null}
            <SizesSet key={`sizes${screenPoint}`} screen={screen || undefined} attributes={attributes} mainSetter={set_style} />
        </PanelBody> : null}
        {/*===> Typography: everything on the base screen, size and alignment per screen <===*/}
        {showStyle && isOn("typography") ? <PanelBody className="pds-ui" title={screenTitle(__("Typography", "pds-blocks"), screen)} initialOpen={false}>
            {screen ? <TypographySet key={`typography${screenPoint}`} screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" exclude={typographyExclude} />
            : <TypographySet key={`typography-base`} attributes={attributes} mainSetter={set_typography} exclude={typographyExclude} />}
        </PanelBody> : null}
        {/*===> Colors & Background, Radius, Display and Marquee <===*/}
        {isOn("colors") && (showStyle || hasExtraStyles) ? <PanelBody className="pds-ui" title={__("Colors & Background", "pds-blocks")} initialOpen={false}>
            <StylesSet attributes={attributes} setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} mainSetter={set_style} colorSetter={set_typography} bgOnly={bgOnly} options={showStyle ? `${stylesOptions || "text-colors, background"}, support` : "support"} exclude="support-select" />
        </PanelBody> : null}
        {/*===> Optional Panels: their header and the button that turns them on and off (style.support) <===*/}
        <MorePanels attributes={attributes} setAttributes={setAttributes} options={moreOptions} />
        {/*===> Padding <===*/}
        {isOn("padding", "enable-padding") ? <PanelBody className="pds-ui" title={screenTitle(__("Padding", "pds-blocks"), screen)} initialOpen={false}>
            <PaddingSet key={`padding${screenPoint}`} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
        </PanelBody> : null}
        {/*===> Margin <===*/}
        {isOn("margin", "enable-margin") ? <PanelBody className="pds-ui" title={screenTitle(__("Margin", "pds-blocks"), screen)} initialOpen={false}>
            <MarginSet key={`margin${screenPoint}`} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
        </PanelBody> : null}
        {/*===> Position <===*/}
        {isOn("position", "enable-position") ? <PanelBody className="pds-ui" title={screenTitle(__("Position", "pds-blocks"), screen)} initialOpen={false}>
            <PositionSet key={`position${screenPoint}`} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
        </PanelBody> : null}
        {/*===> Border <===*/}
        {isOn("border", "enable-border") ? <PanelBody className="pds-ui" title={screenTitle(__("Border", "pds-blocks"), screen)} initialOpen={false}>
            <BorderSet key={`border${screenPoint}`} setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} attributes={attributes} attrSetter={setAttributes} screen={screenPoint} mainSetter={target => set_style(target, "")} />
        </PanelBody> : null}
        {/*===> Effects <===*/}
        {isOn("effects", "enable-effects") ? <PanelBody className="pds-ui" title={__("Effects", "pds-blocks")} initialOpen={false}>
            <EffectsSet attributes={attributes} mainSetter={set_style} />
        </PanelBody> : null}
        {/*===> Animations <===*/}
        {isOn("animations", "enable-animations") ? <PanelBody className="pds-ui" title={__("Animations", "pds-blocks")} initialOpen={false}>
            <AnimationsSet attributes={attributes} mainSetter={set_style} />
        </PanelBody> : null}
    </>;
};

export default StylingPanels;
