const test = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../assets/js/tabletop.js');

function perft(state, depth) {
    if (!depth) return 1;
    return rules.chessMoves(state).reduce((n, m) => n + perft(rules.advance(state, m), depth - 1), 0);
}

function move(state, from, to) {
    const choice = rules.chessMoves(state).find(m => m.from === from && m.to === to);
    assert.ok(choice);
    return rules.advance(state, choice);
}

test('chess starting position through 3 plies', () => {
    assert.equal(perft(rules.initial(true), 3), 8902);
});
test('mate ends the game', () => {
    let state = rules.initial(true);
    for (const [from,to] of [[53,45],[12,28],[54,38],[3,39]]) state = move(state, from, to);
    assert.ok(rules.check(state));
    assert.deepEqual(rules.chessMoves(state), []);
});
test('castling, en passant, promotion choices', () => {
    let state = rules.initial(true);
    state.cells[61] = state.cells[62] = '';
    const castle = move(state,60,62);
    assert.equal(castle.cells[61],'R');
    assert.deepEqual(castle.rights,[0,7]);
    state = rules.initial(true);
    for (const [from,to] of [[52,36],[8,16],[36,28],[11,27],[28,19]]) state = move(state,from,to);
    assert.equal(state.cells[27],'');
    state.cells[8] = 'P';
    state.cells[0] = '';
    state.rights = [];
    state.turn = 1;
    assert.equal(rules.chessMoves(state).filter(m => m.from === 8 && m.to === 0).length,4);
});
test('checkers mandatory capture, continuation and crowning', () => {
    const state = rules.initial(false);
    state.cells.fill('');
    state.cells[33] = state.cells[49] = 'M';
    state.cells[26] = state.cells[12] = 'm';
    const moves = rules.draughts(state);
    assert.equal(moves.length, 1);
    const next = rules.advance(state, moves[0]);
    assert.equal(next.chain, 19);
    const end = rules.advance(next, rules.draughts(next)[0]);
    assert.equal(end.cells[5], 'D');
    assert.equal(end.turn, -1);
});
