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
        activity.append(select);if(state.step===3 && typeof ManualVehicle !== 'undefined' && state.vehicle<2){attachManualDrive(canvas,state,draw,feedback);select.onchange=()=>{state.vehicle=Number(select.value);localStorage.setItem(migrationKey,JSON.stringify(state));openMigration();};}else if(state.step===3){const drive=addButton(t('Урагш явах','Drive forward'),()=>{state.distance=(state.distance||0)+1;localStorage.setItem(migrationKey,JSON.stringify(state));draw?.();feedback.textContent=Math.min(state.distance,20)+'/20';});drive.id='drive';}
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

// Keyboard controller is scoped to the migration canvas and stops when it is removed.
function attachManualDrive(canvas,state,draw,feedback){
 const car=new ManualVehicle(state.vehicle===1?'porter':'uaz');
 const keys=new Set();canvas.tabIndex=0;canvas.setAttribute('aria-label','Driving controls: W A S D, Shift, I, N, R, 1–5, Space');
 const hud=document.createElement('p');canvas.after(hud);
 const allowed=new Set(['w','a','s','d','shift','i','n','r','1','2','3','4','5',' ']);
 canvas.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!allowed.has(k))return;e.preventDefault();keys.add(k);if(e.repeat)return;if(k==='i')car.ignition();if(/^[1-5nr]$/.test(k)){const g=k==='n'?0:k==='r'?-1:Number(k);if(!car.shift(g,keys.has('shift')?1:0))feedback.textContent=t('Clutch гишгэнэ үү. Араагаа шалгана уу.','Press clutch and check gear.');}});
 canvas.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));canvas.addEventListener('blur',()=>keys.clear());
 let last=performance.now(),saved=0;
 function frame(now){if(!canvas.isConnected)return;const dt=Math.min(.1,(now-last)/1000);last=now;car.tick(dt,{gas:+keys.has('w'),brake:+keys.has('s'),clutch:+keys.has('shift'),steer:+keys.has('d')-+keys.has('a'),handbrake:keys.has(' ')});
 state.distance=(state.distance||0)+Math.max(0,car.speed)*dt;state.driveX=car.x;state.driveZ=car.z;state.driveHeading=car.heading;
 hud.textContent=(car.running?'ON':'OFF')+' | '+Math.round(Math.abs(car.speed)*3.6)+' km/h | '+Math.round(car.rpm)+' RPM | '+(car.gear===0?'N':car.gear===-1?'R':car.gear)+' | '+Math.min(20,Math.floor(state.distance))+'/20';
 if(now-saved>1000){saved=now;try{localStorage.setItem(migrationKey,JSON.stringify(state));}catch{}}
 draw?.();requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
}
