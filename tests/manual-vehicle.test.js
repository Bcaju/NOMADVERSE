const test=require('node:test');
const assert=require('node:assert/strict');
const {ManualVehicle}=require('../assets/js/manual-vehicle.js');
test('clutch required for gear changes',()=>{const c=new ManualVehicle();assert.equal(c.shift(1,0),false);assert.equal(c.shift(1,1),true);assert.equal(c.shift(5,1),false);});
test('porter supports fifth gear',()=>{assert.equal(new ManualVehicle('porter').shift(5,1),true);});
test('ignition requires neutral',()=>{const c=new ManualVehicle();c.shift(1,1);assert.equal(c.ignition(),false);c.shift(0,1);assert.equal(c.ignition(),true);});
test('engine stalls without throttle in first gear',()=>{const c=new ManualVehicle();c.ignition();c.shift(1,1);c.tick(.1);assert.equal(c.running,false);});
test('cargo reduces acceleration',()=>{const a=new ManualVehicle('porter'),b=new ManualVehicle('porter');b.cargo=450;for(const c of [a,b]){c.ignition();c.shift(1,1);c.tick(.1,{gas:1});}assert.ok(a.speed>b.speed);});
test('handbrake reduces speed',()=>{const c=new ManualVehicle();c.speed=5;c.tick(.1,{handbrake:true});assert.ok(c.speed<5);});
