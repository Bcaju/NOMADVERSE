// A small, playable migration through the valley. Progress stays in this browser.
const migrationKey = 'nomadverse.migration';
const migrationNames = ['УАЗ 469','Porter 2','Фургон','Prius 20','Prius 30'];
function migrationState() {
    try {
        const value = JSON.parse(localStorage.getItem(migrationKey));
        if (Number.isInteger(value?.step) && value.step >= 0 && value.step <= 5 &&
            Number.isInteger(value?.vehicle) && value.vehicle >= 0 && value.vehicle < 5) return value;
    } catch {}
    return {step:0,vehicle:0};
}
function openMigration() {
    openActivity(t('Нүүдлийн зам','Migration route'), () => {
        const state = migrationState();
        const steps = [
            ['УАЗ-аар шинэ бууц шинжих','Scout a campsite with the UAZ'],
            ['Бүрээс, унь, тооно, ханыг буулгах','Take down the cover, poles, crown and walls'],
            ['Гэрийн эд ангиа Porter-т тэнцүүлж ачих','Balance the ger parts on the Porter'],
            ['Цуваагаар шинэ бууцанд хүрэх','Drive the convoy to the new campsite'],
            ['Гэрээ дахин босгож гал түлэх','Rebuild the ger and light the stove']
        ];
        const description = document.createElement('p');
        description.textContent = state.step === 5 ? t('Нүүдэл амжилттай дууслаа!','The move is complete!') :
            (state.step+1) + '/5 · ' + t(...steps[state.step]);
        activity.append(description);
        const scene = document.createElement('div');
        scene.className = 'migration-scene';
        const canvas=document.createElement('canvas');canvas.width=720;canvas.height=400;canvas.style.width='100%';canvas.style.borderRadius='12px';scene.append(canvas);const draw=valley3D(canvas,state);if(!draw)scene.innerHTML=vista(world());
        activity.append(scene);
        const select = document.createElement('select');
        select.setAttribute('aria-label',t('Машин','Vehicle'));
        migrationNames.forEach((name,i) => select.add(new Option(name,i)));
        select.value = state.vehicle;
        select.onchange = () => {state.vehicle=Number(select.value);localStorage.setItem(migrationKey,JSON.stringify(state));draw?.();};
        activity.append(select);if(state.step===3){const drive=addButton(t('Урагш явах','Drive forward'),()=>{state.distance=(state.distance||0)+1;localStorage.setItem(migrationKey,JSON.stringify(state));draw?.();feedback.textContent=Math.min(state.distance,20)+'/20';});drive.id='drive';}
        if (state.step < 5) addButton(t('Даалгаврыг биелүүлэх','Complete task'),() => {
            if ((state.step === 0 && state.vehicle !== 0) || (state.step === 2 && state.vehicle !== 1)) {
                feedback.textContent = t(state.step === 0 ? 'Эхлээд УАЗ 469 сонгоно уу.' : 'Ачаагаа Porter 2-т ачна уу.',
                    state.step === 0 ? 'Choose UAZ 469 to scout.' : 'Choose Porter 2 for the load.');
                return;
            }
            if(state.step===3&&(state.distance||0)<20){feedback.textContent=t('Шинэ бууц хүртэл 20 алхам явна уу.','Drive 20 steps to the new campsite.');return;}state.step++;
            localStorage.setItem(migrationKey,JSON.stringify(state));
            openMigration();
        });
        else addButton(t('Дахин нүүх','Move again'),() => {
            localStorage.setItem(migrationKey,JSON.stringify({step:0,vehicle:0}));
            openMigration();
        });
    },false);
}
