Object.assign(games, {
    summit: ['Оргил · 768', 'Summit · 768', summit],
    puzzle: ['Эвлүүлдэг тоо', 'Sliding puzzle', puzzle],
    race: ['Талын уралдаан', 'Steppe race', race],
    word: ['Үг бүтээх', 'Word scramble', wordGame]
});

function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function arrows(keys, move) {
    const controls = document.createElement('div');
    controls.className = 'directions';
    activity.append(controls);
    const symbols = {Left: '←', Up: '↑', Down: '↓', Right: '→'};
    for (const key of keys) addButton(symbols[key], () => move(key), controls);
    function keydown(event) {
        const key = event.key.slice(5);
        if (event.key.startsWith('Arrow') && keys.includes(key)) {
            event.preventDefault();
            move(key);
        }
    }
    dialog.addEventListener('keydown', keydown);
    controls.firstChild.focus();
    return () => dialog.removeEventListener('keydown', keydown);
}

function mergeLine(values) {
    const numbers = values.filter(Boolean);
    const result = [];
    for (let i = 0; i < numbers.length; i++) {
        if (numbers[i] === numbers[i + 1]) {
            result.push(numbers[i] * 2);
            i++;
        } else result.push(numbers[i]);
    }
    return result.concat(Array(values.length - result.length).fill(0));
}

function slide(tiles, key) {
    const next = [...tiles];
    const vertical = key === 'Up' || key === 'Down';
    for (let i = 0; i < (vertical ? 4 : 3); i++) {
        const ids = Array.from({length: vertical ? 3 : 4}, (_, j) => vertical ? i + 4*j : 4*i + j);
        if (key === 'Down' || key === 'Right') ids.reverse();
        mergeLine(ids.map(id => tiles[id])).forEach((value, j) => next[ids[j]] = value);
    }
    return next;
}

function summit() {
    const area = board(t('Сумаар ижил тоонуудыг нийлүүлж 768 хүр.', 'Slide equal numbers together to reach 768.'), 'pairs');
    const keys = ['Left', 'Up', 'Down', 'Right'];
    let tiles = Array(12).fill(0);
    let over = false;
    function spawn() {
        const free = tiles.flatMap((v, i) => v ? [] : [i]);
        tiles[randomItem(free)] = randomItem([3, 3, 6]);
    }
    function paint() {
        area.replaceChildren();
        for (const value of tiles) {
            const cell = document.createElement('span');
            cell.textContent = value || '';
            if (value) cell.style.background = 'hsl(' + (80 + 22*Math.log2(value/3)) + ' 80% 70%)';
            area.append(cell);
        }
    }
    spawn();
    spawn();
    paint();
    return arrows(keys, key => {
        if (over) return;
        const next = slide(tiles, key);
        if (next.every((v, i) => v === tiles[i])) return;
        tiles = next;
        spawn();
        paint();
        const win = tiles.includes(768);
        over = win || keys.every(k => slide(tiles, k).every((v, i) => v === tiles[i]));
        if (over) {
            feedback.textContent = win ? t('Оргилд хүрлээ!', 'Summit reached!') : t('Нүүдэлгүй боллоо', 'No moves left');
            if (win) award('summit');
            else trackStop();
        }
    });
}

function puzzle() {
    const area = board(t('Хоосон нүдний хажуугийн тоог дарж 1–8 дарааллаар өр.', 'Tap a tile beside the gap. Arrange 1–8 in order.'), 'squares');
    const tiles = [1,2,3,4,5,6,7,8,0];
    const solved = () => tiles.every((n, i) => n === (i+1)%9);
    function neighbors() {
        const gap = tiles.indexOf(0);
        return tiles.flatMap((_, i) => Math.abs(i%3-gap%3) + Math.abs(Math.floor(i/3)-Math.floor(gap/3)) === 1 ? [i] : []);
    }
    function swap(i) {
        const gap = tiles.indexOf(0);
        [tiles[gap], tiles[i]] = [tiles[i], tiles[gap]];
    }
    // Scramble through legal moves so every board is solvable.
    for (let i = 0; i < 35; i++) swap(randomItem(neighbors()));
    const buttons = tiles.map((_, i) => addButton('', () => {
        swap(i);
        paint();
        if (solved()) {
            feedback.textContent = t('Эвлүүллээ!', 'Solved!');
            award('puzzle');
            restart.focus();
        } else buttons[neighbors()[0]].focus();
    }, area));
    function paint() {
        buttons.forEach((button, i) => {
            button.textContent = tiles[i] || '';
            button.disabled = solved() || !neighbors().includes(i);
        });
    }
    paint();
    buttons[neighbors()[0]].focus();
}

function race() {
    const area = board(t('Сум дарж эхэл. Чулууг тойрч 12 хаалгаар гар.', 'Press an arrow to start. Dodge rocks through 12 gates.'), 'road');
    let lane = 1;
    let rock = 0;
    let row = 0;
    let score = 0;
    let timer;
    let over = false;
    const cells = Array.from({length: 15}, () => area.appendChild(document.createElement('span')));
    function paint() {
        cells.forEach((cell, i) => {
            cell.textContent = i === row*3 + rock ? '🪨' : i === 12 + lane ? '🐎' : '';
        });
        feedback.textContent = score + ' / 12';
    }
    function step() {
        row++;
        if (row === 4) {
            if (lane === rock || ++score === 12) {
                clearInterval(timer);
                over = true;
                paint();
                feedback.textContent += lane === rock ? t(' · Мөргөлдлөө', ' · Collision') : t(' · Бариа!', ' · Finish!');
                if (score === 12) award('race', 10, score);
                else trackStop();
                return;
            }
            row = 0;
            rock = randomItem([0,1,2]);
        }
        paint();
    }
    paint();
    const detach = arrows(['Left','Right'], key => {
        if (over) return;
        lane = Math.max(0, Math.min(2, lane + (key === 'Left' ? -1 : 1)));
        paint();
        if (!timer) timer = setInterval(step, 390);
    });
    return () => {
        clearInterval(timer);
        detach();
    };
}

function wordGame() {
    const words = t(['МОРЬ','ТЭМЭЭ','САЛХИ','НОМ','ӨНГӨ','ГОЛ','ХОТ','НАР'], ['HORSE','CAMEL','WIND','BOOK','BLUE','RIVER','CITY','SUN']);
    const answer = randomItem(words);
    let letters = shuffle(answer);
    if (letters.join('') === answer) letters.push(letters.shift());
    const area = board(t('Үсгүүдийг зөв дарааллаар дар.', 'Tap the letters in order.'), 'letters');
    let guess = '';
    for (const letter of letters) {
        const key = addButton(letter, () => {
            key.disabled = true;
            guess += letter;
            feedback.textContent = guess;
            if (guess === answer) {
                award('word');
                reset.disabled = true;
            } else if (guess.length === answer.length) {
                feedback.textContent += t(' · Дахин оролдоорой', ' · Try again');
            }
        }, area);
    }
    const reset = addButton(t('Арилгах', 'Clear'), () => {
        guess = feedback.textContent = '';
        for (const button of area.children) button.disabled = false;
    });
    area.firstChild.focus();
}
