Object.assign(games, {
    riddle: ['Оньсого', 'Riddles', () => startQuiz(trivia(false), 'riddle')],
    shagai: ['Шагай · Дөрвөн бэрх', 'Four shagai', shagai],
    chess: ['Шатар', 'Chess', () => tabletop(true)],
    checkers: ['Даам', 'Checkers', () => tabletop(false)],
    sudoku: ['Судоку', 'Sudoku', sudoku],
    crossword: ['Үгийн сүлжээ', 'Crossword', crossword],
    typing: ['Хурдан бичих', 'Typing sprint', typing],
    flags: ['Туг таних', 'Flag quiz', () => startQuiz(trivia(true), 'flags')]
});

function activityText(text, className = '') {
    const el = document.createElement('p');
    el.className = className;
    el.textContent = text;
    activity.append(el);
    return el;
}

function tabletop(chess) {
    const rules = Tabletop;
    const pieces = {k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟',m:'●',d:'♛'};
    const labels = {
        k:['ноён','king'], q:['бэрс','queen'], r:['тэрэг','rook'], b:['тэмээ','bishop'],
        n:['морь','knight'], p:['хүү','pawn'], m:['хүү','man'], d:['даам','king']
    };
    const color = side => side === 1 ? t('Цагаан','White') : t('Хар','Black');
    let state = rules.initial(chess);
    let selected = -1;
    let moves, finished;
    const seen = new Map();
    const grid = board(chess ? t('Хоёр тоглогч. Шатраа сонгоод нүүх нүдээ дар.',
        'Two players. Select a piece, then its destination.') :
        t('Хоёр тоглогч. Идэх боломжтой бол заавал иднэ. Хүү зөвхөн урагш иднэ.',
            'Two players. Captures are compulsory. Men capture forward only.'), 'tabletop');
    const choices = document.createElement('div');
    choices.className = 'promotions';
    activity.append(choices);
    const cells = Array.from({length:64}, (_, i) => addButton('', () => select(i), grid));

    function select(i) {
        if (finished) return;
        choices.replaceChildren();
        const options = moves.filter(m => m.from === selected && m.to === i);
        if (options.length > 1) {
            for (const m of options) {
                addButton(t(...labels[m.promotion.toLowerCase()]), () => commit(m), choices);
            }
            choices.firstChild.focus();
        } else if (options.length) commit(options[0]);
        else {
            selected = moves.some(m => m.from === i) ? i : state.chain;
            paint();
        }
    }

    function commit(move) {
        choices.replaceChildren();
        state = rules.advance(state, move);
        selected = state.chain;
        update();
        if (!finished) cells[move.to].focus();
    }

    function paint() {
        cells.forEach((button, i) => {
            const p = state.cells[i];
            const mark = moves.some(m => m.from === selected && m.to === i);
            const square = 'abcdefgh'[i%8] + (8 - Math.floor(i/8));
            const title = p ? color(rules.side(p)) + ' ' + t(...labels[p.toLowerCase()]) : '';
            button.setAttribute('aria-label', square + ' ' + title + (mark ? t(' · Нүүх',' · Move') : ''));
            button.textContent = pieces[p.toLowerCase()] || '';
            button.className = (i + Math.floor(i/8)) % 2 ? 'dark-cell' : '';
            button.classList.toggle('white-piece', rules.side(p) === 1);
            button.classList.toggle('target', mark);
            button.classList.toggle('selected', selected === i);
            button.disabled = finished;
        });
    }

    function update() {
        moves = chess ? rules.chessMoves(state) : rules.draughts(state);
        const check = chess && rules.check(state);
        const position = JSON.stringify([state.cells, state.turn, state.rights, state.ep, state.chain]);
        seen.set(position, (seen.get(position) || 0) + 1);
        const won = !moves.length && (!chess || check);
        finished = !moves.length || seen.get(position) >= 3 || rules.draw(state, chess);
        paint();
        if (finished) {
            feedback.textContent = won ? color(-state.turn) + t(' хожлоо!', ' wins!') : t('Тэнцлээ', 'Draw');
            award(chess ? 'chess' : 'checkers');
            restart.focus();
        } else {
            feedback.textContent = color(state.turn) + (check ? t(' · Шаг!', ' · Check!') :
                !chess && moves[0].capture != null ? t(' · Идэх', ' · Capture') : t(' нүүнэ', ' to move'));
        }
    }
    update();
}

function shagai() {
    const faces = [
        ['🐎','Морь','Horse'], ['🐪','Тэмээ','Camel'], ['🐑','Хонь','Sheep'], ['🐐','Ямаа','Goat']
    ];
    const field = board(t('Гурван оролдлогод дөрвөн өөр мал буулгаарай.',
        'Roll four different animals in three tries.'), 'dice');
    let rolls = 0;
    const roll = addButton(t('Орхих','Roll'), () => {
        const result = Array.from({length:4}, () => randomItem(faces));
        field.replaceChildren();
        for (const [icon,mn,en] of result) {
            const face = document.createElement('div');
            face.textContent = icon + ' ' + t(mn,en);
            field.append(face);
        }
        rolls++;
        const win = new Set(result).size === 4;
        feedback.textContent = rolls + '/3 · ' + (win ? t('Дөрвөн бэрх!', 'Four different faces!') :
            rolls === 3 ? t('Оролдлого дууслаа','No more rolls') : t('Дахиад орхиорой','Roll again'));
        if (win || rolls === 3) roll.disabled = true;
        if (win) award('shagai', 10, 4 - rolls);
        else if (rolls === 3) trackStop();
    });
    roll.focus();
}

function sudoku() {
    // Relabel a unique-solution grid without changing its row, column or box constraints.
    const seed = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
    const digits = shuffle('123456789');
    const grid = board(t('Мөр, багана, 3×3 хэсэг бүрд 1–9 цифр давтагдахгүй.',
        'Use 1–9 once in every row, column and 3×3 box.'), 'sudoku');
    const inputs = Array.from(seed, (digit, i) => {
        const field = document.createElement('input');
        field.inputMode = 'numeric';
        field.maxLength = 1;
        field.setAttribute('aria-label', (1 + Math.floor(i/9)) + ' × ' + (1 + i%9));
        field.readOnly = digit !== '0';
        if (field.readOnly) {
            field.value = digits[Number(digit) - 1];
            field.tabIndex = -1;
        }
        field.oninput = () => {
            field.value = field.value.replace(/[^1-9]/g, '');
            field.removeAttribute('aria-invalid');
        };
        grid.append(field);
        return field;
    });
    const verify = addButton(t('Шалгах','Check'), () => {
        const region = i => Math.floor(i/27)*3 + Math.floor(i%9/3);
        let valid = true;
        inputs.forEach((field,i) => {
            const conflict = !field.value || inputs.some((other,j) => i !== j && field.value === other.value &&
                (Math.floor(i/9) === Math.floor(j/9) || i%9 === j%9 || region(i) === region(j)));
            if (conflict) valid = false;
            field.setAttribute('aria-invalid', conflict && !field.readOnly);
        });
        feedback.textContent = valid ? t('Бүх тоо зөв!', 'Solved!') : t('Тэмдэглэсэн нүднүүдээ шалгаарай.', 'Check the marked cells.');
        if (valid) {
            verify.disabled = true;
            inputs.forEach(field => field.readOnly = true);
            award('sudoku');
        }
    });
}

function crossword() {
    const clues = t([
        ['ТЭМЭЭ','Хоёр бөхтэй говийн амьтан'], ['ТАЛ','Уудам тэгш газар'],
        ['МОРЬ','Хүлэг унаа'], ['ЭЭЖ','Эх хүнийг энхрийлэн дуудах үг']
    ], [
        ['HORSE','Animal ridden by a jockey'], ['HILL','A small rise in the landscape'],
        ['RAIN','Water falling from clouds'], ['EAST','Direction of sunrise']
    ]);
    const grid = board(t('Эхний баганад босоо үгийг, 1, 3, 5-р мөрөнд хөндлөн үгсийг нөх.',
        'Fill column one down, then rows 1, 3 and 5 across.'), 'crossword');
    const entries = [];
    for (let y = 0; y < 5; y++) {
        const word = y % 2 ? '' : clues[1 + y/2][0];
        for (let x = 0; x < 4; x++) {
            const answer = x === 0 ? clues[0][0][y] : word[x];
            if (!answer) {
                grid.append(document.createElement('span'));
                continue;
            }
            const field = document.createElement('input');
            field.maxLength = 1;
            field.setAttribute('aria-label', (y+1) + ' × ' + (x+1));
            field.oninput = () => {
                field.value = field.value.toUpperCase();
                field.removeAttribute('aria-invalid');
            };
            grid.append(field);
            entries.push({field, answer});
        }
    }
    clues.forEach(([,clue], i) => activityText((i ? '→ ' + (2*i-1) : '↓ 1') + ' · ' + clue));
    const verify = addButton(t('Шалгах','Check'), () => {
        const wrong = entries.filter(({field, answer}) => field.value !== answer);
        wrong.forEach(({field}) => field.setAttribute('aria-invalid','true'));
        if (wrong.length) {
            wrong[0].field.focus();
            feedback.textContent = t('Үлдсэн нүд ', 'Cells left ') + wrong.length;
        } else {
            entries.forEach(({field}) => field.readOnly = true);
            verify.disabled = true;
            feedback.textContent = t('Бүх үг зөв!', 'All correct!');
            award('crossword');
        }
    });
}

function typing() {
    const target = shuffle(vocabulary).slice(0, 10).map(pair => t(...pair)).join(' ');
    activityText(t('Эхний үсгээ бичихэд цаг эхэлнэ. Зайг оруулан доорх үгсийг хуулж бич.',
        'Type the line including spaces. Timing begins on the first keystroke.'));
    activityText(target, 'sample');
    const input = document.createElement('textarea');
    input.setAttribute('aria-label', t('Энд бичнэ үү', 'Type here'));
    input.autocapitalize = 'off';
    input.spellcheck = false;
    input.onpaste = input.ondrop = event => event.preventDefault();
    let start;
    input.oninput = () => {
        start ??= performance.now();
        if (input.value === target) {
            input.disabled = true;
            const seconds = Math.max(1, (performance.now() - start)/1000);
            const speed = Math.round(600/seconds);
            feedback.textContent = seconds.toFixed(1) + t(' сек · ', ' s · ') + speed + t(' үг/мин', ' WPM');
            award('typing', 10, speed);
        } else {
            feedback.textContent = target.startsWith(input.value) ? input.value.length + ' / ' + target.length :
                t('Бичсэнээ шалгаарай.', 'Check your spelling.');
        }
    };
    activity.append(input);
    input.focus();
}

const riddles = [
    ['Хөлгүй байж хөндийг туулна, амгүй байж исгэрнэ.', 'No feet, yet I cross valleys. No mouth, yet I whistle.', 'Салхи','Wind'],
    ['Өглөө урт, өдөр богино, эзнээсээ холдохгүй.', 'Long at dawn, short at noon, I stay by your side.', 'Сүүдэр','Shadow'],
    ['Хөлгүй мөртөө урсана, хоёр эргийн дунд замтай.', 'I run without feet between two banks.', 'Гол','River'],
    ['Хар торгон дээл дээр тоолж баршгүй мөнгөн товч.', 'Countless silver buttons on a black silk coat.', 'Одод','Stars'],
    ['Навч олон ч мод биш, үлгэр ярина ч амгүй.', 'Many leaves but no tree, stories but no mouth.', 'Ном','Book'],
    ['Хүйтэнд төрж халуунд ус болно. Зургаан талт цагаан ширхэг.', 'A six-sided white flake born in the cold, I melt in warmth.', 'Цас','Snow']
];

// Paint flags locally even on devices without regional indicator emoji support.
const flags = [
    ['radial-gradient(circle, #bc002d 0 33%, white 33.5%)', 'Япон','Japan'],
    ['linear-gradient(90deg, #002395 33.33%, white 33.33% 66.67%, #ed2939 66.67%)', 'Франц','France'],
    ['linear-gradient(90deg, #009246 33.33%, white 33.33% 66.67%, #ce2b37 66.67%)', 'Итали','Italy'],
    ['linear-gradient(black 33.33%, #dd0000 33.33% 66.67%, #ffce00 66.67%)', 'Герман','Germany'],
    ['linear-gradient(#ae1c28 33.33%, white 33.33% 66.67%, #21468b 66.67%)', 'Нидерланд','Netherlands'],
    ['linear-gradient(#ed2939 33.33%, white 33.33% 66.67%, #ed2939 66.67%)', 'Австри','Austria'],
    ['linear-gradient(white 50%, #dc143c 50%)', 'Польш','Poland'],
    ['linear-gradient(#e70011 50%, white 50%)', 'Индонез','Indonesia'],
    ['linear-gradient(#0057b7 50%, #ffdd00 50%)', 'Украин','Ukraine'],
    ['linear-gradient(#4891d9 33.33%, black 33.33% 66.67%, white 66.67%)', 'Эстони','Estonia'],
    ['linear-gradient(90deg, transparent 31%, #fecc00 31% 44%, transparent 44%), linear-gradient(#006aa7 40%, #fecc00 40% 60%, #006aa7 60%)', 'Швед','Sweden'],
    ['linear-gradient(90deg, transparent 28%, #003580 28% 44%, transparent 44%), linear-gradient(white 36%, #003580 36% 64%, white 64%)', 'Финланд','Finland']
];

function trivia(isFlag) {
    const bank = isFlag ? flags :
        riddles.map(([mn,en,a,b]) => [t(mn,en),a,b]);
    return shuffle(bank).slice(0,5).map(entry => {
        const answers = shuffle([entry, ...shuffle(bank.filter(item => item !== entry)).slice(0,2)]);
        return [entry[0], ...answers.map(([,mn,en]) => t(mn,en)), answers.indexOf(entry)];
    });
}
