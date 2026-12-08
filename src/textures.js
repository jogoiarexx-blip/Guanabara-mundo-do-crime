import * as T from 'three';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
const root=new URL('../assets/textures/',import.meta.url);
export async function loadAtlas(renderer){
 const m=await fetch(new URL('manifest.json',root)).then(r=>{if(!r.ok)throw Error('Manifesto indisponível');return r.json()});
 let texture, format='WebP';
 const compressed=['WEBGL_compressed_texture_s3tc','WEBGL_compressed_texture_etc','WEBGL_compressed_texture_astc','EXT_texture_compression_bptc','WEBGL_compressed_texture_pvrtc'].some(e=>renderer.extensions.has(e));
 if(m.ktx2 && compressed){
  const loader=new KTX2Loader().setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/basis/').setWorkerLimit(2).detectSupport(renderer);
  try {texture=await loader.loadAsync(new URL(m.ktx2,root).href); if(texture.mipmaps.length<2) {texture.dispose();texture=null;throw Error('KTX2 sem cadeia mipmap')} format='KTX2/Basis';} catch(e){console.warn('Fallback WebP:',e)} finally {loader.dispose()}
 }
 if(!texture){texture=await new T.TextureLoader().loadAsync(new URL(m.webp,root).href);texture.generateMipmaps=true;texture.flipY=false;}
 texture.colorSpace=T.SRGBColorSpace;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;texture.needsUpdate=true;
 const facade=await new T.TextureLoader().loadAsync(new URL('facade-lod.webp',root).href);facade.colorSpace=T.SRGBColorSpace;facade.wrapS=facade.wrapT=T.RepeatWrapping;facade.minFilter=T.LinearMipmapLinearFilter;facade.magFilter=T.LinearFilter;facade.generateMipmaps=true;facade.needsUpdate=true;const wave=await new T.TextureLoader().loadAsync(new URL('wave.webp',root).href);wave.colorSpace=T.SRGBColorSpace;wave.wrapS=wave.wrapT=T.RepeatWrapping;wave.minFilter=T.LinearMipmapLinearFilter;wave.magFilter=T.LinearFilter;const repeat=async name=>{const t=await new T.TextureLoader().loadAsync(new URL(name+'.webp',root).href);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;return t;};const [road,walk]=await Promise.all([repeat('road'),repeat('walk')]);return {texture,facade,wave,road,walk,format,tiles:m.tiles};
}
export function atlasGeometry(base,tile,tiles){
 const g=base.clone(), uv=g.attributes.uv, i=tiles.indexOf(tile);if(i<0)throw Error('Tile inválido: '+tile);
 const col=i%4,row=Math.floor(i/4);for(let j=0;j<uv.count;j++)uv.setXY(j,(col*256+16.5+uv.getX(j)*223)/1024,(row*256+16.5+(1-uv.getY(j))*223)/512);
 uv.needsUpdate=true;return g;
}
