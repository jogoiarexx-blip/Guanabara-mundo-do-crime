import {SIZE,LIMIT,clamp,height,naturalHeight,coast,avenue,isLand,canBuild,buildingBase,district,tunnel} from './world.mjs';
import {landmarkAt,fixtures} from './urban.mjs';
export const MIN=-LIMIT*SIZE+1,MAX=(LIMIT+1)*SIZE-1;
export const ground=(x,z)=>height(x,z)+.29;
export function buildingLot(ix,iz,xx,zz){const x=ix*SIZE+xx,z=iz*SIZE+zz,zone=district(x,z),hill=naturalHeight(x,z)>14,w=hill?9:zone==='Porto Santa Cruz'?21:18,d=hill?10:zone==='Porto Santa Cruz'?20:18,base=buildingBase(x,z,w,d);return {x,z,zone,hill,w,d,base,valid:!(xx===48&&zz===48&&landmarkAt(ix,iz))&&!(ix===1&&iz===0&&xx===20&&zz===20)&&canBuild(x,z,w,d)&&base.range<=(hill?10:3)};}
const rect=(x,z,w,d)=>({x,z,w,d});
const cache=new Map();
export function obstacles(ix,iz){const key=`${ix},${iz}`;if(cache.has(key))return cache.get(key);const a=fixtures(ix,iz);for(let xx=20;xx<90;xx+=28)for(let zz=20;zz<90;zz+=28){const b=buildingLot(ix,iz,xx,zz);if(b.valid)a.push(rect(b.x,b.z,b.w+.5,b.d+.5));}
 if(ix===1&&iz===0){a.push(rect(108,20,.4,16),rect(124,20,.4,16),rect(116,28,16,.4),rect(108.6,20,1,10),rect(123.4,20,1,10));for(let j=-5;j<=5;j+=5)a.push(rect(112,20+j,2,1),rect(119,20+j,2,2));}
 if(iz===-2)for(let x=Math.max(ix*SIZE+4,tunnel.x0+4);x<Math.min((ix+1)*SIZE,tunnel.x1);x+=8)if(naturalHeight(x,tunnel.z)>=height(x,tunnel.z)+9)for(const s of [-1,1])a.push(rect(x,tunnel.z+s*7.7,8,.6));
 if(district(ix*SIZE+48,iz*SIZE+48)==='Porto Santa Cruz')for(let j=0;j<3;j++)a.push(rect(ix*SIZE+40,iz*SIZE+76+j*4,12,2.4));cache.set(key,a);return a;}
export function overlaps(x,z,r,b){const dx=Math.max(Math.abs(x-b.x)-b.w/2,0),dz=Math.max(Math.abs(z-b.z)-b.d/2,0);return dx*dx+dz*dz<r*r;}
export function clear(x,z,r=.42){if(x-r<MIN||x+r>MAX||z-r<MIN||z+r>MAX||!isLand(x,z,r+2))return false;const ix=Math.floor(x/SIZE),iz=Math.floor(z/SIZE);for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++)if(Math.abs(i)<=LIMIT&&Math.abs(j)<=LIMIT&&obstacles(i,j).some(b=>overlaps(x,z,r,b)))return false;return true;}
export function move(body,dx,dz,r=.42,maxSlope=.8){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.32));let blocked=false;for(let i=0;i<n;i++){for(const [a,b] of [[dx/n,0],[0,dz/n]]){if(!a&&!b)continue;const x=body.x+a,z=body.z+b;if(clear(x,z,r)&&Math.abs(ground(x,z)-ground(body.x,body.z))<=Math.hypot(a,b)*maxSlope+.025){body.x=x;body.z=z;}else blocked=true;}}return blocked;}
export const heading=(yaw)=>({x:Math.sin(yaw),z:-Math.cos(yaw)});
export const approach=(a,b,d)=>a<b?Math.min(a+d,b):Math.max(a-d,b);
export function carClear(x,z,yaw){const h=heading(yaw);return [-1.25,0,1.25].every(t=>clear(x+h.x*t,z+h.z*t,1.05));}
export function stepCar(car,input,dt){const old=car.yaw;const target=input.forward>0?(car.maxSpeed??27):input.forward<0?-8:0;car.speed=approach(car.speed,input.brake?0:target,(input.brake?22:input.forward?8:3)*dt);car.yaw+=input.side*clamp(car.speed/5,-1,1)*1.55*dt;if(!carClear(car.x,car.z,car.yaw))car.yaw=old;const h=heading(car.yaw),dx=h.x*car.speed*dt,dz=h.z*car.speed*dt,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));for(let i=0;i<n;i++){const x=car.x+dx/n,z=car.z+dz/n;if(!carClear(x,z,car.yaw)||Math.abs(ground(x,z)-ground(car.x,car.z))>Math.hypot(dx/n,dz/n)*.55+.02){car.speed=0;return false;}car.x=x;car.z=z;}return true;}
export function exitSpot(car){const h=heading(car.yaw);for(const [x,z] of [[car.x+h.z*2.4,car.z-h.x*2.4],[car.x-h.z*2.4,car.z+h.x*2.4],[car.x-h.x*3.4,car.z-h.z*3.4]])if(clear(x,z,.45))return {x,z};return null;}
export function stepPlayer(p,input,dt){const h=heading(input.yaw),n=Math.max(1,Math.hypot(input.forward,input.side)),speed=input.run?7:3.8,dx=(h.x*input.forward-h.z*input.side)*speed*dt/n,dz=(h.z*input.forward+h.x*input.side)*speed*dt/n;move(p,dx,dz);if(Math.hypot(dx,dz)>.001)p.yaw=Math.atan2(dx,-dz);if(input.jump&&p.air===0)p.vy=5.8;p.vy-=16*dt;p.air=Math.max(0,p.air+p.vy*dt);if(p.air===0)p.vy=0;return Math.hypot(dx,dz)>0;}
