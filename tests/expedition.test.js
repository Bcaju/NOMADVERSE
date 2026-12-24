const {test} = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../assets/js/expedition.js');
const account = () => ({world:rules.initial(), coins:12});

test('purchases are affordable, unique for furnishings and reversible only by visibility', () => {
    const data = account();
    assert.ok(rules.purchase(data, 6));
    assert.equal(data.coins, 0);
    assert.equal(rules.purchase(data, 3), false);
    data.coins = 40;
    assert.equal(rules.purchase(data, 6), false);
    assert.ok(rules.purchase(data, 3));
    assert.equal(data.coins, 36);
    assert.ok(rules.valid(data.world));
});
test('three separate feed days grow only owned species', () => {
    const w = rules.initial();
    for (const date of [100,100,101,102]) rules.feedHerd(w,date);
    assert.deepEqual(w.stock,[0,2,0,0,0]);
    assert.equal(w.fed,3);
});
test('a spin, a stamp and a challenge cannot be paid twice', () => {
    const data = account();
    assert.equal(rules.spin(data,100,2),2);
    assert.equal(rules.spin(data,100,0),0);
    for (let i = 0; i < 21; i++) {
        assert.ok(rules.stamp(data,i));
        assert.equal(rules.stamp(data,i),false);
    }
    assert.equal(data.coins,77);
    assert.equal(rules.itinerary.length,30);
    rules.itinerary.forEach((task,i) => {
        assert.equal(rules.finish(data,task,100+i),i === 29 ? 100 : 5);
        assert.equal(rules.finish(data,rules.itinerary[(i+1)%30],100+i),0);
    });
    assert.equal(data.coins,322);
    assert.ok(rules.valid(data.world));
});
test('world validation rejects broken saves', () => {
    const w = rules.initial();
    for (const invalid of [{stamps:[0,0]}, {look:[1,9,1]}, {challenge:31}, {pets:[]}, {shown:[6]}, {wins:['fake']}]) {
        assert.equal(rules.valid({...w,...invalid}),false);
    }
});
