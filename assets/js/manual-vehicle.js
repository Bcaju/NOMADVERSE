// Simplified manual transmission model; speed in m/s, time in seconds.
(function(root){
'use strict';
const configs={uaz:{gears:[0,4.1,2.6,1.55,1],reverse:4.1,mass:1800,drive:4},porter:{gears:[0,4.3,2.4,1.5,1,0.8],reverse:4,mass:1900,drive:2}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class ManualVehicle{
 constructor(type='uaz'){if(!configs[type])throw new Error('Unknown vehicle');this.config=configs[type];this.gear=0;this.running=false;this.rpm=0;this.speed=0;this.heading=0;this.x=0;this.z=0;this.fuel=50;this.cargo=0;}
 ignition(){if(this.running){this.running=false;return true;}if(this.gear!==0||this.fuel<=0)return false;this.running=true;this.rpm=850;return true;}
 shift(gear,clutch){if(!Number.isInteger(gear)||gear< -1||gear>=this.config.gears.length||clutch<0.9)return false;if(gear===-1&&Math.abs(this.speed)>0.5)return false;this.gear=gear;return true;}
 tick(dt,input={}){dt=clamp(Number(dt)||0,0,0.1);const gas=clamp(Number(input.gas)||0,0,1),clutch=clamp(Number(input.clutch)||0,0,1),brake=clamp(Number(input.brake)||0,0,1),steer=clamp(Number(input.steer)||0,-1,1),slope=clamp(Number(input.slope)||0,-0.5,0.5),grip=clamp(Number(input.grip??1)||0,0.1,1);
 const ratio=this.gear===-1?this.config.reverse:this.config.gears[this.gear],engagement=1-clutch;
 if(this.running&&this.gear!==0&&engagement>0.85&&Math.abs(this.speed)<0.35&&gas<0.18)this.running=false;
 const target=this.running?clamp(this.gear===0||clutch>0.9?850+gas*3200:850+Math.abs(this.speed)*ratio*95+gas*800,650,4500):0;
 this.rpm+=(target-this.rpm)*Math.min(1,dt*8);
 const force=this.running&&this.gear!==0?gas*ratio*engagement*2100*(this.gear<0?-1:1)*grip:0;
 const mass=this.config.mass+Math.max(0,this.cargo);
 this.speed+=(force/mass-9.81*slope-this.speed*0.12)*dt;
 const decel=(brake*9+(input.handbrake?12:0))*dt;this.speed=Math.sign(this.speed)*Math.max(0,Math.abs(this.speed)-decel);
 this.speed=clamp(this.speed,-8,35);this.heading+=steer*this.speed*0.12*dt*grip;this.x+=Math.sin(this.heading)*this.speed*dt;this.z+=Math.cos(this.heading)*this.speed*dt;
 if(this.running){this.fuel=Math.max(0,this.fuel-dt*(0.0003+gas*0.002));if(!this.fuel)this.running=false;}return this;}
}
if(typeof module!=='undefined'&&module.exports)module.exports={ManualVehicle,configs};else root.ManualVehicle=ManualVehicle;
})(globalThis);
