import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export class SectorBatch {
 constructor(group,optimized=true){this.group=group;this.optimized=optimized;this.instances=new Map();this.statics=new Map();this.owned=new Set();this.objects=0;}
 add(geo,mat,x,y,z,sx=1,sy=1,sz=1,ry=0,kind='instance',cast=false,receive=true){
  const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(sx,sy,sz));this.objects++;
  if(!this.optimized){const mesh=new T.Mesh(geo,mat);mesh.matrixAutoUpdate=false;mesh.matrix.copy(matrix);mesh.castShadow=cast;mesh.receiveShadow=receive;this.group.add(mesh);return;}
  const map=kind==='static'?this.statics:this.instances;const key=(kind==='static'?mat.uuid:geo.uuid+'|'+mat.uuid)+'|'+cast+'|'+receive;
  if(!map.has(key))map.set(key,[]);map.get(key).push({geo,mat,matrix,cast,receive});
 }
 flush(){
  for(const list of this.instances.values())for(let offset=0;offset<list.length;offset+=256){const batch=list.slice(offset,offset+256);const m=new T.InstancedMesh(batch[0].geo,batch[0].mat,batch.length);batch.forEach((o,i)=>m.setMatrixAt(i,o.matrix));m.instanceMatrix.needsUpdate=true;m.castShadow=batch[0].cast;m.receiveShadow=batch[0].receive;m.computeBoundingBox();m.computeBoundingSphere();this.group.add(m);}
  for(const list of this.statics.values()){
   let chunk=[],vertices=0;const emit=()=>{if(!chunk.length)return;const clones=chunk.map(o=>{const g=o.geo.index?o.geo.toNonIndexed():o.geo.clone();return g.applyMatrix4(o.matrix)});const merged=mergeGeometries(clones,false);clones.forEach(g=>g.dispose());if(!merged)throw Error('Malhas incompatíveis no setor');merged.computeBoundingBox();merged.computeBoundingSphere();this.owned.add(merged);const mesh=new T.Mesh(merged,chunk[0].mat);mesh.castShadow=chunk[0].cast;mesh.receiveShadow=chunk[0].receive;this.group.add(mesh);chunk=[];vertices=0;};
   for(const o of list){const n=o.geo.index?.count??o.geo.attributes.position.count;if(vertices+n>48000)emit();chunk.push(o);vertices+=n;}emit();
  }this.instances.clear();this.statics.clear();
 }
 dispose(){this.group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});this.owned.forEach(g=>g.dispose());this.group.clear();}
}
