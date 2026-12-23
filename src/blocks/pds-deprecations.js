/*
 * ===> Shared Block Deprecations (PB-269)
 * Content saved by an older version keeps opening without "unexpected or invalid content".
 * The static blocks build their classes with PhenixBlocks.OptionsRenderer, so their older markup
 * comes from an older renderer (pds-legacy-renderers.js), not from a copy of the old save().
 * Each block's save() takes a second argument, the legacy variant, and passes `legacy.renderer`
 * to OptionsRenderer; variants with other flags (media: noAlt) are listed by the block.
 * Saves are the same from 1.5.6 to 2.0.0-alpha.2. For older content each block gets:
 *   - releaseDeprecations(): its save() of every tagged release 1.0.0 to 1.3.0 with that release's renderer
 *     (legacy-saves.js and pds-legacy-renderers.js, both built by scripts/legacy/build-legacy-saves.mjs);
 *   - legacyDeprecations(): today's save() with an older renderer, for untagged releases between 1.3.0 and 1.5.6.
*/

//===> Released Renderers Whose Output Differs from Today's, Newest First <===//
export const LEGACY_RENDERERS = ['1.3.0'];

//===> Repair Settings an Import Damaged (before PB-211, 1.5.11): JSON escapes Lost Their Backslash, so "--wp--…"
// Was Stored as "u002du002dwp…". A No-op on Clean Attributes, So Every Deprecation Runs It on save() and migrate() <===//
const ESCAPES = {'2d': '-', '3c': '<', '3e': '>', '26': '&', '22': '"', '27': "'"};
const DAMAGE = /u00(2d|3c|3e|26|22|27)/gi, HAS_DAMAGE = /u00(2d|3c|3e|26|22|27)/i;
export const repairAttributes = (attributes) => JSON.parse(JSON.stringify(attributes || {}), (key, value) =>
    typeof value === 'string' && HAS_DAMAGE.test(value) ? value.replace(DAMAGE, (match, code) => ESCAPES[code.toLowerCase()]) : value);

export const withRepair = (deprecation) => ({
    ...deprecation,
    save: (props) => deprecation.save({...props, attributes: repairAttributes(props.attributes)}),
    migrate: (attributes, innerBlocks) => deprecation.migrate ? deprecation.migrate(repairAttributes(attributes), innerBlocks) : repairAttributes(attributes),
});

//===> Default Images: blocks without an image used to save a remote placeholder address (up to 1.9.0). An older save() gets the
// address its markup holds as the savedSrc prop, read from the markup itself, and the block opens without one <===//
export const withSavedSource = (deprecation, source) => source ? ({
    ...deprecation,
    attributes: {...deprecation.attributes, savedSrc: {type: 'string', source: 'attribute', ...source}},
    save: ({attributes: {savedSrc, ...attributes}, ...props}) => deprecation.save({...props, attributes, savedSrc}),
    migrate: ({savedSrc, ...attributes}, innerBlocks) => deprecation.migrate(attributes, innerBlocks),
}) : deprecation;

//===> Released Saves (legacy-saves.js, built from the release tags): Each One as Released, with Its Release's Renderer <===//
export const releaseDeprecations = (metadata, saves, source) => saves.map(save => withSavedSource(withRepair({
    attributes: metadata.attributes,
    supports: metadata.supports,
    save,
}), source));

//===> One Deprecation per Variant: Same Attributes and Supports, the Older Markup; Attributes Need No Migration but the Repair.
// The First Entry Is Today's save() with Repaired Attributes <===//
export const legacyDeprecations = (metadata, save, variants = LEGACY_RENDERERS.map(renderer => ({renderer})), source) => [{}, ...variants].map(variant => withSavedSource(withRepair({
    attributes: metadata.attributes,
    supports: metadata.supports,
    save: (props) => save(props, variant),
}), source));
