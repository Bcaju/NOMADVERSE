// The same SVG scene illustrates the home page, camp and shareable travel card.
const seasons = [
    ['Хавар','Spring','#80c694','#497f59','#c4df95'],
    ['Зун','Summer','#5bb18a','#246750','#b5d473'],
    ['Намар','Autumn','#edab58','#995533','#fbd98a'],
    ['Өвөл','Winter','#dcedfa','#8ab2cf','#ffffff']
];
const coats = ['#148b9b','#c24042','#805cc1','#116449'];
const skin = ['#f8c18e','#dfa271','#b9774c','#8a5136'];
const animals = [
    ['🐫','Тэмээ','Camel'], ['🐎','Адуу','Horse'], ['🐄','Үхэр','Cattle'],
    ['🐑','Хонь','Sheep'], ['🐐','Ямаа','Goat']
];
const companions = [
    ['🐺','Чоно','Wolf'], ['🦅','Бүргэд','Eagle'], ['🐆','Ирвэс','Snow leopard'],
    ['🐴','Монгол морь','Mongolian horse'], ['🐫','Тэмээ','Camel']
];

function seasonAt(date) {
    return Math.floor(((date.getMonth()+10)%12)/3);
}

function character([tone,deel,hat]) {
    const hats = [
        '<path fill="#263243" d="M17 24Q17 -4 42 5Q59 7 63 25L41 17Z"/>',
        '<path fill="#123653" d="M14 22 40 0 66 22Z"/><rect x="13" y="19" width="54" height="8" rx="4" fill="#efb14a"/><circle cx="40" cy="4" r="5" fill="#da4b3d"/>',
        '<rect x="13" y="6" width="54" height="23" rx="11" fill="#633928"/><rect x="10" y="16" width="60" height="14" rx="7" fill="#fff3d4"/>',
        '<path fill="#a74339" d="M14 25Q15 -2 42 4Q64 6 66 26Z"/><path fill="#feb74e" d="M10 21H68L78 29H10Z"/>'
    ];
    return `<g>
        <path fill="#382636" d="M19 93H37V116H9V108L19 105ZM43 93H61V105L71 108V116H43Z"/>
        <path fill="${coats[deel]}" stroke="#153142" stroke-width="2" d="M26 51 11 60 3 90 15 93 22 76 14 104H66L58 76 65 93 77 90 69 60 54 51Z"/>
        <path d="M27 52 50 62V99M18 78H62" stroke="#ffca59" fill="none" stroke-width="5"/>
        <circle cx="40" cy="33" r="24" fill="${skin[tone]}"/>
        <path d="M18 39Q6 41 14 73L21 53M62 39Q74 41 66 73L59 53" fill="#332533"/>
        <g fill="#241f2f"><circle cx="30" cy="34" r="2.5"/><circle cx="50" cy="34" r="2.5"/></g>
        <path d="M34 44Q40 49 46 44" stroke="#6f3e30" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        ${hats[hat]}
    </g>`;
}

let sceneNumber = 0;
function vista(w, date = new Date(), season = seasonAt(date), night = date.getHours()<6 || date.getHours()>=19) {
    const gradient = ++sceneNumber;
    const [, ,grass,hill,highlight] = seasons[season];
    const show = id => w.shown.includes(id);
    const flock = w.stock.flatMap((count,i) => count ? [animals[i][0]] : []);
    const stars = Array.from({length:38},(_,i) =>
        `<circle cx="${(i*137)%900}" cy="${(i*i*13)%167}" r="${1+i%3*0.5}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" viewBox="0 0 900 430" width="900" height="430" aria-hidden="true">
    <defs>
        <linearGradient id="horizon${gradient}" x2="0" y2="1">
            <stop stop-color="${night ? '#101334' : '#188cba'}"/>
            <stop offset=".58" stop-color="${night ? '#655996' : '#ffedbb'}"/>
        </linearGradient>
        <linearGradient id="felt${gradient}"><stop stop-color="#a6b1be"/><stop offset=".55" stop-color="#fff8df"/><stop offset="1" stop-color="#e9ce9d"/></linearGradient>
    </defs>
    <rect width="900" height="430" fill="url(#horizon${gradient})"/>
    <g fill="#fffbd6" class="twinkle" opacity="${night?1:0}">${stars}</g>
    <circle cx="719" cy="94" r="78" fill="#ffedaa" opacity=".15"/>
    <circle cx="719" cy="94" r="54" fill="${night?'#fffae8':'#ffe29a'}"/>
    <g fill="white" opacity=".52" class="cloud"><path d="M233 86Q259 49 296 66Q317 13 384 67Q410 56 449 86Z"/><path d="M525 113Q540 75 576 96Q613 52 665 113Z"/></g>
    <path fill="#598ca2" d="M0 225 159 83 275 201 331 144 373 171 475 84 581 169 632 145 714 201 839 103 900 145V380H0Z"/>
    <path fill="#e5eff2" d="m159 83-73 66 56-26 14 15 16-19 46 23ZM475 84l-70 60 64-30 12 18 18-9 46 17ZM839 103l-74 58 71-27 12 11 21-12 31 12Z"/>
    <path fill="#276374" d="M0 163 171 245 335 178 525 251 682 190 793 234 900 158V370H0Z"/>
    <path fill="${hill}" d="M0 265Q203 195 489 258T900 224V430H0Z"/>
    <path fill="${grass}" d="M0 302Q168 352 462 285T900 302V430H0Z"/>
    <path fill="${highlight}" opacity=".56" d="M0 350Q152 368 309 339T676 343Q450 325 304 362T0 373Z"/>
    <path d="M858 252q-127 14-74 25t-4 15q-49 9-83 7" stroke="#a3dcf0" stroke-width="8" fill="none"/>
    ${night ? '<rect y="146" width="900" height="284" fill="#11193b" opacity=".46"/>' : ''}
    <ellipse fill="#102835" opacity=".32" cx="547" cy="326" rx="179" ry="24"/>
    <g transform="translate(367 155)">
        <path class="smoke" d="M193 29Q173 6 208 -12T208 -55" stroke="white" stroke-width="9" opacity=".45" fill="none" stroke-linecap="round"/>
        <rect x="182" y="12" width="12" height="44" fill="#55483b"/>
        <path fill="url(#felt${gradient})" d="M22 90Q63 53 143 40H195Q277 55 320 90V165Q174 197 22 165Z"/>
        <path fill="none" stroke="#c4ab8b" stroke-width="3" d="M22 90Q167 113 320 90M79 97Q93 63 145 41M266 97Q244 62 194 41"/>
        <path d="M21 90Q166 115 321 90M22 133Q169 160 320 133M22 164Q169 192 320 164M139 40H201" fill="none" stroke="${show(6)?'#ba433c':'#30506d'}" stroke-width="${show(6)?10:6}"/>
        <path fill="#ffb64e" stroke="#893623" stroke-width="6" d="M141 107H202V179H141Z"/>
        <path fill="${night?'#ffec91':'#ae4532'}" d="M148 114H195V178H148Z"/>
        <path fill="none" stroke="#ea9b45" stroke-width="4" d="m171 120 17 22-17 22-16-22ZM171 109V179"/>
        ${show(5)?'<path fill="#a2393a" stroke="#ffc453" stroke-width="5" d="M138 180H205L242 211H107Z"/><path fill="#ffc453" d="m172 184 22 10-22 10-22-10Z"/>':''}
        ${show(7)?'<circle cx="241" cy="115" r="32" fill="#ffdc73" opacity=".3"/><path d="M241 87V120" stroke="#63351d" stroke-width="4"/><circle cx="241" cy="117" r="13" fill="#ffca3e" stroke="#e26024" stroke-width="3"/>':''}
        ${show(8)?'<path stroke="#6e4e3e" stroke-width="5" d="M339 172V15"/><path fill="#185ca5" d="M341 18Q362 10 396 29L426 26Q403 54 338 48Z"/><circle fill="#ffcc44" cx="358" cy="33" r="9"/>':''}
    </g>
    <g transform="translate(325 232)">${character(w.look)}</g>
    <g font-size="45" text-anchor="middle">${flock.map((icon,i) => `<text x="${[764,825,711,320,258][i]}" y="${[336,380,302,392,363][i]}">${icon}</text>`).join('')}</g>
    <g class="companion"><text x="650" y="380" font-size="${44+Math.min(25,Expedition.bond(w.pets[w.pet])*4)}">${companions[w.pet][0]}</text></g>
    ${season === 3 ? `<g fill="white" class="snow" transform="translate(0 145)">${stars}</g>` : ''}
    </svg>`;
}
