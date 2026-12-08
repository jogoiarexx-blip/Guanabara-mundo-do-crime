import * as T from 'three';
import {ground} from './gameplay.mjs';
export function policeView(scene){
 const box=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(.34,.34,.25,10);wheel.rotateZ(Math.PI/2);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.85});
 const navy=mat(0x213b59),white=mat(0xe1e7eb),glass=mat(0x344d5d),rubber=mat(0x202124),skin=mat(0xb78262);
 const blue=new T.MeshBasicMaterial({color:0x3187ff}),red=new T.MeshBasicMaterial({color:0xff3939});
 const pool=new Map(),free={car:[],officer:[]};
 function part(g,geometry,material,x,y,z,sx,sy,sz){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;}
 function make(kind){
  const g=new T.Group();let lights=[];
  if(kind==='car'){
   part(g,box,white,0,.62,0,1.85,.62,4);part(g,box,glass,0,1.12,.1,1.55,.52,1.9);part(g,box,navy,0,1.42,.1,1.54,.14,1.7);
   for(const s of [-1,1]){part(g,box,navy,s*.94,.72,0,.05,.24,2.4);for(const z of [-1.25,1.25])part(g,wheel,rubber,s*.93,.35,z,1,1,1);}
   lights=[part(g,box,blue,-.35,1.55,0,.55,.14,.28),part(g,box,red,.35,1.55,0,.55,.14,.28)];
  }else{
   part(g,box,navy,0,1.15,0,.48,.62,.28);part(g,box,skin,0,1.63,0,.30,.33,.30);part(g,box,navy,0,1.83,0,.34,.13,.34);
   for(const s of [-1,1]){part(g,box,navy,s*.30,1.12,0,.15,.57,.17);part(g,box,navy,s*.13,.47,0,.20,.77,.21);part(g,box,rubber,s*.13,.09,-.04,.22,.16,.32);}
  }scene.add(g);return {g,lights,kind};
 }
 return {sync(units,wanted,now){const ids=new Set(units.map(a=>a.id));for(const [id,v] of pool)if(!ids.has(id)){v.g.visible=false;free[v.kind].push(v);pool.delete(id);}
 for(const a of units){let v=pool.get(a.id);if(!v){v=free[a.kind].pop()??make(a.kind);pool.set(a.id,v);}v.g.visible=true;v.g.position.set(a.x,ground(a.x,a.z),a.z);v.g.rotation.set(a.disabled?Math.PI/2:0,-a.yaw,0);if(a.disabled)v.g.position.y+=.18;v.lights.forEach((m,i)=>m.visible=wanted>0?Math.floor(now/180)%2===i:false);}
 }};
}
