//===> Built with WP_EXPERIMENTAL_MODULES=true (see blocks:build): [scripts, script modules] <===//
const defaultConfigs = require("@wordpress/scripts/config/webpack.config");
const [defaultConfig, defaultModuleConfig] = Array.isArray(defaultConfigs) ? defaultConfigs : [defaultConfigs, null];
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

const scriptConfig = {
    ...defaultConfig,
    mode: "production",
    entry: blockEntries,
    plugins,
    output: {
        path: path.join(__dirname, './assets/js/'),
        filename: 'blocks/[name]/index.js'
    }
};

//===> Interactivity API view modules: src/blocks/<name>/view.js → assets/js/blocks/<name>/view.js (viewScriptModule) <===//
const moduleEntries = {};
glob.sync('./src/blocks/*/view.js').forEach(file => { moduleEntries[path.basename(path.dirname(file)) + '/view'] = './' + file; });

module.exports = defaultModuleConfig && Object.keys(moduleEntries).length ? [scriptConfig, {
    ...defaultModuleConfig,
    mode: "production",
    entry: moduleEntries,
    plugins: defaultModuleConfig.plugins.filter(plugin => plugin.constructor.name !== 'CopyPlugin'),
    output: {...defaultModuleConfig.output, path: path.join(__dirname, './assets/js/blocks/'), filename: '[name].js'},
}] : scriptConfig;
