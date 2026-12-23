//====> WP Modules <====//
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { useEffect } from '@wordpress/element';

import {
    PanelBody,
    TextControl
} from '@wordpress/components';

import {
    useBlockProps,
    InspectorControls,
} from '@wordpress/block-editor';

//====> Phenix Modules <====//
import PreviewImage from './preview.jpg';
import MediaUploader from '../px-controls/uploader';
import OptionChips from '../px-controls/option-chips';
import SectionBar from '../px-controls/section-bar';

//====> Edit Mode <====//
export default function Edit({ attributes, setAttributes }) {
    //===> Set Attributes <===//
    const toREM = (size, base = 16) => `${(parseFloat(size) / base)}rem`;
    const set_size = size => setAttributes({ size });
    const set_width = width => setAttributes({ width });
    const set_responsive = responsive => setAttributes({ responsive });
    const set_use_fevicon = use_fevicon => setAttributes({ use_fevicon });
    
    //===> Set Images <===//
    const set_logo = value => setAttributes({ logo: value.url, logo_id: value.id });
    const set_fevicon = value => setAttributes({ fevicon: value.url, favicon_id: value.id });
    const set_mobile_logo = value => setAttributes({ mobile_logo: value.url, mobile_logo_id: value.id });

    //===> Set Site Logo <===//
    const set_site_logo = clicked => {
        //===> Add Loading Mode <===//
        clicked.target.classList.add('px-loading');

        //===> Set Fevicon in Settings <===//
        apiFetch( {
            path: '/wp/v2/settings',
            method: 'POST',
            data: { site_icon : attributes.favicon_id },
        }).then(respond => clicked.target.classList.remove('px-loading'));
        
        //===> Set Logo in Settings <===//
        apiFetch( {
            method: 'POST',
            path: '/wp/v2/settings',
            data: { site_logo : attributes.logo_id },
        }).then(respond => clicked.target.classList.remove('px-loading'));
    };

    //===> Get Block Properties <===//
    const blockProps = useBlockProps();
    const uniqueKey = blockProps.id;

    //===> Accessibility Fallback <===//
    useEffect(() => {
        //===> Fetch Site Title and Link <===//
        apiFetch({path: 'wp/v2/settings'}).then(Response => {
            //===> Set Options <===//
            if(Response.title !== attributes.site_title) setAttributes({site_title: Response.title});
            if(Response.url & Response.url !== attributes.site_link) setAttributes({site_link: Response.url});
        });
    }, []);

    //===> Add Properties <===//
    blockProps["title"] = attributes.site_title;
    blockProps["href"]  = attributes.site_link;
    blockProps.className += ' inline-block';

    //===> Render <===//
    return (<>
        {/*====> Controls Layout: the logo, then the mobile logo (PB-500). The block has no toolbar options. <====*/}
        <InspectorControls key={`${uniqueKey}-inspector`}>
            <SectionBar label={__("Logo Options", "pds-blocks")} />
            <PanelBody className="pds-ui" key={`${uniqueKey}-settings`} title={__("Logo", "pds-blocks")} initialOpen={true}>
                {/*===> Height and Width <===*/}
                <div className='pds-field-pair'>
                    <div><TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={__("Height","pds-blocks")} value={attributes.size} onChange={set_size} /></div>
                    <div><TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={__("Width (optional)","pds-blocks")} value={attributes.width} onChange={set_width} /></div>
                </div>
                {/*===> Logo and Favicon <===*/}
                <MediaUploader label={__("Logo","pds-blocks")} value={attributes.logo} setValue={set_logo} size="small" className="mb-15"></MediaUploader>
                <MediaUploader label={__("Favicon","pds-blocks")} value={attributes.fevicon} setValue={set_fevicon} size="small" className="mb-15"></MediaUploader>
                <OptionChips items={[{name: "responsive", label: __("Mobile Logo", "pds-blocks"), checked: attributes.responsive || false, onChange: (input) => set_responsive(input.checked)}]} />
                {/*===> Save as the site logo and icon <===*/}
                <button type='button' className='btn fluid small fs-13 mt-15 primary outline radius-sm' onClick={set_site_logo}>{__("Use as Site Logo and Icon", "pds-blocks")}</button>
            </PanelBody>
            {/*===> Mobile Logo <===*/}
            {attributes.responsive ? <PanelBody className="pds-ui" title={__("Mobile Logo", "pds-blocks")} initialOpen={true}>
                <OptionChips items={[{name: "use_fevicon", label: __("Use the Favicon", "pds-blocks"), checked: attributes.use_fevicon || false, onChange: (input) => set_use_fevicon(input.checked)}]} />
                {!attributes.use_fevicon ? <MediaUploader label={__("Mobile Logo","pds-blocks")} value={attributes.mobile_logo} setValue={set_mobile_logo} size="small"></MediaUploader> : null}
            </PanelBody> : null}
        </InspectorControls>

        {/* //====> Edit Layout <====// */}
        {attributes.preview ?  <img src={PreviewImage} alt="" className='fluid' /> :<a { ...blockProps }>
            <img src={attributes.logo || PhenixBlocks.placeholder('16x9')} className={attributes.responsive ? 'hidden-md-down' : ''} alt={blockProps.title} style={{ "width": `${parseInt(attributes.width) ? toREM(attributes.width) : 'auto'}`, "height": `${toREM(attributes.size)}` }} />
            {attributes.responsive ?  <img src={(attributes.use_fevicon ? attributes.fevicon : attributes.mobile_logo) || PhenixBlocks.placeholder('1x1')} className='hidden-lg-up' alt={blockProps.title} style={{ "width": `${toREM(attributes.size)}`, "height": `${toREM(attributes.size)}` }} /> : null}
        </a>}
    </>);
}