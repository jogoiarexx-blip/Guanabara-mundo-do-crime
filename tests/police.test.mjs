import test from 'node:test';
import assert from 'node:assert/strict';
import {createPolice} from '../src/police.mjs';
function fixture(state={cash:2500,wanted:0},overrides={}){
 const graph=new Map();for(let x=-100;x<=100;x+=50){const id=String(x);graph.set(id,{id,x,z:0,links:[]});}for(const n of graph.values())for(const d of [-50,50])if(graph.has(String(n.x+d)))n.links.push({id:String(n.x+d)});
 const nearest=(g,x,z)=>[...g.values()].sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
 const route=(g,a,b)=>!a||!b?[]:[...g.values()].filter(n=>n.x>=Math.min(a.x,b.x)&&n.x<=Math.max(a.x,b.x)).sort((n,m)=>(n.x-m.x)*Math.sign(b.x-a.x||1));
 const env={clear:()=>true,ground:()=>0,carClear:()=>true,nearest,route,separated:(a,b,m=0)=>Math.hypot(a.x-b.x,a.z-b.z)>a.radius+b.radius+m,allows:()=>true,...overrides};
 return {state,police:createPolice(state,graph,env)};
}
test("infração e cooldown",()=>{const {state,police}=fixture();assert.equal(police.report('impact',2),true);assert.equal(state.wanted,2);assert.equal(police.report('impact',2),false);assert.equal(state.wanted,2);});
test("limite de cinco estrelas",()=>{const {state,police}=fixture({cash:100,wanted:4});police.report('impact',2);assert.equal(state.wanted,5);});
test("velocidade sustentada gera procurado",()=>{const {state,police}=fixture();for(let i=0;i<32;i++)police.tick(.1,{x:0,z:0},true,22,[],0);assert.equal(state.wanted,1);});
test("patrulha em paz",()=>{const {police}=fixture();police.tick(.1,{x:0,z:0},false,0,[],0);assert.equal(police.units.length,1);assert.equal(police.units[0].kind,'car');});
test("limite de agentes no perfil baixo",()=>{const {police}=fixture({cash:100,wanted:5});for(let i=0;i<100;i++)police.tick(.1,{x:0,z:0},true,10,[],0);assert.ok(police.units.length<=3);});
test("busca termina sem avistamento",()=>{const {state,police}=fixture({cash:100,wanted:1},{clear:()=>false,carClear:()=>false});for(let i=0;i<240;i++)police.tick(.1,{x:0,z:0},true,10,[],0);assert.equal(state.wanted,0);});
test("detenção cobra multa somente uma vez",()=>{const {state,police}=fixture({cash:1000,wanted:2});police.units.push({id:999,kind:'car',x:4,z:0,yaw:0,radius:2.1,length:4,speed:0,replan:0,path:[],blocked:0});let events=0;for(let i=0;i<40;i++)if(police.tick(.1,{x:0,z:0},false,0,[],1))events++;assert.equal(events,1);assert.equal(state.cash,450);assert.equal(state.wanted,0);assert.equal(state.arrests,1);});
test("multa não deixa saldo negativo",()=>{const {state,police}=fixture({cash:10,wanted:1});police.units.push({id:999,kind:'car',x:4,z:0,yaw:0,radius:2.1,length:4,speed:0,replan:0,path:[],blocked:0});for(let i=0;i<30;i++)police.tick(.1,{x:0,z:0},false,0,[],1);assert.equal(state.cash,0);});
test("colisão dinâmica de viatura",()=>{const {police}=fixture();police.units.push({x:2,z:0,radius:2.1,length:4,yaw:0});assert.equal(police.blocks({x:1,z:0},.42,{x:0,z:0}),true);assert.equal(police.blocks({x:0,z:0},.42,{x:1,z:0}),false);});

test('viatura continua pelos pontos intermediários',()=>{const {police}=fixture({cash:1000,wanted:1});const unit={id:999,kind:'car',x:-50,z:0,yaw:Math.PI/2,radius:2.1,length:4,speed:0,replan:0,path:[],blocked:0};police.units.push(unit);for(let i=0;i<80;i++)police.tick(.1,{x:100,z:0},true,10,[],0);assert.ok(police.units.includes(unit),'viatura deve continuar na área ativa');assert.ok(unit.x>50,'viatura deve atravessar os pontos intermediários');});
