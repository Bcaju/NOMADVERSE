const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

// Exercise the same classic scripts as the static page, with an isolated browser profile.
function profile() {
    const storage = new Map();
    const events = {addEventListener() {}};
    const controls = {};
    const context = vm.createContext({
        Expedition: require('../assets/js/expedition.js'),
        now: 20001,
        window: events, document: events, language: events, setInterval() {},
        get: key => controls[key] ??= {},
        settings() {}, playTone() {},
        read: key => storage.get(key) ?? null,
        save: (key,value) => storage.set(key, String(value)),
        themes: ['dark','light','neon'], avatars: [], nickname: 'Test', cards: [],
        games: {snake: {}, chess: {}, race: {}}, books: {library: [[]]},
        t: (mn,en) => en
    });
    vm.runInContext('function today() { return now; }', context);
    for (const script of ['rewards', 'backup']) {
        const source = readFileSync(join(__dirname, '../assets/js', script + '.js'), 'utf8');
        vm.runInContext(source, context, {filename: script + '.js'});
    }
    return {context, controls};
}

test('a gift can only be claimed once per local date', () => {
    const {context, controls} = profile();
    controls['#gift'].onclick();
    controls['#gift'].onclick();
    assert.equal(context.getLedger().coins, 5);
    context.now++;
    controls['#gift'].onclick();
    assert.equal(context.getLedger().coins, 10);
});

test('weekly bonus requires different activities and resets on Monday', () => {
    const {context} = profile();
    context.now = Date.UTC(2025, 0, 5) / 86400000; // Sunday
    for (const key of ['snake','snake','chess','race','library']) assert.equal(context.credit(key,1),2);
    assert.equal(context.credit('quiz',3),32);
    assert.equal(context.credit('script',4),2);
    assert.equal(context.credit('quiz',3),2);
    context.now++;
    assert.equal(context.credit('quiz',3),2);
    assert.equal(context.getLedger().tasks.length,1);
});

test('top five are separate for each game, books earn no score', () => {
    const {context} = profile();
    for (const n of [3,5,2,4,6,1,9]) context.credit('snake',n);
    context.credit('library',10);
    context.credit('chess',10);
    assert.deepEqual(Array.from(context.getLedger().results, r => r.score), [9,6,5,4,3,10]);
});

test('backup rejects unknown keys and invalid balances before any restore', () => {
    const {context} = profile();
    context.credit('quiz',4);
    const copy = context.snapshot();
    assert.equal(context.parseBackup(JSON.stringify(copy)).ledger, copy.values.ledger);
    copy.values.other = '1';
    assert.throws(() => context.parseBackup(JSON.stringify(copy)));
    delete copy.values.other;
    copy.values.ledger = JSON.stringify({...context.getLedger(),coins:-1});
    assert.throws(() => context.parseBackup(JSON.stringify(copy)));
    assert.equal(context.getLedger().coins,2);
});
