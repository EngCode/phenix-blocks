/*
 * Phenix Blocks
 * Version  : 1.0
 * License  : MIT
 * Copyright: 2022 Abdullah.Ramadan
*/

//====> Create Window Object <====//
window.PhenixBlocks = {
    //====> Bundled Placeholder Image (assets/img/placeholder-<ratio>.svg), for the previews of blocks without an image <====//
    placeholder : (ratio) => `${window.PDS_WP_KEY?.assetsBasePath || ''}img/placeholder-${ratio}.svg`,

    //====> Options Renderer: block attributes to classes, data-* attributes and styles, by the rules of src/blocks/options-map.json <====//
    OptionsRenderer : (options) => {
        //===> Deprecated save(): an older version's renderer (pds-legacy-renderers.js, PB-269) <===//
        if (options.legacy) return window.PhenixBlocks.LegacyRenderers[options.legacy](options);

        //===> Define Options <===//
        const {attributes, blockProps, isSave, hasColors, isColumn, isGrid} = options;
        const map = window.pdsOptionsMap;
        const flags = {isColumn, isGrid, isSave, hasColors};

        //===> Rendering Helpers <===//
        const container = {className: ""},
              CustomCSS = {},
              isScalar = (value) => typeof value === 'string' || typeof value === 'number',
              //===> Class lists: only the first comma becomes a space (known issue, PB-111) <===//
              classes = (value) => value.toString().replace(',', ' ').trim(),
              addClass = (name) => { blockProps.className += ` ${name}`; },
              addContainer = (name) => { container.className += ` ${name}`; },
              colSizeHandler = (size) => parseInt(size) === 0 ? `-auto` : parseInt(size) > 12 ? "" : `-${size}`,
              asList = (value) => Array.isArray(value) ? value : [value];

        //===> Does a Rule Match this Attribute (top level) or Sub-key (objects) <===//
        const matches = (rule, name, sub, value) => {
            if (rule.name !== undefined && rule.name !== name) return false;
            if (rule.flag && !flags[rule.flag]) return false;
            if (rule.option !== undefined && rule.option !== name) return false;
            if (rule.sub !== undefined && !asList(rule.sub).includes(sub)) return false;
            if (rule.subPartOf !== undefined && !rule.subPartOf.includes(sub)) return false;
            if (rule.subPrefix && !rule.subPrefix.some(prefix => sub.startsWith(prefix))) return false;
            if (rule.subIncludes && !sub.includes(rule.subIncludes)) return false;
            if (rule.subExcludes && rule.subExcludes.some(part => sub.includes(part))) return false;
            if (rule.valueKind === 'structured' && isScalar(value)) return false;
            if (rule.isArray && !Array.isArray(value)) return false;
            if (rule.hasValue && !value.value) return false;
            if (rule.valueEquals !== undefined && value !== rule.valueEquals) return false;
            if (rule.valueIncludes !== undefined && !value.includes(rule.valueIncludes)) return false;
            if (rule.typeEquals !== undefined && attributes.type !== rule.typeEquals) return false;
            return true;
        };

        //===> Special Cases: each returns "stop" to skip the rules that run after it <===//
        const handlers = {
            //===> Button Icon: classes when the button type is an icon or a square <===//
            buttonIcon : (option) => {
                if (attributes.type.includes('icon') || attributes.type.includes('square')) addClass(classes(attributes[option]));
            },
            //===> Button Type: fallback for old types <===//
            buttonType : (option, sub, value) => addClass(value.replace('normal', 'btn').trim()),
            //===> Lightbox <===//
            lightbox : () => {
                addClass('px-lightbox');
                if (attributes.lightbox_type) blockProps['data-media'] = attributes.lightbox_type;
            },
            //===> Equal Columns, or the Slider Items per Screen <===//
            flexboxColumns : (option, sub, value) => {
                if (attributes.flexbox.slider) container[`data-${sub === "cols" ? "items" : sub.replace('cols-', '')}`] = value;
                else if (attributes.flexbox.equals) addContainer(sub.replace('cols', 'row-cols') + colSizeHandler(value));
            },
            //===> Slider Options: data-* in save() only; autoplay is on by default, so only "off" is written <===//
            slider : (option, sub, value) => {
                //===> Editor: only the slides per view (older saves keep them here), so the canvas CSS shows the slider's view <===//
                if (!isSave && attributes.flexbox?.slider && ['items', 'sm', 'md', 'lg', 'xl'].includes(sub) && value && !container[`data-${sub}`]) container[`data-${sub}`] = `${value}`;
                if (!isSave || !attributes.flexbox.slider) return 'stop';
                if (sub === "autoplay" && value) return 'stop';
                container[`data-${sub}`] = `${value}`;
            },
            //===> Background: image, 3D viewer, video, a colour class or a custom colour/gradient <===//
            background : (option, sub, value) => {
                const type = attributes.style.background.type;
                blockProps['data-src'] = null;
                blockProps.style?.backgroundImage ? blockProps.style.backgroundImage = null : null;
                if (!blockProps.style) blockProps.style = {};

                if (type === 'image' || type === '3d-viewer') {
                    addClass('px-media');
                    blockProps["data-src"] = value.value;
                    if (type === '3d-viewer') blockProps["data-type"] = type;
                    //===> The image shows in the editor only; the front end loads it lazily <===//
                    if (!isSave && type != '3d-viewer') blockProps.style.backgroundImage = `url("${value.value}")`;
                }
                else if (type === 'video') {
                    addClass('px-media pds-video-bg');
                    Object.assign(blockProps, {"data-src": value.value, "data-loop": "1", "data-type": "embed", "data-embed": "video", "data-muted": "1", "data-autoplay": "1"});
                    if (value.cover) blockProps["data-cover"] = value.cover;
                }
                else {
                    //===> Buttons take the colour name: bg-primary becomes "primary", bg-white "light" <===//
                    const isButtonColor = map.colors.buttonBackgrounds.includes(value.value);
                    if (hasColors && isButtonColor) addClass(value.value.includes('bg-white') ? `light` : value.value.replace('bg-', ''));
                    else if (value.value.includes('var(') && !value.value.includes('--gradient')) CustomCSS.backgroundColor = value.value;
                    else if (value.value.includes('var(') && value.value.includes('--gradient')) CustomCSS.backgroundImage = value.value;
                    else addClass(value.value);
                }
                if (value.rotate) addClass(value.rotate);
            },
            //===> Overlay Background <===//
            overlayBackground : (option, sub, value) => {
                const type = attributes.style.overly_bg.type;
                if (type === 'video') return 'stop';
                CustomCSS['--overlay-bg'] = type === 'image' ? `url("${value.value}")` : value.value;
            },
            //===> Animations <===//
            animation : (option, sub, value) => {
                Object.entries(value).forEach(([key, item]) => {
                    if (key === "name") blockProps[`data-animation`] = item;
                    else if (key === "group") blockProps[`data-lazy-group`] = "true";
                    else if (key === "reverse") blockProps[`data-flow`] = item;
                    else blockProps[`data-${key}`] = item;
                });
            },
            //===> Style Support: enable-* only switch editor panels; enable-border also resets the border <===//
            support : (option, sub, value) => {
                value.forEach(property => {
                    if (property === "enable-border") addClass('border-reset');
                    if (!property.includes('enable-')) addClass(property);
                });
            },
            //===> Media Settings: *size* becomes a ratio class, the rest data-* <===//
            mediaSetting : (option, sub, value) => {
                if (sub.includes('size') && value !== "custom") addClass(`${sub.replaceAll('size', 'ratio')}-${value}`);
                else blockProps[`data-${sub}`] = value;
            },
            //===> Border Widths: a CSS variable in rem, the side's -custom class and border-solid when no style is set <===//
            borderWidth : (option, sub, value) => {
                CustomCSS[`--${sub}`] = `${Phenix(document).toREM(value)}`;
                const customClass = `${sub.replace('-md', '').replace('-lg', '').replace('-xl', '')}-custom`,
                      defaultClass = `${!attributes.style['border-style'] ? 'border-solid' : ''}`;
                if (!blockProps.className.includes(customClass)) addClass(customClass);
                if (!blockProps.className.includes(defaultClass)) addClass(defaultClass);
            },
            //===> Custom HTML Attributes (PB-196): save() only, names and values checked by htmlAttributeAllowed() <===//
            htmlAttribute : (option, sub, value) => {
                if (!isSave || !value || typeof value !== 'object') return 'stop';
                const name = window.PhenixBlocks.htmlAttributeAllowed(value.name, value.value);
                if (name) blockProps[name] = `${value.value ?? ''}`;
                return 'stop';
            },
            //===> Anything else: the value as classes, on the container for grid layouts <===//
            fallback : (option, sub, value) => {
                if (map.skip.fallbackValues.includes(value)) return 'stop';
                if (/(www|http:|https:)+[^\s]+[\w]/.test(value)) return 'stop';
                if (option === "style" && sub === "icon" && !attributes.style?.hasIcon) return 'stop';
                (isColumn && attributes.isFlexbox || isGrid) ? addContainer(classes(value)) : addClass(classes(value));
            },
        };

        //===> Apply a Rule <===//
        const apply = (rule, option, sub, value) => {
            switch (rule.to) {
                case 'skip': return 'stop';
                case 'none': return;
                case 'handler': return handlers[rule.handler](option, sub, value);
                case 'attr': blockProps[rule.attr] = rule.value ?? value; if (rule.addClass) addClass(rule.addClass); return;
                case 'class': addClass(rule.class); return;
                case 'classes': addClass(classes(value)); return;
                case 'container-class': addContainer(rule.class); return;
                case 'container-classes': addContainer(classes(value)); return;
                case 'prefixed-class':
                    if (rule.skipBelow !== undefined && parseInt(value) < rule.skipBelow) return 'stop';
                    //===> Values off the scale get their CSS from the spacing collector <===//
                    addClass(`${sub}-${value}`); return;
                case 'prefixed-container-class': addContainer(`${sub}-${value}`); return;
                case 'column-size': addClass(`${rule.replace ? sub.replace(...rule.replace) : rule.prefix}${colSizeHandler(value)}`); return;
                case 'css': CustomCSS[rule.css] = `${value}${rule.suffix || ''}`; return;
                case 'color':
                    if (value.value.includes('var(')) CustomCSS[rule.css] = value.value;
                    else addClass(value.value);
                    if (rule.addClassOnce && !blockProps.className.includes(rule.addClassOnce)) addClass(rule.addClassOnce);
                    return;
            }
        };

        //===> Rendering Options <===//
        Object.entries(attributes).forEach(([option_name, option_value]) => {
            //===> Excluded Options <===//
            if (map.skip.attributes.includes(option_name) || map.skip.attributePrefixes.some(prefix => option_name.startsWith(prefix))) return;
            if (!option_value) return;

            //===> Strings and Numbers <===//
            if (isScalar(option_value)) {
                if (map.skip.values.includes(option_value)) return;
                const rule = map.values.find(rule => matches(rule, option_name, '', option_value));
                if (rule) apply(rule, option_name, option_name, option_value);
            }

            //===> Booleans (true only) <===//
            else if (typeof option_value === 'boolean') {
                const rule = map.booleans.find(rule => rule.name === option_name);
                if (rule) apply(rule, option_name, option_name, option_value);
            }

            //===> Option Sets: style, typography, responsive, flexbox, slider, setting … each sub-key on its own <===//
            else if (typeof option_value === 'object') {
                if (!isGrid && option_name === "flexbox" && attributes.isFlexbox === false) return;

                Object.entries(option_value).forEach(([sub_option, sub_value]) => {
                    if (sub_value == null || sub_value === '') return;
                    //===> Slider mode ignores the row layout options <===//
                    if (attributes.flexbox?.slider === true && map.skip.sliderModeSubKeys.some(key => sub_option.includes(key))) return;

                    const rule = map.objects.find(rule => matches(rule, option_name, sub_option, sub_value));
                    if (apply(rule, option_name, sub_option, sub_value) === 'stop') return;

                    map.after.forEach(rule => matches(rule, option_name, sub_option, sub_value) && apply(rule, option_name, sub_option, sub_value));
                });
            }
        });

        //===> Activate Slider in Editor <===//
        if (isSave && attributes.flexbox?.slider || attributes.slider?.preview) addContainer('px-slider');

        //===> Check the Style Props <===//
        if (!blockProps.style) blockProps.style = {};

        //===> Data Attributes Options <===//
        Object.entries(container).forEach(([option_name, option_value]) => {
            if (option_name !== "className") blockProps[option_name] = option_value;
        });

        //===> CSS Attributes Options <===//
        Object.entries(CustomCSS).forEach(([option_name, option_value]) => {
            blockProps.style[`${option_name}`] = option_value;
        });

        //===> Custom Spacing CSS in the Editor Canvas <===//
        if (!isSave) PhenixBlocks.customSpacing(`${blockProps.className || ""} ${container.className}`);

        //===> Render Component <===//
        return {blockProps, container};
    },

    //===> Custom Spacing: CSS for padding, margin and position values off the scale (same rules as PDS_Spacing_Collector) <===//
    customSpacing : (classNames) => {
        //===> Find the Canvas Document <===//
        const canvas = document.querySelector('iframe[name="editor-canvas"]'),
              doc = canvas?.contentDocument || document;
        if (!doc?.head || !classNames) return;

        //===> Rules Printed in this Document <===//
        const rules = doc.pdsCustomSpacing || (doc.pdsCustomSpacing = {}),
              screens = {sm: 500, md: 768, lg: 1200, xl: 1400},
              sides = {top: 'top', bottom: 'bottom', start: 'inline-start', end: 'inline-end'},
              dirs = {t: 'top', b: 'bottom', s: 'start', e: 'end'},
              matcher = /^(pd|m)([tbse])(?:-(sm|md|lg|xl))?-(-?\d+)$|^pos-(top|bottom|start|end)(?:-(sm|md|lg|xl))?-(-?\d+)$/;
        let added = false;

        //===> Read the Spacing Classes, grouped by CSS property (e.g. padding-top) <===//
        const groups = {};
        classNames.split(/\s+/).forEach(name => {
            const match = name.match(matcher);
            if (!match) return;

            const isPosition = match[5] !== undefined,
                  value = parseInt(isPosition ? match[7] : match[4]),
                  screen = (isPosition ? match[6] : match[3]) || "",
                  side = sides[isPosition ? match[5] : dirs[match[2]]],
                  onScale = value >= 0 && value % 5 === 0 && value <= (isPosition ? 50 : 100);

            //===> Skip Negative Padding <===//
            if (match[1] === 'pd' && value < 0) return;

            const property = isPosition ? (side.startsWith('inline') ? `inset-${side}` : side) : `${match[1] === 'pd' ? 'padding' : 'margin'}-${side}`;
            (groups[property] = groups[property] || []).push({name, screen, onScale, css: `.${name}{${property}:${value / 16}rem}`});
        });

        //===> A property with a custom value prints all its breakpoint classes, scale ones too:
        // this sheet loads after the utilities, so pdt-12 alone would override pdt-md-20 <===//
        Object.values(groups).forEach(items => {
            if (items.every(item => item.onScale)) return;
            items.forEach(item => {
                if (rules[item.name]) return;
                rules[item.name] = {screen: item.screen, css: item.css};
                added = true;
            });
        });

        if (!added) return;

        //===> Print the Rules (base first, then screens small to large) <===//
        let style = doc.getElementById('pds-custom-spacing-editor');
        if (!style) {
            style = doc.createElement('style');
            style.id = 'pds-custom-spacing-editor';
            doc.head.appendChild(style);
        }

        const list = Object.values(rules);
        style.textContent = list.filter(rule => !rule.screen).map(rule => rule.css).join('\n') + '\n'
            + Object.entries(screens).map(([screen, width]) => {
                const css = list.filter(rule => rule.screen === screen).map(rule => rule.css).join('\n');
                return css ? `@media (min-width: ${width}px) {\n${css}\n}` : '';
            }).join('\n');
    },

    //===> Normal Values Handler <===//
    valueHandler : (target) => {
        //===> Define Array Type <===//
        let single_val,
            array_val = [],
            type = target instanceof HTMLElement ? (target.getAttribute('type') || target.tagName) : null;

        //==> for Boolean Values <==//
        if (target === "boolean" || type === "boolean" || type === 'checkbox' || type === 'radio') {
            if (target.value === 'boolean') { single_val = target.checked; }
            else { single_val = target.checked ? target.value : ""; }
        }

        //===> for Value of Type Array <===//
        else if (type === "SELECT" && target.hasAttribute('multiple')) {
            //===> Get Multiple Value <===//
            let values = target.parentNode.getAttribute('data-value').split(',');
            //===> Get Current Values <===//
            values.forEach(val => val !== "" ? array_val.push(val) : null);
            //===> Set Array Value <===//
            single_val = array_val;
        }

        //===> for Values with Target <===//
        else if (type === null) { single_val = target; }

        //===> for Normal Values <===//
        else if (target instanceof HTMLElement) { single_val = target.value; }

        //===> Return Value <===//
        if(single_val !== undefined) return single_val;
    },

    //===> Responsive Values Handler <===//
    setObject : (target, screen, attr, hasName, attributes, setAttributes) => {
        //==> Get Current <==//
        const name = hasName || (target instanceof HTMLElement && target.getAttribute('name')) || (attr === "typography" ? "color" : attr === "style" ? "background" : `${target}`);
        const value = (target instanceof HTMLElement) ? PhenixBlocks.valueHandler(target) : target;

        //==> Set Value <==//
        const newAttributes = name.includes('animation') ? {
            ...attributes[attr],
            animation: { ...attributes[attr].animation, [name.replace('animation-', '')]: value }
        } : {
            ...attributes[attr],
            [`${name}${screen ? '-' + screen : ''}`]: value
        };

        setAttributes({ ...attributes, [attr]: newAttributes });
    },

    //===> Regular Values <===//
    set_value : (target, attributes, setAttributes) => {
        //==> Get Current <==//
        const name = target.getAttribute('name');
        const value = (typeof(target) === "string" || typeof(target) === "number") ? target : target instanceof HTMLElement ? PhenixBlocks.valueHandler(target) : PhenixBlocks.valueHandler(target.value);
        const newAttributes = Object.assign({}, attributes, { [name]: value });
        //==> Set Value <==//
        setAttributes(newAttributes);
    },

    //===> Flexbox Values <===//
    set_flexbox : (target, screen, attributes, setAttributes) => {
        //==> Get Current <==//
        const name = target instanceof HTMLElement ? target.getAttribute('name') : target;
        const flexbox = { ...attributes.flexbox };
        //==> Self Align has its own key (align-self, align-self-md …); older versions saved it into the alignment value (PB-403) <==//
        if (target instanceof HTMLElement && name.startsWith('align-self')) {
            const point = name.replace('align-self', ''),
                  oldToken = new RegExp(`(^|\\s)align-self${point || '(undefined)?'}-(start|center|end)(?=\\s|$)`, 'g');
            [`align`, `align${point}`].forEach(key => {
                if (typeof(flexbox[key]) === "string") flexbox[key] = flexbox[key].replace(oldToken, '');
            });
            flexbox[name] = PhenixBlocks.valueHandler(target);
            return setAttributes({ ...attributes, flexbox: flexbox });
        }
        //==> Add the Value <==//
        flexbox[`${name.includes('align-') ? `align${screen?'-'+screen:""}` : name}${screen?'-'+screen:""}`] = (typeof(target) === "string" || typeof(target) === "number") ? target.replace("align-reset", "") : PhenixBlocks.valueHandler(target);
        //==> Set Value <==//
        const newAttributes = { ...attributes, flexbox: flexbox };
        setAttributes(newAttributes);
    },

    //===> Self Align Value: its own key, or the token older versions saved into the alignment value (PB-403) <===//
    alignSelfValue : (flexbox, screenPoint) => {
        const point = screenPoint || "";
        if (flexbox?.[`align-self${point}`]) return flexbox[`align-self${point}`];
        const pattern = new RegExp(`(^|\\s)align-self${point || '(?:undefined)?'}-(start|center|end)(?=\\s|$)`);
        for (const key of [`align${point}`, `align`]) {
            const match = typeof(flexbox?.[key]) === "string" ? flexbox[key].match(pattern) : null;
            if (match) return `align-self${point}-${match[2]}`;
        }
        return "";
    },

    //===> Component Builder <===//
    canvasAssetsLoaded: false,

    componentsBuilder : () => {
        //===> Get Elements <===//
        const elements = document.querySelectorAll('.pds-tm-control');

        //===> Loop Through Elements <===//
        elements.forEach(element => {
            //===> Define Element Data <===//
            const class_names = element.classList;

            //===> for Selects <===//
            if (class_names.contains('px-select') && !Phenix(element).ancestor('.px-dropdown')) Phenix(element).select();

            //===> for Dropdowns <===//
            else if (class_names.contains('px-dropdown')) {
                Phenix(element).dropdown();
                element.querySelectorAll('.pds-tm-control.px-select').forEach(element => Phenix(element).select());
            }
        });
    },

    viewScript : () => {
        //===> Run the View Script <===//
        const runViewScript = (the_document) => {
            //===> Run Multimedia <===//
            the_document.querySelectorAll(`.px-media:not([style*="background-image"]), .px-media.is-selected`).forEach(element => {
                element.style.backgroundImage = null;
                let image = element.querySelector('.px-media-img');
                if (image) image.setAttribute('src', element.getAttribute('data-src'));
                Phenix(element).multimedia();
            });

            //===> Contain Queries Sliders <===//
            the_document.querySelectorAll(".px-slider:not(.block-editor-block-list__block)").forEach(element => {
                //===> Mark as Editing Mode <===//
                element.classList.add('edit-mode');

                //===> Disable Autoplay <===//
                element.setAttribute('data-autoplay', 'false');

                //===> Replace Data Attributes with Row/Columns Classes <===//
                const slider_cols_fixer = (row) => {
                    //===> Contain the Slides in One Line <====//
                    row.classList.add('flow-nowrap');
                    if (element.getAttribute('data-md')) row.classList.add(`row-cols-md-${element.getAttribute('data-md')}`);
                    if (element.getAttribute('data-lg')) row.classList.add(`row-cols-lg-${element.getAttribute('data-lg')}`);
                    if (element.getAttribute('data-xl')) row.classList.add(`row-cols-xl-${element.getAttribute('data-xl')}`);
                }

                slider_cols_fixer(element);
            });

            //===> Run Menus <===//
            the_document.querySelectorAll(".px-navigation").forEach(element => Phenix(element).menu());

            //===> Run Utilites <===//
            Phenix(the_document).utilities("form");

            //===> Icons List <===//
            the_document.querySelectorAll('li[data-icon]').forEach((list) => {
                if (list.getAttribute('data-icon')) {
                    let classes = list.getAttribute('data-icon').split(" ") || [];
                    list.classList.add(...classes);
                }
            });

            //===> Unlocated Menu fallback style. <===//
            the_document.querySelectorAll('.px-navigation > div.reset-list').forEach((element) => {
                //===> Define Elements <===//
                let parent = Phenix(element).ancestor(".px-navigation"),
                    classNames = element.classList,
                    children  = element.childNodes;

                //===> Move Children <===//
                children.forEach((child) => {
                    parent.appendChild(child);
                    //===> Move Classnames <===//
                    classNames.forEach((className) => child.classList.add(className));
                });

                //===> Remove Element <===//
                element.remove();
            });
        };

        //===> Run the Scripts Directly <===//
        // In iframe editor, document is already the iframe's document
        // In non-iframe editor, document is the admin document
        if (document) runViewScript(document);
    },

    //===> Block Inserter Accessibility <===//
    blockAccessibility : (event, clientId, newAttributes, currentContent, currentAttributes) => {
        //===> Define Data <===//
        const { createBlock } = wp.blocks;
        const { insertBlock, removeBlock } = wp.data.dispatch('core/editor');
        const { getBlockIndex, getBlockInsertionPoint, getBlockName } = wp.data.select('core/block-editor');

        //===> when its Empty  <===//
        if (currentContent?.length === 0) {
            //===> and Hit Backspace or Delete Remove the Block <===//
            if (event.key === "Backspace" || event.key === "Delete") removeBlock(clientId);
        }
        
        //===> Control + # Shortcuts <===//
        else if (event.ctrlKey) {
            //===> Insert new Blank Block <===//
            if (event.key === 'Enter') {
                //===> Prevent the default Behavior <===//
                event.preventDefault();
                // Create a new block
                const newBlock = createBlock(getBlockName(clientId), newAttributes);
                // Insert the new block after the current block
                insertBlock(newBlock, getBlockIndex(clientId)+1, getBlockInsertionPoint().rootClientId);
            }
            //===> Duplicate Current Block <===//
            if (event.key === 'D' || event.key === 'd') {
                //===> Prevent the default Behavior <===//
                event.preventDefault();
                //===> Create a new block <===//
                const newBlock = createBlock(getBlockName(clientId), currentAttributes);
                //===> Insert the new block after the current block <===//
                insertBlock(newBlock, getBlockIndex(clientId)+1, getBlockInsertionPoint().rootClientId);
            }
        }
        //===> Insert New Block when Hit Enter <===//
        else if (event.key === 'Enter') {
            //===> Prevent the default Behavior <===//
            event.preventDefault();
            //===> Create a new block <===//
            const newBlock = createBlock("core/paragraph");
            //===> Insert the new block after the current block <===//
            insertBlock(newBlock, getBlockIndex(clientId)+1, getBlockInsertionPoint().rootClientId);
        }
    },

    //===> Custom HTML Attributes (PB-196): the attribute name to print, or false when the name or value is not allowed <===//
    htmlAttributeAllowed : (name, value) => {
        name = `${name ?? ''}`.trim().toLowerCase();
        value = `${value ?? ''}`;
        //===> Valid HTML attribute names only <===//
        if (!/^[a-z_:][a-z0-9_.:-]*$/.test(name)) return false;
        //===> No event handlers, and nothing the block already writes or React reserves <===//
        if (name.startsWith('on')) return false;
        if (['class', 'classname', 'style', 'id', 'key', 'ref', 'children', 'dangerouslysetinnerhtml', 'is', 'srcdoc', 'contenteditable'].includes(name)) return false;
        //===> No script URLs in attributes that take a URL <===//
        if (['href', 'src', 'action', 'formaction', 'xlink:href', 'poster', 'data', 'background', 'cite', 'longdesc', 'usemap'].includes(name) && /^\s*(javascript|vbscript|data):/i.test(value.replace(/[\u0000-\u001F\s]/g, ''))) return false;
        return name;
    },

    //===> Palette Checker <====//
    checkPalette : (colors, theme) => {
        if (!theme) theme = window.PhenixBlocks.dataLists.theme_palette;
        return colors.length === theme.length && colors[0].slug === "background" && colors[colors.length-1].slug === "disable";
    },
};

//====> Custom HTML Attributes panel (PB-196): Advanced section of the blocks that have the htmlAttributes attribute <====//
if (window.wp?.hooks && window.wp?.compose && window.wp?.blockEditor && window.wp?.components) {
    //====> WordPress Modules <====//
    const {createElement: el, Fragment} = wp.element;
    const {__} = wp.i18n;
    const {TextControl, Button, BaseControl, Notice} = wp.components;

    //====> Attributes List Control <====//
    const HtmlAttributesPanel = ({attributes, setAttributes}) => {
        //===> Rows and Setters <===//
        const list = Array.isArray(attributes.htmlAttributes) ? attributes.htmlAttributes : [];
        const update = (index, key, value) => setAttributes({htmlAttributes: list.map((item, i) => i === index ? {...item, [key]: value} : item)});
        const remove = (index) => {
            const next = list.filter((item, i) => i !== index);
            setAttributes({htmlAttributes: next.length ? next : undefined});
        };

        //===> Output <===//
        return el(BaseControl, {
            __nextHasNoMarginBottom: true,
            id: 'pds-html-attributes',
            label: __('HTML attributes', 'pds-blocks'),
            help: __('Added to the block element when the post is saved. Event handlers (on…), class, style and id are not allowed. Users without the unfiltered_html capability can only save attributes WordPress allows, such as data-* and aria-*.', 'pds-blocks'),
        },
            list.map((item, index) => {
                const allowed = !item.name || window.PhenixBlocks.htmlAttributeAllowed(item.name, item.value);
                return el('div', {key: index, className: 'pds-html-attribute', style: {display: 'flex', gap: '6px', alignItems: 'flex-start', marginBottom: '6px'}},
                    el('div', {style: {flex: '1 1 0'}},
                        el(TextControl, {__nextHasNoMarginBottom: true, __next40pxDefaultSize: true, label: __('Name', 'pds-blocks'), hideLabelFromVision: true, placeholder: 'data-name', value: item.name || '', onChange: (value) => update(index, 'name', value)}),
                        allowed ? null : el(Notice, {status: 'warning', isDismissible: false}, __('This attribute is not allowed and is not saved.', 'pds-blocks'))
                    ),
                    el('div', {style: {flex: '1 1 0'}},
                        el(TextControl, {__nextHasNoMarginBottom: true, __next40pxDefaultSize: true, label: __('Value', 'pds-blocks'), hideLabelFromVision: true, placeholder: __('value', 'pds-blocks'), value: item.value || '', onChange: (value) => update(index, 'value', value)})
                    ),
                    el(Button, {icon: 'no-alt', label: __('Remove attribute', 'pds-blocks'), size: 'compact', onClick: () => remove(index)})
                );
            }),
            el(Button, {variant: 'secondary', size: 'compact', onClick: () => setAttributes({htmlAttributes: [...list, {name: '', value: ''}]})}, __('Add attribute', 'pds-blocks'))
        );
    };

    //====> Add the Control to the Advanced Section of Blocks with htmlAttributes <====//
    wp.hooks.addFilter('editor.BlockEdit', 'pds-blocks/html-attributes', wp.compose.createHigherOrderComponent((BlockEdit) => (props) => {
        const blockType = wp.blocks.getBlockType(props.name);
        if (!props.isSelected || !blockType?.attributes?.htmlAttributes || !props.name.startsWith('phenix/')) return el(BlockEdit, props);
        return el(Fragment, null,
            el(BlockEdit, props),
            el(wp.blockEditor.InspectorAdvancedControls, null, el(HtmlAttributesPanel, props))
        );
    }, 'withPdsHtmlAttributes'));
}
