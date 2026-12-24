function addButton(label, onClick, parent = activity) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = onClick;
    parent.append(button);
    return button;
}

const games = {
    memory: ['Хосыг ол', 'Memory', memory],
    snake: ['Могой', 'Snake', snake],
    grid: ['Гурав дараалуулах', 'Tic-Tac-Toe', ticTacToe],
    number: ['Тоог таа', 'Guess the number', startGame]
};

function play(key) {
    const [mn, en, start] = games[key];
    openActivity(t(mn, en), start, true, key);
}

get('#games .start').onclick = () => {
    openActivity(t('Тоглоом', 'Games'), () => {
        dialog.classList.add('games-menu');
        const query = document.createElement('input');
        query.type = 'search';
        query.placeholder = t('Тоглоом хайх', 'Find a game');
        query.setAttribute('aria-label', query.placeholder);
        activity.append(query);
        const entries = Object.entries(games);
        const newest = ([key]) => Object.hasOwn(newGameIcons, key);
        const ordered = [...entries.filter(newest), ...entries.filter(entry => !newest(entry))];
        for (const [key, [mn, en]] of ordered) {
            const card = addButton(t(mn, en), () => play(key));
            card.id = key;
            card.prepend(gameArt(key));
        }
        query.oninput = () => {
            const term = query.value.trim().toLowerCase();
            let visible = 0;
            for (const [key, [mn,en]] of entries) {
                const card = get('#' + key);
                card.hidden = ![mn,en].some(name => name.toLowerCase().includes(term));
                if (!card.hidden) visible++;
            }
            feedback.textContent = visible ? '' : t('Тоглоом олдсонгүй.', 'No games found.');
        };
        query.onkeydown = event => {
            if (event.key === 'Enter') activity.querySelector('button:not([hidden])')?.click();
        };
        if (!matchMedia('(pointer: coarse)').matches) query.focus();
    }, false);
};

function board(instructions, style) {
    const description = document.createElement('p');
    description.textContent = instructions;
    const area = document.createElement('div');
    area.className = style;
    activity.append(description, area);
    return area;
}

function memory() {
    const area = board(t('Ижил дүрсүүдийг хослуул.', 'Find the matching pairs.'), 'pairs');
    const deck = [...'★◆▲●♥☀★◆▲●♥☀'];
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    let first;
    let timer;
    let matches = 0;
    deck.forEach((symbol, i) => {
        const button = addButton('?', () => {
            if (timer || first === button) return;
            button.textContent = symbol;
            button.removeAttribute('aria-label');
            if (!first) {
                first = button;
            } else if (first.textContent === symbol) {
                first.disabled = button.disabled = true;
                first = null;
                feedback.textContent = ++matches + '/6';
                if (matches === 6) award('memory');
            } else {
                timer = setTimeout(() => {
                    first.textContent = button.textContent = '?';
                    first.setAttribute('aria-label', first.dataset.label);
                    button.setAttribute('aria-label', button.dataset.label);
                    first = timer = null;
                }, 750);
            }
        }, area);
        button.dataset.label = t('Карт ', 'Card ') + (i + 1);
        button.setAttribute('aria-label', button.dataset.label);
    });
    area.firstChild.focus();
    return () => clearTimeout(timer);
}

function ticTacToe() {
    const area = board(t('Хоёр хүн ээлжлэн тоглоно.', 'Two players take turns on this device.'), 'squares');
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let turn = 'X';
    const prompt = () => feedback.textContent = t('Ээлж · ', 'Turn · ') + turn;
    prompt();
    const cells = Array.from({length: 9}, (_, i) => {
        const cell = addButton('', () => {
            cell.textContent = turn;
            cell.removeAttribute('aria-label');
            cell.disabled = true;
            const win = lines.find(line => line.every(n => cells[n].textContent === turn));
            if (win || cells.every(c => c.disabled)) {
                cells.forEach(c => c.disabled = true);
                win?.forEach(n => cells[n].classList.add('correct'));
                feedback.textContent = win ? turn + t(' хожлоо!', ' wins!') : t('Тэнцлээ', 'Draw');
                award('grid');
            } else {
                turn = turn === 'X' ? 'O' : 'X';
                prompt();
            }
        }, area);
        cell.setAttribute('aria-label', t('Нүд ', 'Cell ') + (i + 1));
        return cell;
    });
    cells[0].focus();
}

function snake() {
    const area = board(t('Сум дарж хөдөлнө. Ягаан цэгийг идэж, хана болон биеэсээ зайлсхий.',
        'Press an arrow to move. Eat pink dots and avoid walls and your tail.'), 'field');
    const cells = Array.from({length: 100}, () => area.appendChild(document.createElement('i')));
    const body = [54, 53, 52];
    let food = 57;
    let direction = 1;
    let queued = direction;
    let timer;
    let ended = false;
    function paint() {
        cells.forEach((cell, i) => {
            cell.className = i === food ? 'food' : body[0] === i ? 'head' : body.includes(i) ? 'tail' : '';
        });
        feedback.textContent = t('Оноо ', 'Score ') + (body.length - 3);
    }
    function tick() {
        direction = queued;
        const next = body[0] + direction;
        const wall = next < 0 || next >= 100 ||
            (Math.abs(direction) === 1 && Math.floor(next / 10) !== Math.floor(body[0] / 10));
        if (wall || body.slice(0, -1).includes(next)) {
            finish(false);
            return;
        }
        body.unshift(next);
        if (next === food) {
            const free = cells.map((_, i) => i).filter(i => !body.includes(i));
            food = free[Math.floor(Math.random() * free.length)];
        } else {
            body.pop();
        }
        paint();
        if (body.length === 100) finish(true);
    }
    function finish(won) {
        ended = true;
        clearInterval(timer);
        feedback.textContent += won ? t(' · Хожлоо!', ' · You win!') : t(' · Дууслаа', ' · Game over');
        if (body.length > 3) award('snake', 10, body.length - 3);
        else trackStop();
        controls.querySelectorAll('button').forEach(button => button.disabled = true);
        restart.focus();
    }
    const controls = document.createElement('div');
    controls.className = 'directions';
    activity.append(controls);
    function move(delta) {
        if (ended || delta === -direction) return;
        queued = delta;
        if (!timer) timer = setInterval(tick, 320);
    }
    const arrows = {ArrowLeft: -1, ArrowUp: -10, ArrowDown: 10, ArrowRight: 1};
    Object.values(arrows).forEach((delta, i) => addButton('←↑↓→'[i], () => move(delta), controls));
    function keydown(event) {
        if (Object.hasOwn(arrows, event.key)) {
            event.preventDefault();
            move(arrows[event.key]);
        }
    }
    dialog.addEventListener('keydown', keydown);
    paint();
    controls.firstChild.focus();
    return () => {
        clearInterval(timer);
        dialog.removeEventListener('keydown', keydown);
    };
}
