/**======> Reference By Comment <======
 * ===> 01 - Current Path in the Sidebar Tree
*/
import { useData } from 'vitepress';
import { computed } from 'vue';

export type Item = { text?: string; link?: string; items?: Item[] };

/*====> Current Path: from the Section Down to This Page, Read from the Sidebar Tree <====*/
export const useTrail = () => {
    const { theme, page } = useData();
    const link = computed(() => `/${page.value.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`);

    const find = (items: Item[], path: Item[]): Item[] | undefined => {
        for (const item of items) {
            if (item.link === link.value) return [...path, item];
            const found = item.items && find(item.items, [...path, item]);
            if (found) return found;
        }
    };

    const trail = computed<Item[]>(() => {
        const folder = Object.keys(theme.value.sidebar).find(name => link.value.startsWith(name));
        if (!folder) return [];
        const [section] = theme.value.sidebar[folder] as Item[];
        const found = find(section.items || [], []) || [];
        return [{ text: section.text, link: folder }, ...found.filter(item => item.link !== folder)];
    });

    return { link, trail };
};
