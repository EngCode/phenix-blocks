/*
 * Users Query: what the Options Renderer reads and the grid classes, shared by save() and the editor.
*/

//===> Grid or Slider Mode <===//
export const isGridMode = (attributes) => attributes.isFlexbox || attributes.flexbox?.slider === true;

//===> Attributes the Options Renderer Reads: not the query or card template, and the flexbox options only in grid or slider mode <===//
export const renderedAttributes = (attributes) => {
    const {query, template_part, part_options, preview, isFlexbox, ...rendered} = attributes;
    if (!isGridMode(attributes)) delete rendered.flexbox;
    return rendered;
};

//===> Grid Classes: "row" in grid mode, as the PHP renderer did, and the renderer's container classes <===//
export const gridClasses = (attributes, renderProps) => {
    let className = attributes.isFlexbox && attributes.slider?.type !== 'fade' ? ' row' : '';
    if (isGridMode(attributes)) className += ` ${renderProps.container.className.trim()}`;
    return className;
};
