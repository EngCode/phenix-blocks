/**
 * Google Fonts family list (PB-201).
 * Writes assets/json/google-fonts.json, the family names shown in Design System → Fonts when Google Fonts is on.
 * The source is the public metadata of fonts.google.com, which needs no API key.
 *   npm run fonts:google
 */
import { writeFileSync } from 'node:fs';

const response = await fetch('https://fonts.google.com/metadata/fonts');
if (!response.ok) { console.error(`fonts.google.com answered ${response.status}`); process.exit(1); }

//===> The Response may start with an anti-JSON-hijacking prefix <===//
const text = (await response.text()).replace(/^\)\]\}'\s*/, '');
const families = JSON.parse(text).familyMetadataList.map(font => font.family).sort((a, b) => a.localeCompare(b));
if (families.length < 1000) { console.error(`Only ${families.length} families: the source changed, the file was not written.`); process.exit(1); }

writeFileSync('assets/json/google-fonts.json', JSON.stringify(families) + '\n');
console.log(`assets/json/google-fonts.json: ${families.length} families`);
