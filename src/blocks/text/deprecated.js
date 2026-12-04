/*
 * ===> Text Element Deprecations
 * Both read "content" back from the saved markup, so blocks whose content attribute was damaged
 * (for example "u003c" instead of "<" after an import that dropped backslashes) are repaired from
 * the HTML visitors already see. Migration keeps type and tagName, except for the oldest headlines saved as <p>.
*/

//===> Modules <===//
import metadata from './block.json';
import {makeSave} from './save';
import {savedTag} from './utils';
import {LEGACY_RENDERERS, withRepair} from '../pds-deprecations';
import {text as releasedSaves} from '../legacy-saves';

//===> Attributes, with the Content Taken from the Saved Markup <===//
const attributes = {
    ...metadata.attributes,
    content: {type: 'string', source: 'html', selector: 'h1,h2,h3,h4,h5,h6,p,span,ul,ol', default: ''},
};

//===> Repair Only: Keep Type and Tag (the Current Save Makes the Same Markup); a Custom List Has No Own Content <===//
const migrate = (attrs, innerBlocks) => [attrs.type === 'list-custom' ? {...attrs, content: ''} : attrs, innerBlocks];

//===> Older Save: a Headline Without an h1-h6 tagName Was Saved as <p>: It Becomes a Paragraph so the Tag Stays <p> <===//
const migrateTagName = (attrs, innerBlocks) => {
    const isHeadlineAsP = attrs.type === 'headline' && !(attrs.tagName || 'p').includes('h');
    return migrate(isHeadlineAsP ? {...attrs, type: 'paragraph', tagName: 'p'} : attrs, innerBlocks);
};

const supports = metadata.supports;

export default [
    //===> Today's Save, for Settings an Import Damaged (the repair runs on every entry, see ../pds-deprecations.js) <===//
    {
        attributes, supports, migrate,
        save: makeSave(savedTag),
    },
    //===> Until 2.0.0-alpha.2: lists used RichText multiline (same markup; this entry repairs damaged content) <===//
    {
        attributes, supports, migrate,
        save: makeSave(savedTag, true),
    },
    //===> Older: every text type saved with its tagName (a headline with the default "p" saved as <p>) <===//
    {
        attributes, supports, migrate: migrateTagName,
        save: makeSave(a => a.tagName || 'p', true),
    },
    //===> 1.3.0 Renderer (PB-269): Both Saves Above with the Classes of 1.3.0; a span Type Kept Its tagName <===//
    ...LEGACY_RENDERERS.flatMap(renderer => [
        {
            attributes, supports, migrate,
            save: makeSave(a => a.type === 'headline' && !(a.tagName || 'p').includes('h') ? 'h2' : (a.tagName || 'p'), true, renderer),
        },
        {
            attributes, supports, migrate: migrateTagName,
            save: makeSave(a => a.tagName || 'p', true, renderer),
        },
    ]),
    //===> Every Tagged Release 1.0.0 to 1.3.0 as Released (../legacy-saves.js), Newest First: 1.2.0 and 1.3.0 Saved Headlines
    // Without an h1-h6 tagName as <h2> (keep the type); Older Releases Saved Them with Their tagName (they become paragraphs) <===//
    ...releasedSaves.map((save, index) => ({attributes, supports, migrate: index < 2 ? migrate : migrateTagName, save})),
].map(withRepair);
