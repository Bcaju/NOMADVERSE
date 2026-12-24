const worldLinks = [
    ['migration','🚚','Нүүдэл','Migration',openMigration],
    ['camp','⛺','Хот айл','Camp',openCamp],
    ['passport','🗺️','Аялал','Travel',openPassport],
    ['friend','🐾','Миний анд','My pet',openPet],
    ['bag','🎒','Эд зүйлс','Inventory',openInventory],
    ['wheel','☸','Азын хүрд','Wheel',openWheel],
    ['challenge','📆','30 өдрийн аян','30-day journey',openChallenge],
    ['designer','🎨','Миний дүр','Character',designCharacter],
    ['badges','🏅','Амжилт','Badges',openBadges]
];

const shortcuts = get('#shortcuts');
for (const [key,icon,,,open] of worldLinks) {
    const button = addButton('',open,shortcuts);
    button.id = key;
    const art = document.createElement('span');
    art.setAttribute('aria-hidden','true');
    art.textContent = icon;
    button.append(art,document.createElement('strong'),document.createElement('small'));
}
function refreshWorld() {
    const w = world();
    const date = new Date();
    const season = seasons[seasonAt(date)];
    get('#land').innerHTML = vista(w,date);
    get('#season').textContent = t(...season) + '  /  ' + rankTitle(w);
    const friend = w.pets[w.pet];
    const info = [
        migrationState().step + '/5',
        w.stock.reduce((a,b) => a+b,0) + t(' мал',' animals'),
        w.stamps.length + '/21',
        friend.name || t(...companions[w.pet].slice(1)),
        w.decor.length + '/4',
        w.spinDay >= today() ? '✓' : t('Үнэгүй','Free'),
        w.challenge + '/30',
        w.styled ? '✓' : t('Бүтээх','Create'),
        badges(w).filter(b => b[0]).length + '/50'
    ];
    worldLinks.forEach(([key,,mn,en],i) => {
        const button = get('#' + key);
        button.querySelector('strong').textContent = t(mn,en);
        button.querySelector('small').textContent = info[i];
    });
}

get('#quick-play').onclick = () => get('#games .start').click();
get('#quick-map').onclick = () => openAtlas();
get('#world').hidden = false;
document.body.classList.add('world-ready');
language.addEventListener('click',refreshWorld);
window.addEventListener('storage',refreshWorld);
window.addEventListener('focus',refreshWorld);
setInterval(refreshWorld,60000);
refreshWorld();
