import * as T from 'three';
import {ground} from './gameplay.mjs';
import {STORY,SIDES} from './missions.mjs';
export function missionView(scene,s,m,context,onChange,clearInput,canOpen){
 const panel=document.querySelector('#journal'),list=document.querySelector('#missionList'),notice=document.querySelector('#missionNotice'),text=document.querySelector('#missionText'),action=document.querySelector('#missionAction');
 const marker=new T.Mesh(new T.CylinderGeometry(.9,.9,.12,12),new T.MeshBasicMaterial({color:0xffcf61}));marker.visible=false;scene.add(marker);
 let toast='',until=0,last='';
 function close(){panel.hidden=true;clearInput();}
 function say(v){toast=v;until=performance.now()+5000;notice.textContent=v;}
 function changed(v){say(v);onChange();if(!panel.hidden)render();}
 function line(v){const p=document.createElement('p');p.textContent=v;list.append(p);}
 function button(v,fn){const b=document.createElement('button');b.textContent=v;b.onclick=fn;list.append(b);}
 function start(kind,id){const r=m.start(kind,id);if(r.ok){changed(r.message);close();}else say(r.message);}
 function render(){list.replaceChildren();line('Capítulos '+s.storyIndex+'/'+STORY.length+' · Reputação '+s.reputation+' · Extras '+s.sideCompleted);if(s.mission){line(m.def().title+' — '+m.current().text);button('Marcar GPS',()=>{onChange();close();});button('Reiniciar',()=>{m.restart();changed('Missão reiniciada');});button('Abandonar',()=>{m.abandon();changed('Missão abandonada');});}else{if(m.available)button('Iniciar: '+m.available.title,()=>start('story',m.available.id));else line('Campanha concluída');for(const d of SIDES)button(d.title+' · R$ '+d.reward,()=>start('side',d.id));}for(const [i,d] of STORY.entries())line((i<s.storyIndex?'✓ ':i===s.storyIndex?'→ ':'🔒 ')+d.title);}
 function toggle(){if(!panel.hidden){close();return;}if(s.wanted||!canOpen()){say('Diário indisponível agora');return;}clearInput();document.exitPointerLock?.();panel.hidden=false;render();}
 function advance(){if(!panel.hidden||!canOpen())return;const r=m.advance(context());if(r.ok)changed(r.message);else say(r.message);}
 document.querySelector('#openJournal').onclick=toggle;document.querySelector('#journalClose').onclick=close;action.onclick=advance;
 return {get open(){return !panel.hidden;},toggle,close,advance,changed,update(active){const o=m.goal(),a=m.current(),d=m.def();marker.visible=!!o&&Math.hypot(active.x-o.x,active.z-o.z)<130;if(o)marker.position.set(o.x,ground(o.x,o.z)+.24,o.z);const msg=(d?d.title+' · '+(s.mission.step+1)+'/'+d.steps.length+' — '+a.text+(s.mission.remaining!==null?' · '+Math.ceil(s.mission.remaining)+'s':''):'Rafa · '+s.storyIndex+'/'+STORY.length+' capítulos · J para começar')+(performance.now()<until?' | '+toast:'');if(last!==msg){text.textContent=msg;last=msg;}action.hidden=!s.mission;action.disabled=s.wanted>0;}};
}
