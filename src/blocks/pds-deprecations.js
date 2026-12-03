/*
 * ===> Shared Block Deprecations (PB-269)
 * Content saved by an older version keeps opening without "unexpected or invalid content".
 * The static blocks build their classes with PhenixBlocks.OptionsRenderer, so their older markup
 * comes from an older renderer (pds-legacy-renderers.js), not from a copy of the old save().
 * Each block's save() takes a second argument, the legacy variant, and passes `legacy.renderer`
 * to OptionsRenderer; variants with other flags (media: noAlt) are listed by the block.
 * Saves are the same from 1.5.6 to 2.0.0-alpha.2; the markup of 1.3.0 differs.
*/

//===> Released Renderers Whose Output Differs from Today's, Newest First <===//
export const LEGACY_RENDERERS = ['1.3'];

//===> One Deprecation per Variant: Same Attributes and Supports, the Older Markup; Attributes Need No Migration <===//
export const legacyDeprecations = (metadata, save, variants = LEGACY_RENDERERS.map(renderer => ({renderer}))) => variants.map(variant => ({
    attributes: metadata.attributes,
    supports: metadata.supports,
    save: (props) => save(props, variant),
}));
