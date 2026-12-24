// Only the app's known storage keys are portable. Validate the entire file before a write.
const backupKeys = [
    'language','theme','sound','name','avatar','favorites','ledger','reading',
    'xp','completed','streak','lastDay','rounds','threeDays', ...Object.keys(books)
];

function snapshot() {
    const values = {};
    for (const key of backupKeys) {
        const value = read(key);
        if (value !== null) values[key] = value;
    }
    return {app:'NOMADVERSE', version:3, values};
}

function validSetting(key, value) {
    if (typeof value !== 'string') return false;
    switch (key) {
        case 'theme': return ['dark','light','neon','sunset','lake'].includes(value);
        case 'language': return ['mn','en'].includes(value);
        case 'sound': return ['yes','no'].includes(value);
        case 'threeDays': return value === 'yes';
        case 'name': return value.length <= 18;
        case 'avatar': return [...avatars,'🦊','🦉','🐆'].includes(value);
        case 'favorites': return value.length <= 256 && (!value || value.split(',').every(id =>
            [...cards].some(card => card.id === id)));
        case 'ledger': return validLedger(JSON.parse(value));
        case 'reading': return validReading(JSON.parse(value));
        default: return /^\d{1,10}$/.test(value);
    }
}

function parseBackup(file) {
    const {app,version,values} = JSON.parse(file);
    if (app !== 'NOMADVERSE' || ![2,3].includes(version) || !values || Array.isArray(values) ||
        typeof values !== 'object' || !Object.keys(values).length ||
        !Object.entries(values).every(([key,value]) => backupKeys.includes(key) && validSetting(key,value))) {
        throw new Error('Invalid backup');
    }
    return values;
}

function applyBackup(values) {
    for (const key of backupKeys) {
        if (Object.hasOwn(values,key)) localStorage.setItem('nomadverse.' + key, values[key]);
        else localStorage.removeItem('nomadverse.' + key);
    }
}

function openBackup() {
    openActivity(t('Нөөц хуулбар','Backup'), () => {
        activityText(t('Энэ файлд хоч нэр, амжилт, тохиргоо болон номын тэмдэглэгээ орно. Хувийн файлаа найдвартай хадгална уу.',
            'This file includes your nickname, progress, preferences and bookmarks. Keep it private.'));
        addButton(t('JSON файл татах','Download JSON'), () => {
            const link = document.createElement('a');
            const file = new Blob([JSON.stringify(snapshot())], {type:'application/json'});
            link.href = URL.createObjectURL(file);
            link.download = 'nomadverse-backup.json';
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        });
        const label = document.createElement('label');
        label.textContent = t('Сэргээх файл сонгох','Choose a backup to restore');
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        label.append(input);
        activity.append(label);
        const restore = addButton(t('Одоогийн ахицыг солих', 'Replace current progress'), async () => {
            const file = input.files[0];
            let values;
            try {
                if (!file || file.size > 128000) throw new Error();
                values = parseBackup(await file.text());
            } catch {
                feedback.textContent = t('Файл буруу байна.', 'Invalid backup file.');
                return;
            }
            if (!restore.isConnected || !confirm(t('Энэ төхөөрөмжийн одоогийн ахицыг хуулбараар солих уу?',
                'Replace progress on this device with this backup?'))) return;
            const before = snapshot().values;
            try {
                applyBackup(values);
                location.reload();
            } catch {
                feedback.textContent = t('Хадгалах боломжгүй.', 'Storage unavailable.');
                applyBackup(before);
            }
        });
    }, false);
}
