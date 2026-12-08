export function createPolice(state,graph,env){
 const {clear,ground,carClear,nearest,route,separated,allows}=env;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const stationNode=nearest(graph,192,-192);
 const station=stationNode?{id:'policeStation',name:'Delegacia Central',x:stationNode.x,z:stationNode.z}:null;
 const units=[];let serial=0,acc=0,time=0,spawnClock=2,unseen=0,arrestClock=0,speedClock=0,lastSeen=null,lastPlayer=null,lastSignal='',notice='',noticeUntil=0;
 const cooldown=new Map();
 state.wanted=Math.max(0,Math.min(5,Number.isInteger(state.wanted)?state.wanted:0));
 function message(s){notice=s;noticeUntil=time+5;}
 function report(kind,amount=1){
  if((cooldown.get(kind)??-1)>time)return false;
  cooldown.set(kind,time+(kind==='speed'?9:kind==='signal'?5:3));
  state.wanted=Math.min(5,state.wanted+amount);unseen=0;
  message(kind==='speed'?'Excesso de velocidade':kind==='signal'?'Sinal vermelho avançado':kind==='shot'?'Disparo na cidade':kind==='fight'?'Briga na cidade':'Direção perigosa');
  return true;
 }
 function sight(a,b,max=70){
  const d=dist(a,b);if(d>max)return false;
  const steps=Math.max(1,Math.ceil(d/3));
  for(let i=1;i<steps;i++)if(!clear(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,.15))return false;
  return true;
 }
 function canStep(a,b,kind){
  const d=dist(a,b),n=Math.max(1,Math.ceil(d/1.5)),yaw=Math.atan2(b.x-a.x,-(b.z-a.z));
  let prev=a;
  for(let i=1;i<=n;i++){
   const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n};
   if(!(kind==='car'?carClear(p.x,p.z,yaw):clear(p.x,p.z,.45))||Math.abs(ground(p.x,p.z)-ground(prev.x,prev.z))>dist(p,prev)*(kind==='car'?.55:.8)+.04)return false;
   prev=p;
  }return true;
 }
 function spawn(focus,kind,external){
  const candidates=[...graph.values()].filter(n=>n.links.length&&dist(n,focus)>=28&&dist(n,focus)<=155).sort((a,b)=>dist(a,focus)-dist(b,focus));
  for(const n of candidates){
   const yaw=0,a={id:++serial,kind,x:n.x,z:n.z,yaw,radius:kind==='car'?2.1:.42,length:kind==='car'?4:undefined,speed:0,target:null,path:[],replan:0,blocked:0};
   if(!(kind==='car'?carClear(a.x,a.z,yaw):clear(a.x,a.z,.45)))continue;
   if([...units,...external].some(b=>!separated(a,b,2)))continue;
   units.push(a);return true;
  }return false;
 }
 function nextWaypoint(a,goal){
  if(dist(a,goal)<35&&canStep(a,goal,a.kind))return goal;
  if(a.replan<=0||!a.path.length){
   const start=nearest(graph,a.x,a.z),end=nearest(graph,goal.x,goal.z);
   a.path=route(graph,start,end).filter(n=>n&&dist(a,n)>3);a.replan=1.2;
   if(a.path.length>1&&canStep(a,a.path[1],a.kind))a.path.shift();
  }
  while(a.path.length&&dist(a,a.path[0])<3)a.path.shift();
  return a.path[0]??(canStep(a,goal,a.kind)?goal:null);
 }
 function advance(a,focus,external,dt){if(a.disabled){a.speed=0;return;}if(a.combatPaused){a.speed=0;return;}
  a.replan-=dt;
  if(!state.wanted){
   if(!a.target||dist(a,a.target)<4){
    const n=nearest(graph,a.x,a.z),links=n?.links??[];
    const choices=links.map(l=>graph.get(l.id)).filter(v=>v&&v.id!==a.previousNode);
    a.target=choices[0]??graph.get(links[0]?.id)??null;a.previousNode=n?.id;a.path=[];a.replan=0;
   }
  }else a.target=lastSeen??focus;
  if(!a.target){a.speed=0;return;}
  const target=nextWaypoint(a,a.target);if(!target){a.speed=0;return;}
  const d=dist(a,target),cap=a.kind==='car'?(state.wanted?Math.min(32,17+state.wanted*3):9):(state.wanted?5.5:1.6);
  const stop=state.wanted&&target===a.target?(a.kind==='car'?3.8:1.1):0;
  const step=Math.min(cap*dt,Math.max(0,d-stop));
  if(step<.01){a.speed=0;return;}
  const yaw=Math.atan2(target.x-a.x,-(target.z-a.z)),b={...a,x:a.x+(target.x-a.x)*step/d,z:a.z+(target.z-a.z)*step/d,yaw};
  const blocked=[...units,...external].some(o=>o!==a&&!separated(b,o,.12)&&dist(b,o)<dist(a,o));
  if(blocked||!canStep(a,b,a.kind)){a.speed=0;a.blocked+=dt;if(a.blocked>1.5){a.path=[];a.replan=0;if(!state.wanted)a.target=null;}return;}
  a.blocked=0;a.x=b.x;a.z=b.z;a.yaw=yaw;a.speed=step/dt;
 }
 function fixed(focus,driving,speed,external,profile){
  time+=.1;spawnClock+=.1;
  if(driving&&speed>19.5){speedClock+=.1;if(speedClock>=3){report('speed');speedClock=0;}}else speedClock=0;
  if(driving&&speed>3&&lastPlayer){
   const n=nearest(graph,focus.x,focus.z);
   if(n&&n.links.length>=3&&dist(focus,n)<8&&dist(lastPlayer,n)>=8&&lastSignal!==n.id){
    const axis=Math.abs(focus.x-lastPlayer.x)>Math.abs(focus.z-lastPlayer.z)?0:1;
    if(!allows(n,axis,time))report('signal');lastSignal=n.id;
   }
   if(n&&dist(focus,n)>18)lastSignal='';
  }
  lastPlayer={x:focus.x,z:focus.z};
  const limits=[3,5,7],max=limits[Math.max(0,Math.min(2,profile|0))];
  const wanted=state.wanted,carGoal=wanted?Math.min(max,1+Math.floor(wanted/2)):1,footGoal=wanted?Math.min(max-carGoal,(driving?Math.max(0,wanted-1):Math.max(1,wanted-1))):0;
  for(let i=units.length-1;i>=0;i--)if(dist(units[i],focus)>185||(!wanted&&units[i].kind==='officer'))units.splice(i,1);
  for(const [kind,count] of [['car',carGoal],['officer',footGoal]]){
   const group=units.filter(a=>a.kind===kind).sort((a,b)=>dist(a,focus)-dist(b,focus));
   for(const a of group.slice(count))units.splice(units.indexOf(a),1);
  }
  if(spawnClock>=2){spawnClock=0;for(const [kind,count] of [['car',carGoal],['officer',footGoal]])if(units.filter(a=>a.kind===kind).length<count)spawn(focus,kind,external);}
  if(wanted){
   const observed=units.some(a=>!a.disabled&&sight(a,focus));
   if(observed||!lastSeen){lastSeen={x:focus.x,z:focus.z};unseen=0;}else unseen+=.1;
   if(unseen>=16+wanted*5){state.wanted--;unseen=0;message(state.wanted?'Busca enfraquecida':'Você despistou a polícia');if(!state.wanted)lastSeen=null;}
  }else{unseen=0;lastSeen=null;}
  for(const a of units)advance(a,focus,external,.1);
  if(state.wanted&&speed<1.5&&units.some(a=>!a.disabled&&dist(a,focus)<(a.kind==='car'?5.5:2.6)&&sight(a,focus,6))){arrestClock+=.1;}else arrestClock=0;
  if(arrestClock>=2.5){
   const fine=Math.min(state.cash,250+state.wanted*150);state.cash-=fine;state.wanted=0;state.arrests=(state.arrests??0)+1;units.length=0;arrestClock=0;unseen=0;lastSeen=null;speedClock=0;spawnClock=0;lastPlayer=null;cooldown.clear();message('Detido · multa de R$ '+fine);return {fine,station};
  }return null;
 }
 return {units,station,report,reset(){units.length=0;unseen=0;lastSeen=null;arrestClock=0;speedClock=0;lastPlayer=null;cooldown.clear();notice='';noticeUntil=0;spawnClock=0;},get status(){return time<noticeUntil?notice:state.wanted?(arrestClock>0?'Detenção em andamento':unseen>0?'Polícia procurando':'Em perseguição'):'Patrulhamento normal';},get search(){return unseen;},blocks(body,r,old=body){return units.some(a=>!separated({...body,radius:r},a)&&dist(body,a)<dist(old,a)-.0001);},tick(dt,focus,driving,speed,external=[],profile=1){acc+=Math.max(0,Math.min(.2,dt));while(acc+.0000001>=.1){acc-=.1;const result=fixed(focus,driving,Math.abs(speed),external,profile);if(result)return result;}return null;}};
}
