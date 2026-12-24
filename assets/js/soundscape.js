// Offline recordings are decoded once, on demand. Only the user's own
// key presses are replayed in the studio.
// Offsets and lengths of the four recorded attacks in yatga.mp3, in seconds.
const samples = [[0,0.85],[1.97,0.85],[3.97,0.85],[5.97,0.85]];
const recordings = new Map();
const musicButton = get('#music');
let accompaniment = false;
let musicSource;
let inStudio = false;

function beginAudio() {
    if (!window.AudioContext) return false;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    return true;
}

function loadRecording(name) {
    if (!recordings.has(name)) {
        const decoded = fetch('assets/audio/' + name + '.mp3')
            .then(response => {
                if (!response.ok) throw new Error('Audio unavailable');
                return response.arrayBuffer();
            })
            .then(bytes => audio.decodeAudioData(bytes))
            .catch(error => {
                recordings.delete(name);
                throw error;
            });
        recordings.set(name,decoded);
    }
    return recordings.get(name);
}

function stopMusic() {
    musicSource?.stop();
    musicSource = null;
}

async function resumeMusic() {
    stopMusic();
    if (!accompaniment || inStudio || document.hidden || !beginAudio()) return;
    try {
        const buffer = await loadRecording('steppe');
        if (musicSource || !accompaniment || inStudio || document.hidden) return;
        const volume = audio.createGain();
        volume.gain.value = 0.32;
        volume.connect(audio.destination);
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(volume);
        source.onended = () => volume.disconnect();
        source.start();
        musicSource = source;
    } catch {
        accompaniment = false;
        musicButton.setAttribute('aria-pressed','false');
        musicButton.textContent = t('Аялгуу ачаалсангүй','Music unavailable');
    }
}

musicButton.disabled = !window.AudioContext;
musicButton.onclick = () => {
    accompaniment = !accompaniment;
    musicButton.setAttribute('aria-pressed',accompaniment);
    resumeMusic();
};
document.addEventListener('visibilitychange',resumeMusic);

function studio() {
    activityText(t('Товч дарж 16 хүртэл авиа бичээд сонсоорой. 5 удаа тогловол оноо авна.',
        'Tap the keys to record up to 16 sounds. Play five to earn points.'));
    if (!beginAudio()) {
        feedback.textContent = t('Энэ хөтөч дуу дэмжихгүй байна.', 'Audio is unavailable in this browser.');
        return;
    }
    inStudio = true;
    stopMusic();
    const bus = audio.createGain();
    bus.gain.value = 0.65;
    bus.connect(audio.destination);
    const line = activityText('♪','notes');
    const keys = document.createElement('div');
    keys.className = 'piano';
    activity.append(keys);
    const sequence = [];
    let rewarded = false;
    let timer, buffer;
    function playSample(i) {
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(bus);
        const [offset,duration] = samples[i];
        source.start(0,offset,duration);
    }
    for (const [i] of samples.entries()) {
        const key = addButton(String(i+1), () => {
            clearInterval(timer);
            playSample(i);
            if (sequence.length === 16) sequence.shift();
            sequence.push(i);
            line.textContent = sequence.map(n => n+1).join(' · ');
            if (!rewarded && sequence.length >= 5) {
                rewarded = true;
                award('studio',10,sequence.length);
            }
        },keys);
        key.disabled = true;
    }
    loadRecording('yatga').then(data => {
        buffer = data;
        for (const key of keys.children) key.disabled = false;
    }).catch(() => {
        if (keys.isConnected) feedback.textContent = t('Аудио ачаалсангүй.', 'Audio unavailable.');
    });
    addButton(t('▶ Сонсох','▶ Replay'), () => {
        clearInterval(timer);
        if (!sequence.length) return;
        let index = 0;
        timer = setInterval(() => {
            playSample(sequence[index++]);
            if (index === sequence.length) clearInterval(timer);
        },420);
    });
    addButton(t('Арилгах','Clear'), () => {
        clearInterval(timer);
        sequence.length = 0;
        line.textContent = '♪';
    });
    return () => {
        clearInterval(timer);
        bus.disconnect();
        inStudio = false;
        resumeMusic();
    };
}
