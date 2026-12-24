// Pure local game rules. World state lives alongside coins in the existing ledger
// so a purchase and its cost are saved together.
const Expedition = (() => {
    const prices = [8, 6, 5, 4, 4, 8, 12, 10, 15];
    const prizes = [3, 5, 2, 8, 4, 12, 2, 6];
    const gameIds = [
        'memory','snake','grid','number','summit','puzzle','race','word','riddle','shagai',
        'chess','checkers','sudoku','crossword','typing','flags','archery','derby','fish',
        'blocks','maze','treasure','draw','studio','math','mind'
    ];
    const itinerary = [
        'archery','culture','memory','draw','puzzle','quiz','fish','word','studio','poetry',
        'maze','number','flags','treasure','typing','grid','derby','camel','mind','shagai',
        'library','math','snake','riddle','blocks','naadam','crossword','race','script','khans'
    ];

    function initial() {
        return {
            stamps: [], wins: [], stock: [0,1,0,0,0], decor: [], shown: [],
            foodDay: -1, fed: 0, trained: 0, spinDay: -1, spins: 0,
            pet: 0, pets: Array.from({length:5}, () => ({name:'', meals:0, games:0})),
            look: [0,0,0], styled: false, challenge: 0, lastTask: -1
        };
    }

    const bounded = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
    const count = n => bounded(n, 10000000);
    const day = n => n === -1 || bounded(n, 100000);
    const unique = (a, predicate) => Array.isArray(a) && a.length === new Set(a).size && a.every(predicate);
    function valid(w) {
        return !!w && unique(w.stamps, n => bounded(n,20)) && unique(w.wins, id => gameIds.includes(id)) &&
            Array.isArray(w.stock) && w.stock.length === 5 && w.stock.every(n => bounded(n,99)) &&
            unique(w.decor, n => bounded(n,8) && n >= 5) && unique(w.shown, n => w.decor.includes(n)) &&
            day(w.foodDay) && count(w.fed) && bounded(w.trained,5) && day(w.spinDay) && count(w.spins) &&
            bounded(w.pet,4) && Array.isArray(w.pets) && w.pets.length === 5 &&
            w.pets.every(p => p && typeof p.name === 'string' && p.name.length <= 18 && count(p.meals) && count(p.games)) &&
            Array.isArray(w.look) && w.look.length === 3 && w.look.every(n => bounded(n,3)) &&
            typeof w.styled === 'boolean' && bounded(w.challenge,30) && day(w.lastTask);
    }

    function purchase(data, id) {
        const w = data.world;
        if (!bounded(id,8) || data.coins < prices[id]) return false;
        if (id < 5) {
            if (w.stock[id] >= 99) return false;
            w.stock[id]++;
        } else {
            if (w.decor.includes(id)) return false;
            w.decor.push(id);
            w.shown.push(id);
        }
        data.coins -= prices[id];
        return true;
    }

    function feedHerd(w, date) {
        if (w.foodDay >= date) return false;
        w.foodDay = date;
        w.fed++;
        if (w.fed % 3 === 0) w.stock = w.stock.map(n => n ? Math.min(99,n+1) : 0);
        return true;
    }

    function spin(data, date, segment) {
        if (!bounded(segment,7) || data.world.spinDay >= date) return 0;
        data.world.spinDay = date;
        data.world.spins++;
        data.coins += prizes[segment];
        return prizes[segment];
    }

    function finish(data, key, date) {
        const w = data.world;
        if (gameIds.includes(key) && !w.wins.includes(key)) w.wins.push(key);
        if (w.lastTask >= date || itinerary[w.challenge] !== key) return 0;
        w.lastTask = date;
        w.challenge++;
        const bonus = w.challenge === 30 ? 100 : 5;
        data.coins += bonus;
        return bonus;
    }

    function stamp(data, id) {
        if (!bounded(id,20) || data.world.stamps.includes(id)) return false;
        data.world.stamps.push(id);
        data.coins += 3;
        return true;
    }

    const bond = p => Math.min(p.meals, p.games);
    return { initial, valid, purchase, feedHerd, spin, finish, stamp, gameIds, itinerary, prices, prizes, bond };
})();
if (typeof module !== 'undefined') module.exports = Expedition;
