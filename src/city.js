import {fixtures,landmarkAt,kioskAt} from './urban.mjs';
import {buildingLot} from './gameplay.mjs';
import * as T from 'three';import {atlasGeometry} from './textures.js';import {SectorBatch} from './batching.js';import {SIZE,LIMIT,planSectors} from './streaming.mjs';import {height,naturalHeight,coast,avenue,district,canBuild,buildingBase,isLand,roadDistance,tunnel} from './world.mjs';import {terrain,roads,flushRibbons} from './landscape.js';export {SIZE,LIMIT};
function random(seed){let s=seed>>>0;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
function pavementGlow(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=32;
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(16,16,0,16,16,16);
 gradient.addColorStop(0,'rgba(255,197,117,0.55)');
 gradient.addColorStop(1,'rgba(255,197,117,0)');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,32,32);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0});
}
export class City{
 constructor(scene,atlas){this.scene=scene;this.sectors=new Map();this.optimized=true;this.lastPlan=null;this.jobs=[];this.lodEnabled=true;this.revision=0;this.geo={};this.mat={};const box=new T.BoxGeometry();for(const tile of atlas.tiles)this.geo[tile]=atlasGeometry(box,tile,atlas.tiles);this.geo.box=box;this.geo.trunk=new T.CylinderGeometry(.34,.48,1,7);this.geo.leaf=new T.IcosahedronGeometry(1,1);this.geo.leafLow=new T.IcosahedronGeometry(1,0);this.geo.poleLow=new T.CylinderGeometry(.5,.5,1,4);this.geo.pole=new T.CylinderGeometry(.5,.5,1,6);this.geo.palm=new T.SphereGeometry(1,7,4);this.geo.facadeLod={};this.mat.facadeLod=new T.MeshStandardMaterial({map:atlas.facade,roughness:.92});this.mat.atlas=new T.MeshStandardMaterial({map:atlas.texture,roughness:.92});this.mat.ground=new T.MeshStandardMaterial({vertexColors:true,roughness:1});this.mat.wave=new T.MeshStandardMaterial({map:atlas.wave,roughness:1});for(const [n,c] of Object.entries({window:0x426879,metal:0x343b40,leaf:0x467a42,trunk:0x70513c,white:0xe9e4d1,yellow:0xffd35c,red:0x9c2925,green:0x36a368,blue:0x25678d,water:0x318fa8,road:0x484b50,walk:0xa8a29a,mark:0xe7d8ab,cream:0xe1c69d,pink:0xce8f83,mint:0x96b8a1,ochre:0xcba46c,terracotta:0xa35239,concrete:0x77766e,tunnel:0x3f413c,forest:0x506d3e,containerRed:0xa94e36,containerBlue:0x426d8a}))this.mat[n]=new T.MeshStandardMaterial({color:c,roughness:.85});this.geo.glow=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);this.mat.glow=pavementGlow();this.mat.lamp=new T.MeshStandardMaterial({color:0xffe7ae,emissive:0xffbb67,emissiveIntensity:0});this.mat.road.map=atlas.road;this.mat.road.color.set(0xffffff);this.mat.walk.map=atlas.walk;this.mat.walk.color.set(0xffffff);}
 facadeGeo(h){const floors=Math.max(1,Math.round(h/3));if(!this.geo.facadeLod[floors]){const g=this.geo.box.clone(),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*floors);uv.needsUpdate=true;this.geo.facadeLod[floors]=g;}return this.geo.facadeLod[floors];}
 create(ix,iz,lod=0){const group=new T.Group();const ox=ix*SIZE,oz=iz*SIZE;group.position.set(ox,0,oz);group.name=`setor_${ix}_${iz}`;const b=new SectorBatch(group,this.optimized);b.lod=lod;const rng=random((ix+37)*73856093^(iz+37)*19349663);const put=(g,m,x,y,z,sx,sy,sz,ry=0,kind='instance')=>b.add(this.geo[g],this.mat[m],x-ox,y,z-oz,sx,sy,sz,ry,kind,lod===0&&['facade','roof','brick','trunk','leaf','pole','wood','box'].includes(g)&&!['window','mark','water'].includes(m),lod!==2);const tile=(g,x,y,z,sx,sy,sz)=>put(g,'atlas',x,y,z,sx,sy,sz,0,'static');const solid=(m,x,y,z,sx,sy,sz)=>put('box',m,x,y,z,sx,sy,sz,0,'static');const leaf=lod===0?'leaf':'leafLow',pole=lod===0?'pole':'poleLow';
 terrain(b,ix,iz,this.mat.ground,this.mat.water);roads(b,ix,iz,this.mat,lod);flushRibbons(b);
 const tree=(x,z,palm=false)=>{const y=height(x,z);if(palm){put('trunk','trunk',x,y+3,z,.65,6,.65);for(let k=0;k<(lod===0?6:3);k++){const a=k*Math.PI*2/(lod===0?6:3);put(lod===0?'palm':'leafLow','leaf',x+Math.sin(a)*1.6,y+6.1,z+Math.cos(a)*1.6,1,.38,2.6,a);}}else{put('trunk','trunk',x,y+1.5,z,.75,3,.75);put(leaf,'leaf',x,y+4,z,2.8,2.6,2.8);}};
 if(Math.floor(avenue(oz+48)/SIZE)===ix)for(let j=10;j<96;j+=19){const z=oz+j,x=avenue(z)+20;tree(x,z,true);if(lod<2){const y=height(x-5,z);solid('white',x-5,y+.65,z,2,.15,.7);put(pole,'metal',x-5,y+.28,z,.12,.56,.12);}}
 for(let j=18;j<96;j+=24){const z=oz+j,x=ox+8;if(isLand(x,z,62)&&naturalHeight(x,z)<55){const y=height(x,z);put(pole,'metal',x,y+2.8,z,.18,5.6,.18);put('box','metal',x-1,y+5.5,z,2,.18,.25);put('box','lamp',x-1.8,y+5.38,z,.6,.15,.4);if(lod===0 && buildingBase(x-3,z,7,9).range<.18)put('glow','glow',x-3,y+.47,z,7,1,9);
 if(lod<2&&isLand(x+7,z,65)){tree(x+7,z);if(naturalHeight(x,z)<8){for(const k of [-4,4])put('box','metal',x+3,height(x+3,z+k)+.65,z+k,.1,1.3,.1);put('box','metal',x+3,height(x+3,z)+.9,z,.1,.1,8);}}}}
 const place=landmarkAt(ix,iz),kiosk=kioskAt(ix,iz);
 if(place){
   const {x,z}=place,y=height(x,z);
   tile('sidewalk',x,y+.06,z,24,.12,24);
   if(place.id==='arcos'){
     solid('terracotta',x,y+6.35,z,15.6,.7,2.2);
     for(const center of [-3.5,3.5])for(const side of [-1,1]){
       solid('cream',x+center+side*2.1,y+5.45,z,1.2,1.1,2);
       solid('cream',x+center+side*1.15,y+5.75,z,.7,.5,2);
     }
   }
   else if(lod<2)for(const dx of [-9,9])tree(x+dx,z);
 }
 for(const f of fixtures(ix,iz))solid(f.material,f.x,height(f.x,f.z)+f.h/2,f.z,f.w,f.h,f.d);
 if(kiosk){
   const {x,z}=kiosk,y=height(x,z);
   for(const dx of [-1.8,1.8])solid('metal',x+dx,y+2,z,.12,2,.12);
   solid(iz%4?'blue':'terracotta',x,y+3.15,z,5.6,.35,4.5);
   if(lod<2)solid('lamp',x,y+2.95,z,2,.12,.3);
 }
 const palette=['cream','pink','mint','ochre'];
 for(let xx=20;xx<90;xx+=28)for(let zz=20;zz<90;zz+=28){const {x,z,zone,hill,w,d,base,valid}=buildingLot(ix,iz,xx,zz),r=rng(),r2=rng(),r3=rng();if((ix===1&&iz===0&&xx===20&&zz===20)||(place&&xx===48&&zz===48))continue;if(!valid){if(isLand(x,z,60)&&roadDistance(x,z)>13&&r>.25)tree(x,z);continue;}const y=base.max+.08;const h=hill?3+Math.floor(r*3)*2.8:zone==='Centro de Guanabara'?12+Math.floor(r*8)*3:zone==='Barra Imperial'?9+Math.floor(r*7)*3:zone==='Porto Santa Cruz'?6:zone==='Vila do Samba'?5+Math.floor(r*4)*3:8+Math.floor(r*6)*3;
 if(base.range>.25)solid('concrete',x,(base.min+y)/2,z,w,y-base.min,d);const col=palette[Math.floor(r2*palette.length)];if(lod===0||hill||zone==='Porto Santa Cruz')solid(col,x,y+h/2,z,w,h,d);else b.add(this.facadeGeo(h),this.mat.facadeLod,x-ox,y+h/2,z-oz,w,h,d,0,'static',false,lod!==2);if(hill)tile('roof',x,y+h+.18,z,w+.5,.36,d+.5);else solid('concrete',x,y+h+.18,z,w+.5,.36,d+.5);
 if(lod===0){const step=hill?2.8:3;for(let f=1.8;f<h-.4;f+=step)for(let off=-w/2+2;off<w/2-1;off+=4){put('box','window',x+off,y+f,z-d/2-.03,1.7,1.3,.08);put('box','window',x+off,y+f,z+d/2+.03,1.7,1.3,.08);if(Math.abs(off)<d/2-1){put('box','window',x-w/2-.03,y+f,z+off,.08,1.3,1.7);put('box','window',x+w/2+.03,y+f,z+off,.08,1.3,1.7);}}solid('metal',x,y+1,z-d/2-.1,1.5,2,.18);if(!hill&&r3>.55){solid('lamp',x,y+2.8,z-d/2-.14,6,.65,.3);solid('white',x,y+2.4,z-d/2-.8,7,.15,1.6);}}
 if(lod<2 && (hill||zone==='Vila do Samba')){
   if(r3<.45){
     put(pole,'blue',x+w*.22,y+h+1.15,z,2.2,1.9,2.2);
     solid('concrete',x-w*.22,y+h+.85,z-2,w*.34,1.3,d*.44);
   }else{
     solid('terracotta',x,y+h+.65,z,w*.75,.75,d*.78);
     solid(col,x,y+h+1.12,z,w*.48,.35,d*.52);
   }
 }else if(lod===0 && h>12){
   for(let floor=5;floor<h-1;floor+=6)solid('cream',x,y+floor,z-d/2,w*.6,.25,1.3);
 }
 if(hill&&lod<2)for(let s=0;s<3;s++)solid('concrete',x,y-.16-s*.2,z-d/2-.5-s*.45,2,.22,.5);
 }
 // Preserve an accessible, open-roof shop sample with atlas-based furniture.
 if(ix===1&&iz===0){const x=ox+20,z=oz+20,y=buildingBase(x,z,16,16).max;tile('sidewalk',x,y+.07,z,16,.14,16);tile('brick',x-8,y+2,z,.4,4,16);tile('brick',x+8,y+2,z,.4,4,16);tile('brick',x,y+2,z+8,16,4,.4);if(lod===0)for(let j=-5;j<=5;j+=5){tile('wood',x-4,y+.9,z+j,2,1.8,1);tile('wood',x+3,y+.65,z+j,2,.18,2);for(const dx of [-.8,.8])for(const dz of [-.8,.8])put('box','metal',x+3+dx,y+.28,z+j+dz,.12,.56,.12);}if(lod===0){
   for(const side of [-1,1])for(const level of [1.3,2.3]){
     tile('wood',x+side*7.4,y+level,z,1,.15,10);
     for(const dz of [-4,-2,0,2,4])solid(dz%4?'ochre':'mint',x+side*7.6,y+level+.28,z+dz,.6,.4,.8);
   }
   solid('lamp',x,y+3.4,z+7.7,7,.25,.15);
 }solid('lamp',x,y+2.8,z-8,6,.6,.2);}
 // Roofed cut-and-cover tunnel segment. Road is below the natural hillside; no global mesh.
 if(iz===-2){for(let x=Math.max(ox+4,tunnel.x0+4);x<Math.min(ox+96,tunnel.x1);x+=8){const z=tunnel.z,y=height(x,z);if(naturalHeight(x,z)<y+9)continue;const roof=y+6.5,top=naturalHeight(x,z);solid('forest',x,(roof+top)/2,z,8,top-roof,17);for(const side of [-1,1])solid('tunnel',x,y+3.25,z+side*7.7,8,6.5,.6);if(lod===0)solid('white',x,roof-.12,z,2,.12,.45);}}
 // Port props, one lot per sector. Keep clear of road grid.
 if(district(ox+48,oz+48)==='Porto Santa Cruz')for(let j=0;j<3;j++)solid(j%2?'containerBlue':'containerRed',ox+40, height(ox+40,oz+76+j*4)+1.3,oz+76+j*4,12,2.6,2.4);

 b.flush();return b;
 }
 update(x,z,force=false){const cell=`${Math.floor(x/SIZE)},${Math.floor(z/SIZE)}`;if(!force&&this.lastPlan?.cell===cell&&Math.hypot(x-this.lastPlan.x,z-this.lastPlan.z)<4)return;this.lastPlan={x,z,cell};const {wanted,jobs}=planSectors(x,z,this.sectors,this.lodEnabled);this.jobs=jobs;for(const [k,b] of this.sectors)if(!wanted.has(k)){this.scene.remove(b.group);b.dispose();this.sectors.delete(k);this.revision++;}}
 pump(){const job=this.jobs.shift();if(!job)return false;const next=this.create(job.ix,job.iz,job.lod),old=this.sectors.get(job.key);this.scene.add(next.group);this.sectors.set(job.key,next);if(old){this.scene.remove(old.group);old.dispose();}this.revision++;return true;}
 setOptimized(v,x,z){this.optimized=v;for(const b of this.sectors.values()){this.scene.remove(b.group);b.dispose()}this.sectors.clear();this.revision++;this.update(x,z,true);this.pump();}
 setLOD(v,x,z){this.lodEnabled=v;this.update(x,z,true);}get lodCounts(){const n=[0,0,0];for(const b of this.sectors.values())n[b.lod]++;return n;}get count(){return [...this.sectors.values()].reduce((n,b)=>n+b.objects,0)}
}
