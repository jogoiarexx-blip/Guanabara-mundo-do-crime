import {normalizeHour} from './session.mjs';
import {missionDefaults,sanitizeMissions} from './missions.mjs';
import {combatDefaults} from './combat.mjs';
import {clear,carClear} from './gameplay.mjs';
export const SAVE_KEY='sao-guanabara-save-v1';
export const SITES=Object.freeze([
 {id:'hospital',name:'Hospital Guanabara',kind:'hospital',x:202,z:106},
 {id:'market',name:'Mercado Guanabara',kind:'market',x:116,z:10},
 {id:'food',name:'Lanchonete da Orla',kind:'food',x:298,z:10},
 {id:'workshop',name:'Oficina Central',kind:'workshop',x:202,z:-86},
 {id:'dealer',name:'Concessionária Imperial',kind:'dealer',x:202,z:298},
 {id:'home',name:'Apartamento Imperial',kind:'home',x:106,z:298,price:9000},
 {id:'garage',name:'Garagem da Orla',kind:'garage',x:298,z:202,price:3500},
 {id:'port',name:'Terminal Santa Cruz',kind:'job',x:202,z:-374},
 {id:'dispatch',name:'Central de Entregas',kind:'job',x:106,z:-86}
].map(Object.freeze));
export const JOBS=Object.freeze([{id:'delivery',name:'Entrega de mercadorias',from:'market',to:'port',pay:380},{id:'express',name:'Entrega expressa',from:'dispatch',to:'food',pay:520}].map(Object.freeze));
export const VEHICLES=Object.freeze({standard:{name:'Sedan básico',price:0,speed:27,color:0x285c75},sport:{name:'Sedan esportivo',price:6500,speed:35,color:0xb23a31}});
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const site=id=>SITES.find(s=>s.id===id);
export const nearby=(a,r=5)=>SITES.filter(s=>distance(a,s)<=r).sort((x,y)=>distance(a,x)-distance(a,y))[0]??null;
export const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n);
export const initial=()=>({cash:2500,energy:100,condition:100,food:0,owned:[],vehicle:'standard',job:null,completed:0,garageStored:false,wanted:0,arrests:0,...combatDefaults(),...missionDefaults(),worldHour:9});
const integer=(n,lo,hi,fallback)=>Number.isInteger(n)&&n>=lo&&n<=hi?n:fallback;
export function sanitize(raw){const d=initial();if(!raw||typeof raw!=='object')return d;for(const [k,max] of Object.entries({health:100,armor:100,clip:12,reserve:120,knockouts:1000000,hospitalVisits:1000000}))d[k]=integer(raw[k],k==='health'?1:0,max,d[k]);d.weapon=raw.weapon==='pistol'?'pistol':'fists';Object.assign(d,sanitizeMissions(raw));d.worldHour=normalizeHour(raw.worldHour);d.wanted=integer(raw.wanted,0,5,0);d.arrests=integer(raw.arrests,0,1000000,0);d.cash=integer(raw.cash,0,100000000,d.cash);d.energy=integer(raw.energy,0,100,100);d.condition=integer(raw.condition,0,100,100);d.food=integer(raw.food,0,20,0);d.completed=integer(raw.completed,0,1000000,0);d.owned=Array.isArray(raw.owned)?[...new Set(raw.owned.filter(v=>['home','garage'].includes(v)))]:[];d.vehicle=Object.hasOwn(VEHICLES,raw.vehicle)?raw.vehicle:'standard';d.garageStored=raw.garageStored===true&&d.owned.includes('garage');d.job=JOBS.some(j=>j.id===raw.job?.id)&&['pickup','deliver'].includes(raw.job?.stage)?{id:raw.job.id,stage:raw.job.stage}:null;return d;}
const result=(ok,message)=>({ok,message});
function spend(s,cost){if(s.cash<cost)return false;s.cash-=cost;return true;}
export function transact(s,action,where,ctx={}){const at=site(where);if(!at||!ctx.position||distance(at,ctx.position)>5||ctx.driving)return result(false,'Aproxime-se a pé do estabelecimento.');
 if(action==='heal'&&at.kind==='hospital'){if(s.health===100)return result(false,'Vida cheia.');if(!spend(s,120))return result(false,'Saldo insuficiente.');s.health=100;return result(true,'Tratamento concluído.');}
 if(action==='buyArmor'&&at.kind==='hospital'){if(s.armor===100)return result(false,'Colete cheio.');if(!spend(s,250))return result(false,'Saldo insuficiente.');s.armor=100;return result(true,'Proteção restaurada.');}
 if(action==='buyAmmo'&&at.kind==='market'){if(s.reserve>96)return result(false,'Limite de munição.');if(!spend(s,80))return result(false,'Saldo insuficiente.');s.reserve+=24;return result(true,'Munição adquirida.');}
 if(action==='buyFood'&&at.kind==='market'){if(s.food>=20)return result(false,'Mochila cheia.');if(!spend(s,25))return result(false,'Saldo insuficiente.');s.food++;return result(true,'Lanche comprado.');}
 if(action==='eat'&&at.kind==='food'){if(s.energy===100)return result(false,'Energia já está cheia.');if(!spend(s,45))return result(false,'Saldo insuficiente.');s.energy=Math.min(100,s.energy+55);return result(true,'Refeição consumida.');}
 if(action==='repair'&&at.kind==='workshop'){if(!ctx.car||ctx.carStored||distance(ctx.car,at)>18)return result(false,'Traga o veículo até a oficina.');const cost=(100-s.condition)*8;if(!cost)return result(false,'Veículo em perfeito estado.');if(!spend(s,cost))return result(false,'Saldo insuficiente.');s.condition=100;return result(true,'Veículo reparado.');}
 if(action==='buySport'&&at.kind==='dealer'){if(s.vehicle==='sport')return result(false,'Você já possui esta versão.');if(ctx.carStored||!ctx.car||distance(ctx.car,at)>18)return result(false,'Traga seu carro para a troca.');if(!spend(s,VEHICLES.sport.price))return result(false,'Saldo insuficiente.');s.vehicle='sport';s.condition=100;return result(true,'Sedan esportivo adquirido por troca.');}
 if(action==='buyProperty'&&['home','garage'].includes(at.kind)){if(s.owned.includes(at.id))return result(false,'Propriedade já adquirida.');if(!spend(s,at.price))return result(false,'Saldo insuficiente.');s.owned.push(at.id);return result(true,'Propriedade adquirida.');}
 if(action==='rest'&&at.kind==='home'&&s.owned.includes(at.id)){s.energy=100;return result(true,'Descansou e recuperou energia.');}
 if(action==='store'&&at.kind==='garage'&&s.owned.includes('garage')){if(s.garageStored)return result(false,'Carro já guardado.');if(!ctx.car||distance(ctx.car,at)>18)return result(false,'Traga seu carro até a garagem.');s.garageStored=true;return result(true,'Veículo guardado.');}
 if(action==='retrieve'&&at.kind==='garage'&&s.owned.includes('garage')){if(!s.garageStored)return result(false,'Carro não está guardado.');if(!ctx.spawnClear)return result(false,'Saída da garagem ocupada.');s.garageStored=false;return result(true,'Veículo retirado.');}
 if(action.startsWith('start:')){if(s.mission)return result(false,'Conclua a missão ativa primeiro.');const j=JOBS.find(j=>j.id===action.slice(6));if(!j||j.from!==where||s.job)return result(false,'Serviço indisponível.');s.job={id:j.id,stage:'pickup'};return result(true,'Serviço aceito. Retire a carga.');}
 if(action==='jobStep'&&s.job){const j=JOBS.find(j=>j.id===s.job.id);if(s.job.stage==='pickup'&&j.from===where){if(!ctx.car||ctx.carStored||distance(ctx.car,at)>18)return result(false,'Estacione o carro perto para carregar.');s.job.stage='deliver';return result(true,'Carga coletada. Siga o GPS.');}if(s.job.stage==='deliver'&&j.to===where){if(!ctx.car||ctx.carStored||distance(ctx.car,at)>18||ctx.tripDistance<30)return result(false,'Leve o carro com a carga até o destino.');s.cash=Math.min(100000000,s.cash+j.pay);s.completed=Math.min(1000000,s.completed+1);s.job=null;return result(true,`Entrega concluída: + ${money(j.pay)}`);}}
 return result(false,'Ação indisponível.');}
export function eatSnack(s){if(!s.food||s.energy===100)return result(false,'Sem lanche ou energia cheia.');s.food--;s.energy=Math.min(100,s.energy+30);return result(true,'Lanche consumido.');}
export function objective(s){const j=JOBS.find(j=>j.id===s.job?.id);return j?site(s.job.stage==='pickup'?j.from:j.to):null;}
export function loadSave(storage){try{const r=JSON.parse(storage.getItem(SAVE_KEY));if(r?.version!==1)return null;const valid=(a,car=false)=>a&&[a.x,a.z,a.yaw].every(Number.isFinite)&&(car?carClear(a.x,a.z,a.yaw):clear(a.x,a.z,.42));const player=valid(r.player)?{x:r.player.x,z:r.player.z,yaw:r.player.yaw,air:0,vy:0}:null;const car=valid(r.car,true)?{x:r.car.x,z:r.car.z,yaw:r.car.yaw,speed:0}:null;const state=sanitize(r.state);return {state,player,car,driving:r.driving===true&&!!car&&!state.garageStored,tripDistance:typeof r.tripDistance==='number'&&Number.isFinite(r.tripDistance)?Math.max(0,Math.min(100000,r.tripDistance)):0};}catch{return null;}}
export function saveGame(storage,state,player,car,driving,tripDistance){try{storage.setItem(SAVE_KEY,JSON.stringify({version:1,state,player,car,driving,tripDistance}));return true;}catch{return false;}}
