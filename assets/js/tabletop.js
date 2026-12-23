// Index 0 is a8. Uppercase pieces belong to the player at the bottom.
const Tabletop = (() => {
    const row = i => Math.floor(i / 8);
    const col = i => i % 8;
    const inside = (r, c) => r >= 0 && c >= 0 && r < 8 && c < 8;
    const side = piece => !piece ? 0 : piece === piece.toUpperCase() ? 1 : -1;
    const diagonal = [[1,1],[1,-1],[-1,1],[-1,-1]];
    const straight = [[1,0],[-1,0],[0,1],[0,-1]];
    const knight = [[1,2],[1,-2],[2,1],[2,-1],[-1,2],[-1,-2],[-2,1],[-2,-1]];

    function initial(chess) {
        const cells = Array(64).fill('');
        if (chess) {
            cells.splice(0, 16, ...'rnbqkbnrpppppppp');
            cells.splice(48, 16, ...'PPPPPPPPRNBQKBNR');
        } else {
            cells.forEach((_, i) => {
                if ((row(i) + col(i)) % 2) cells[i] = i < 24 ? 'm' : i >= 40 ? 'M' : '';
            });
        }
        return { cells, turn: 1, rights: chess ? [0,7,56,63] : [], ep: -1, chain: -1, quiet: 0 };
    }

    function attacked(cells, square, by) {
        const r = row(square), c = col(square);
        function has(y, x, types) {
            if (!inside(y, x)) return false;
            const p = cells[y * 8 + x];
            return side(p) === by && types.includes(p.toLowerCase());
        }
        if (has(r + by, c - 1, 'p') || has(r + by, c + 1, 'p')) return true;
        if (knight.some(([dy, dx]) => has(r + dy, c + dx, 'n'))) return true;
        for (const [dy, dx] of [...diagonal, ...straight]) {
            if (has(r + dy, c + dx, 'k')) return true;
            for (let y = r + dy, x = c + dx; inside(y, x); y += dy, x += dx) {
                if (has(y, x, dy && dx ? 'bq' : 'rq')) return true;
                if (cells[y * 8 + x]) break;
            }
        }
        return false;
    }

    function check(state, turn = state.turn) {
        return attacked(state.cells, state.cells.indexOf(turn === 1 ? 'K' : 'k'), -turn);
    }

    function advance(state, move) {
        const {from, to, capture, rook, promotion} = move;
        const cells = state.cells.slice();
        const piece = cells[from];
        const pawn = piece.toLowerCase() === 'p';
        const king = piece.toLowerCase() === 'k';
        const rights = state.rights.filter(i => i !== from && i !== to &&
            !(king && row(i) === row(from)));
        const quiet = pawn || cells[to] || capture != null ? 0 : state.quiet + 1;
        cells[from] = '';
        if (capture != null) cells[capture] = '';
        cells[to] = promotion || piece;
        if (rook != null) {
            cells[(from + to) / 2] = cells[rook];
            cells[rook] = '';
        }
        const ep = pawn && Math.abs(to - from) === 16 ? (from + to) / 2 : -1;
        const next = {cells, turn: -state.turn, rights, ep, chain: -1, quiet};
        // English draughts ends the turn as soon as a man is crowned.
        if (capture != null && !pawn && !promotion) {
            const continuation = {...next, turn: state.turn, chain: to};
            if (draughts(continuation).length) return continuation;
        }
        return next;
    }

    function chessMoves(state) {
        const {cells, turn, ep, rights} = state;
        const moves = [];
        cells.forEach((piece, from) => {
            if (side(piece) !== turn) return;
            const r = row(from), c = col(from);
            const kind = piece.toLowerCase();
            if (kind === 'p') {
                function pushPawn(to, capture) {
                    if (row(to) === 0 || row(to) === 7) {
                        for (const promotion of turn === 1 ? 'QRBN' : 'qrbn') {
                            moves.push({from, to, promotion});
                        }
                    } else moves.push({from, to, capture});
                }
                const one = from - 8 * turn;
                if (!cells[one]) {
                    pushPawn(one);
                    const two = one - 8 * turn;
                    if (r === (turn === 1 ? 6 : 1) && !cells[two]) moves.push({from, to: two});
                }
                for (const to of [one - 1, one + 1]) {
                    if (Math.abs(col(to) - c) !== 1) continue;
                    if (side(cells[to]) === -turn) pushPawn(to);
                    if (to === ep) pushPawn(to, to + 8 * turn);
                }
                return;
            }
            const directions = kind === 'n' ? knight : kind === 'b' ? diagonal :
                kind === 'r' ? straight : [...diagonal, ...straight];
            for (const [dy, dx] of directions) {
                for (let y = r + dy, x = c + dx; inside(y, x); y += dy, x += dx) {
                    const to = 8*y + x;
                    if (side(cells[to]) === turn) break;
                    moves.push({from, to});
                    if (cells[to] || kind === 'k' || kind === 'n') break;
                }
            }
            if (kind === 'k' && !check(state)) {
                for (const rook of rights.filter(i => row(i) === r)) {
                    const step = Math.sign(rook - from);
                    const to = from + 2 * step;
                    if (cells[from + step] || cells[to] || (step < 0 && cells[from - 3])) continue;
                    if (!attacked(cells, from + step, -turn)) moves.push({from, to, rook});
                }
            }
        });
        return moves.filter(move => !check(advance(state, move), turn));
    }

    function draughts({cells, turn, chain}) {
        const jumps = [], steps = [];
        cells.forEach((p, from) => {
            if (side(p) !== turn || (chain >= 0 && chain !== from)) return;
            const man = p.toLowerCase() === 'm';
            for (const [dy, dx] of diagonal) {
                if (man && dy !== -turn) continue;
                const r = row(from) + dy, c = col(from) + dx;
                if (!inside(r,c)) continue;
                const mid = r*8 + c;
                const jump = side(cells[mid]) === -turn;
                if (jump && !inside(r + dy, c + dx)) continue;
                const to = jump ? mid + 8*dy + dx : mid;
                if (cells[to]) continue;
                const promotion = man && (row(to) === 0 || row(to) === 7) ? (turn === 1 ? 'D' : 'd') : '';
                if (jump) jumps.push({from, to, capture: mid, promotion});
                else if (chain < 0) steps.push({from, to, promotion});
            }
        });
        return jumps.length ? jumps : steps;
    }

    function draw(state, chess) {
        if (state.quiet >= (chess ? 100 : 80)) return true;
        if (!chess) return false;
        const pieces = state.cells.flatMap((p, i) => p && p.toLowerCase() !== 'k' ? [i] : []);
        if (pieces.some(i => /[pqr]/i.test(state.cells[i]))) return false;
        if (pieces.length < 2) return true;
        return pieces.every(i => /b/i.test(state.cells[i])) &&
            new Set(pieces.map(i => (row(i)+col(i))%2)).size === 1;
    }
    return { initial, advance, check, chessMoves, draughts, draw, side };
})();

if (typeof module !== 'undefined') module.exports = Tabletop;
