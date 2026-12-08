import * as T from 'three';
import {sanitizeSettings,saveSettings,advanceHour,atmosphere,formatHour} from './session.mjs';
export function createSessionMenu(settings,storage,callbacks){
 const panel=document.querySelector('#sessionMenu'),start=document.querySelector('#resumeGame'),status=document.querySelector('#menuStatus'),title=document.querySelector('#sessionTitle');
 const fields={quality:document.querySelector('#prefQuality'),density:document.querySelector('#prefDensity'),sensitivity:document.querySelector('#prefSensitivity'),volume:document.querySelector('#prefVolume'),diagnostics:document.querySelector('#prefDiagnostics'),weather:document.querySelector('#prefWeather'),reducedEffects:document.querySelector('#prefEffects')};
 let paused=true,started=false;
 function sync(){for(const [k,e] of Object.entries(fields))if(e.type==='checkbox')e.checked=settings[k];else e.value=String(settings[k]);}
 function changed(){const v={};for(const [k,e] of Object.entries(fields))v[k]=e.type==='checkbox'?e.checked:e.tagName==='SELECT'&&k==='weather'?e.value:Number(e.value);Object.assign(settings,sanitizeSettings(v));callbacks.settings();status.textContent=saveSettings(storage,settings)?'Configurações salvas neste navegador.':'Configurações aplicadas; armazenamento indisponível.';}
 for(const e of Object.values(fields))e.addEventListener('change',changed);
 function pause(){if(paused)return;paused=true;callbacks.pause();title.textContent='Jogo pausado';start.textContent='Voltar ao jogo';panel.hidden=false;sync();document.exitPointerLock?.();start.focus();}
 function resume(){if(!paused)return;paused=false;started=true;panel.hidden=true;callbacks.resume();}
 start.onclick=resume;document.querySelector('#pauseGame').onclick=pause;document.querySelector('#saveMenu').onclick=()=>{status.textContent=callbacks.save()?'Progresso salvo.':'Não foi possível salvar.';};
 start.disabled=false;start.textContent=callbacks.hasSave?'Continuar jogo':'Iniciar jogo';status.textContent='Pronto para jogar.';sync();
 return {get paused(){return paused},get started(){return started},pause,resume,sync};
}
export function createAtmosphere(renderer,scene,sun,hemi,settings,state,cityMaterials){
 const night=new T.Color(0x14233f),day=new T.Color(0x9bc7da),twilight=new T.Color(0xe1a17b),storm=new T.Color(0x657b88),sky=new T.Color(),lamp=new T.Color(0xfff2df),warm=new T.Color(0xffc388),rain=document.querySelector('#rainFX'),clock=document.querySelector('#worldClock');
 let elapsed=1,lastRain=-1;
 return {tick(dt,force=false){state.worldHour=advanceHour(state.worldHour,dt);elapsed+=dt;if(!force&&elapsed<.25)return;elapsed=0;const a=atmosphere(state.worldHour,settings.weather);const darkness=(1-a.sun)**2;cityMaterials.lamp.emissiveIntensity=1.8*darkness;cityMaterials.glow.opacity=darkness;cityMaterials.glow.visible=darkness>.025;sky.copy(night).lerp(day,a.sun).lerp(twilight,a.dusk*.36).lerp(storm,a.rain*.72);renderer.setClearColor(sky);scene.fog.color.copy(sky);scene.fog.near=a.fogNear;scene.fog.far=a.fogFar;hemi.intensity=a.hemi;sun.intensity=a.sunIntensity;sun.color.copy(lamp).lerp(warm,a.dusk*.7);clock.textContent=formatHour(state.worldHour)+' · '+(a.rain>.4?'Chuva':a.sun<.25?'Noite':'Tempo aberto');const opacity=settings.reducedEffects?0:Math.round(a.rain*45)/100;if(opacity!==lastRain){rain.style.opacity=String(opacity);rain.classList.toggle('active',opacity>0);lastRain=opacity;}}};
}
export function createAudio(){
 let ctx=null,master=null,engine=null,engineGain=null,amb=null,ambGain=null,last=0;
 function start(){try{if(!ctx){const AC=globalThis.AudioContext??globalThis.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);engine=ctx.createOscillator();engine.type='triangle';engine.frequency.value=42;engineGain=ctx.createGain();engineGain.gain.value=0;const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=220;engine.connect(low).connect(engineGain).connect(master);engine.start();const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),arr=buf.getChannelData(0);let smooth=0;for(let i=0;i<arr.length;i++){smooth=smooth*.96+(Math.random()*2-1)*.04;arr[i]=smooth;}amb=ctx.createBufferSource();amb.buffer=buf;amb.loop=true;ambGain=ctx.createGain();ambGain.gain.value=0;amb.connect(ambGain).connect(master);amb.start();}if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}}
 function update(driving,speed,volume,paused=false){if(!ctx||!master)return;const now=ctx.currentTime;if(!paused&&now-last<.075)return;last=now;master.gain.setTargetAtTime(paused?0:volume,now,.045);engineGain.gain.setTargetAtTime(driving?.17:0,now,.08);engine.frequency.setTargetAtTime(42+Math.min(40,Math.abs(speed))*3.7,now,.06);ambGain.gain.setTargetAtTime(.12,now,.15);}
 return {start,update};
}
