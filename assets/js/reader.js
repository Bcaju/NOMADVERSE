function validReading(value) {
    const validPage = ({key,page}) => Object.hasOwn(books,key) && Number.isInteger(page) &&
        page >= 0 && page < books[key].length - 1;
    return value && Array.isArray(value.marks) && value.marks.length <= 200 &&
        value.marks.every(validPage) && (value.last === null || validPage(value.last));
}

function readingState() {
    try {
        const state = JSON.parse(read('reading'));
        if (validReading(state)) return state;
    } catch {
        // A corrupt entry should not prevent opening the library.
    }
    return {marks:[], last:null};
}

function readBook(key, page = 0) {
    const [title, ...pages] = books[key];
    openActivity(t(...title), () => {
        function show() {
            const state = readingState();
            state.last = {key,page};
            save('reading', JSON.stringify(state));
            const text = document.createElement('p');
            text.className = 'page';
            text.tabIndex = -1;
            text.textContent = t(...pages[page]);
            activity.replaceChildren(text);
            feedback.textContent = (page + 1) + ' / ' + pages.length;
            const isHere = entry => entry.key === key && entry.page === page;
            const bookmark = addButton(t('Хуудас тэмдэглэх','Bookmark page'), () => {
                const latest = readingState();
                if (latest.marks.some(isHere)) latest.marks = latest.marks.filter(m => !isHere(m));
                else latest.marks.push({key,page});
                save('reading', JSON.stringify(latest));
                bookmark.setAttribute('aria-pressed', latest.marks.some(isHere));
            });
            bookmark.className = 'bookmark';
            bookmark.setAttribute('aria-pressed', state.marks.some(isHere));
            if (page) addButton(t('Өмнөх', 'Previous'), () => {
                page--;
                show();
            });
            if (page < pages.length - 1) {
                addButton(t('Дараах', 'Next'), () => {
                    page++;
                    show();
                });
            } else {
                addButton(t('Уншиж дууслаа', 'Finish reading'), event => {
                    event.currentTarget.disabled = true;
                    const latest = readingState();
                    if (latest.last?.key === key) latest.last = null;
                    save('reading', JSON.stringify(latest));
                    award(key);
                });
            }
            text.focus();
            dialog.scrollTop = 0;
        }
        show();
    }, false);
}

function openLibrary() {
    openActivity(t('Номын сан', 'Library'), () => {
        const {last,marks} = readingState();
        function link(prefix, {key,page}) {
            addButton(prefix + ' · ' + t(...books[key][0]) + ' · ' + (page+1), () => readBook(key,page));
        }
        if (last) link(t('Үргэлжлүүлэх','Continue'), last);
        for (const mark of marks) link('★', mark);
        const featured = ['library','poetry','culture'];
        for (const key of new Set([...featured, ...Object.keys(books)])) {
            addButton(t(...books[key][0]), () => readBook(key));
        }
        activity.firstChild.focus();
    }, false);
}
get('#library .start').onclick = openLibrary;
get('#poetry .start').onclick = () => readBook('poetry');
