// Province, administrative centre and approximate centre coordinates (longitude, latitude).
const provinces = [
    ['Архангай','Arkhangai','Цэцэрлэг','Tsetserleg',101.46,47.48],
    ['Баян-Өлгий','Bayan-Ölgii','Өлгий','Ölgii',89.96,48.97],
    ['Баянхонгор','Bayankhongor','Баянхонгор','Bayankhongor',100.72,46.19],
    ['Булган','Bulgan','Булган','Bulgan',103.53,48.81],
    ['Говь-Алтай','Govi-Altai','Алтай','Altai',96.26,46.37],
    ['Говьсүмбэр','Govisümber','Чойр','Choir',108.36,46.36],
    ['Дархан-Уул','Darkhan-Uul','Дархан','Darkhan',105.92,49.49],
    ['Дорноговь','Dornogovi','Сайншанд','Sainshand',110.1,44.9],
    ['Дорнод','Dornod','Чойбалсан','Choibalsan',114.54,48.08],
    ['Дундговь','Dundgovi','Мандалговь','Mandalgovi',106.27,45.76],
    ['Завхан','Zavkhan','Улиастай','Uliastai',96.84,47.74],
    ['Орхон','Orkhon','Эрдэнэт','Erdenet',104.04,49.03],
    ['Өвөрхангай','Övörkhangai','Арвайхээр','Arvaikheer',102.78,46.27],
    ['Өмнөговь','Ömnögovi','Даланзадгад','Dalanzadgad',104.42,43.57],
    ['Сүхбаатар','Sükhbaatar','Баруун-Урт','Baruun-Urt',113.28,46.68],
    ['Сэлэнгэ','Selenge','Сүхбаатар','Sükhbaatar',106.21,50.23],
    ['Төв','Töv','Зуунмод','Zuunmod',106.95,47.71],
    ['Увс','Uvs','Улаангом','Ulaangom',92.07,49.98],
    ['Ховд','Khovd','Ховд','Khovd',91.64,48],
    ['Хөвсгөл','Khövsgöl','Мөрөн','Mörön',100.16,49.63],
    ['Хэнтий','Khentii','Чингис','Chinggis',110.66,47.32]
];

get('#travel .start').onclick = () => openAtlas();
function openAtlas(selected = 0) {
    openActivity(t('Монгол · 21 аймаг', 'Mongolia · 21 provinces'), () => {
        const map = board(t('Аймгийн төвүүдийн тойм зураг', 'Schematic map of provincial centres'), 'map');
        // Approximate silhouette for orientation, not administrative boundaries.
        map.innerHTML = `<svg viewBox="0 0 330 120" preserveAspectRatio="none" aria-hidden="true">
            <path fill="#335951" stroke="#91c9ac" d="M8 36 L20 31 24 25 43 32 56 23 75 30 90 26 110 31
            120 25 125 15 135 8 150 17 150 28 170 29 187 25 201 32 222 35 235 30 254 33
            264 38 273 30 286 33 288 42 299 48 325 53 313 59 295 55 285 64 265 65 250 76
            234 81 225 91 201 98 184 108 163 103 146 105 128 95 107 93 95 84 75 82
            66 76 55 72 37 72 34 60 25 56 20 45 10 43 Z"/>
        </svg>`;
        const select = document.createElement('select');
        select.setAttribute('aria-label', t('Аймаг', 'Province'));
        activity.append(select);
        provinces.forEach(([mn, en, , , x, y], i) => {
            const name = t(mn, en);
            select.add(new Option(name, i));
            const marker = addButton('', () => {
                select.selectedIndex = i;
                select.onchange();
            }, map);
            marker.setAttribute('aria-label', name);
            marker.style.left = (x-87)/33*100 + '%';
            marker.style.top = (53-y)/12*100 + '%';
        });
        const task = addButton('', () => provinceTask(select.selectedIndex));
        addButton(t('Паспорт','Passport'),openPassport);
        select.onchange = () => {
            const stamped = world().stamps.includes(select.selectedIndex);
            task.textContent = stamped ? t('✓ Дахин сорих','✓ Practise again') : t('Тамга авах · +3 ◈','Earn stamp · +3 ◈');
            const [mn,en,city,cityEn] = provinces[select.selectedIndex];
            feedback.textContent = t(mn,en) + ' · ' + t(city,cityEn);
            feedback.textContent += '\n' + t(...sights[mn]);
            Array.from(map.querySelectorAll('button')).forEach((pin, i) => pin.setAttribute('aria-pressed', select.selectedIndex === i));
        };
        select.selectedIndex = selected;
        select.onchange();
        select.focus();
    }, false);
}

Object.assign(books, {
    tale: [
        ['Сарыг зээлсэн туулай', 'The Hare Who Borrowed the Moon'],
        ['Нэгэн шөнө бяцхан туулай төөрсөн дэгдээхэйтэй таарчээ. “Ээжийг минь олоод өгөөч” гэхэд туулай сараас гэрлээ зээлээч гэж гуйв. Сар “Устай аяга авчир” гэв.',
         'One night a hare met a lost chick. “Help me find my mother,” it chirped. The hare asked the moon for a little light. “Bring me a bowl of water,” said the moon.'],
        ['Аяганд сар хөвж байлаа. Туулай аягаа тэврэн зөөлөн алхахад дэгдээхэй араас нь дагав. Үүрэндээ хүрээд эргэж хартал замын шалбааг бүрд нэг нэг сар үлдсэн байжээ.',
         'The moon floated in the bowl. The hare walked carefully and the chick followed. Back at the nest they looked behind them. A moon shone in every puddle along the path.']
    ],
    sayings: [
        ['Зүйр цэцэн үг', 'Mongolian proverbs'],
        ['Эзэн хичээвэл заяа хичээнэ.\n\nЭрдмийг хичээлээр, эрлийг сургаар.\n\nАжил хийвэл дуустал, давс хийвэл уустал.',
         'Fortune helps those who make an effort.\n\nSeek learning through study and the lost through news.\n\nWork until the job is done, stir until the salt dissolves.']
    ],
    rain: [
        ['Борооны дараа', 'After the rain'],
        ['Гэрийн хаяа даган\nГялтганах усан сувд.\nГанц болжмор буугаад\nГурван үүл уучихлаа.',
         'Pearls of water catch the light\nAlong the edge of our ger.\nOne sparrow settles down\nAnd drinks three clouds.']
    ]
});

const vocabulary = [
    ['тал','steppe'], ['уул','mountain'], ['гол','river'], ['нуур','lake'], ['тэнгэр','sky'],
    ['нар','sun'], ['сар','moon'], ['од','star'], ['салхи','wind'], ['бороо','rain'],
    ['цас','snow'], ['мөс','ice'], ['гал','fire'], ['ус','water'], ['элс','sand'],
    ['чулуу','stone'], ['мод','tree'], ['цэцэг','flower'], ['шувуу','bird'], ['морь','horse'], ['тэмээ','camel']
];

function questionBank(subject, hard) {
    if (subject === 'math') {
        return Array.from({length: 24}, (_, i) => {
            const a = i + 3;
            const b = (i % 7) + 3;
            const answer = hard ? a*b : a+b;
            return [a + (hard ? ' × ' : ' + ') + b + ' = ?', String(answer), [answer-1, answer+2, answer+b].map(String)];
        });
    }
    const pairs = subject === 'atlas' ?
        provinces.map(([mn,en,city,cityEn]) => [t(mn,en), t(city,cityEn)]) : vocabulary;
    return pairs.map(pair => {
        const [term, answer] = hard ? [...pair].reverse() : pair;
        const prompt = subject === 'atlas' ?
            (hard ? t(term + ' аль аймгийн төв вэ?', 'Which province has its centre in ' + term + '?') :
                t(term + ' аймгийн төв аль вэ?', 'Which town is the centre of ' + term + ' province?')) :
            t('Орчуулна уу · ', 'Translate · ') + term;
        return [prompt, answer, pairs.map(p => p[hard ? 0 : 1]).filter(v => v !== answer)];
    });
}

function quizRound(subject, hard) {
    return shuffle(questionBank(subject, hard)).slice(0, 5).map(([prompt, answer, others]) => {
        const options = shuffle([answer, ...shuffle(others).slice(0, 2)]);
        return [prompt, ...options, options.indexOf(answer)];
    });
}

get('#quiz .start').onclick = () => openActivity(t('Сорил', 'Quiz'), () => {
    addButton(t('Ерөнхий мэдлэг', 'General knowledge'), () => openActivity(t('Сорил', 'Quiz'), startQuiz));
    for (const [subject, mn, en] of [['atlas','Аймаг','Provinces'], ['words','Үгс','Vocabulary'], ['math','Тоо','Math']]) {
        for (const hard of [false, true]) {
            const name = t(mn,en) + ' · ' + (hard ? t('Хүнд','Hard') : t('Хялбар','Easy'));
            addButton(name, () => openActivity(name, () => startQuiz(quizRound(subject, hard))));
        }
    }
    activity.firstChild.focus();
}, false);
