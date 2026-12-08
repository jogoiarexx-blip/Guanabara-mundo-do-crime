import {SIZE,LIMIT} from "./world.mjs";export {SIZE,LIMIT};export const RADIUS=2;
export function planSectors(x,z,loaded, lodEnabled=true){
 const cx=Math.floor(x/SIZE),cz=Math.floor(z/SIZE), jobs=[],wanted=new Set();
 for(let ix=cx-RADIUS;ix<=cx+RADIUS;ix++)for(let iz=cz-RADIUS;iz<=cz+RADIUS;iz++){
  if(Math.abs(ix)>LIMIT||Math.abs(iz)>LIMIT)continue;
  const key=`${ix},${iz}`,distance=Math.hypot((ix+.5)*SIZE-x,(iz+.5)*SIZE-z),old=loaded.get(key)?.lod;
  wanted.add(key);
  const lod=!lodEnabled?0:old===0?(distance<=140?0:distance<=225?1:2):old===1?(distance<110?0:distance<=225?1:2):old===2?(distance<110?0:distance<195?1:2):distance<125?0:distance<210?1:2;
  if(old!==lod) jobs.push({key,ix,iz,lod,distance,priority:(ix===cx&&iz===cz?-1000:0)+(old===undefined?0:20)+distance});
 }
 jobs.sort((a,b)=>a.priority-b.priority);return {wanted,jobs};
}
