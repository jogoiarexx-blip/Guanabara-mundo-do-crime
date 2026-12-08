import test from 'node:test';
import assert from 'node:assert/strict';
import {STORY,missionDefaults,sanitizeMissions,createMissions} from '../src/missions.mjs';
function fixture(raw={}){const s={cash:2500,wanted:0,job:null,...missionDefaults(),...raw};const m=createMissions(s,{site:id=>({id,x:0,z:0}),alert:n=>s.wanted=n});return {s,m,step:(driving=false,speed=0)=>m.advance({position:{x:0,z:0},driving,speed})};}
test("desbloqueio",()=>{const {m}=fixture();assert.equal(m.start("story","port").ok,false);assert.ok(m.start("story","arrival").ok);assert.equal(m.start("side","taxi").ok,false);});
test("distância e modo",()=>{const {m,step}=fixture();m.start("story","arrival");assert.equal(m.advance({position:{x:100,z:0}}).ok,false);assert.equal(step(true).ok,false);assert.ok(step().ok);assert.equal(step().ok,false);});
test("pagamento único",()=>{const {s,m,step}=fixture();m.start("story","arrival");step();step(true);step();assert.equal(s.cash,2950);assert.equal(s.storyIndex,1);assert.equal(step().ok,false);assert.equal(s.cash,2950);});
test("bloqueio com entrega ou procurado",()=>{const {s,m}=fixture({wanted:1});assert.equal(m.start("story","arrival").ok,false);s.wanted=0;s.job={};assert.equal(m.start("story","arrival").ok,false);});
test("perseguição",()=>{const {s,m,step}=fixture({storyIndex:3});m.start("story","pressure");step();assert.equal(s.wanted,1);assert.equal(m.advance({}).ok,false);s.wanted=0;assert.ok(m.tick(.1,{}).ok);assert.equal(s.mission.step,2);});
test("taxi",()=>{const {s,m,step}=fixture();m.start("side","taxi");step(true);step(true);assert.equal(step(true,3).ok,false);assert.ok(step(true).ok);assert.equal(s.sideCompleted,1);});
test("cronômetro",()=>{const {s,m,step}=fixture();m.start("side","tour");step(true);assert.equal(s.mission.remaining,150);s.mission.remaining=.01;m.tick(.1,{});assert.equal(s.mission.step,0);});
test("migração",()=>{assert.equal(sanitizeMissions({}).storyIndex,0);assert.equal(sanitizeMissions({storyIndex:1,mission:{kind:"story",id:"arrival",step:1}}).mission,null);});
test("campanha completa",()=>{const {s,m,step}=fixture();for(const d of STORY){assert.ok(m.start("story",d.id).ok);while(s.mission){if(m.current().mode==="clear"){s.wanted=0;assert.ok(m.advance({}).ok);}else assert.ok(step(m.current().mode!=="foot").ok);}}assert.equal(s.cash,7550);assert.equal(s.storyIndex,5);assert.equal(s.reputation,100);});
test("reinício e abandono",()=>{const {s,m,step}=fixture();m.start("story","arrival");step();m.restart();assert.equal(s.mission.step,0);assert.equal(s.cash,2500);m.abandon();assert.equal(s.mission,null);});