// Original short readings. Each page pairs its Mongolian and English text.
const books = {
    culture: [
        ['1206 · Их Монгол Улс', '1206 · The Mongol Empire'],
        ['1206 онд Онон мөрний эхэнд болсон их хуралдайгаар Тэмүжинг Чингис хаанд өргөмжлөв. Олон аймаг нэгэн төрийн дор нэгдсэн энэ үйл явдлыг Их Монгол Улс байгуулагдсан үе гэж үздэг.',
         'In 1206 an assembly near the headwaters of the Onon River proclaimed Temüjin as Chinggis Khan. The union of many tribes under one ruler marks the founding of the Mongol Empire.'],
        ['XIII зуунд Өгэдэй хааны үед Хархорум хот Орхоны хөндийд өргөжив. Энд алс нутгаас ирсэн худалдаачид, гар урчууд, элч нар уулздаг байжээ.',
         'In the 13th century, under Ögedei Khan, Karakorum grew in the Orkhon Valley. Merchants, craftspeople and envoys from distant lands met there.'],
        ['Монгол гэрийн ханыг эвхэж, унийг салгаж болдог. Энэ хийц нь малчин айл улирлаа даган нүүхдээ сууцаа авч явах боломж олгодог. Тооноор гэрэл орж, зуухны яндан гарна.',
         'The lattice walls of a ger fold up and the roof poles come apart. This lets herding families take their home along on seasonal moves. The roof crown admits daylight and provides an opening for the stovepipe.']
    ],
    library: [
        ['Салхины газрын зураг', 'A Map of the Wind'],
        ['I · Өглөө\nНомин өвөөгийнхөө дэвтрээс хоосон хуудас олов. Дээд буланд нь “Салхины газрын зураг” гэж бичжээ. “Салхи харагддаггүй юм чинь яаж зурах вэ?” гэж тэр асуулаа. Өвөө нь харандаагаа л сарвайв.',
         'I · Morning\nNomin found a blank page in Grandpa’s notebook. In one corner he had written “A Map of the Wind.” “How can I draw something I can’t see?” she asked. Grandpa simply handed her a pencil.'],
        ['II · Голын эрэг\nУсны мандалд жижиг үрчлээ үүсэж, эргийн зэгс нэгэн зэрэг бөхийв. Номин дэвтэртээ гол зураад, эргээс нь толгод руу богинохон сум татлаа. Толгодын цаана хонины ноосноос тасарсан цагаан ширхэг агаарт хөөрөв.',
         'II · By the river\nRipples crossed the water and the reeds bowed together. Nomin drew the river and a short arrow from its bank toward the hills. Beyond the hills a white tuft of wool lifted into the air.'],
        ['III · Орой\nГэрийн гадаа ирэхэд яндангийн утаа голын зүг суунаглаж байв. Номин түрүүний сумаа баллах гэтэл өвөө нь “Хэдэн цагт билээ?” гэв. Охин инээмсэглээд хоёр сумныхаа дэргэд нарны байрлалыг зурлаа.',
         'III · Evening\nBack home, smoke drifted from the chimney toward the river. As Nomin reached for her eraser, Grandpa asked, “What time was it?” She smiled and drew the position of the sun beside each arrow.']
    ],
    poetry: [
        ['Үүрийн чимээ', 'Sounds of Dawn'],
        ['Тооноор нэгэн туяа шагайж\nТогооны таганд нар мандлаа.\nХолын адууны төвөргөөнөөр\nХонгор тал минь сэрлээ.\n\nАяганы ирмэгт тогтсон\nАлагхан үүлний тусгалыг\nЭэжийн үлээсэн салхи\nЭрэггүй далай болгов.',
         'A ray peeks through the crown,\nSunrise on the kettle lid.\nAt the sound of distant hooves\nMy tawny steppe wakes up.\n\nA scrap of cloud reflected\nAt the rim of my cup —\nOne soft breath from Mother\nTurns it to a shoreless sea.']
    ]
};

function readBook(key) {
    const [title, ...pages] = books[key];
    openActivity(t(...title), () => {
        let page = 0;
        function show() {
            const text = document.createElement('p');
            text.className = 'page';
            text.tabIndex = -1;
            text.textContent = t(...pages[page]);
            activity.replaceChildren(text);
            feedback.textContent = (page + 1) + ' / ' + pages.length;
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
                    award(key);
                });
            }
            text.focus();
            dialog.scrollTop = 0;
        }
        show();
    }, false);
}

for (const key of Object.keys(books)) {
    get('#' + key + ' .start').onclick = () => readBook(key);
}
get('#library .start').onclick = () => {
    openActivity(t('Номын сан', 'Library'), () => {
        for (const key of ['library', 'poetry', 'culture', 'tale', 'sayings', 'rain']) {
            addButton(t(...books[key][0]), () => readBook(key));
        }
        activity.firstChild.focus();
    }, false);
};

const missions = [
    ['memory', 'Бүх хосыг ол', 'Match all pairs'],
    ['culture', 'Түүх, соёлын тухай унш', 'Read about history and culture'],
    ['grid', 'Гурав дараалуулах нэг үе тогло', 'Finish a game of Tic-Tac-Toe'],
    ['poetry', 'Үүрийн чимээ шүлгийг унш', 'Read Sounds of Dawn'],
    ['number', 'Нууц тоог таа', 'Guess the secret number'],
    ['library', 'Салхины газрын зургийг унш', 'Read A Map of the Wind'],
    ['snake', 'Могойгоор нэгээс доошгүй цэг идээд үеэ дуусга', 'Eat a dot and finish a Snake round'],
    ['quiz', 'Нэгээс доошгүй зөв хариулж сорилыг дуусга', 'Finish the quiz with at least one correct answer']
];

// Use local calendar dates, independent of daylight-saving changes.
function today() {
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

let xp = Number(read('xp')) || 0;
let completed = read('completed');
const readings = new Set();

function renderJourney() {
    const day = today();
    const [, mn, en] = missions[day % missions.length];
    get('#level').textContent = t('Түвшин ', 'Level ') + (1 + Math.floor(xp / 100)) + ' · ' + xp + ' XP';
    get('#journey progress').value = xp % 100;
    const done = completed === String(day);
    get('#mission').textContent = done ? t('✓ Биелүүлсэн', '✓ Completed') : t(mn, en) + ' · +25 XP';
    get('#daily').hidden = done;
}

function award(key, points = 10) {
    const day = today();
    if (Object.hasOwn(books, key)) {
        const id = day + ':' + key;
        if (readings.has(id) || read(key) === String(day)) points = 0;
        readings.add(id);
        save(key, String(day));
    }
    const bonus = missions[day % missions.length][0] === key && completed !== String(day);
    if (bonus) {
        points += 25;
        completed = String(day);
        save('completed', completed);
    }
    xp += points;
    if (points) recordFinish();
    save('xp', xp);
    get('#reward').textContent = points ? '+' + points + ' XP' +
        (bonus ? t(' · Өдрийн даалгавар биеллээ!', ' · Daily challenge complete!') : '') :
        t('Өнөөдрийн оноог авсан.', 'Already earned today.');
    renderJourney();
}

get('#daily').onclick = () => {
    const [key] = missions[today() % missions.length];
    if (Object.hasOwn(games, key)) play(key);
    else if (key === 'quiz') get('#quiz .start').click();
    else readBook(key);
};
language.addEventListener('click', renderJourney);
window.addEventListener('focus', renderJourney);
setInterval(renderJourney, 60000);
get('#journey').hidden = false;
renderJourney();

// Keep progress in sync when another tab completes a challenge.
window.addEventListener('storage', event => {
    if (event.key === 'nomadverse.xp' || event.key === 'nomadverse.completed') {
        xp = Number(read('xp')) || 0;
        completed = read('completed');
        renderJourney();
    }
});
