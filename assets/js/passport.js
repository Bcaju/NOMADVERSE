function rankTitle(w) {
    if (w.stamps.length === 21) return t('Их нүүдэлчин','Grand Nomad');
    if (xp >= 1000) return t('Талын домог','Steppe legend');
    if (xp >= 500) return t('Манлайлагч','Trailblazer');
    if (xp >= 200) return t('Замч','Pathfinder');
    if (xp >= 50) return t('Аялагч','Explorer');
    return t('Шинэ нүүдэлчин','New nomad');
}

function openPassport() {
    openActivity(t('Аяллын паспорт','Travel passport'), () => {
        const w = world();
        activityText(rankTitle(w) + ' · ' + w.stamps.length + '/21');
        activityText(t('Аймгаа сонгон үзмэртэй нь танилцаад асуултад хариулаарай. Бүх тамгаа цуглуулж «Их нүүдэлчин» цол хүртэнэ.',
            'Choose a province, learn about a sight and answer its question. Collect every stamp to become a Grand Nomad.'));
        const page = document.createElement('div');
        page.className = 'stamps';
        activity.append(page);
        provinces.forEach(([mn,en], i) => {
            const stamped = w.stamps.includes(i);
            const button = addButton((stamped ? '✓ ' : '') + t(mn,en), () => openAtlas(i),page);
            button.classList.toggle('stamped',stamped);
        });
        addButton(t('Газрын зураг','View map'), () => openAtlas());
    },false);
}

function provinceTask(i) {
    const [mn,en,city,enCity] = provinces[i];
    openActivity(t(mn,en), () => {
        const askCity = i % 2 === 0;
        activityText(askCity ? t('Энэ аймгийн төв аль вэ?', 'Which is the provincial centre?') :
            t('Энд ямар үзмэр байдаг вэ?', 'Which sight is in this province?'));
        const options = shuffle([provinces[i], ...shuffle(provinces.filter((_,j) => j !== i)).slice(0,2)]);
        const answers = document.createElement('div');
        activity.append(answers);
        for (const entry of options) {
            const label = askCity ? t(entry[2],entry[3]) : t(...sights[entry[0]]).split(' · ')[0];
            const choice = addButton(label, () => {
                choice.disabled = true;
                if (entry !== provinces[i]) {
                    feedback.textContent = t('Өөр хариулт сонгоорой.', 'Try another answer.');
                    return;
                }
                for (const button of answers.children) button.disabled = true;
                choice.classList.add('correct');
                const earned = changeWorld((_,data) => Expedition.stamp(data,i));
                feedback.textContent = '✓ ' + t(city,enCity) + ' · ' + t(...sights[mn]);
                if (earned) {
                    get('#reward').textContent = '+3 ◈ · ' + world().stamps.length + '/21 · ' + rankTitle(world());
                    playTone(785);
                }
                const next = provinces.findIndex((_,j) => !world().stamps.includes(j));
                if (next !== -1) addButton(t('Дараагийн аймаг', 'Next province'), () => openAtlas(next));
            }, answers);
        }
        addButton(t('Паспорт','Passport'),openPassport);
    },false);
}

function openChallenge() {
    openActivity(t('30 өдрийн аян','30-day journey'), () => {
        const w = world();
        const done = w.lastTask >= today();
        const key = Expedition.itinerary[w.challenge];
        const other = {quiz:['Сорил','Quiz'],script:['Монгол бичиг','Mongolian script']};
        const title = id => t(...(games[id] || books[id]?.[0] || other[id]));
        activityText(w.challenge + '/30 · ' + t('Өдөрт нэг даалгавар биелүүлж 5 зоос авна. Өдөр алгасаж болно. 30 дахь өдөр 100 зоос!',
            'Earn five coins for one task per day. Missed days do not reset your journey. Earn 100 coins on day 30!'));
        if (key) {
            activityText((done ? t('Маргааш · ','Tomorrow · ') : t('Өнөөдөр · ','Today · ')) + title(key));
            if (!done) {
                addButton(t('Эхлэх','Start'), () => {
                    if (Object.hasOwn(games,key)) play(key);
                    else if (Object.hasOwn(books,key)) readBook(key);
                    else if (key === 'script') learnScript();
                    else get('#quiz .start').click();
                });
            }
        } else activityText(t('Аян дууслаа!','Journey complete!'));
        const calendar = document.createElement('div');
        calendar.className = 'calendar';
        activity.append(calendar);
        Expedition.itinerary.forEach((id,i) => {
            const item = document.createElement('span');
            item.className = i < w.challenge ? 'stamped' : i === w.challenge ? 'current-day' : '';
            item.textContent = i < w.challenge ? '✓' : String(i+1);
            item.title = title(id);
            calendar.append(item);
        });
    },false);
}

function openWheel() {
    openActivity(t('Азын хүрд','Daily wheel'), () => {
        const disk = document.createElement('div');
        disk.className = 'wheel';
        disk.setAttribute('aria-hidden','true');
        Expedition.prizes.forEach((prize,i) => {
            const label = document.createElement('span');
            label.style.transform = 'rotate(' + (45*i+22.5) + 'deg)';
            label.textContent = prize;
            disk.append(label);
        });
        activity.append(disk);
        activityText(t('Өдөр бүр нэг үнэгүй эргэлт. 2–12 зоос.','One free spin per day. Win 2–12 coins.'));
        let timer;
        const spin = addButton(t('Эргүүлэх','Spin'), () => {
            const index = Math.floor(Math.random()*8);
            const payout = changeWorld((_,data) => Expedition.spin(data,today(),index));
            spin.disabled = true;
            if (!payout) return;
            disk.style.transform = 'rotate(' + (1440-index*45-22.5) + 'deg)';
            timer = setTimeout(() => {
                feedback.textContent = '+' + payout + ' ◈';
                playTone(830);
            }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1900);
        });
        spin.disabled = world().spinDay >= today();
        if (spin.disabled) feedback.textContent = t('Маргааш дахин эргүүлээрэй.', 'Come back tomorrow.');
        return () => clearTimeout(timer);
    },false);
}

function badges(w) {
    const list = Expedition.gameIds.map(id => [
        w.wins.includes(id), t(...games[id]) + t(' · Оноо авах',' · Earn points')
    ]);
    const group = (value, milestones, label) => {
        for (const n of milestones) list.push([value >= n, label + ' · ' + n]);
    };
    group(w.stamps.length,[1,5,12,21],t('Тамга','Stamps'));
    group(w.wins.length,[3,10,26],t('Тоглоомын төрөл','Different games'));
    group(xp,[50,250,1000],'XP');
    group(Math.max(...w.pets.map(Expedition.bond)),[1,2,4,6],t('Андын зүрх','Pet hearts'));
    group(w.fed,[1,3],t('Мал тэжээсэн өдөр','Feeding days'));
    group(w.trained,[5],t('Морь уясан удаа','Horse training'));
    group(w.spins,[1,7],t('Хүрд эргүүлсэн өдөр','Wheel days'));
    group(w.challenge,[5,15,30],t('Аяны өдөр','Journey days'));
    list.push([w.styled,t('Дүр бүтээгч','Character designer')],[w.decor.length === 4,t('Гэрийн 4 чимэглэл','All four furnishings')]);
    return list;
}

function downloadCanvas(canvas,filename) {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = filename;
    link.click();
}

async function exportAchievement() {
    const w = world();
    const card = document.createElement('canvas');
    card.width = 1200;
    card.height = 920;
    const ctx = card.getContext('2d');
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(vista(w));
    await image.decode();
    ctx.fillStyle = '#0b1821';
    ctx.fillRect(0,0,1200,920);
    ctx.drawImage(image,0,0,1200,573);
    ctx.font = 'bold 32px Arial';
    ctx.fillStyle = '#b8ff00';
    ctx.fillText('N O M A D V E R S E     /     ' + rankTitle(w),64,650);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px Arial';
    ctx.fillText(nickname || t('Аялагч','Explorer'),64,751,1072);
    ctx.font = '38px Arial';
    ctx.fillStyle = '#cbe1e3';
    ctx.fillText(xp + ' XP     •     ' + t('Тамга ','Stamps ') + w.stamps.length + '/21     •     ' +
        t('Шагнал ','Badges ') + badges(w).filter(b => b[0]).length + '/50',64,846,1072);
    downloadCanvas(card,'nomadverse-achievements.png');
}

function openBadges() {
    openActivity(t('Амжилтын самбар','Achievements'), () => {
        const w = world();
        const list = badges(w);
        scenePreview(w);
        activityText(rankTitle(w) + ' · ' + xp + ' XP · ' + list.filter(b => b[0]).length + '/50');
        addButton(t('Амжилтын зураг татах','Download achievement card'), () => {
            exportAchievement().catch(() => feedback.textContent = t('Зураг үүсгэж чадсангүй.', 'Image unavailable.'));
        });
        const panel = document.createElement('div');
        panel.className = 'badges';
        activity.append(panel);
        for (const [earned,label] of list) {
            const item = document.createElement('div');
            if (earned) item.className = 'stamped';
            item.textContent = (earned ? '★ ' : '○ ') + label;
            panel.append(item);
        }
    },false);
}
