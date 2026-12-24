const profile = get('#profile');
const theme = get('#theme');
const sound = get('#sound');
const avatars = ['🦅', '🐎', '🐪', '🐺', '🦌', '🐾'];
const themes = ['dark', 'light', 'neon'];
let mode = Math.max(0, themes.indexOf(read('theme')));
let nickname = read('name') || '';
let avatar = read('avatar') || avatars[0];
let enabled = read('sound') === 'yes';
let audio;
let rounds = Number(read('rounds'));
let lastDay = Number(read('lastDay'));
let streak = Number(read('streak'));

function playTone(hz) {
    if (!enabled || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = hz;
    gain.gain.value = 0.045;
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.16);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.17);
}

function recordFinish() {
    rounds++;
    if (lastDay !== today()) {
        streak = lastDay === today() - 1 ? streak + 1 : 1;
        lastDay = today();
    }
    for (const [id, value] of Object.entries({rounds, streak, lastDay})) save(id, value);
    if (streak >= 3) save('threeDays', 'yes');
    playTone(880);
}

function settings() {
    document.documentElement.dataset.theme = themes[mode];
    profile.textContent = avatar + ' ' + (nickname || t('Профайл', 'Profile'));
    theme.textContent = t(['◐ Харанхуй', '☀ Гэрэлтэй', '✧ Неон', 'Говийн үдэш', 'Хөх нуур'], ['◐ Dark', '☀ Light', '✧ Neon', 'Gobi sunset', 'Blue lake'])[mode];
    sound.setAttribute('aria-pressed', enabled);
    profile.hidden = theme.hidden = sound.hidden = false;
}

theme.onclick = () => {
    mode = (mode + 1) % themes.length;
    save('theme', themes[mode]);
    settings();
};
sound.onclick = () => {
    enabled = !enabled;
    save('sound', enabled ? 'yes' : 'no');
    settings();
    playTone(660);
};
activity.addEventListener('click', event => {
    if (event.target.matches('button') && !event.target.closest('.piano')) playTone(330);
});
profile.onclick = () => openActivity(t('Миний профайл', 'My profile'), () => {
    const label = document.createElement('label');
    label.textContent = t('Хоч нэр', 'Nickname');
    const input = document.createElement('input');
    input.maxLength = 18;
    input.value = nickname;
    label.append(input);
    activity.append(label);
    let selected = avatar;
    const picker = document.createElement('div');
    picker.className = 'avatars';
    activity.append(picker);
    for (const icon of avatars) {
        const choice = addButton(icon, () => {
            selected = icon;
            for (const option of picker.children) option.setAttribute('aria-pressed', option === choice);
        }, picker);
        choice.setAttribute('aria-pressed', icon === selected);
    }
    addButton(t('Хадгалах', 'Save'), () => {
        avatar = selected;
        nickname = input.value.trim();
        save('name', nickname);
        save('avatar', avatar);
        settings();
        dialog.close();
    });
    addButton(t('Оноо ба статистик', 'Scores & stats'), showStats);
    addButton(t('Нөөцлөх / Сэргээх','Backup / restore'), openBackup);
    addButton(t('Амжилт ба цол', 'Badges & rank'), openBadges);
    addButton(t('Миний дүр','My character'), designCharacter);
    const stats = document.createElement('p');
    const days = today() - lastDay > 1 ? 0 : streak;
    stats.textContent = xp + ' XP · ' + t('Амжилт ', 'Finishes ') + rounds + t(' · Дараалсан өдөр ', ' · Day streak ') + days;
    activity.append(stats);
    for (const [earned, mn, en] of [
        [xp > 0, 'Анхны алхам · XP авах', 'First steps · earn XP'],
        [xp >= 100, 'Аялагч · 100 XP', 'Explorer · 100 XP'],
        [rounds >= 10, 'Тууштай · 10 амжилт', 'Dedicated · 10 finishes'],
        [read('threeDays') || streak >= 3, 'Гал · 3 өдөр дараалан', 'On fire · 3 days in a row']
    ]) {
        const badge = document.createElement('div');
        badge.textContent = (earned ? '🏅 ' : '🔒 ') + t(mn, en);
        activity.append(badge);
    }
}, false);
language.addEventListener('click', settings);
settings();

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
        function ready() {
            get('#offline').textContent = t('Офлайн ашиглахад бэлэн', 'Ready offline');
        }
        ready();
        language.addEventListener('click', ready);
    }).catch(() => console.warn('Offline cache unavailable'));
}
window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    const install = get('#install');
    install.hidden = false;
    install.onclick = async () => {
        install.hidden = true;
        await event.prompt();
    };
});
