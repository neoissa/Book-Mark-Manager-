import { Bookmark, Folder } from '../store';

export const parseBookmarksHTML = (html: string): { bookmarks: Bookmark[]; folders: Folder[] } => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const bookmarks: Bookmark[] = [];
    const folders: Folder[] = [];

    const traverse = (element: Element, parentId: string | null = null) => {
        const dls = element.querySelectorAll(':scope > dl');

        dls.forEach(dl => {
            const dts = dl.querySelectorAll(':scope > dt');

            dts.forEach(dt => {
                const h3 = dt.querySelector(':scope > h3');
                const a = dt.querySelector(':scope > a');

                if (h3) {
                    // It's a folder
                    const folderId = crypto.randomUUID();
                    folders.push({
                        id: folderId,
                        name: h3.textContent || 'Untitled Folder',
                        parentId: parentId
                    });

                    // Traverse children of this folder
                    traverse(dt, folderId);
                } else if (a) {
                    // It's a bookmark
                    const url = a.getAttribute('href');
                    if (url && url.startsWith('http')) {
                        bookmarks.push({
                            id: crypto.randomUUID(),
                            title: a.textContent || 'Untitled',
                            url: url,
                            description: '',
                            tags: [],
                            folder: parentId,
                            favorite: false,
                            createdAt: Date.now(),
                            updatedAt: Date.now()
                        });
                    }
                }
            });
        });
    };

    // Chrome exports usually start with a DL after the first H1
    const mainDl = doc.querySelector('dl');
    if (mainDl) {
        // We traverse from the parent of the first DL to catch top-level items
        const parent = mainDl.parentElement;
        if (parent) {
            traverse(parent);
        }
    }

    return { bookmarks, folders };
};
