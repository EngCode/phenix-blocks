/*
 * Icon font -> icon list mapping for the icon picker (no JSX, so it can be tested in Node).
 */

//===> Font Awesome version key ("fa6" | "fa7") from the icon font option; Font Awesome 5 (removed in 1.8.5) uses fa6 <===//
export const faVersion = (iconFont) => {
    let version = String(iconFont || "").replace("fontawesome-", "fa").replace("-free", "").replace("-pro", "");
    if (version === "fa5") return "fa6";
    return /^fa[67]$/.test(version) ? version : "fa7";
};

//===> Which family an icon font option belongs to <===//
export const iconFamily = (iconFont) => {
    if (!iconFont || iconFont === "none") return "none";
    return String(iconFont).startsWith("ui-icons") ? "ui-icons" : "fontawesome";
};

//===> JSON file for an icon font + weight (fab / far / fas, or a UI Icons style) <===//
export const iconsFile = (iconFont, type) => {
    const family = iconFamily(iconFont);
    if (family === "ui-icons") return "ui-icons.json";
    if (family !== "fontawesome") return null;

    const version = faVersion(iconFont);
    if (type === "fab") return `${version}-brands.json`;
    if (type === "far") return `${version}-regular.json`;
    return `${version}-solid.json`;
};

//===> Default weight/style when the current value has none <===//
export const defaultIconType = (iconFont) => {
    //===> Legacy "ui-icons" loads the straight style on the front end (inc/pds-assets.php) <===//
    if (iconFont === "ui-icons-straight" || iconFont === "ui-icons") return "fi-straight fi-regular";
    if (iconFamily(iconFont) === "ui-icons") return "fi-rounded fi-regular";
    return "fas";
};
