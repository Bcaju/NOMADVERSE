Object.assign(games, {
    archery: ['Нум сум','Archery', archery],
    derby: ['Хурдан морь','Horse race', derby],
    fish: ['Загас барих','Fishing', fishing],
    blocks: ['Өнгөт дүрс','Block garden', blockGarden],
    maze: ['Төөрдөг зам','Maze', maze],
    treasure: ['Эрдэнэсийн эрэл','Treasure hunt', treasure],
    draw: ['Зургийн дэвтэр','Sketchbook', sketch],
    studio: ['Хөгжмийн өрөө','Music studio', studio],
    math: ['Хурдан бод','Math sprint', mathSprint],
    mind: ['Өнгө сана','Memory trail', memoryTrail]
});

function endRound(key, score, message) {
    feedback.textContent = message;
    for (const control of activity.querySelectorAll('button')) control.disabled = true;
    if (score > 0) award(key, 10, score);
    else trackStop();
    restart.focus({preventScroll:true});
}

// A reflected marker uses the same time base for the display and the hit test.
function timingStrip(target, radius, speed) {
    const track = document.createElement('div');
    track.className = 'timing';
    const zone = document.createElement('span');
    const cursor = document.createElement('i');
    track.append(zone,cursor);
    activity.append(track);
    const start = performance.now();
    let animation, position = 0;
    function setGoal(center) {
        target = center;
        zone.style.left = (target - radius) + '%';
        zone.style.width = (radius * 2) + '%';
    }
    setGoal(target);
    function frame(now) {
        position = 100 - Math.abs(((now - start) / speed * 100) % 200 - 100);
        cursor.style.left = position + '%';
        animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
    return {setGoal, distance: () => Math.abs(position - target), stop: () => cancelAnimationFrame(animation)};
}

function archery() {
    activityText(t('Зураас шар бүсийн голд хүрэхэд харва. 5 сумтай.','Shoot when the marker reaches the middle of the gold zone. Five arrows.'));
    const target = activityText('◎', 'bullseye');
    const strip = timingStrip(50, 15, 1550);
    let arrows = 5, score = 0;
    const shoot = addButton(t('Харвах','Shoot'), () => {
        const distance = strip.distance();
        const points = distance <= 3 ? 10 : distance <= 8 ? 6 : distance <= 15 ? 3 : 0;
        score += points;
        target.textContent = points ? '+' + points : '×';
        feedback.textContent = '➶ ' + --arrows + ' · ' + score + '/50';
        if (!arrows) {
            strip.stop();
            endRound('archery',score,score + '/50');
        } else strip.setGoal(20 + Math.random()*60);
    });
    shoot.focus();
    return strip.stop;
}

function derby() {
    const skill = world().trained;
    activityText(t('Шар бүсэд давхи. 6 гараагаар цэнхэр морийг түрүүл. Бэлтгэл ',
        'Tap in the gold zone. Beat the blue horse in six strides. Training ') + skill + '/5');
    const track = document.createElement('div');
    track.className = 'racetrack';
    const horses = ['🐎','🐎'].map(icon => {
        const horse = document.createElement('span');
        horse.textContent = icon;
        track.append(horse);
        return horse;
    });
    activity.append(track);
    const radius = 12 + skill * 2;
    const strip = timingStrip(60, radius, 1400);
    let strides = 0, distance = 0;
    const go = addButton(t('Давхих','Gallop'), () => {
        distance += strip.distance() <= radius ? 16 : 7;
        strides++;
        horses[0].style.left = distance + '%';
        horses[1].style.left = (12*strides) + '%';
        feedback.textContent = strides + '/6 · ' + distance + ' / ' + (12*strides);
        strip.setGoal(25 + Math.random()*50);
        if (strides === 6) {
            strip.stop();
            const win = distance > 72;
            endRound('derby', win ? distance : 0, (win ? t('Түрүүллээ!','You won!') : t('Дахин уралдаарай','Try again')) + ' · ' + distance + ' / 72');
        }
    });
    go.focus();
    return strip.stop;
}

function fishing() {
    activityText(t('Хөвүүр доошлоход тат. 3 удаа дэгээгээ шиднэ.', 'Reel in when the float dips. You have three casts.'));
    const lake = activityText('🎣', 'lake');
    let phase = 'idle', timer, casts = 0, caught = 0;
    const cast = t('Дэгээ шидэх','Cast');
    const button = addButton(cast, () => {
        if (phase !== 'idle') return finish(phase === 'bite');
        casts++;
        phase = 'wait';
        lake.textContent = '🔴';
        button.textContent = t('Татах','Reel in');
        feedback.textContent = t('Хүлээгээрэй…', 'Wait…');
        timer = setTimeout(() => {
            phase = 'bite';
            lake.classList.add('bite');
            feedback.textContent = t('Одоо тат!', 'Reel now!');
            playTone(830);
            timer = setTimeout(() => finish(false), 1450);
        }, 900 + Math.random()*2600);
    });
    function finish(success) {
        clearTimeout(timer);
        phase = 'idle';
        lake.classList.remove('bite');
        if (success) caught++;
        lake.textContent = success ? '🐟' : '💧';
        button.textContent = cast;
        feedback.textContent = casts + '/3 · 🐟 ' + caught;
        if (casts === 3) endRound('fish',caught, '🐟 ' + caught + '/3');
    }
    button.focus();
    return () => clearTimeout(timer);
}

function blockGarden() {
    const grid = board(t('Дүрсний зүүн дээд буланг тавих нүдээ дар. 4 бүтэн мөр эсвэл багана үүсгэ.',
        'Tap the top-left cell for the shape. Complete four rows or columns.'),'garden');
    const shapes = [[[0,0]], [[0,0],[0,1]], [[0,0],[1,0]], [[0,0],[0,1],[1,0]], [[0,0],[1,0],[0,1],[1,1]]];
    const preview = activityText('', 'next-block');
    const filled = new Set();
    let shape = shapes[1], cleared = 0;
    const cells = Array.from({length:36}, (_,i) => {
        const cell = addButton('', () => place(i),grid);
        cell.setAttribute('aria-label', (1+Math.floor(i/6)) + ' × ' + (i%6+1));
        return cell;
    });
    function fits(i) {
        return shape.every(([y,x]) => i%6+x < 6 && i+6*y+x < 36 && !filled.has(i+6*y+x));
    }
    function paint() {
        cells.forEach((cell,i) => {
            cell.classList.toggle('planted', filled.has(i));
            cell.disabled = !fits(i);
        });
        preview.textContent = [0,1].map(r => [0,1].map(c =>
            shape.some(([y,x]) => r===y && c===x) ? '■' : '·').join(' ')).join('\n');
        feedback.textContent = cleared + '/4';
        if (cleared >= 4 || cells.every(c => c.disabled)) {
            endRound('blocks', cleared >= 4 ? cleared : 0, cleared >= 4 ? t('Боллоо!', 'Cleared!') : t('Зай дууслаа', 'No room left'));
        }
    }
    function place(i) {
        shape.forEach(([y,x]) => filled.add(i+6*y+x));
        const remove = new Set();
        for (let n=0; n<6; n++) {
            for (const vertical of [false,true]) {
                const line = Array.from({length:6}, (_,j) => vertical ? n+j*6 : n*6+j);
                if (line.every(v => filled.has(v))) {
                    cleared++;
                    line.forEach(v => remove.add(v));
                }
            }
        }
        remove.forEach(v => filled.delete(v));
        shape = randomItem(shapes);
        paint();
    }
    paint();
}

function maze() {
    const grid = board(t('Сумаар хөдөлж гэртээ хүрээрэй.', 'Follow the path home using the arrows.'), 'labyrinth');
    const tiles = Array.from({length:121}, () => grid.appendChild(document.createElement('span')));
    const paths = new Set([0]);
    // Randomized depth-first carving connects every even-coordinate cell.
    function carve(index) {
        for (const step of shuffle([-1,1,11,-11])) {
            const next = index + 2*step;
            if (next < 0 || next >= 121 || paths.has(next) || Math.abs(next%11-index%11)>2) continue;
            paths.add(index+step);
            paths.add(next);
            carve(next);
        }
    }
    carve(0);
    paths.forEach(i => tiles[i].className = 'path');
    tiles[120].textContent = '⌂';
    let position = 0, steps = 0;
    tiles[0].textContent = '●';
    return arrows(['Left','Up','Down','Right'], direction => {
        if (position === 120) return;
        const next = position + {Left:-1, Up:-11, Down:11, Right:1}[direction];
        if (!paths.has(next) || Math.abs(next%11-position%11)>1) return;
        tiles[position].textContent = '·';
        tiles[next].textContent = '●';
        position = next;
        feedback.textContent = t('Алхам ', 'Steps ') + ++steps;
        if (next === 120) endRound('maze',Math.max(1,200-steps), t('Гэртээ ирлээ!','Home!') + ' · ' + steps);
    });
}

function treasure() {
    const grid = board(t('7 оролдлогоор эрдэнэс ол. Тоо нь босоо, хэвтээ алхмын нийлбэр.',
        'Find treasure in seven tries. Each number is the total horizontal and vertical distance.'), 'garden');
    const goal = Math.floor(Math.random()*36);
    let tries = 7;
    for (let i=0; i<36; i++) {
        const cell = addButton('·', () => {
            const distance = Math.abs(i%6-goal%6) + Math.abs(Math.floor(i/6)-Math.floor(goal/6));
            cell.textContent = distance || '💎';
            cell.disabled = true;
            cell.setAttribute('aria-label',String(distance));
            feedback.textContent = t('Үлдсэн оролдлого ','Tries left ') + --tries;
            if (!distance || !tries) {
                grid.children[goal].textContent = '💎';
                endRound('treasure', distance ? 0 : tries+1, distance ? t('Энд байжээ!', 'Here it was!') : t('Оллоо!', 'Found it!'));
            }
        },grid);
        cell.setAttribute('aria-label', (1+Math.floor(i/6)) + ' × ' + (i%6+1));
    }
}

function sketch() {
    activityText(t('Зургаа зурж, PNG хэлбэрээр хадгалаарай.', 'Draw a picture and save it as a PNG.'));
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 720;
    canvas.className = 'sketch';
    activity.append(canvas);
    const ctx = canvas.getContext('2d');
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    const color = document.createElement('input');
    color.type = 'color';
    color.value = '#134e55';
    color.setAttribute('aria-label', t('Өнгө','Color'));
    const size = document.createElement('input');
    size.type = 'range';
    size.min = 3;
    size.max = 70;
    size.value = 14;
    size.setAttribute('aria-label',t('Бийр','Brush size'));
    activity.append(color,size);
    let pointer, strokes = 0, rewarded = false;
    function clear() {
        ctx.fillStyle = '#fff6dc';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        strokes = 0;
    }
    function line(event) {
        if (event.pointerId !== pointer) return;
        const rect = canvas.getBoundingClientRect();
        ctx.lineTo((event.clientX-rect.left)*canvas.width/rect.width, (event.clientY-rect.top)*canvas.height/rect.height);
        ctx.stroke();
    }
    canvas.onpointerdown = event => {
        pointer = event.pointerId;
        canvas.setPointerCapture(pointer);
        ctx.strokeStyle = color.value;
        ctx.lineWidth = Number(size.value);
        ctx.beginPath();
        line(event);
    };
    canvas.onpointermove = line;
    canvas.onpointerup = event => {
        if (pointer !== event.pointerId) return;
        line(event);
        strokes++;
        pointer = null;
    };
    canvas.onpointercancel = () => pointer = null;
    clear();
    addButton(t('Арилгах','Clear'), clear);
    addButton(t('Зураг татах','Download PNG'), () => {
        if (!strokes) {
            feedback.textContent = t('Эхлээд зурна уу.', 'Draw something first.');
            return;
        }
        downloadCanvas(canvas,'nomadverse-sketch.png');
        feedback.textContent = t('Бүтээл бэлэн!', 'Artwork ready!');
        if (!rewarded) award('draw',10,strokes);
        rewarded = true;
    });
}

function mathSprint() {
    activityText(t('30 секундэд аль болох олон бодлого зөв бод.', 'Solve as many as you can in 30 seconds.'));
    const status = activityText('30', 'timer');
    let timer, deadline, score = 0, done = false;
    function tick() {
        const remaining = Math.max(0, Math.ceil((deadline-performance.now())/1000));
        status.textContent = '⏱ ' + remaining + ' · ✓ ' + score;
        if (!remaining && !done) {
            done = true;
            clearInterval(timer);
            endRound('math',score,t('Зөв хариулт ', 'Correct answers ') + score);
        }
    }
    const box = document.createElement('div');
    activity.append(box);
    function ask() {
        box.replaceChildren();
        const a = Math.floor(Math.random()*30)+9;
        const b = Math.floor(Math.random()*8)+1;
        const plus = Math.random()<0.5;
        const solution = plus ? a+b : a-b;
        const prompt = document.createElement('strong');
        prompt.textContent = a + (plus ? ' + ' : ' − ') + b + ' = ?';
        box.append(prompt);
        for (const answer of shuffle([solution,solution+randomItem([1,2,4]),solution-1])) {
            addButton(String(answer), () => {
                tick();
                if (done) return;
                if (answer === solution) score++;
                feedback.textContent = answer === solution ? '✓' : t('Зөв хариу ', 'Answer ') + solution;
                tick();
                ask();
            },box);
        }
        box.querySelector('button').focus({preventScroll:true});
    }
    addButton(t('Эхлэх','Start'), () => {
        deadline = performance.now() + 30000;
        timer = setInterval(tick,200);
        ask();
    },box);
    return () => clearInterval(timer);
}

function memoryTrail() {
    const pad = board(t('Гэрэлтэх дарааллыг санаж давт. 5 үе тоглоно.', 'Repeat the flashing sequence. Complete five rounds.'), 'trail');
    const sequence = [];
    let timer, index = 0;
    const keys = ['★','◆','▲','●'].map((icon,i) => addButton(icon, () => {
        if (i !== sequence[index]) {
            endRound('mind',0,t('Дараалал зөрлөө.', 'Different sequence.'));
            return;
        }
        index++;
        if (index === sequence.length) {
            if (sequence.length === 5) endRound('mind',5,'5 / 5 ✓');
            else show();
        }
    },pad));
    keys.forEach(key => key.disabled = true);
    function show() {
        sequence.push(Math.floor(Math.random()*4));
        keys.forEach(key => key.disabled = true);
        index = 0;
        feedback.textContent = sequence.length + '/5 · ' + t('Ажигла','Watch');
        function flash(n) {
            if (n === sequence.length) {
                keys.forEach(key => key.disabled = false);
                feedback.textContent = sequence.length + '/5 · ' + t('Давт','Repeat');
                return;
            }
            const key = keys[sequence[n]];
            key.classList.add('lit');
            playTone(300+sequence[n]*100);
            timer = setTimeout(() => {
                key.classList.remove('lit');
                timer = setTimeout(() => flash(n+1),220);
            },480);
        }
        timer = setTimeout(() => flash(0),450);
    }
    addButton(t('Эхлэх','Start'), e => {
        e.currentTarget.remove();
        show();
    });
    return () => clearTimeout(timer);
}
