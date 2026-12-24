// Original miniatures for the game library. All coordinates are local to a 120 × 68 illustration.
const scenes = {
    memory: '<g transform="rotate(-12 39 35)"><rect x="21" y="10" width="36" height="48" rx="6"/><path fill="#182039" d="m39 18 12 16-12 16-12-16Z"/></g><g transform="rotate(12 81 35)"><rect x="63" y="10" width="36" height="48" rx="6"/><path fill="#182039" d="m81 18 12 16-12 16-12-16Z"/></g>',
    snake: '<path fill="none" stroke="currentColor" stroke-width="11" stroke-linejoin="round" d="M16 50h51V18H38v16h49"/><circle cx="85" cy="32" r="2" fill="#142136"/><circle cx="102" cy="34" r="6" fill="#ff7893"/>',
    grid: '<path d="M50 5v58M70 5v58M31 24h58M31 44h58M34 9l12 12m0-12L34 21m20 7 12 12m0-12L54 40m20 7 12 12m0-12L74 59" stroke="currentColor" stroke-width="3"/><g fill="none" stroke="white" stroke-width="3"><circle cx="80" cy="15" r="6"/><circle cx="40" cy="54" r="6"/></g>',
    number: '<text x="60" y="49" font-size="44" font-weight="bold" text-anchor="middle">1?9</text>',
    summit: '<path d="M6 58 43 13 61 39 80 6 114 58Z"/><path fill="#1b2037" d="m25 51 18-22 20 24 17-28 20 26Z"/><circle fill="#ff9542" cx="60" cy="14" r="7"/>',
    puzzle: '<path d="M32 11h22v22H32zm27 0h22v22H59zM32 38h22v22H32z"/><path fill="#fff" transform="rotate(18 78 48)" d="M67 37h22v22H67z"/>',
    race: '<path d="M48 5h24l33 58H15Z"/><path stroke="#19233b" stroke-width="4" stroke-dasharray="9 5" d="M60 6v57"/><path fill="#ff7283" d="M32 53 44 31h9l-4 22Z"/>',
    word: '<text x="60" y="49" font-size="37" font-weight="bold" text-anchor="middle">Ү г</text>',
    riddle: '<path d="M24 11h72v38H62L41 62V49H24Z"/><text x="60" y="42" font-size="34" font-weight="bold" text-anchor="middle" fill="#142136">?</text>',
    shagai: '<g transform="rotate(-18 60 34)"><path d="M30 8Q12 11 25 33T31 58Q46 65 53 54L49 34Q62 5 45 8L39 12Z"/><path fill="#fff" d="M77 11Q59 2 63 23T66 45Q52 66 81 58L94 57Q102 51 92 31L99 15Q94 4 77 11Z"/></g>',
    chess: '<path d="M57 4h6v6h7v6h-7v6h-6v-6h-7v-6h7ZM37 22h46L70 39l4 13H46l4-13ZM38 55h44v7H38Z"/>',
    checkers: '<ellipse cx="60" cy="45" rx="33" ry="15"/><ellipse cx="60" cy="33" rx="33" ry="15" stroke="#23334d" stroke-width="3"/><ellipse cx="60" cy="22" rx="33" ry="15" fill="white" stroke="#23334d" stroke-width="3"/><ellipse cx="60" cy="22" rx="22" ry="9"/>',
    sudoku: '<path fill="none" stroke="currentColor" stroke-width="2" d="M33 7h54v54H33ZM51 7v54M69 7v54M33 25h54M33 43h54"/><text x="38" y="22">7</text><text x="56" y="40">3</text><text x="73" y="58">9</text>',
    crossword: '<path d="M21 10h78v14H21ZM37 26h14v14H37zm0 16h14v14H37zm32-16h14v14H69zM53 42h46v14H53Z"/><path d="M36 10v14m16-14v14m16-14v14m16-14v14M68 42v14m16-14v14" stroke="#182039" stroke-width="2"/>',
    typing: '<rect x="12" y="13" rx="6" width="96" height="43"/><path stroke="#182039" stroke-width="7" stroke-dasharray="7 4" d="M19 24h82M24 35h73"/><path stroke="#182039" stroke-width="6" d="M39 46h42"/>',
    flags: '<path d="M34 8h4v52h-4zM39 10Q55 3 70 11T98 10V40Q83 46 69 39T39 40Z"/><circle fill="#152039" cx="64" cy="24" r="7"/>'
};

const newGameIcons = {
    archery:'🏹', derby:'🏇', fish:'🎣', blocks:'🧱', maze:'🌀',
    treasure:'💎', draw:'🎨', studio:'🎹', math:'±', mind:'🧠'
};
function gameArt(key) {
    const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 120 68');
    icon.setAttribute('aria-hidden','true');
    if (newGameIcons[key]) {
        const symbol = document.createElementNS(icon.namespaceURI,'text');
        symbol.setAttribute('x','60');
        symbol.setAttribute('y','52');
        symbol.setAttribute('text-anchor','middle');
        symbol.setAttribute('font-size','49');
        symbol.textContent = newGameIcons[key];
        icon.append(symbol);
    } else icon.innerHTML = scenes[key];
    return icon;
}

const wide = get('#wide');
let requestedScreen = false;

function screenLabel() {
    wide.textContent = dialog.classList.contains('expanded') ?
        t('Багасгах','Exit full screen') : t('Бүтэн дэлгэц','Full screen');
}

function leaveScreen() {
    dialog.classList.remove('expanded');
    if (requestedScreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    requestedScreen = false;
    screenLabel();
}

wide.onclick = async () => {
    if (dialog.classList.contains('expanded')) return leaveScreen();
    dialog.classList.add('expanded');
    screenLabel();
    // A modal dialog itself cannot be the Fullscreen API target.
    if (document.fullscreenEnabled && !document.fullscreenElement) {
        try {
            await document.documentElement.requestFullscreen();
            requestedScreen = true;
            if (!dialog.open) leaveScreen();
        } catch {
            // CSS still fills the viewport in embedded browsers.
        }
    }
};
document.addEventListener('fullscreenchange', () => {
    if (requestedScreen && !document.fullscreenElement) leaveScreen();
});

get('#wallet').hidden = false;
get('#dock').hidden = false;
for (const button of document.querySelectorAll('#dock button')) {
    button.onclick = () => {
        const target = button.dataset.open;
        get(target === 'profile' ? '#profile' : '#' + target + ' .start').click();
    };
}
