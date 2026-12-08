export function combatDefaults(){return {health:100,armor:0,weapon:"fists",clip:12,reserve:36,knockouts:0,hospitalVisits:0};}
export function damagePlayer(s,amount){if(!Number.isFinite(amount)||amount<=0||s.health<=0)return 0;amount=Math.ceil(amount);const absorbed=Math.min(s.armor,amount);s.armor-=absorbed;const damage=Math.min(s.health,amount-absorbed);s.health-=damage;return damage;}
export function recoverPlayer(s){if(s.health>0)return null;const fee=Math.min(s.cash,180);s.cash-=fee;s.health=100;s.armor=0;s.energy=100;s.wanted=0;s.hospitalVisits=Math.min(1000000,s.hospitalVisits+1);return fee;}
export function createCombat(s,env){
 const {clear,report}=env;let time=0,next=0,reloadEnd=0,attackUntil=0,flashUntil=0,hurtUntil=0,threatClock=0,notice="",noticeUntil=0;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 function say(t){notice=t;noticeUntil=time+2.5;}
 function visible(a,b){const n=Math.max(1,Math.ceil(distance(a,b)/1.5));for(let i=1;i<n;i++)if(!clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.12))return false;return true;}
 function equip(weapon){if(!["fists","pistol"].includes(weapon))return false;s.weapon=weapon;reloadEnd=0;return true;}
 function reload(){if(s.weapon!=="pistol"||reloadEnd||s.clip>=12||s.reserve<=0)return false;reloadEnd=time+1.1;say("Recarregando");return true;}
 function target(p,yaw,targets){const pistol=s.weapon==="pistol",max=pistol?23:2.25;return targets.filter(a=>!a.disabled&&distance(a,p)<=max&&Math.abs(Math.atan2(Math.sin(Math.atan2(a.x-p.x,-(a.z-p.z))-yaw),Math.cos(Math.atan2(a.x-p.x,-(a.z-p.z))-yaw)))< (pistol?.16:.65)&&visible(p,a)).sort((a,b)=>distance(a,p)-distance(b,p))[0]??null;}
 function attack(p,yaw,targets,blocked=false){if(blocked||s.health<=0||time<next||reloadEnd)return false;const pistol=s.weapon==="pistol";if(pistol&&s.clip<=0){say("Sem munição · R para recarregar");return false;}next=time+(pistol?.42:.55);attackUntil=time+.23;if(pistol){s.clip--;flashUntil=time+.10;report("shot",1);}const a=target(p,yaw,targets);if(a){a.combatHealth=Math.max(0,(a.combatHealth??100)-(pistol?40:34));a.stunUntil=time+2;if(!pistol)report("fight",1);if(!a.combatHealth){a.disabled=true;a.disabledUntil=time+8;s.knockouts=Math.min(1000000,s.knockouts+1);say("Oponente incapacitado");}else say("Acerto");}else if(pistol)say("Disparo");return true;}
 function tick(dt,p,driving,units,targets){time+=Math.max(0,Math.min(dt,.1));if(reloadEnd&&time>=reloadEnd){const n=Math.min(12-s.clip,s.reserve);s.clip+=n;s.reserve-=n;reloadEnd=0;say("Carregado");}
  for(const a of targets)if(a.disabled&&a.disabledUntil<=time){a.disabled=false;a.combatHealth=100;a.stunUntil=0;}
  if(s.health>0&&s.wanted>=2&&units.some(a=>a.kind==="officer"&&!a.disabled&&(a.stunUntil??0)<=time&&distance(a,p)<14&&visible(a,p))){threatClock+=dt;if(threatClock>=1.2){threatClock=0;damagePlayer(s,driving?5:9);hurtUntil=time+.28;say("Sob pressão policial");}}else threatClock=0;
  return recoverPlayer(s);}
 return {equip,reload,attack,target,tick,get time(){return time},get attacking(){return time<attackUntil},get flash(){return time<flashUntil},get hurt(){return time<hurtUntil},get reloading(){return !!reloadEnd},get status(){return time<noticeUntil?notice:""}};
}