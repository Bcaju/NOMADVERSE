const get = selector => document.querySelector(selector);
const cards = document.querySelectorAll('.feature-card');
const filters = document.querySelectorAll('[data-filter]');
const search = get('#search');
const saved = get('#saved');
const language = get('#language');
let category = 'all';
let favoritesOnly = false;

// Keep controls usable even when browser storage is unavailable.
const fallback = new Map();
function read(key) {
    if (fallback.has(key)) return fallback.get(key);
    try {
        return localStorage.getItem('nomadverse.' + key);
    } catch {
        return null;
    }
}

function save(key, value) {
    try {
        localStorage.setItem('nomadverse.' + key, value);
        fallback.delete(key);
    } catch {
        fallback.set(key, String(value));
    }
}

let english = read('language') === 'en';
const t = (mn, en) => english ? en : mn;
const favorites = new Set((read('favorites') || '').split(',').filter(Boolean));

function renderCards() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of cards) {
        const { mn, en } = card.querySelector('h3').dataset;
        const matches = [mn, en].some(name => name.toLowerCase().includes(query));
        card.hidden = !matches || (category !== 'all' && category !== card.dataset.category)
            || (favoritesOnly && !favorites.has(card.id));
        if (!card.hidden) count++;
    }
    for (const button of filters) {
        button.setAttribute('aria-pressed', button.dataset.filter === category);
    }
    saved.setAttribute('aria-pressed', favoritesOnly);
    get('#explore-status').textContent = count ? '' :
        t('Тохирох карт алга. Хайлт эсвэл шүүлтүүрээ өөрчилнө үү.', 'No matches. Try changing your search or filters.');
}

function renderLanguage() {
    document.documentElement.lang = t('mn', 'en');
    language.textContent = t('English', 'Монгол');
    language.lang = t('en', 'mn');
    get('.explore-filters').setAttribute('aria-label', t('Ангилал', 'Category'));
    for (const element of document.querySelectorAll('[data-en]')) {
        element.dataset.mn ??= element.textContent;
        element.textContent = t(element.dataset.mn, element.dataset.en);
    }
    for (const card of cards) {
        const name = card.querySelector('h3').textContent;
        card.querySelector('.favorite').setAttribute('aria-label', t('Дуртай', 'Favorite') + ' — ' + name);
        const action = card.querySelector('.start');
        action?.setAttribute('aria-label', action.textContent + ' — ' + name);
    }
    renderCards();
}

for (const card of cards) {
    const heart = document.createElement('button');
    heart.className = 'favorite';
    heart.textContent = '♥';
    heart.setAttribute('aria-pressed', favorites.has(card.id));
    heart.onclick = () => {
        if (!favorites.delete(card.id)) favorites.add(card.id);
        save('favorites', [...favorites].join(','));
        heart.setAttribute('aria-pressed', favorites.has(card.id));
        renderCards();
        if (card.hidden) saved.focus();
    };
    card.append(heart);
}

language.onclick = () => {
    english = !english;
    save('language', t('mn', 'en'));
    renderLanguage();
};
search.oninput = renderCards;
saved.onclick = () => {
    favoritesOnly = !favoritesOnly;
    renderCards();
};
for (const button of filters) {
    button.onclick = () => {
        category = button.dataset.filter;
        if (category === 'all') {
            search.value = '';
            favoritesOnly = false;
        }
        renderCards();
    };
}
renderLanguage();
for (const control of document.querySelectorAll('#language, #tools, .explore-filters, .start')) {
    control.hidden = false;
}

const dialog = get('dialog');
const activity = get('#activity');
const feedback = get('#feedback');
const restart = get('#restart');
get('#close').onclick = () => dialog.close();

let disposeActivity;

function clearActivity() {
    trackStop();
    disposeActivity?.();
    dialog.classList.remove('games-menu', 'in-game');
    disposeActivity = null;
    activity.replaceChildren();
    feedback.textContent = '';
    get('#reward').textContent = '';
}

dialog.addEventListener('close', () => {
    if (dialog.open) return;
    clearActivity();
    leaveScreen();
});

function openActivity(title, start, canRestart = true, gameKey = null) {
    clearActivity();
    restart.hidden = !canRestart;
    get('#title').textContent = title;
    restart.onclick = () => openActivity(title, start, canRestart, gameKey);
    if (gameKey) {
        dialog.classList.add('in-game');
        trackStart(gameKey);
    }
    if (!dialog.open) dialog.showModal();
    disposeActivity = start();
    dialog.scrollTop = 0;
}

function startGame() {
    const secret = 1 + Math.floor(Math.random() * 100);
    let left = 7;
    feedback.textContent = t('Үлдсэн оролдлого ', 'Guesses left ') + left;
    activity.innerHTML = `
        <form>
            <label for="guess">${t('1–100 хүртэлх бүхэл тоо оруулна уу.', 'Enter a whole number from 1 to 100.')}</label>
            <input id="guess" required type="number" min="1" max="100" step="1">
            <button>${t('Таах', 'Guess')}</button>
        </form>`;
    const input = get('#guess');
    input.focus();
    input.form.onsubmit = event => {
        event.preventDefault();
        if (!left) return;
        const guess = input.valueAsNumber;
        left--;
        if (guess === secret || !left) {
            if (guess === secret) award('number', 10, left + 1);
            else trackStop();
            left = 0;
            feedback.textContent = (guess === secret ? t('Зөв таалаа! ', 'Correct! ') :
                t('Оролдлого дууслаа. Нууц тоо ', 'Out of guesses. The number was ')) + secret;
            input.disabled = true;
            input.form.querySelector('button').disabled = true;
            restart.focus();
            return;
        }
        const hint = guess < secret ? t('Илүү их', 'Higher') : t('Илүү бага', 'Lower');
        feedback.textContent = guess + ' · ' + hint + ' · ' + t('Үлдсэн оролдлого ', 'Guesses left ') + left;
        input.value = '';
        input.focus();
    };
}

function startQuiz(custom, quizKey = 'quiz') {
    if (!tracking) trackStart(quizKey);
    const questions = custom || [
        [t('Монгол Улсын нийслэл аль вэ?', 'What is the capital of Mongolia?'),
            t('Дархан', 'Darkhan'), t('Улаанбаатар', 'Ulaanbaatar'), t('Эрдэнэт', 'Erdenet'), 1],
        [t('Гурвалжин хэдэн талтай вэ?', 'How many sides does a triangle have?'), '3', '4', '5', 0],
        [t('Аль нь улаан гараг вэ?', 'Which is the red planet?'),
            t('Дэлхий', 'Earth'), t('Сугар', 'Venus'), t('Ангараг', 'Mars'), 2],
        [t('Нэг цаг хэдэн минут вэ?', 'How many minutes are in an hour?'), '30', '60', '90', 1],
        [t('Усны химийн томьёо аль вэ?', 'Which is the formula for water?'), 'H₂O', 'O₂', 'CO₂', 0]
    ];
    let score = 0;
    let index = 0;

    function ask() {
        const [prompt, a, b, c, correct] = questions[index];
        const choices = [a, b, c];
        const heading = document.createElement('h3');
        heading.tabIndex = -1;
        heading.textContent = `${index + 1}/${questions.length} · ${prompt}`;
        if (quizKey === 'flags') {
            heading.textContent = (index + 1) + '/' + questions.length;
            const flag = document.createElement('span');
            flag.className = 'flag';
            flag.style.background = prompt;
            flag.setAttribute('role', 'img');
            flag.setAttribute('aria-label', t('Улсын далбаа', 'National flag'));
            heading.append(flag);
        } else if (quizKey === 'script') {
            heading.textContent = (index + 1) + '/' + questions.length;
            const glyph = document.createElement('span');
            glyph.lang = 'mn-Mong';
            glyph.textContent = prompt;
            heading.append(glyph);
        }
        activity.replaceChildren(heading);
        heading.focus();
        feedback.textContent = '';
        choices.forEach((choice, i) => {
            const button = document.createElement('button');
            button.textContent = choice;
            activity.append(button);
            button.onclick = () => {
                for (const answer of activity.querySelectorAll('button')) answer.disabled = true;
                activity.querySelectorAll('button')[correct].classList.add('correct');
                if (i === correct) score++;
                const result = i === correct ? t('Зөв!', 'Correct!') :
                    t('Зөв хариулт — ', 'Correct answer — ') + choices[correct];
                feedback.textContent = result + t(' · Оноо ', ' · Score ') + score + '/' + questions.length;
                index++;
                if (index === questions.length) {
                    if (score) award(quizKey, score * 2, score);
                    else trackStop();
                    restart.focus();
                    return;
                }
                const next = document.createElement('button');
                next.textContent = t('Дараах асуулт', 'Next question');
                next.onclick = ask;
                activity.append(next);
                next.focus();
            };
        });
    }
    ask();
}
