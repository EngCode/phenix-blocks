/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Phenix Modules
 * ===> 03 - Toolbar Output
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import React from '@wordpress/element';
import { ToolbarGroup } from '@wordpress/components';

//====> Phenix Modules <====//
import PxDropDown from '../dropdown';
import ScreensTabs from '../tabs';
import SizesSet from './sizes';
import StylesSet from './styles';
import TypographySet from './typography';

//===> Styling Toolbar: toolbar shortcuts to Sizes, Typography and Colors & Background, the same sets as the sidebar panels (PB-405). <===//
//===> panels: "sizes, typography, colors" (default); hasStyle false hides Typography and Colors, as in the sidebar. <===//
const StylingToolbar = (props) => {
    //===> Properties <===//
    const {attributes, setAttributes, panels, hasStyle, stylesOptions, bgOnly, typographyExclude} = props;
    const PhenixBlocks = window.PhenixBlocks;
    const list = panels || "sizes, typography, colors";
    const showStyle = hasStyle === undefined ? true : hasStyle;
    const set_style = (target, point) => PhenixBlocks.setObject(target, point, "style", false, attributes, setAttributes);
    const set_typography = (target, point) => PhenixBlocks.setObject(target, point, "typography", false, attributes, setAttributes);
    const button = (icon) => `bg-transparent fs-16 square ${icon} divider-e border-alpha-25 h-100`;

    //===> Render <===//
    return <ToolbarGroup className="pds-ui" label={__("Styling", "pds-blocks")}>
        {/*===> Sizes <===*/}
        {list.includes("sizes") ? <PxDropDown title={__("Sizes", "pds-blocks")} button={button("pxi-aspect-ratio")} dropList="fs-14 w-min-320">
            <li key="sizes" className='pdy-15 pdx-15 lineheight-150'>
                <ScreensTabs
                    sm={(screen) => <SizesSet attributes={attributes} mainSetter={set_style} />}
                    md={(screen) => <SizesSet screen={screen} attributes={attributes} mainSetter={set_style} />}
                    lg={(screen) => <SizesSet screen={screen} attributes={attributes} mainSetter={set_style} />}
                    xl={(screen) => <SizesSet screen={screen} attributes={attributes} mainSetter={set_style} />}
                />
            </li>
        </PxDropDown> : null}
        {/*===> Typography: everything on the base screen, size and alignment per screen <===*/}
        {showStyle && list.includes("typography") ? <PxDropDown title={__("Typography", "pds-blocks")} button={button("pxi-typography")} dropList="fs-14 w-min-280">
            <li key="typography" className='pdy-15 pdx-15 lineheight-150'>
                <ScreensTabs
                    sm={(screen) => <TypographySet attributes={attributes} mainSetter={set_typography} exclude={typographyExclude} />}
                    md={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" exclude={typographyExclude} />}
                    lg={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" exclude={typographyExclude} />}
                    xl={(screen) => <TypographySet screen={screen} attributes={attributes} mainSetter={set_typography} options="size, align" exclude={typographyExclude} />}
                />
            </li>
        </PxDropDown> : null}
        {/*===> Colors & Background <===*/}
        {showStyle && list.includes("colors") ? <PxDropDown title={__("Colors & Background", "pds-blocks")} button={button("pxi-styles")} dropList="fs-14 w-min-280" dataPosition={`bottom, end`}>
            <li key="colors" className='pdt-15 pdb-5 pdx-15 lineheight-150'>
                <StylesSet attributes={attributes} setAttributes={setAttributes} objectSetter={PhenixBlocks.setObject} mainSetter={set_style} colorSetter={set_typography} bgOnly={bgOnly} options={stylesOptions || "text-colors, background"} exclude="support-select" />
            </li>
        </PxDropDown> : null}
    </ToolbarGroup>;
};

export default StylingToolbar;
