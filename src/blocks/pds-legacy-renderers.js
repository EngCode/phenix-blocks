/*
 * Phenix Blocks: older Options Renderers, for block deprecations (PB-269)
 * Built by scripts/legacy/build-legacy-saves.mjs from the release tags: each entry is the renderer of those releases,
 * unchanged. A deprecated save() asks for one with OptionsRenderer({ ..., legacy: '<id>' }).
 * Do not edit by hand. Loads after pds-helpers.js (it adds to window.PhenixBlocks).
*/

//===> The 1.0 renderers use the i18n helper the old pds-helpers.js defined at the top <===//
(() => {
const __ = window.wp.i18n.__;

window.PhenixBlocks.LegacyRenderers = {
    //====> v1.3.0 <====//
    '1.3.0' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
        const utilities_sizes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
        const positions_sizes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //====> Invalid Values Check <====//
                if (attributes[option_name] === "null" || attributes[option_name] === "on" || attributes[option_name] === "undefined") return;
    
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for icon End <===//
                else if (option_name === "iconEnd" && option_value) {
                    blockProps.className += ' btn-icon-end';
                }
                //===> for icon Label <===//
                else if (option_name === "iconLabel" && option_value) {
                    blockProps.className += ' labeled';
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = `${sub_value}`;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                if(!isSave) blockProps.style.backgroundImage = `url("${sub_value.value}")`;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                                if (sub_value.cover) blockProps["data-cover"] = sub_value.cover;
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.overly_bg.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.overly_bg.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                        
                        //===> for Array Values <===//
                        else if (Array.isArray(sub_value)) { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //====> Invalid Values Check <====//
                        if (sub_value === "null" || sub_value === "on" || sub_value === "undefined") return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "font") {
                            blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (!positions_sizes.includes(parseInt(sub_value))) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className?.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Custom Value <===//
                            if (!utilities_sizes.includes(parseInt(sub_value))) {
                                //===> Set Custom Margin <===//
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < -1) return;
                            //===> Custom Value <===//
                            else if (!utilities_sizes.includes(parseInt(sub_value))) {
                                //===> Set Custom Padding <===//
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className || !blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Marquee Speed <===//
                        else if (sub_option === "marquee-speed") { blockProps['data-speed'] = sub_value; }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            //====> Check URL Classes Fix <====//
                            const urlPattern = new RegExp(/(www|http:|https:)+[^\s]+[\w]/);
                            if (urlPattern.test(sub_value)) return;
    
                            //====> Grid Layouts <===//
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                            //====> Class names <====//
                            else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> Render Component <===//
        return {blockProps, container};
    },

    //====> v1.2.0 <====//
    '1.2.0' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //====> Invalid Values Check <====//
                if (attributes[option_name] === "null" || attributes[option_name] === "on" || attributes[option_name] === "undefined") return;
    
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for icon End <===//
                else if (option_name === "iconEnd" && option_value) {
                    blockProps.className += ' btn-icon-end';
                }
                //===> for icon Label <===//
                else if (option_name === "iconLabel" && option_value) {
                    blockProps.className += ' labeled';
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = `${sub_value}`;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                if(!isSave) blockProps.style.backgroundImage = `url("${sub_value.value}")`;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                                if (sub_value.cover) blockProps["data-cover"] = sub_value.cover;
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.overly_bg.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.overly_bg.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                        
                        //===> for Array Values <===//
                        else if (Array.isArray(sub_value)) { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //====> Invalid Values Check <====//
                        if (sub_value === "null" || sub_value === "on" || sub_value === "undefined") return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "font") {
                            blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (parseInt(sub_value) > 50 || parseInt(sub_value) <= -1) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className?.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Auto Value <===//
                            if (parseInt(sub_value) === -5) {
                                blockProps.className += ` ${sub_option}-auto`;
                            }
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100 || parseInt(sub_value) < -6) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < -1) return;
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className || !blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Marquee Speed <===//
                        else if (sub_option === "marquee-speed") { blockProps['data-speed'] = sub_value; }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            //====> Check URL Classes Fix <====//
                            const urlPattern = new RegExp(/(www|http:|https:)+[^\s]+[\w]/);
                            if (urlPattern.test(sub_value)) return;
    
                            //====> Grid Layouts <===//
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                            //====> Class names <====//
                            else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> Render Component <===//
        return {blockProps, container};
    },

    //====> v1.0.9, v1.1.0, v1.1.1 <====//
    '1.0.9' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && attributes.slider.preview || attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = sub_value;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                blockProps.style.backgroundImage = sub_value.value;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.overly_bg.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.overly_bg.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                        
                        //===> for Array Values <===//
                        else if (Array.isArray(sub_value)) { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (parseInt(sub_value) > 50 || parseInt(sub_value) <= -1) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Auto Value <===//
                            if (parseInt(sub_value) === -5) {
                                blockProps.className += ` ${sub_option}-auto`;
                            }
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100 || parseInt(sub_value) < -6) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < -1) return;
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className || !blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Marquee Speed <===//
                        else if (sub_option === "marquee-speed") { blockProps['data-speed'] = sub_value; }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            //====> Check URL Classes Fix <====//
                            const urlPattern = new RegExp(/(www|http:|https:)+[^\s]+[\w]/);
                            if (urlPattern.test(sub_value)) return;
    
                            //====> Grid Layouts <===//
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                            //====> Class names <====//
                            else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> List View Naming <===//
        if (attributes.metadata?.name) {
            let ListViewItem = document.querySelector(`.block-editor-list-view-tree a[href="#block-${blockProps['data-block']}"] .components-truncate`);
            if(ListViewItem) ListViewItem.textContent = attributes.metadata.name;
        }
    
        //===> Render Component <===//
        return {blockProps, container};
    },

    //====> v1.0.8 <====//
    '1.0.8' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && attributes.slider.preview || attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = sub_value;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                blockProps.style.backgroundImage = sub_value.value;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.background.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.background.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                        
                        //===> for Array Values <===//
                        else if (Array.isArray(sub_value)) { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (parseInt(sub_value) > 50 || parseInt(sub_value) <= -1) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Auto Value <===//
                            if (parseInt(sub_value) === -5) {
                                blockProps.className += ` ${sub_option}-auto`;
                            }
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100 || parseInt(sub_value) < -6) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < -1) return;
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Marquee Speed <===//
                        else if (sub_option === "marquee-speed") { blockProps['data-speed'] = sub_value; }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            //====> Check URL Classes Fix <====//
                            const urlPattern = new RegExp(/(www|http:|https:)+[^\s]+[\w]/);
                            if (urlPattern.test(sub_value)) return;
    
                            //====> Grid Layouts <===//
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                            //====> Class names <====//
                            else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> List View Naming <===//
        if (attributes.metadata?.name) {
            let ListViewItem = document.querySelector(`.block-editor-list-view-tree a[href="#block-${blockProps['data-block']}"] .components-truncate`);
            if(ListViewItem) ListViewItem.textContent = attributes.metadata.name;
        }
    
        //===> Render Component <===//
        return {blockProps, container};
    },

    //====> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <====//
    '1.0.3' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && attributes.slider.preview || attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = sub_value;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                blockProps.style.backgroundImage = sub_value.value;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.background.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.background.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                        
                        //===> for Array Values <===//
                        else if (Array.isArray(sub_value)) { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (parseInt(sub_value) > 50 || parseInt(sub_value) <= -1) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Auto Value <===//
                            if (parseInt(sub_value) === -5) { blockProps.className += ` ${sub_option}-auto`; }
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100 || parseInt(sub_value) < -6) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < -1) return;
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100) {
                                CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${Phenix(document).toREM(sub_value)}`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Marquee Speed <===//
                        else if (sub_option === "marquee-speed") { blockProps['data-speed'] = sub_value; }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            } else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> List View Naming <===//
        if (attributes.metadata?.name) {
            let ListViewItem = document.querySelector(`.block-editor-list-view-tree a[href="#block-${blockProps['data-block']}"] .components-truncate`);
            if(ListViewItem) ListViewItem.textContent = attributes.metadata.name;
        }
    
        //===> Render Component <===//
        return {blockProps, container};
    },

    //====> v1.0.2 <====//
    '1.0.2' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && attributes.slider.preview || attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = sub_value;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                blockProps.style.backgroundImage = sub_value.value;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.background.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.background.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                        
                        //===> for Array Values <===//
                        else if (Array.isArray(sub_value)) { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (parseInt(sub_value) > 50 || parseInt(sub_value) <= -1) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Auto Value <===//
                            if (parseInt(sub_value) === -5) { blockProps.className += ` ${sub_option}-auto`; }
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100 || parseInt(sub_value) < -6) {
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < -1) return;
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100) {
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Marquee Speed <===//
                        else if (sub_option === "marquee-speed") { blockProps['data-speed'] = sub_value; }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            } else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> List View Naming <===//
        if (attributes.metadata?.name) {
            let ListViewItem = document.querySelector(`.block-editor-list-view-tree a[href="#block-${blockProps['data-block']}"] .components-truncate`);
            if(ListViewItem) ListViewItem.textContent = attributes.metadata.name;
        }
    
        //===> Render Component <===//
        return {blockProps, container};
    },

    //====> v1.0.1 <====//
    '1.0.1' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && attributes.slider.preview || attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = sub_value;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                blockProps.style.backgroundImage = sub_value.value;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.background.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.background.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                        
                        //===> for Array Values <===//
                        else if (Array.isArray(sub_value)) { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (parseInt(sub_value) > 50 || parseInt(sub_value) < 0) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Auto Value <===//
                            if (parseInt(sub_value) === -5) { blockProps.className += ` ${sub_option}-auto`; }
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100 || parseInt(sub_value) < 0) {
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < 0) return;
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100) {
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Marquee Speed <===//
                        else if (sub_option === "marquee-speed") { blockProps['data-speed'] = sub_value; }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            } else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> List View Naming <===//
        if (attributes.metadata?.name) {
            let ListViewItem = document.querySelector(`.block-editor-list-view-tree a[href="#block-${blockProps['data-block']}"] .components-truncate`);
            if(ListViewItem) ListViewItem.textContent = attributes.metadata.name;
        }
    
        //===> Render Component <===//
        return {blockProps, container};
    },

    //====> v1.0.0 <====//
    '1.0.0' : (options) => {
        //===> Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
    
        //===> Rendering Checkers <===//
        const container = {className: ""}, 
              CustomCSS = {},
              isPadding = ['pdt', 'pds', 'pde', 'pdb'],
              isMargin  = ['mt', 'mb', 'ms', 'me'],
              isObjectVal = (option_value) => {return typeof option_value === 'object'},
              isBooleanVal = (option_value) => {return typeof option_value === 'boolean'},
              isNormalValue = (option_value) => {return typeof option_value === 'string' || typeof option_value === 'number' || typeof option_value === 'array'},
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`;
    
        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Exclude Options <===//
            const excluded = ["tagName", "className", "align", "metadata", "content", "lightbox_type", "url", "label"];
            if (excluded.some(opt => opt === option_name) || option_name.startsWith('name-')) return;
    
            //===> if its a Normal Values that should be string <===//
            if (isNormalValue(option_value) && attributes[option_name]) {
                //===> HTML ID <===//
                if (option_name === "id") {
                    blockProps['id'] = attributes[option_name];
                }
    
                //===> Columns Size <===//
                else if (isColumn && option_name === "size") {
                    blockProps.className += ` col${colSizeHandler(option_value)}`;
                }
    
                //===> Data Modal <===//
                else if (option_name === "data_modal") {
                    blockProps['data-modal'] = attributes[option_name];
                }
    
                //===> Menu Data ID <===//
                else if (option_name === "data_id") {
                    blockProps.className += ` menu-toggle`;
                    blockProps['data-id'] = attributes[option_name];
                }
    
                //===> for Icons <===//
                else if (option_name === "icon" && attributes[option_name]) {
                    if (attributes.type.includes('icon') || attributes.type.includes('square')) {
                        blockProps.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                    }
                }
    
                //===> Fallback for Old Types <===//
                else if (option_name === "type") {
                    blockProps.className += ` ${attributes[option_name].replace('normal', 'btn').trim()}`;
                }
    
                //===> Other Options <===//
                else if (attributes[option_name]) {
                    container.className += ` ${attributes[option_name].toString().replace(',', ' ').trim()}`;
                };
            }
    
            //===> for Boolean Options <===//
            else if (isBooleanVal(option_value) && attributes[option_name]) {
                //===> Flexbox <===//
                if (option_name === "isFlexbox" && option_value === true) {
                    container.className += ` flexbox`;
                }
                //===> for Link Options <===//
                else if (option_name === "isLink" || option_name === "inNewTab") {
                    if (option_name === "inNewTab") {blockProps['target'] = "_blank";} 
                    else {blockProps['rel'] = "noopener";}
                }
                //===> for Lightbox Options <===//
                else if (option_name === "isLightBox" && option_value) {
                    blockProps.className += ' px-lightbox';
                    if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
                };
            }
    
            //===> if its {options-set} => [style, typography, responsive, flexbox/slider] <===//
            else if (isObjectVal(option_value) && attributes[option_name]) {
                //===> Flexbox Props <===//
                if(!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;
    
                //===> loop on the Object Options <===//
                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    //===> Check if the attribute is Set <===//
                    if (!attributes[option_name][sub_option]) return;
    
                    //===> Slider Mode Checker <===//
                    if (attributes.flexbox?.slider) {
                        //===> if not-related option return void <===//
                        if (["align", "nowrap", "masonry"].some(option => sub_option.includes(option))) return;
                    };
    
                    //===> Flexbox Equals Columns <===//
                    if (option_name === "flexbox" && sub_option.includes("cols")) {
                        //===> Slider Mode <===//
                        if(attributes.flexbox.slider) {
                            let dataAttr = `data-${sub_option === "cols" ? "items" : sub_option.replace('cols-', '')}`;
                            container[dataAttr] = sub_value;
                        } else if (attributes.flexbox.equals) {
                            //===> add Classes <===//
                            container.className += ` ${sub_option.replace('cols', 'row-cols') + colSizeHandler(sub_value)}`;
                        }
                    }
    
                    //===> Slider Options <===//
                    else if (option_name === "slider") {
                        //===> Set Options <===//
                        if (attributes.flexbox.slider && attributes.slider.preview || attributes.flexbox.slider && isSave) {
                            container[`data-${sub_option}`] = sub_value;
                        }
                    }
    
                    //===> if its a Object Value <===//
                    else if (!isNormalValue(sub_value)) {
                        //===> Background Specials <===//
                        if (sub_option === "background" && sub_value.value) {
                            //===> Adjust Primary Colors <===//
                            let isPrimary = false,
                                colorsList = ["bg-primary", "bg-secondary", "bg-gray", "bg-dark", "bg-white", "bg-success", "bg-danger", "bg-warning", "bg-info"];
    
                            //===> Clear Props <===//
                            blockProps['data-src'] = null;
                            blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                            if (!blockProps.style) blockProps.style = {};
    
                            //===> Image Background <===//
                            if (attributes.style.background.type === 'image') {
                                blockProps.className += ` px-media`;
                                blockProps["data-src"] = sub_value.value;
                                blockProps.style.backgroundImage = sub_value.value;
                            }
                            //===> Video Background <===//
                            else if (attributes.style.background.type === 'video') {
                                blockProps.className += ` px-media pds-video-bg`;
                                blockProps["data-src"]      = sub_value.value;
                                blockProps["data-loop"]     = "1";
                                blockProps["data-type"]     = "embed";
                                blockProps["data-embed"]    = "video";
                                blockProps["data-muted"]    = "1";
                                blockProps["data-autoplay"] = "1";
                            }
                            //===> Name Background <===//
                            else {
                                //===> Correct Colors <===//
                                colorsList.forEach(color => sub_value.value === color ? isPrimary = true : null);
    
                                //===> Set the Background <===//
                                if (hasColors && isPrimary) {
                                    blockProps.className += sub_value.value.includes('bg-white') ? ` light` : ` ${sub_value.value.replace('bg-', '')}`;
                                }  else {
                                    //===> Custom Colors <===//
                                    if (sub_value.value.includes('var(') && !sub_value.value.includes('--gradient')) {CustomCSS.backgroundColor = sub_value.value;}
    
                                    //===> Custom Gradient <===//
                                    else if (sub_value.value.includes('var(') && sub_value.value.includes('--gradient')) {CustomCSS.backgroundImage = sub_value.value;}
    
                                    //===> Normal <===//
                                    else {blockProps.className += ` ${sub_value.value}`;}
                                }
                            }
                            //===> Background Rotation <===//
                            if (sub_value.rotate) blockProps.className += ` ${sub_value.rotate}`;
                        }
    
                        //===> Overlay Background <===//
                        else if (sub_option === "overly_bg" && sub_value.value) {
                            //===> Video Background <===//
                            if (attributes.style.background.type === 'video') return;
                            //===> Image Background <===//
                            else if (attributes.style.background.type === 'image') {CustomCSS['--overlay-bg'] = `url("${sub_value.value}")`;}
                            //===> Name Background <===//
                            else {CustomCSS['--overlay-bg'] = sub_value.value;}
                        }
    
                        //===> Border Color <===//
                        else if (sub_option === "border-color" && sub_value.value) {
                            if (sub_value.value.includes('var(')) CustomCSS['borderColor'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                        }
    
                        //===> Icon Color <===//
                        else if (sub_option === "icon-color" && sub_value.value) {
                            //===> 
                            if (sub_value.value.includes('var(')) CustomCSS['--icon-color'] = sub_value.value;
                            else {blockProps.className += ` ${sub_value.value}`;}
                            //===> Coloring Class <===//
                            if (!blockProps.className.includes('pds-icon-color')) blockProps.className += ` pds-icon-color`;
                        }
    
                        //===> Animations Specials <===//
                        else if (sub_option === "animation") {
                            Object.entries(sub_value).forEach(([key, value]) => {
                                //===> Animation Name <===//
                                if (key === "name") { blockProps[`data-animation`] = value; } 
                                //===> Animation Group <===//
                                else if (key === "group") {blockProps[`data-lazy-group`] = "true";} 
                                //===> Animation Flow <===//
                                else if (key === "reverse") {blockProps[`data-flow`] = value;}
                                //===> Animation Other Options <===//
                                else {blockProps[`data-${key}`] = value;}
                            });
                        }
    
                        //===> Styles Support <===//
                        else if (sub_option === "support") {
                            sub_value.forEach(property => {
                                if (property === "enable-border") blockProps.className += ` border-reset`;
                                !property.includes('enable-') ? blockProps.className += ` ${property}` : null
                            });
                        }
    
                        //===> for Link Options <===//
                        else if (isSave && option_name === "isLink" || isSave && option_name === "inNewTab") {
                            //===> Open in New Tab <===//
                            if (option_name === "inNewTab") {blockProps['target'] = "_blank";}
                            //===> No Target Fallback <===//
                            else {blockProps['rel'] = "noopener";}
                        }
    
                        //===> Has Icon <===//
                        else if (sub_option === "hasIcon") { blockProps.className += ` tx-icon`; }
    
                        //===> Display Support <===//
                        else if (sub_option === "display") { blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`; }
                    }
    
                    //===> for Normal strings and Arrays <===//
                    else if (isNormalValue(sub_value)) {
                        //===> Exclude Options <===//
                        const excluded = ["dimensions", "url"];
                        const findAndExcluded = ["bound-"];
    
                        if (excluded.some(opt => opt === sub_option)) return;
                        if (findAndExcluded.some(opt => opt.includes(sub_option))) return;
    
                        //===> Postion Sticky <===//
                        if (sub_option === "position" && sub_value === "sticky-absolute") { blockProps["data-sticky"] = `${sub_value}`; }
    
                        //===> Media Settings <===//
                        else if (option_name === "setting") {
                            if (sub_option.includes('size') && sub_value !== "custom") {
                                blockProps.className += ` ${sub_option.replaceAll('size', 'ratio')}-${sub_value}`;
                            } else {
                                blockProps[`data-${sub_option}`] = sub_value;
                            }
                        }
    
                        //===> Icon List <====//
                        else if (sub_option === "icon" && attributes.type === "list") {
                            blockProps['data-icon'] = sub_value;
                            blockProps.className += ` icons-list`;
                        }
    
                        //===> Positions Values <===//
                        else if (sub_option.startsWith("pos-")) {
                            //===> Custom Positions <===//
                            if (parseInt(sub_value) > 50 || parseInt(sub_value) < 0) {
                                //===> Set Custom Positions <===//
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Positions <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Margin Values <===//
                        else if (isMargin.some(css => sub_option.startsWith(css))) {
                            //===> Auto Value <===//
                            if (parseInt(sub_value) === -5) { blockProps.className += ` ${sub_option}-auto`; }
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100 || parseInt(sub_value) < 0) {
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Padding Values <===//
                        else if (isPadding.some(css => sub_option.startsWith(css))) {
                            if (parseInt(sub_value) < 0) return;
                            //===> Custom Value <===//
                            else if (parseInt(sub_value) > 100) {
                                CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                                //===> Add the ClassName <===//
                                let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                    customClass = `${classOption}-custom`;
                                if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            }
                            //===> Name Value <===//
                            else { blockProps.className += ` ${sub_option}-${sub_value}`; }
                        }
    
                        //===> Layout Gap <===//
                        else if (sub_option.includes('gpx') || sub_option.includes('gpy') && !sub_option.includes('fix')) {
                            container.className += ` ${sub_option}-${sub_value}`;
                        }
    
                        //===> Border Values <===//
                        else if (sub_option.includes('border-') && !sub_option.includes('border-style') && !sub_option.includes('bound-')) {
                            //===> Set Custom Border <===//
                            CustomCSS[`--${sub_option}`] = `${sub_value}px`;
                            //===> Add the ClassName <===//
                            let classOption = sub_option.replace('-md', '').replace('-lg', '').replace('-xl', ''),
                                customClass = `${classOption}-custom`,
                                defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                            //===> ... <===//
                            if (!blockProps.className.includes(customClass)) blockProps.className += ` ${customClass}`;
                            if (!blockProps.className.includes(defaultClass)) blockProps.className += ` ${defaultClass}`;
                        }
    
                        //===> Flexbox Values <===//
                        else if (option_name === "flexbox") {container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;}
                        
                        //===> Responsive Columns Sizes <===//
                        else if (isColumn && option_name === "responsive" && sub_option.includes('size-')) {
                            blockProps.className += ` ${sub_option.replace("size", "col")}${colSizeHandler(sub_value)}`;
                        }
    
                        //===> Custom Text Colors <===//
                        else if (option_name === "typography" && sub_option === "color" && sub_value.includes('var')) {CustomCSS.color = sub_value;}
    
                        //===> Overlay Options <===//
                        else if (option_name === "style" && sub_option === "overly_opacity") {CustomCSS['--opacity'] = `${sub_value}%`;}
    
                        //===> Other Values <===//
                        else {
                            if (isColumn && attributes.isFlexbox || isGrid) {
                                container.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            } else {
                                blockProps.className += ` ${sub_value.toString().replace(',', ' ').trim()}`;
                            }
                        }
                    };
                });
            };
        });
    
        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) container.className += ' px-slider';
    
        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};
    
        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name === "className") return;
            else blockProps[option_name] = option_value;
        });
    
        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });
    
        //===> List View Naming <===//
        if (attributes.metadata?.name) {
            let ListViewItem = document.querySelector(`.block-editor-list-view-tree a[href="#block-${blockProps['data-block']}"] .components-truncate`);
            if(ListViewItem) ListViewItem.textContent = attributes.metadata.name;
        }
    
        //===> Render Component <===//
        return {blockProps, container};
    },
};
})();
