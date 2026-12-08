import {test} from 'node:test';import assert from 'node:assert/strict';import {planSectors,SIZE,LIMIT} from '../src/streaming.mjs';
const loaded=new Map();
test('limite de 25 setores e prioridade ao setor atual',()=>{const p=planSectors(30,42,loaded);assert.equal(p.wanted.size,25);assert.equal(p.jobs[0].key,'0,0');assert.equal(p.jobs[0].lod,0);});
test('replanejamento sem duplicação e fila esvaziada',()=>{const p=planSectors(30,42,loaded);const active=new Map(p.jobs.map(j=>[j.key,{lod:j.lod}]));assert.equal(planSectors(30,42,active).jobs.length,0);});
test('limites do mapa e remoção de setores distantes',()=>{const p=planSectors(LIMIT*SIZE+30,LIMIT*SIZE+42,loaded);assert.equal(p.wanted.size,9);assert(!p.wanted.has('0,0'));assert.equal(p.jobs[0].key,`${LIMIT},${LIMIT}`);});
test('histerese evita oscilação na fronteira próxima',()=>{const m=new Map([['0,0',{lod:0}]]);assert(!planSectors(48+130,48,m).jobs.some(j=>j.key==='0,0'));m.set('0,0',{lod:1});assert(!planSectors(48+130,48,m).jobs.some(j=>j.key==='0,0'));assert.equal(planSectors(48+105,48,m).jobs.find(j=>j.key==='0,0').lod,0);});
test('desativar LOD solicita somente geometria detalhada',()=>{assert(planSectors(30,42,loaded,false).jobs.every(j=>j.lod===0));});
test('histerese do LOD distante e retorno',()=>{const m=new Map([['0,0',{lod:2}]]);assert(!planSectors(48+200,48,m).jobs.some(j=>j.key==='0,0'));assert.equal(planSectors(48+190,48,m).jobs.find(j=>j.key==='0,0').lod,1);});
