const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const path = require('path');
const glob = require('glob');

//===> Folders under src/blocks that are not shipped blocks <===//
const excludedBlocks = ['px-controls'];

//===> Auto-discover all blocks with index.js <===//
const blockEntries = {};
glob.sync('./src/blocks/*/index.js').forEach(file => {
    const name = path.basename(path.dirname(file));
    if (excludedBlocks.includes(name)) return;
    blockEntries[name] = './' + file;
});

//===> Editor Scripts That Are Not Blocks: src/editor/<name>/index.js → assets/js/editor/<name>.js (PB-547) <===//
glob.sync('./src/editor/*/index.js').forEach(file => {
    blockEntries[`editor-${path.basename(path.dirname(file))}`] = './' + file;
});

//===> Keep excluded folders' block.json out of the copied metadata <===//
const plugins = defaultConfig.plugins.map(plugin => {
    if (plugin.constructor.name !== 'CopyPlugin' || !Array.isArray(plugin.patterns)) return plugin;
    plugin.patterns = plugin.patterns.map(pattern => ({
        ...pattern,
        globOptions: {
            ...(pattern.globOptions || {}),
            ignore: [
                ...((pattern.globOptions && pattern.globOptions.ignore) || []),
                ...excludedBlocks.map(name => `**/${name}/**`),
            ],
        },
    }));
    return plugin;
});

module.exports = {
    ...defaultConfig,
    mode: "production",
    entry: blockEntries,
    plugins,
    output: {
        path: path.join(__dirname, './assets/js/'),
        filename: (pathData) => pathData.chunk.name.startsWith('editor-') ? `editor/${pathData.chunk.name.replace('editor-', '')}.js` : 'blocks/[name]/index.js'
    }
};
