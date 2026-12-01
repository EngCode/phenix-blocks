/*
 * ===> Text Element Helpers (shared by edit, save and deprecations)
*/

//===> List Types: content is the list's <li> items as one HTML string <===//
export const LIST_TYPES = ['list', 'list-numbers'];

//===> The Tag Each Type Saves With <===//
export const tagForType = (type, tagName = '') => {
    if (type === 'headline') return /^h[1-6]$/.test(tagName) ? tagName : 'h2';
    if (type === 'span') return 'span';
    if (type === 'list' || type === 'list-custom') return 'ul';
    if (type === 'list-numbers') return 'ol';
    return 'p';
};

//===> The Tag the Block Saves With: a Text Keeps Its tagName (Old Paragraphs Saved as h3 Stay h3), Headlines Fall Back to h2 <===//
export const savedTag = ({type = 'paragraph', tagName = 'p'}) => {
    if (type === 'headline' && !tagName.includes('h')) return 'h2';
    if (type === 'span') return 'span';
    if (type === 'list' || type === 'list-custom') return 'ul';
    if (type === 'list-numbers') return 'ol';
    return tagName || 'p';
};

//===> Split the List Content into the HTML of Each <li> <===//
export const itemsFromContent = (content = '') => {
    if (!content) return [];
    const list = document.createElement('ul');
    list.innerHTML = content;
    const items = Array.from(list.children).filter(item => item.tagName === 'LI').map(item => item.innerHTML);
    //===> Text Without <li> (for Example a Paragraph Turned into a List) Becomes One Item <===//
    return items.length ? items : [content];
};

//===> Join Items Back into <li> Markup <===//
export const contentFromItems = (items = []) => items.map(item => `<li>${item}</li>`).join('');

//===> Text of a List as One Line per Item (Joined with <br>) <===//
export const textFromItems = (items = []) => items.filter(item => item !== '').join('<br>');
