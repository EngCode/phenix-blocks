/*
 * ===> 01 - WordPress Modules
 * ===> 02 - Phenix Modules
 * ===> 03 - Phenix Icons
*/

//===> WordPress Modules <===//
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import React, { useState, useEffect, useCallback, useRef } from '@wordpress/element';

//===> Phenix Modules <===//
import PhenixSelect from './select';
import { faVersion, iconFamily, iconsFile, defaultIconType } from './icons-files';

//===> Phenix Icons <===//
const PhenixIcons = (props) => {
    //===> Icon Sets Config <===//
    const faTypes = [
        { value: 'fab', label: __("Brands", "pds-blocks") },
        { value: 'far', label: __("Regular", "pds-blocks") },
        { value: 'fas', label: __("Solid", "pds-blocks") },
    ];

    // UI Icons: combined style + weight classes
    const uiTypes = [
        { value: 'fi-straight fi-regular', label: __("Regular Straight", "pds-blocks") },
        { value: 'fi-straight fi-bold', label: __("Bold Straight", "pds-blocks") },
        { value: 'fi-straight fi-solid', label: __("Solid Straight", "pds-blocks") },
        { value: 'fi-rounded fi-regular', label: __("Regular Rounded", "pds-blocks") },
        { value: 'fi-rounded fi-bold', label: __("Bold Rounded", "pds-blocks") },
        { value: 'fi-rounded fi-solid', label: __("Solid Rounded", "pds-blocks") },
    ];

    //===> Value Parser <===//
    const parseValue = (fullValue) => {
        let parts = (fullValue || "").trim().split(/\s+/).filter(Boolean);
        let icon = parts.pop() || "";
        let type = parts.join(" ");
        return { type, icon };
    };

    //===> States <===//
    const [state, setState] = useState({
        iconsPage: 1,
        iconType: "fas",
        iconName: "fa-add",
        iconsFile: "fa7-solid.json",
        iconsList: [],
        iconsPages: {},
        iconsVersion: "fa7",
        iconsFamily: "fontawesome",
        returnType: null,
        iconsTypes: faTypes,
        isUIIcons: false,
    });

    //===> Load Icons JSON (only the latest request may update the list) <===//
    const lastRequest = useRef(0);
    const loadIcons = useCallback((file, setType, setIcon, version, family, types, isUI) => {
        const request = ++lastRequest.current;
        fetch(`${PDS_WP_KEY.json}/${file}`).then((res) => res.json()).then((json) => {
            if (request !== lastRequest.current) return;
            const newIconsList = json.icons || [];
            const pages = {};
            for (let item = 0; item < newIconsList.length; item += 200) {
                let pageNumber = Math.floor(item / 200) + 1;
                pages[pageNumber] = newIconsList.slice(item, item + 200);
            }
            setState(prevState => ({
                ...prevState,
                iconsList: newIconsList,
                iconsPages: pages,
                iconsVersion: version,
                iconsFamily: family,
                iconsTypes: types,
                isUIIcons: isUI,
                iconType: setType,
                iconName: setIcon,
                iconsPage: 1,
            }));
        }).catch(() => {
            if (request !== lastRequest.current) return;
            setState(prevState => ({
                ...prevState,
                iconsList: [],
                iconsPages: {},
            }));
        });
    }, []);

    //===> Fetch Data When Render <===//
    useEffect(() => {
        apiFetch({ path: "pds-blocks/v2/options" }).then((options) => {
            let iconFont = options.pds_icon_font || "fontawesome-7-free";
            let family = iconFamily(iconFont);
            let isUI = family === "ui-icons";
            let version = isUI ? iconFont : faVersion(iconFont);
            let types = isUI ? uiTypes : faTypes;
            //===> Keep the saved weight only if it belongs to the current icon font <===//
            let typeFits = parsed.type && (isUI ? parsed.type.startsWith("fi-") : ["fab", "far", "fas"].includes(parsed.type));
            let defaultType = typeFits ? parsed.type : defaultIconType(iconFont);
            let defaultIcon = parsed.icon || (isUI ? "fi-add" : "fa-icons");
            let file = iconsFile(iconFont, defaultType);

            if (iconFont === "none") {
                setState(prevState => ({
                    ...prevState,
                    iconsList: [],
                    iconsPages: {},
                    iconsTypes: [],
                }));
                return;
            }

            if (file && (state.iconsList.length < 1 || state.iconsFamily !== family)) {
                loadIcons(file, defaultType, defaultIcon, version, family, types, isUI);
            }
        });
    }, [props.value, loadIcons]);

    //===> Properties <===//
    const { label, value, onChange } = props;

    //===> Parse Current Value <===//
    const parsed = parseValue(value);
    let options = {
        type: parsed.type,
        value: parsed.icon,
    };

    //===> Set Value <===//
    const set_value = useCallback((clicked) => {
        let button = clicked.target,
            theValue = button?.getAttribute('data-value');
        options.value = theValue;
        return onChange(options);
    }, [onChange, options]);

    //===> Set Type <===//
    const set_type = useCallback((newType) => {
        options.type = newType;

        //===> For UI Icons, just update type (same JSON file) <===//
        if (state.isUIIcons) {
            let currentIcon = parsed.icon || state.iconsList[0] || "fi-add";
            options.value = currentIcon;
            setState(prevState => ({
                ...prevState,
                iconType: newType,
                iconsPage: 1,
            }));
            return onChange(options);
        }

        //===> Font Awesome: reload JSON for new weight <===//
        apiFetch({ path: "pds-blocks/v2/options" }).then((opts) => {
            let iconFont = opts.pds_icon_font || "fontawesome-7-free";
            let newFile = iconsFile(iconFont, newType);
            
            // Default icon for each weight
            let newIcon = parsed.icon;
            if (newType === "fab") newIcon = "fa-wordpress";
            else if (newType === "far") newIcon = "fa-address-book";
            else if (newType === "fas") newIcon = "fa-icons";
            
            options.value = newIcon;
            
            if (newFile) {
                loadIcons(newFile, newType, newIcon, state.iconsVersion, state.iconsFamily, state.iconsTypes, false);
            }
            
            return onChange(options);
        });
    }, [parsed.icon, state.isUIIcons, state.iconsVersion, state.iconsFamily, state.iconsTypes, loadIcons, onChange, options]);

    //===> Traveling Buttons <===//
    const travelingButton = useCallback((event) => {
        let element = event.target,
            travelType = element.getAttribute('data-travel');

        if (travelType === 'next') {
            if (state.iconsPage === Object.keys(state.iconsPages).length) return;
            setState(prevState => ({
                ...prevState,
                iconsPage: prevState.iconsPage + 1
            }));
        } else if (travelType === 'previous') {
            if (state.iconsPage === 1) return;
            setState(prevState => ({
                ...prevState,
                iconsPage: prevState.iconsPage - 1
            }));
        }
    }, [state.iconsPage, state.iconsPages]);

    //===> Buttons Creator <===//
    const makeButtons = useCallback((list, type) => {
        if (!list || list.length < 1) return;

        let buttonsList = [],
            buttonsStyle = {"fontSize": "20px", "lineHeight": "32px", "width":"32px", "height":"32px", "borderRadius": "3px", "padding": 0},
            buttonItem = (item) => {
                let buttonClass = `${type} ${item}`;
                let isActive = parsed.icon === item;
                return <button key={`${item}`} onClick={set_value} title={item} data-value={item} className={`reset-button icon-btn-item ${buttonClass} ${isActive ? 'px-active bg-offwhite-primary' : ""}`} style={buttonsStyle}></button>;
            };

        list.forEach((item) => buttonsList.push(buttonItem(item)));
        return buttonsList;
    }, [set_value, parsed.icon]);

    //===> Colors Panel <===//
    const showPanel = useCallback((clicked) => {
        let button = clicked.target,
            wrapper = Phenix(button).ancestor('.px-gb-component'),
            panel = wrapper.querySelector(".options-list");

        if (panel) {
            Phenix(button).toggleClass("px-active");
            Phenix(panel).toggleClass("px-active").fadeToggle(300, 0, "flex");
        }
    }, []);

    //===> Search in icons <===//
    const iconsFilter = useCallback((changed) => {
        let pages = {},
            input = changed.target,
            searchValue = input.value,
            searchedList;

        if (searchValue && searchValue !== "") {
            searchedList = state.iconsList.filter(icon => icon.includes(searchValue));
        } else {
            searchedList = state.iconsList;
        }

        for (let item = 0; item < searchedList.length; item += 200) {
            let pageNumber = Math.floor(item / 200) + 1;
            pages[pageNumber] = searchedList.slice(item, item + 200);
        }
        
        setState(prevState => ({...prevState, iconsPage: 1, iconsPages: pages}));
    }, [state.iconsList]);

    //===> Component Design <===//
    return (
        <div className={`px-gb-component position-rv mb-10 px-icons-selector ${!label?'pdt-10':''}`}>
            {/*===> Toggle Button <===*/}
            {label?<label className='mb-10 tx-UpperCase fs-13'>{label}</label>:null}

            {/*===> Group <===*/}
            <div className='form-control small flexbox border-alpha-25 mb-5 tx-align-start radius-md align-center-y pdx-0 flow-nowrap'>
                {/*===> Panel Trigger */}
                <button onClick={showPanel} className={`col-6 w-max-150 fs-13 h-min-100 reset-button options-toggle flexbox flow-nowrap align-between align-center-y pdx-10 divider-e`} type="button">
                    <span className={`col tx-nowrap pde-5`} style={{"lineHeight": "20px"}}>
                        <span className={`pds-icon-preview inline-block me-5 radius-circle bg-alpha-05 ${props.value} position-rv`}></span>
                        {__("Replace", "pds-blocks")}
                    </span>
                    <i className='pxi-pencil fs-12 color-gray'></i>
                </button>
                {/*===> Type Select <===*/}
                <PhenixSelect key={`icons-type`} name="icons-type" className="col-6" value={parsed.type} onChange={(target) => set_type(target.value)} options={state.iconsTypes} />
            </div>

            {/*===> Panel <===*/}
            <div className={`flexbox align-center tx-align-center options-list pdb-15 pdt-5 bg-white border-1 border-solid border-alpha-25 radius-md radius-bottom hidden fluid`}>
                <input name="pds-icons-search" className='reset-input pdy-5 fs-12 divider-b fluid tx-align-center' onChange={iconsFilter} onKeyUp={iconsFilter} placeholder={__("Search in icons", "pds-blocks")} />
                {/*===> Buttons List <===*/}
                <div className="bg-alpha-05 fluid pdx-15 pdy-10 icons-listing align-center flexbox px-scrollbar overflow-y-auto mb-10 divider-y" style={{gap:"10px", maxHeight: "220px"}}>
                    {state.iconsList.length > 0 ? 
                        makeButtons(state.iconsPages[state.iconsPage], state.iconType) : __("No icons found.", "pds-blocks")
                    }
                </div>
                {/*===> Pagination <===*/}
                <div className='fluid flexbox align-between align-center-y pagination-btns pdx-15'>
                    <button onClick={travelingButton} type="button" data-travel="next" className="btn tiny fs-12 radius-sm primary">{__("Next", "pds-blocks")}</button> 
                    <span className="fs-14 weight-medium">{state.iconsPage}/{Object.keys(state.iconsPages).length}</span>
                    <button onClick={travelingButton} type="button" data-travel="previous" className="btn tiny fs-12 radius-sm gray">{__("Previous", "pds-blocks")}</button> 
                </div>
                {/*===> // Pagination <===*/}
            </div>
        </div>
    )
}

export default PhenixIcons;
