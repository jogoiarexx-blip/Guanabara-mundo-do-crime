import {test} from 'node:test';import assert from 'node:assert/strict';import {SIZE,LIMIT,coast,avenue,height,naturalHeight,district,canBuild,buildingBase,tunnel,roadDistance} from '../src/world.mjs';
test('mapa expandido: 289 setores, 1632 m por lado',()=>{assert.equal((LIMIT*2+1)**2,289);assert.equal((LIMIT*2+1)*SIZE,1632)});
test('costa contínua e avenida em terra',()=>{for(let z=-LIMIT*SIZE;z<=(LIMIT+1)*SIZE;z+=4){assert.equal(coast(z)-avenue(z),39);assert(height(coast(z)+20,z)<0);assert(height(avenue(z),z)>0);assert(Math.abs(coast(z+4)-coast(z))<2)}});
test('relevo e corte no túnel',()=>{assert(naturalHeight(-430,190)>100);assert(naturalHeight(-240,-192)>75);assert.equal(height(-240,-192),4);assert(height(-240,-162)>60)});
test('distritos distintos',()=>{for(const [x,z,d] of [[120,100,'Centro de Guanabara'],[120,-360,'Porto Santa Cruz'],[120,360,'Barra Imperial'],[-430,190,'Serra Verde'],[-100,370,'Morro da Esperança'],[-80,0,'Vila do Samba'],[avenue(0),0,'Orla do Atlântico'],[coast(0)-8,0,'Praia do Atlântico'],[500,0,'Oceano Atlântico']])assert.equal(district(x,z),d)});
test('lotes não invadem estradas nem litoral',()=>{assert(!canBuild(0,48,18,18));assert(!canBuild(avenue(0),40,18,18));assert(!canBuild(500,40,18,18));assert(canBuild(144,48,18,18));assert.equal(roadDistance(96,40),0)});
test('fundações acompanham elevação',()=>{const b=buildingBase(-140,-140,9,10);assert(b.max>=b.min);assert(b.range>0);assert(b.max>=height(-140,-140));});

import {landmarks,kioskAt,fixtures} from '../src/urban.mjs';
import {buildingLot,clear} from '../src/gameplay.mjs';
import {makeGraph,nearest,route} from '../src/navigation.mjs';

test('novas praças têm acesso por GPS, passeio livre e colisões nos monumentos',()=>{
 const graph=makeGraph(),start=nearest(graph,192,0);
 for(const {x,z} of landmarks){
   const ix=Math.floor(x/SIZE),iz=Math.floor(z/SIZE);
   assert.equal(buildingLot(ix,iz,48,48).valid,false);
   assert.ok(route(graph,start,nearest(graph,x,z)).length>1);
   assert.ok(clear(x+4,z+5));
   for(const f of fixtures(ix,iz))assert.equal(clear(f.x,f.z),false);
 }
});

test('cada quiosque tem um setor proprietário e deixa o calçadão livre',()=>{
 for(let iz=-LIMIT;iz<=LIMIT;iz+=2){
   const owners=Array.from({length:2*LIMIT+1},(_,i)=>kioskAt(i-LIMIT,iz)).filter(Boolean);
   assert.equal(owners.length,1);
   const {x,z}=owners[0];
   assert.equal(clear(x,z),false);
   assert.ok(clear(avenue(z)+13,z));
 }
});
