// All balances, records and rewards belong to this browser profile.
const shopItems = [
    ['fox','🦊','Үнэг','Fox',10],
    ['owl','🦉','Шар шувуу','Owl',15],
    ['snow','🐆','Ирвэс','Snow leopard',20],
    ['sunset','🌅','Говийн үдэш','Gobi sunset',25],
    ['lake','🌊','Хөх нуур','Blue lake',25]
];
const dayOfWeek = day => (day + 3) % 7;
const monday = day => day - dayOfWeek(day);
const ids = [...Object.keys(games), ...Object.keys(books), 'script', 'quiz'];
const statsButton = get('#stats');
const coinButton = get('#coins');
const gift = get('#gift');
let tracking = null;
let started = null;

function getLedger() {
    const empty = {world: Expedition.initial(), coins: 0, gift: -1, owned: [], week: -1, tasks: [], history: [], results: []};
    try {
        const data = JSON.parse(read('ledger'));
        if (!validLedger(data)) return empty;
        if (!data.world) {
            data.world = Expedition.initial();
            data.world.wins = [...new Set(data.results.map(r => r.key).filter(key => Expedition.gameIds.includes(key)))];
        }
        return data;
    } catch {
        return empty;
    }
}

function validLedger(data) {
    const list = (a, max) => Array.isArray(a) && a.length <= max;
    const integer = n => Number.isSafeInteger(n) && n >= 0 && n < 1e10;
    const date = d => Number.isInteger(d) && d >= -1 && d < 100000;
    return data && (data.world === undefined || Expedition.valid(data.world)) && integer(data.coins) && date(data.gift) && date(data.week) &&
        list(data.owned, shopItems.length) && data.owned.every(key => shopItems.some(item => item[0] === key)) &&
        list(data.tasks, ids.length) && data.tasks.every(key => ids.includes(key)) &&
        new Set(data.tasks).size === data.tasks.length &&
        list(data.history, 7) && data.history.every(item => item && date(item.day) && integer(item.ms) && integer(item.wins)) &&
        list(data.results, 5 * ids.length) && data.results.every(item => item && ids.includes(item.key) &&
            date(item.day) && integer(item.score) && typeof item.name === 'string' && item.name.length <= 18);
}

function unlockItems() {
    const ledger = getLedger();
    for (const [id, icon] of shopItems) {
        if (!ledger.owned.includes(id)) continue;
        if (['sunset','lake'].includes(id)) {
            if (!themes.includes(id)) themes.push(id);
        } else if (!avatars.includes(icon)) avatars.push(icon);
    }
}

function renderRewards() {
    const data = getLedger();
    coinButton.textContent = '◈ ' + data.coins + t(' · Дэлгүүр', ' · Shop');
    gift.disabled = data.gift === today();
    gift.textContent = gift.disabled ? t('✓ Бэлгээ авсан','✓ Gift claimed') : t('Бэлэг +5 ◈','Claim +5 ◈');
    const count = data.week === monday(today()) ? data.tasks.length : 0;
    get('#weekly').textContent = (count >= 5 ? '✓ ' : '') +
        t('Энэ долоо хоногт 5 өөр ажил дуусга', 'Finish 5 different activities this week') +
        ' · ' + Math.min(count,5) + '/5 · +30 ◈';
}

function writeLedger(data) {
    save('ledger', JSON.stringify(data));
    renderRewards();
}

gift.onclick = () => {
    const data = getLedger();
    if (data.gift === today()) return;
    data.gift = today();
    data.coins += 5;
    writeLedger(data);
    playTone(660);
};

function openShop() {
    openActivity(t('Дэлгүүр','Shop'), () => {
        const data = getLedger();
        activityText(t('Үлдэгдэл ', 'Balance ') + data.coins + ' ◈ · Nomad Coin');
        activityText(t('Даалгавар дуусгахад 2 зоос авна. Бодит мөнгө шаардахгүй.',
            'Earn 2 coins per rewarded finish. No real money involved.'));
        for (const [id, icon, mn, en, price] of shopItems) {
            const owned = data.owned.includes(id);
            const button = addButton(icon + ' ' + t(mn,en) + ' · ' +
                (owned ? t('Хэрэглэх','Equip') : price + ' ◈'), () => {
                const current = getLedger();
                if (!current.owned.includes(id)) {
                    if (current.coins < price) return;
                    current.coins -= price;
                    current.owned.push(id);
                    writeLedger(current);
                }
                unlockItems();
                if (themes.includes(id)) {
                    mode = themes.indexOf(id);
                    save('theme', id);
                } else {
                    avatar = icon;
                    save('avatar', icon);
                }
                settings();
                openShop();
                feedback.textContent = '✓ ' + t(mn,en);
            });
            button.disabled = !owned && data.coins < price;
        }
    }, false);
}

function historyDay(data, day) {
    data.history = data.history.filter(entry => entry.day > day - 7);
    let entry = data.history.find(entry => entry.day === day);
    if (!entry) {
        entry = {day, ms:0, wins:0};
        data.history.push(entry);
    }
    return entry;
}

function trackStart(key) {
    tracking = key;
    started = document.hidden ? null : performance.now();
}

function trackStop() {
    if (started !== null) {
        const data = getLedger();
        historyDay(data, today()).ms += Math.round(performance.now() - started);
        writeLedger(data);
    }
    tracking = started = null;
}

document.addEventListener('visibilitychange', () => {
    if (!tracking) return;
    const key = tracking;
    if (document.hidden) trackStop();
    trackStart(key);
});
window.addEventListener('pagehide', trackStop);

function credit(key, score) {
    const data = getLedger();
    const day = today();
    if (data.week !== monday(day)) {
        data.week = monday(day);
        data.tasks = [];
    }
    let coins = 2;
    if (!data.tasks.includes(key)) {
        data.tasks.push(key);
        if (data.tasks.length === 5) coins += 30;
    }
    data.coins += coins;
    historyDay(data, day).wins++;
    if (!Object.hasOwn(books, key)) {
        const scores = data.results.filter(r => r.key === key);
        scores.unshift({key, day, score, name: nickname});
        data.results = data.results.filter(r => r.key !== key)
            .concat(scores.sort((a,b) => b.score - a.score).slice(0,5));
    }
    const bonus = Expedition.finish(data,key,day);
    writeLedger(data);
    return coins + bonus;
}

function showStats() {
    openActivity(t('Миний 7 хоног', 'Last 7 days'), () => {
        const data = getLedger();
        const week = Array.from({length:7}, (_,i) => {
            const day = today() - 6 + i;
            return data.history.find(h => h.day === day) || {day, ms:0, wins:0};
        });
        const max = Math.max(1, ...week.map(h => h.ms));
        const total = week.reduce((n,h) => n + h.ms, 0);
        const time = ms => Math.floor(ms/60000) + ':' + String(Math.floor(ms/1000)%60).padStart(2,'0');
        activityText(t('Тоглосон хугацаа · ', 'Play time · ') + time(total) +
            t(' мин:сек · ✓ Амжилт', ' min:sec · ✓ Finishes'));
        for (const entry of week) {
            const row = document.createElement('div');
            row.className = 'chart-row';
            const bar = document.createElement('progress');
            bar.max = max;
            bar.value = entry.ms;
            bar.setAttribute('aria-label', time(entry.ms));
            const date = new Date(entry.day * 86400000).toISOString().slice(5,10);
            row.append(date, bar, time(entry.ms) + ' · ✓' + entry.wins);
            activity.append(row);
        }
        activityText(t('Энэ төхөөрөмжийн шилдэг 5', 'Top 5 on this device'));
        const options = document.createElement('select');
        options.setAttribute('aria-label', t('Тоглоом','Game'));
        const list = document.createElement('ol');
        const names = {...games, quiz:['Сорил','Quiz'], script:['Монгол бичиг','Mongolian script']};
        for (const [key, [mn,en]] of Object.entries(names)) options.add(new Option(t(mn,en),key));
        if (data.results.length) options.value = data.results.at(-1).key;
        options.onchange = () => {
            list.replaceChildren();
            const results = data.results.filter(r => r.key === options.value);
            if (!results.length) list.textContent = t('Одоогоор оноо алга.', 'No scores yet.');
            for (const result of results) {
                const line = document.createElement('li');
                const date = new Date(result.day * 86400000).toISOString().slice(0,10);
                line.textContent = (result.name || t('Зочин','Guest')) + ' · ' + result.score +
                    (result.key === 'typing' ? t(' үг/мин',' WPM') : '') + ' · ' + date;
                list.append(line);
            }
        };
        activity.append(options, list);
        options.onchange();
        addButton(t('Нөөцлөх / Сэргээх','Backup / restore'), openBackup);
    }, false);
}

coinButton.onclick = openShop;
statsButton.onclick = showStats;
unlockItems();
mode = Math.max(0, themes.indexOf(read('theme')));
settings();
renderRewards();
language.addEventListener('click', renderRewards);
window.addEventListener('storage', renderRewards);
window.addEventListener('focus', renderRewards);
setInterval(renderRewards, 60000);
