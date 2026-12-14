/*
 * ===> Posts Query Conversion (PB-504)
 * A Posts Query saved before PB-504 holds its layout itself: with Flexbox or a slider, the PHP render printed
 * a wrapper with its grid or slider classes around the posts. The editor turns it into Posts Query > Grid Row
 * > Card when it is opened: these attributes move to the Grid Row, the Card Template stays on the query.
 * Without Flexbox and slider there was no wrapper, so the Card goes straight into the query.
 * Plain functions with no imports: also run by the conversion checks in Node.
*/

//===> The Attributes the Grid Row Takes (null: the old block printed no wrapper) <===//
export const gridRowAttributes = (attributes = {}) => {
    if (!attributes.isFlexbox && !attributes.flexbox?.slider) return null;
    const grid = {};
    ['flexbox', 'slider', 'style', 'typography', 'responsive'].forEach(name => {
        if (attributes[name] && Object.keys(attributes[name]).length) grid[name] = JSON.parse(JSON.stringify(attributes[name]));
    });
    //===> Slider keys the old controls saved by mistake ("controls-[object Screen]"): the PHP render skipped them <===//
    if (grid.slider) Object.keys(grid.slider).forEach(key => { if (key.includes('[object')) delete grid.slider[key]; });
    //===> The PHP render read values the JS renderer reads differently: alignment saved with a leading space, and
    // columns written without Equal Columns (the JS renderer writes row-cols-* only with it) <===//
    if (grid.flexbox) {
        Object.keys(grid.flexbox).forEach(key => { if (key.startsWith('align') && typeof grid.flexbox[key] === 'string') grid.flexbox[key] = grid.flexbox[key].trim(); });
        const hasCols = Object.keys(grid.flexbox).some(key => key.startsWith('cols') && `${grid.flexbox[key]}` !== '');
        if (!grid.flexbox.slider && hasCols && !grid.flexbox.equals) grid.flexbox.equals = 'on';
        //===> A slider without Flexbox had no row; the Grid Row always has one, so its 30px gutter is set to 0 <===//
        if (grid.flexbox.slider && !attributes.isFlexbox && grid.flexbox.gpx === undefined) grid.flexbox.gpx = '0';
    }
    if (attributes.className) grid.className = attributes.className;
    //===> In slider mode the JS renderer skips the alignment, no-wrap and masonry values the PHP render printed as classes: kept as classes <===//
    if (grid.flexbox?.slider) ['align', 'nowrap', 'masonry'].forEach(key => {
        const value = grid.flexbox[key];
        if (typeof value === 'string' && value.trim()) grid.className = `${grid.className || ''} ${value.trim()}`.trim();
    });
    if (attributes.id) grid.id = attributes.id;
    return grid;
};

//===> The Data Settings the Query Keeps <===//
export const queryAttributes = (attributes = {}) => {
    const kept = {query: attributes.query || {}, template_part: attributes.template_part ?? '_placeholder'};
    if (attributes.metadata && Object.keys(attributes.metadata).length) kept.metadata = attributes.metadata;
    if (attributes.part_options && Object.keys(attributes.part_options).length) kept.part_options = attributes.part_options;
    return kept;
};
