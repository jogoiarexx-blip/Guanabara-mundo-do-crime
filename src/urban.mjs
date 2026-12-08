import {SIZE,avenue} from './world.mjs';

export const landmarks = [
  {id:'praca', name:'Praça das Mangueiras', x:-624, z:48},
  {id:'arcos', name:'Largo dos Arcos da Maré', x:48, z:720},
];

export function landmarkAt(ix,iz){
  return landmarks.find(p=>Math.floor(p.x/SIZE)===ix && Math.floor(p.z/SIZE)===iz);
}

export function kioskAt(ix,iz){
  const z=iz*SIZE+48, x=avenue(z)+23;
  if(iz%2===0 && Math.floor(x/SIZE)===ix)return {x,z};
}

// One footprint per solid fixture. Seats and columns use these same dimensions in the scene.
export function fixtures(ix,iz){
  const parts=[];
  const add=(material,x,z,w,d,h)=>parts.push({material,x,z,w,d,h});
  const place=landmarkAt(ix,iz), kiosk=kioskAt(ix,iz);
  if(place){
    const {x,z}=place;
    for(const dz of [-10,10])for(const dx of [-8,8])add('ochre',x+dx,z+dz,3,1,.55);
    if(place.id==='arcos')for(const dx of [-7,0,7])add('cream',x+dx,z,1.6,2,6);
    else{
      add('concrete',x,z,6,6,.55);
      add('terracotta',x,z,1.8,1.8,4);
    }
  }
  if(kiosk)add('mint',kiosk.x,kiosk.z,4,3,1.25);
  return parts;
}
