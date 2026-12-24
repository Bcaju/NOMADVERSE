const furnishings = [
    ['▧','Хээтэй ширдэг','Woven rug'], ['◇','Улаан бүслүүр','Red ger bands'],
    ['🏮','Дэнлүү','Lantern'], ['⚑','Хөх дарцаг','Blue pennant']
];
const goods = [...animals,...furnishings];
const world = () => getLedger().world;

function changeWorld(change) {
    const data = getLedger();
    const result = change(data.world, data);
    writeLedger(data);
    refreshWorld();
    return result;
}

function goodsName(i) {
    const [icon,mn,en] = goods[i];
    return icon + ' ' + t(mn,en);
}

function scenePreview(w) {
    const panel = document.createElement('div');
    panel.className = 'preview';
    panel.innerHTML = vista(w);
    activity.append(panel);
    return panel;
}

function openCamp() {
    openActivity(t('Миний хот айл', 'My camp'), () => {
        const w = world();
        const panel = scenePreview(w);
        const row = document.createElement('div');
        row.className = 'camp-actions';
        activity.append(row);
        const now = new Date();
        let season = seasonAt(now);
        let night = now.getHours()<6 || now.getHours()>=19;
        function repaint() {
            panel.innerHTML = vista(world(),now,season,night);
            seasonButton.textContent = t(...seasons[season]);
            timeButton.textContent = night ? t('☾ Шөнө','☾ Night') : t('☀ Өдөр','☀ Day');
        }
        const seasonButton = addButton('', () => {
            season = (season+1)%4;
            repaint();
        },row);
        const timeButton = addButton('', () => {
            night = !night;
            repaint();
        },row);
        repaint();
        activityText(t('Улирал, цагийг энд сольж үзээрэй. Нүүр хуудас орон нутгийн цагаар өөрчлөгдөнө.',
            'Preview the seasons and daylight. Home follows local time.'));
        activityText(w.stock.map((n,i) => goodsName(i) + ' × ' + n).join('   '),'herd-list');
        const feed = addButton(t('Малаа тэжээх','Feed herd') + ' · ' + w.fed%3 + '/3', () => {
            const grew = changeWorld(state => Expedition.feedHerd(state,today()) && state.fed%3 === 0);
            openCamp();
            feedback.textContent = grew ? t('Мал сүрэг өслөө!', 'Your herd grew!') : t('Мал цадлаа. Маргааш дахин тэжээгээрэй.', 'Fed! Come back tomorrow.');
        });
        feed.id = 'feed-herd';
        feed.disabled = w.foodDay >= today();
        activityText(t('3 өдөр тэжээх бүрд өөрт буй малын төрөл тус бүр нэгээр нэмэгдэнэ.',
            'After three feeding days, each species you own grows by one.'));
        const train = addButton(t('Морь уях','Train horse') + ' · ' + w.trained + '/5 · 2 ◈', () => {
            changeWorld((state,data) => {
                if (!state.stock[1] || state.trained >= 5 || data.coins < 2) return;
                state.trained++;
                data.coins -= 2;
            });
            openCamp();
        });
        train.id = 'train';
        train.disabled = !w.stock[1] || w.trained >= 5 || getLedger().coins < 2;
        addButton(t('Хурдан морь уралдуулах','Enter horse race'), () => play('derby'));
        addButton(t('Мал, гэрийн чимэглэл','Livestock & furnishings'), openInventory);
        addButton(t('Дүрээ бүтээх','Create character'), designCharacter);
    }, false);
}

function openInventory() {
    openActivity(t('Миний эд зүйлс','Inventory'), () => {
        const w = world(), data = getLedger();
        scenePreview(w);
        activityText(t('Үлдэгдэл ','Balance ') + data.coins + ' ◈');
        const inventory = document.createElement('div');
        inventory.className = 'inventory';
        activity.append(inventory);
        goods.forEach((_,i) => {
            const owned = w.decor.includes(i);
            const price = Expedition.prices[i];
            const count = i < 5 ? ' × ' + w.stock[i] : '';
            const action = owned ? (w.shown.includes(i) ? t('Хураах','Put away') : t('Байрлуулах','Place')) :
                t('Авах ','Buy ') + price + ' ◈';
            const button = addButton(goodsName(i) + count + ' · ' + action, () => {
                const top = dialog.scrollTop;
                changeWorld((state,account) => {
                    if (owned && state.decor.includes(i)) {
                        state.shown = state.shown.includes(i) ? state.shown.filter(n => n !== i) : [...state.shown,i];
                    } else Expedition.purchase(account,i);
                });
                openInventory();
                dialog.scrollTop = top;
            },inventory);
            button.disabled = !owned && (price > data.coins || w.stock[i] >= 99);
        });
        const collection = shopItems.filter(([id]) => data.owned.includes(id));
        if (collection.length) activityText(collection.map(([,icon,mn,en]) => icon + ' ' + t(mn,en)).join(' · '));
        addButton(t('Аватар, загварын дэлгүүр', 'Avatar & theme shop'),openShop);
        addButton(t('Хот айл руу буцах','Back to camp'),openCamp);
    },false);
}

function designCharacter() {
    openActivity(t('Миний дүр','My character'), () => {
        const draft = world();
        const panel = scenePreview(draft);
        const figure = document.createElement('div');
        figure.className = 'figure';
        activity.append(figure);
        function preview() {
            panel.innerHTML = vista(draft);
            figure.innerHTML = `<svg viewBox="0 0 80 120" aria-hidden="true">${character(draft.look)}</svg>`;
        }
        preview();
        const buttons = document.createElement('div');
        buttons.className = 'camp-actions';
        activity.append(buttons);
        [t('Царай','Skin tone'),t('Дээл','Deel'),t('Малгай','Hat')].forEach((label,i) => {
            const next = addButton(label, () => {
                draft.look[i] = (draft.look[i]+1)%4;
                next.textContent = label + ' ' + (draft.look[i]+1);
                preview();
            },buttons);
        });
        addButton(t('Дүрээ хадгалах','Save character'), () => {
            changeWorld(state => {
                state.look = [...draft.look];
                state.styled = true;
            });
            dialog.close();
        });
    },false);
}

function openPet() {
    openActivity(t('Миний анд','My companion'), () => {
        const w = world();
        const picker = document.createElement('div');
        picker.className = 'pack';
        activity.append(picker);
        companions.forEach(([icon,mn,en],i) => {
            const key = addButton(icon, () => {
                changeWorld(state => state.pet = i);
                openPet();
            },picker);
            key.setAttribute('aria-label',t(mn,en));
            key.setAttribute('aria-pressed',i===w.pet);
        });
        const [icon,mn,en] = companions[w.pet];
        const pet = w.pets[w.pet];
        const bond = Expedition.bond(pet);
        const stage = bond >= 6 ? t('Нас бие гүйцсэн','Adult') : bond >= 2 ? t('Өсвөр','Young') : t('Зулзага','Baby');
        const face = activityText(icon,'pet-face');
        face.style.fontSize = (58 + Math.min(bond,6)*8) + 'px';
        activityText((pet.name || t(mn,en)) + ' · ' + stage + ' · ♥ ' + bond);
        const input = document.createElement('input');
        input.setAttribute('aria-label',t('Андын нэр','Pet name'));
        input.maxLength = 18;
        input.placeholder = t(mn,en);
        input.value = pet.name;
        activity.append(input);
        function care(action) {
            changeWorld(state => {
                const friend = state.pets[w.pet];
                friend.name = input.value.trim();
                if (action) friend[action]++;
            });
            openPet();
            if (action) {
                get('.pet-face').classList.add('pet-action');
                feedback.textContent = action === 'games' ? t('⚽ Хамт тоглолоо!', '⚽ Played together!') :
                    t('🍎 Амттай байлаа!', '🍎 Delicious!');
            }
            playTone(action === 'games' ? 740 : 550);
        }
        addButton(t('Нэр хадгалах','Save name'),() => care(null));
        const actions = document.createElement('div');
        actions.className = 'camp-actions';
        activity.append(actions);
        addButton(t('🍎 Хооллох','🍎 Feed') + ' · ' + pet.meals, () => care('meals'),actions);
        addButton(t('⚽ Тоглох','⚽ Play') + ' · ' + pet.games, () => care('games'),actions);
        activityText(t('Нэг хоол, нэг тоглолт бүрд ♥ нэмэгдэнэ. 2 ба 6 зүрхэнд томорно.',
            'Each meal and play pair earns a heart. Grow at two and six hearts.'));
    },false);
}
