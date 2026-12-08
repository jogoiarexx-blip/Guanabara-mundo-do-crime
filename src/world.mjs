export const SIZE=96, LIMIT=6;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export const coast=z=>365+23*Math.sin(z/148)+10*Math.sin(z/59);
export const avenue=z=>coast(z)-39;
const hill=(x,z,cx,cz,sx,sz,h)=>h*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
export function naturalHeight(x,z){const d=coast(z)-x;const inland=smooth(38,155,d);return -Math.max(0,-d)*.16+smooth(-8,34,d)*1.3+inland*(hill(x,z,-240,-190,130,105,76)+hill(x,z,-430,190,145,180,105)+hill(x,z,-100,370,150,115,38));}
export const tunnel={x0:-336,x1:-144,z:-192,half:8};
export function height(x,z){const h=naturalHeight(x,z);const cut=smooth(tunnel.x0-45,tunnel.x0+12,x)*(1-smooth(tunnel.x1-12,tunnel.x1+45,x))*(1-smooth(7,20,Math.abs(z-tunnel.z)));return h*(1-cut)+4*cut;}
export function district(x,z){const d=coast(z)-x;if(d<0)return 'Oceano Atlântico';if(d<18)return 'Praia do Atlântico';if(d<90)return 'Orla do Atlântico';if(naturalHeight(x,z)>55)return 'Serra Verde';if(naturalHeight(x,z)>14)return 'Morro da Esperança';if(z<-240&&x>40)return 'Porto Santa Cruz';if(z>240&&x>0)return 'Barra Imperial';if(x>30)return 'Centro de Guanabara';return 'Vila do Samba';}
export const isLand=(x,z,margin=0)=>coast(z)-x>margin;
export function roadDistance(x,z){const grid=v=>Math.abs(v-Math.round(v/SIZE)*SIZE);return Math.min(grid(x),grid(z),Math.abs(x-avenue(z)));}
export function canBuild(x,z,w,d){for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2]){if(!isLand(x+dx,z+dz,55)||roadDistance(x+dx,z+dz)<11)return false;}return naturalHeight(x,z)<69;}
export function buildingBase(x,z,w,d){let min=Infinity,max=-Infinity;for(const dx of [-w/2,0,w/2])for(const dz of [-d/2,0,d/2]){const h=height(x+dx,z+dz);min=Math.min(min,h);max=Math.max(max,h);}return {min,max,range:max-min};}
