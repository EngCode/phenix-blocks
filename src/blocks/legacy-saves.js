/*
 * Older saves of the static blocks, for their deprecations (PB-269)
 * Built by scripts/legacy/build-legacy-saves.mjs from the release tags: each entry is a block's save() as released,
 * unchanged except that it calls that release's renderer. Newest first. Do not edit by hand.
*/
import {__} from '@wordpress/i18n';
import {RichText, useBlockProps, InnerBlocks} from '@wordpress/block-editor';

//===> The Renderer of a Release (pds-legacy-renderers.js) <===//
const legacyRenderer = (id) => (options) => window.PhenixBlocks.LegacyRenderers[id](options);

//====> button <====//
export const button = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save(),
                isSave: true
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save(),
                isSave: true
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save()
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save()
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save()
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save()
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save()
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Render Block Properties <===//
            const renderProps = OptionsRenderer({
                hasColors: true,
                attributes: attributes,
                blockProps: useBlockProps.save()
            });
        
            //===> Get Block Properties <===//
            const blockProps = renderProps.blockProps;
            const TagName = attributes.isLink ? "a" : "button";
        
            //===> Add Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;        
            //===> Add Button Title <===//
            attributes.type.includes("square") ? blockProps.title = attributes.label : null;
            //===> Add Links/Lightbox URL <===//
            if (attributes.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#none";
        
            //===> Render <===//
            return (<TagName { ...blockProps }>{!attributes.type.includes("square") ? attributes.label : ""}</TagName>);
        })(props);
    },
];

//====> container <====//
export const container = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Get Block Properties <===//
            const TagName = attributes.tagName;
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            if (!attributes.isSection) blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    {attributes.isSection ?
                        <div className={renderProps.container.className}>
                            <InnerBlocks.Content />
                        </div>
                    :
                        <InnerBlocks.Content />
                    }
                </TagName>
            );
        })(props);
    },
];

//====> grid-column <====//
export const gridColumn = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true, isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true, isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isColumn: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Flexbox Layouts <===//
            if (attributes.isFlexbox) blockProps.className += ` ${renderProps.container.className}`;
            else {blockProps.className += ` ${renderProps.container.className}`;}
        
            //===> Render <===//
            return <TagName {...blockProps}>
                <InnerBlocks.Content />
            </TagName>;
        })(props);
    },
];

//====> grid-row <====//
export const gridRow = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({isGrid: true, isSave: true, attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Set Props <===//
            blockProps.className += ' row';
            blockProps.className += ` ${renderProps.container.className.trim()}`;
        
            //===> if is Slider and is Fade or one Slide per view disable flexbox <===//
            if (attributes.flexbox?.slider?.type === "fade") blockProps.className.replace('row', '');
        
            //===> Render <===//
            return (
                <div {...blockProps}>
                    <InnerBlocks.Content />
                </div>
            );
        })(props);
    },
];

//====> group <====//
export const group = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ? "a" : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Add Links/Lightbox URL <===//
            if (attributes.style.isLink) {
                blockProps.href = attributes.style.url || "#none";
                if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
            }
        
            //===> Render <===//
            return (
                <TagName {...blockProps}>
                    <InnerBlocks.Content />
                </TagName>
            );
        })(props);
    },
];

//====> icon-element <====//
export const iconElement = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://placehold.co/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            const iconStyle = {
                height: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                lineHeight: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42)
            }
        
            if (!attributes.style.freeWidth) {
                iconStyle.width = attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42);
            }
        
            if (blockProps.style) {
                blockProps.style = { ...blockProps.style, ...iconStyle };
            } else {
                blockProps.style = iconStyle;
            }
        
            //===> Render <===//
            return (<TagName {...blockProps}>{attributes.type === "custom" ? 
                <img alt="icon" className='fluid' src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            const iconStyle = {
                height: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                lineHeight: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42)
            }
        
            if (!attributes.style.freeWidth) {
                iconStyle.width = attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42);
            }
        
            //===> Render <===//
            return (<TagName {...blockProps} style={iconStyle}>{attributes.type === "custom" ? 
                <img alt="icon" className='fluid' src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            //===> Render <===//
            return (<TagName {...blockProps} style={{
                width: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                height: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                lineHeight: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42)
            }}>{attributes.type === "custom" ? 
                <img alt="icon" className='fluid' src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            //===> Render <===//
            return (<TagName {...blockProps} style={{
                width: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                height: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                lineHeight: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42)
            }}>{attributes.type === "custom" ? 
                <img alt="icon" className='fluid' src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            //===> Render <===//
            return (<TagName {...blockProps} style={{
                width: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                height: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42),
                lineHeight: attributes.style.dimensions ? Phenix(document).toREM(attributes.style.dimensions) : Phenix(document).toREM(42)
            }}>{attributes.type === "custom" ? 
                <img alt="icon" className='fluid' src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.0.3 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            //===> Render <===//
            return (<TagName {...blockProps} style={{
                width: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                height: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                lineHeight: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px'
            }}>{attributes.type === "custom" ? 
                <img alt="icon" width={attributes.style.dimensions ? attributes.style.dimensions : 42} height={attributes.style.dimensions ? attributes.style.dimensions : 42} src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            //===> Render <===//
            return (<TagName {...blockProps} style={{
                width: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                height: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                lineHeight: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px'
            }}>{attributes.type === "custom" ? 
                <img alt="icon" width={attributes.style.dimensions ? attributes.style.dimensions : 42} height={attributes.style.dimensions ? attributes.style.dimensions : 42} src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            //===> Render <===//
            return (<TagName {...blockProps} style={{
                width: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                height: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                lineHeight: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px'
            }}>{attributes.type === "custom" ? 
                <img alt="icon" width={attributes.style.dimensions ? attributes.style.dimensions : 42} height={attributes.style.dimensions ? attributes.style.dimensions : 42} src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink ?  "a" : 'i';
            let iconURl = "https://via.placeholder.com/50x50.webp";
        
            //===> Set Default Values <===//
            blockProps.className += ` tx-align-center inline-block`;
            blockProps.className += ` ${renderProps.container.className}`;
            if (attributes.style.isLink) blockProps.href = attributes.style.url || "#";
            if (attributes.type === "font" && !attributes.style.icon) blockProps.className += ` far fa-icons`;
        
            //===> Render <===//
            return (<TagName {...blockProps} style={{
                width: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                height: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px',
                lineHeight: attributes.style.dimensions ? attributes.style.dimensions+'px' : 42+'px'
            }}>{attributes.type === "custom" ? 
                <img alt="icon" width={attributes.style.dimensions ? attributes.style.dimensions : 42} height={attributes.style.dimensions ? attributes.style.dimensions : 42} src={attributes.style.icon?.includes("http") ? attributes.style.icon : iconURl} />
            : null}</TagName>);
        })(props);
    },
];

//====> media-element <====//
export const mediaElement = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://placehold.co/1024x768.webp";
                blockProps.style.backgroundImage = "https://placehold.co/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://via.placeholder.com/1024x768.webp";
                blockProps.style.backgroundImage = "https://via.placeholder.com/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://via.placeholder.com/1024x768.webp";
                blockProps.style.backgroundImage = "https://via.placeholder.com/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://via.placeholder.com/1024x768.webp";
                blockProps.style.backgroundImage = "https://via.placeholder.com/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://via.placeholder.com/1024x768.webp";
                blockProps.style.backgroundImage = "https://via.placeholder.com/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://via.placeholder.com/1024x768.webp";
                blockProps.style.backgroundImage = "https://via.placeholder.com/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://via.placeholder.com/1024x768.webp";
                blockProps.style.backgroundImage = "https://via.placeholder.com/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.style.isLink || attributes.isLightBox ?  "a" : 'div';
        
            //===> Links and Lightbox URL <===//
            if (attributes.style.isLink || attributes.isLightBox) blockProps.href = attributes.url || "#";
        
            //===> Layout Options <===//
            blockProps.className += ` ${renderProps.container.className}`;
        
            //===> Default Options <===//
            if(!attributes.setting.type) blockProps['data-type'] = "image";
            if(!attributes.setting.src) {
                blockProps['data-src'] = "https://via.placeholder.com/1024x768.webp";
                blockProps.style.backgroundImage = "https://via.placeholder.com/1024x768.webp";
            }
            if(!attributes.setting.size) blockProps.className += " ratio-none";
        
            //===> Render <===//
            return (<TagName {...blockProps}>
                {/*===> Image Type <===*/}
                {attributes.setting.type === "image" || blockProps['data-type'] === "image" ? <img src={attributes.setting.src || blockProps['data-src']} className="px-media-img" /> : null}
                {/*===> Inner Content <===*/}
                {attributes.style['inner-blocks'] === true ? <InnerBlocks.Content /> : null}
            </TagName>);
        })(props);
    },
];

//====> popup <====//
export const popup = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.3.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.2.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.9');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.8');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.3');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.2');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.1');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //====> Attributes Renderers <====//
            const OptionsRenderer = legacyRenderer('1.0.0');
        
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
        
            //===> Layout Options <===//
            blockProps.className += ` px-modal hidden ${renderProps.container.className}`;
        
            //===> Render <===//
            return (<div {...blockProps}>
                <InnerBlocks.Content />
            </div>);
        })(props);
    },
];

//====> text <====//
export const text = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.type === 'headline' && !attributes.tagName.includes('h') ? 'h2' : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Add Links Classes <===//
                    blockProps.className += ` display-block color-inherit tx-link-wrapper`;
        
                    //===> Render <===//
                    return <a {...linkProps} {...blockProps} href={attributes.style.url || "#none"}>
                        <RichText.Content tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.type === 'headline' && !attributes.tagName.includes('h') ? 'h2' : attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Add Links Classes <===//
                    blockProps.className += ` display-block color-inherit tx-link-wrapper`;
        
                    //===> Render <===//
                    return <a {...linkProps} {...blockProps} href={attributes.style.url || "#none"}>
                        <RichText.Content tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Render <===//
                    return <a {...linkProps} class="display-block color-inherit tx-link-wrapper" href={attributes.style.url || "#none"}>
                        <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Render <===//
                    return <a {...linkProps} class="display-block color-inherit tx-link-wrapper" href={attributes.style.url || "#none"}>
                        <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Render <===//
                    return <a {...linkProps} class="display-block color-inherit tx-link-wrapper" href={attributes.style.url || "#none"}>
                        <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Render <===//
                    return <a {...linkProps} class="display-block color-inherit tx-link-wrapper" href={attributes.style.url || "#none"}>
                        <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Render <===//
                    return <a {...linkProps} class="display-block color-inherit tx-link-wrapper" href={attributes.style.url || "#none"}>
                        <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
            if (attributes.type === "list-custom") blockProps.className += " reset-list";
        
            //===> Render <===//
            const RenderElement = () => {
                //===> Wrapped in Link
                if (attributes.style.isLink) {
                    //===> Link Properties <===//
                    let linkProps = {};
        
                    //===> Remove Target & Rel <===//
                    if(blockProps['target']) {
                        blockProps['target'] = null;
                        linkProps.target = blockProps['target'];
                    } else if(blockProps['rel']) {
                        blockProps['rel'] = null;
                        linkProps.rel = !blockProps['target'] ? blockProps['rel'] : "noopener";
                    }
        
                    if (attributes.style.url) blockProps.className.replace(attributes.style.url, "");
        
                    //===> Render <===//
                    return <a {...linkProps} class="display-block color-inherit tx-link-wrapper" href={attributes.style.url || "#none"}>
                        <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />
                    </a>;
                } else {
                    return <RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />;
                }
            }
        
            //===> Render <===//
            return (<>
                {attributes.type === "list" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ul"} value={attributes.content} />
                : attributes.type === "list-numbers" ?
                    <RichText.Content {...blockProps} multiline="li" tagName={"ol"} value={attributes.content} />
                : attributes.type === "list-custom" ?
                    <ul {...blockProps}>
                        <InnerBlocks.Content />
                    </ul>
                : 
                    RenderElement()
                }
            </>);
        })(props);
    },
];

//====> text-list-item <====//
export const textListItem = [
    //===> v1.3.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.3.0');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
    //===> v1.2.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.2.0');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save(), isSave: true});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
    //===> v1.0.9, v1.1.0, v1.1.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.9');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
    //===> v1.0.8 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.8');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
    //===> v1.0.3, v1.0.4, v1.0.6, v1.0.7 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.3');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
    //===> v1.0.2 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.2');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
    //===> v1.0.1 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.1');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
    //===> v1.0.0 <===//
    (props) => {
        const OptionsRenderer = legacyRenderer('1.0.0');
        return (({ attributes }) => {
            //===> Get Block Properties <===//
            const renderProps = OptionsRenderer({attributes: attributes, blockProps: useBlockProps.save()});
            const blockProps = renderProps.blockProps;
            const TagName = attributes.tagName;
        
            //===> Layout Options <===//
            blockProps.className += `${renderProps.container.className}`;
        
            //===> Render <===//
            return (<RichText.Content {...blockProps} tagName={TagName} value={attributes.content} />);
        })(props);
    },
];
