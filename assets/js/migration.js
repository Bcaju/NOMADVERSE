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
        activity.append(scene);attachValleyWeather(canvas,state,draw);
        const select = document.createElement('select');
        select.setAttribute('aria-label',t('Машин','Vehicle'));
        migrationNames.forEach((name,i) => select.add(new Option(name,i)));
        select.value = state.vehicle;
        select.onchange = () => {state.vehicle=Number(select.value);localStorage.setItem(migrationKey,JSON.stringify(state));draw?.();if(state.step===2)openMigration();};
        activity.append(select);
        if([1,2,4].includes(state.step)) attachGerCargo(state,canvas,draw);
        if(state.step===3 && typeof ManualVehicle !== 'undefined' && state.vehicle<2){attachManualDrive(canvas,state,draw,feedback);select.onchange=()=>{state.vehicle=Number(select.value);localStorage.setItem(migrationKey,JSON.stringify(state));openMigration();};}else if(state.step===3){const drive=addButton(t('Урагш явах','Drive forward'),()=>{state.distance=(state.distance||0)+1;localStorage.setItem(migrationKey,JSON.stringify(state));draw?.();feedback.textContent=Math.min(state.distance,20)+'/20';});drive.id='drive';}
        if (state.step < 5) addButton(t('Даалгаврыг биелүүлэх','Complete task'),() => {
            if ((state.step === 0 && state.vehicle !== 0) || (state.step === 2 && state.vehicle !== 1)) {
                feedback.textContent = t(state.step === 0 ? 'Эхлээд УАЗ 469 сонгоно уу.' : 'Ачаагаа Porter 2-т ачна уу.',
                    state.step === 0 ? 'Choose UAZ 469 to scout.' : 'Choose Porter 2 for the load.');
                return;
            }
            if(state.step===1 && !gerParts.every(([id])=>state.parts?.[id]==='ground') ||
               state.step===2 && (!gerParts.every(([id])=>state.parts?.[id]==='loaded') || !state.secured) ||
               state.step===4 && !gerParts.every(([id])=>state.parts?.[id]==='built')){
                feedback.textContent=t('Эд ангийн бүх үйлдлийг дуусгана уу.','Finish all ger part actions.');return;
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
 const car=new ManualVehicle(state.vehicle===1?'porter':'uaz');if(state.vehicle===1)car.cargo=gerParts.reduce((sum,[id,mn,en,kg])=>sum+(state.parts?.[id]==='loaded'?kg:0),0);
 const savedCar=state.driveSave;if(savedCar?.vehicle===state.vehicle){for(const k of ['x','z','heading','fuel'])if(Number.isFinite(savedCar[k]))car[k]=savedCar[k];}
 const conditions=[['Хуурай','Dry',1,0],['Шавар','Mud',.45,.04],['Цас','Snow',.3,.02],['Элс','Sand',.55,.06],['Өгсүүр','Uphill',.8,.12]];
 const terrain=document.createElement('select');terrain.setAttribute('aria-label','Terrain');conditions.forEach((v,i)=>terrain.add(new Option(t(v[0],v[1]),i)));terrain.value=String(state.terrain||0);terrain.onchange=()=>{state.terrain=Number(terrain.value);};canvas.after(terrain);
 let audio,osc,gain;function sound(){try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();osc=audio.createOscillator();gain=audio.createGain();osc.type='triangle';gain.gain.value=0;osc.connect(gain);gain.connect(audio.destination);osc.start();}audio.resume().catch(()=>{});}catch{}}
 const keys=new Set();canvas.tabIndex=0;canvas.setAttribute('aria-label','Driving controls: W A S D, Shift, I, N, R, 1–5, Space');
 const hud=document.createElement('p');canvas.after(hud);
 let seated=false;const allowed=new Set(['w','a','s','d','shift','i','n','r','1','2','3','4','5',' ','e','c','h','l']);
 canvas.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!allowed.has(k))return;e.preventDefault();keys.add(k);if(e.repeat)return;action(k);});
 function action(k){if(k==='l'){state.lights=!state.lights;return;}if(k==='h'){sound();if(audio){const horn=audio.createOscillator(),volume=audio.createGain();horn.frequency.value=320;volume.gain.value=.12;horn.connect(volume);volume.connect(audio.destination);horn.start();horn.stop(audio.currentTime+.3);}return;}if(k==='e'){if(Math.abs(car.speed)<.2){seated=!seated;keys.clear();}return;}if(k==='c'){state.camera=state.camera?0:3;return;}if(!seated)return;if(k==='i'){car.ignition();sound();}if(/^[1-5nr]$/.test(k)){const g=k==='n'?0:k==='r'?-1:Number(k);if(!car.shift(g,keys.has('shift')?1:0))feedback.textContent=t('Clutch гишгэнэ үү. Араагаа шалгана уу.','Press clutch and check gear.');}}
 addTouchControls(canvas,keys,action,[['E','e'],['Camera','c'],['Horn','h'],['Lights','l'],['Start','i'],['Clutch','shift'],['Gas','w'],['Brake','s'],['←','a'],['→','d'],['Handbrake',' '],['N','n'],['1','1'],['2','2'],['3','3'],['4','4'],...(state.vehicle===1?[['5','5']]:[]),['R','r']]);
 canvas.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));canvas.addEventListener('blur',()=>keys.clear());
 let last=performance.now(),saved=0;
 function frame(now){if(!canvas.isConnected){audio?.close();return;}const dt=Math.min(.1,(now-last)/1000);last=now;const condition=conditions[state.terrain]||conditions[0];car.tick(dt,{gas:seated?+keys.has('w'):0,brake:seated?+keys.has('s'):1,clutch:seated?+keys.has('shift'):1,steer:seated?(+keys.has('d')-+keys.has('a')):0,handbrake:!seated||keys.has(' '),grip:condition[2],slope:condition[3]});
 state.distance=(state.distance||0)+Math.max(0,car.speed)*dt;state.driveX=car.x;state.driveZ=car.z;state.driveHeading=car.heading;state.wheelAngle=((state.wheelAngle||0)+car.speed*dt/.26)%(Math.PI*2);state.driveSave={vehicle:state.vehicle,x:car.x,z:car.z,heading:car.heading,fuel:car.fuel};if(audio&&gain&&osc){osc.frequency.setTargetAtTime(25+car.rpm/30,audio.currentTime,.05);gain.gain.setTargetAtTime(car.running?.045:0,audio.currentTime,.05);}
 hud.textContent=(seated?t('Жолооч','Driver'):t('E — машинд суух','E — enter vehicle'))+' | '+(car.running?'ON':'OFF')+' | '+Math.round(Math.abs(car.speed)*3.6)+' km/h | '+Math.round(car.rpm)+' RPM | '+(car.gear===0?'N':car.gear===-1?'R':car.gear)+' | '+car.fuel.toFixed(1)+' L | '+Math.min(20,Math.floor(state.distance))+'/20';
 if(now-saved>1000){saved=now;try{localStorage.setItem(migrationKey,JSON.stringify(state));}catch{}}
 draw?.();requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
}

const gerParts=[['cover','Бүрээс','Cover',90],['poles','Унь','Roof poles',120],['crown','Тооно','Crown',45],['pillars','Багана','Pillars',35],['walls','Хана','Walls',160]];
function attachGerCargo(state,canvas,draw){
 state.parts ||= Object.fromEntries(gerParts.map(([id])=>[id,state.step===1?'built':state.step===2?'ground':'loaded']));
 const panel=document.createElement('section');activity.append(panel);
 const player=attachCampPlayer(canvas,state,draw,()=>render());
 function save(){localStorage.setItem(migrationKey,JSON.stringify(state));render();draw?.();}
 function render(){
 panel.replaceChildren();const status=document.createElement('p');
 const weight=gerParts.reduce((sum,[id,mn,en,kg])=>sum+(state.parts[id]==='loaded'?kg:0),0);
 status.textContent=t('Ачаа','Cargo')+': '+weight+' kg / 1000 kg';panel.append(status);
 const order=state.step===4?[...gerParts].reverse():gerParts;
 for(const [id,mn,en,kg] of order){
 const row=document.createElement('p'),button=document.createElement('button');button.type='button';
 const current=state.parts[id];row.textContent=t(mn,en)+' · '+kg+' kg · ';
 const next=state.step===1&&current==='built'?'ground':state.step===2&&current==='ground'?'carried':state.step===2&&current==='carried'?'loaded':state.step===4&&current==='loaded'?'carried':state.step===4&&current==='carried'?'ground':state.step===4&&current==='ground'?'built':null;
 const labels={built:['Угсрах','Assemble'],ground:state.step===1?['Буулгах','Dismantle']:['Газарт тавих','Put down'],carried:['Өргөж зөөх','Carry'],loaded:['Ачих','Load']};
 const states={built:['Угсарсан','Built'],ground:['Газарт','On ground'],carried:['Гарт','Carrying'],loaded:['Ачсан','Loaded']};
 button.textContent=next?t(...labels[next]):t(...states[current]);
 const previous=order.slice(0,order.findIndex(p=>p[0]===id));
 button.disabled=!next||(state.step===1&&previous.some(([p])=>state.parts[p]!=='ground'))||(state.step===4&&next==='built'&&previous.some(([p])=>state.parts[p]!=='built'))||(next==='carried'&&Object.values(state.parts).includes('carried'))||(next==='loaded'&&(state.vehicle!==1||weight+kg>1000));
 button.onclick=()=>{const truckAction=next==='loaded'||current==='loaded';if(!player.near(truckAction?'truck':'ger')){feedback.textContent=t('Эхлээд ойртож очно уу.','Walk closer first.');canvas.focus();return;}state.parts[id]=next;state.secured=false;save();};row.append(button);panel.append(row);
 }
 if(state.step===2){const secure=document.createElement('button');secure.type='button';secure.textContent=state.secured?t('Бэхэлсэн','Secured'):t('Ачаа бэхлэх','Secure cargo');secure.disabled=state.secured||state.vehicle!==1||!gerParts.every(([id])=>state.parts[id]==='loaded');secure.onclick=()=>{state.secured=true;save();};panel.append(secure);}
 }
 render();
}

function attachCampPlayer(canvas,state,draw,onMove){
 state.player={x:-7,z:state.step===4?-27:-5};canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Camp movement: W A S D, Shift to run');
 const hint=document.createElement('p');hint.textContent=t('Зураг дээр дарж W A S D-аар алхана. Shift — гүйх.','Focus the scene and use W A S D to walk. Shift to run.');canvas.after(hint);
 const keys=new Set(),allowed=new Set(['w','a','s','d','shift']);
 canvas.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(allowed.has(k)){e.preventDefault();keys.add(k);}});
 canvas.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));canvas.addEventListener('blur',()=>keys.clear());
 addTouchControls(canvas,keys,()=>{},[['↑','w'],['←','a'],['↓','s'],['→','d'],['Run','shift']]);
 let last=performance.now();
 function frame(now){if(!canvas.isConnected)return;const dt=Math.min(.1,(now-last)/1000);last=now;
 const dx=+keys.has('d')-+keys.has('a'),dz=+keys.has('s')-+keys.has('w'),length=Math.hypot(dx,dz);
 if(length){const speed=keys.has('shift')?6:3;state.player.x=Math.max(-15,Math.min(15,state.player.x+dx/length*speed*dt));state.player.z=Math.max(-32,Math.min(8,state.player.z+dz/length*speed*dt));draw?.();}
 requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
 return {near(target){const x=target==='truck'?-2:-7,z=target==='truck'?(state.vehicle===1?3:-3):(state.step===4?-27:-8);return Math.hypot(state.player.x-x,state.player.z-z)<4;}};
}

function addTouchControls(canvas,keys,action,controls){
 const panel=document.createElement('div');panel.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:8px;margin:12px 0;touch-action:none';
 const held=new Set(['w','a','s','d','shift',' ']);
 for(const [label,key] of controls){
 const button=document.createElement('button');button.type='button';button.textContent=label;button.style.cssText='min-width:48px;min-height:54px;touch-action:none;user-select:none;border-radius:10px;font-weight:600';
 if(held.has(key)){
 button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);keys.add(key);button.setAttribute('aria-pressed','true');});
 const release=()=>{keys.delete(key);button.setAttribute('aria-pressed','false');};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,release);
 }else{button.addEventListener('pointerdown',e=>e.preventDefault());button.addEventListener('click',()=>action(key));}
 panel.append(button);
 }
 canvas.after(panel);
}

function attachValleyWeather(canvas,state,draw){
 const panel=document.createElement('div'),select=document.createElement('select'),clock=document.createElement('input');
 select.setAttribute('aria-label','Weather');for(const [v,mn,en] of [['clear','Цэлмэг','Clear'],['rain','Бороо','Rain'],['snow','Цас','Snow'],['fog','Манан','Fog'],['wind','Салхи','Wind']])select.add(new Option(t(mn,en),v));
 select.value=state.weather||'clear';clock.type='range';clock.min=0;clock.max=23;clock.value=state.hour??12;clock.setAttribute('aria-label','Time of day');
 const label=document.createElement('span');panel.append(select,clock,label);canvas.parentElement.after(panel);
 const overlay=document.createElement('canvas');overlay.width=canvas.width;overlay.height=canvas.height;overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';canvas.parentElement.style.position='relative';canvas.parentElement.append(overlay);
 const ctx=overlay.getContext('2d');let last=performance.now();
 function save(){try{localStorage.setItem(migrationKey,JSON.stringify(state));}catch{}}
 select.onchange=()=>{state.weather=select.value;save();};clock.oninput=()=>{state.hour=Number(clock.value);save();};
 function frame(now){if(!canvas.isConnected)return;const dt=Math.min(.1,(now-last)/1000);last=now;state.hour=((state.hour??12)+dt/60)%24;clock.value=Math.floor(state.hour);label.textContent=Math.floor(state.hour)+':00';draw?.();
 if(ctx){ctx.clearRect(0,0,overlay.width,overlay.height);const w=overlay.width,h=overlay.height;const weather=state.weather;
 if(['rain','snow','wind'].includes(weather)){ctx.strokeStyle=weather==='rain'?'rgba(180,210,235,.65)':'rgba(255,255,255,.75)';ctx.fillStyle=ctx.strokeStyle;for(let i=0;i<65;i++){const x=(i*137+now*(weather==='wind'?.16:.025))%w,y=(i*79+now*(weather==='rain'?.5:.05))%h;if(weather==='snow'){ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}else{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(weather==='wind'?20:5),y+(weather==='wind'?2:15));ctx.stroke();}}}
 if(state.camera&&state.step===3){ctx.fillStyle='#293039';ctx.fillRect(0,h*.83,w,h*.17);ctx.strokeStyle='#111';ctx.lineWidth=12;ctx.beginPath();ctx.arc(w*.5,h*.95,h*.14,0,Math.PI*2);ctx.stroke();}}
 requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
}
