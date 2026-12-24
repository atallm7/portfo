globalThis.BOARD_TEX=innerWidth<800?1536:2048; globalThis.EMI=.55;
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const {S}=await import('./scenes.js'); const {atTex}=await import('./lib.js');
const canvas=document.getElementById('board'),stage=document.getElementById('stage');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const {b,objs}=S.gpu(); const src=objs[0]; atTex.needsUpdate=true;
const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,900);
scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.34;
const lit=(c,i,x,y,z)=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);return l};
const key=lit('#e6edff',2.6,60,110,-70);lit('#4b7dff',3.2,-120,40,-60);lit('#ff9a5c',1.3,110,30,60);
key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:320});key.shadow.bias=-.0006;key.shadow.radius=4;
const root=new T.Group(),parts=new T.Group(),deck=new T.Group();scene.add(root);root.add(parts,deck);
// merge the few hundred component meshes into one per material
src.updateMatrixWorld(true);const by=new Map();
src.traverse(m=>{if(!m.isMesh||m.userData.board)return;let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.applyMatrix4(m.matrixWorld);by.has(m.material)||by.set(m.material,[]);by.get(m.material).push(g)});
for(const[m,g]of by){const q=new T.Mesh(mergeGeometries(g),m);q.castShadow=q.receiveShadow=true;parts.add(q)}
src.children.filter(m=>m.userData.board).forEach(m=>{m.receiveShadow=true;deck.add(m)});
b.top.material.map.anisotropy=b.top.material.emissiveMap.anisotropy=8;
// inner copper layers, revealed when the stack separates
const layers=[];const tex=(kind)=>{const c=document.createElement('canvas');c.width=1408;c.height=947;const x=c.getContext('2d');x.scale(12.8,12.8);x.fillStyle='#0a0c12';x.fillRect(0,0,110,74);
 const hot=['#c9773f','#3d6fe0','#c9773f'][kind];x.fillStyle=x.strokeStyle=hot;
 if(kind===1){x.lineWidth=.35;for(let i=0;i<34;i++){const y=4+i*2,m=16+(i*7)%42,d=(i%3-1)*4;x.beginPath();x.moveTo(4,y);x.lineTo(m,y);x.lineTo(m+Math.abs(d),Math.max(3,Math.min(71,y+d)));x.lineTo(106-(i*11)%30,Math.max(3,Math.min(71,y+d)));x.stroke()}}
 else{x.globalAlpha=.85;(kind?[[3,3,30,68],[35,3,24,68],[61,3,46,68]]:[[3,3,104,68]]).forEach(q=>{x.beginPath();x.roundRect(...q,2);x.fill()});x.globalAlpha=1;x.fillStyle='#0a0c12';for(let i=0;i<46;i++)for(let j=0;j<30;j++)if((i*13+j*7)%5===0){x.beginPath();x.arc(6+i*2.2,5+j*2.2,.42,0,7);x.fill()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
for(let k=0;k<3;k++){const t=tex(k),m=new T.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.35,roughness:.4,metalness:.5}),side=new T.MeshStandardMaterial({color:'#1c2027',roughness:.6});const q=new T.Mesh(new T.BoxGeometry(110,.5,74),[side,side,m,side,side,side]);q.receiveShadow=true;q.visible=false;layers.push(q);root.add(q)}
// current: ribbons that follow the routed traces
const pos=[],uv=[],info=[],col=[],idx=[];
const ribbon=(pts,w,c,sp,ph)=>{let L=0;const D=[0];for(let i=1;i<pts.length;i++){L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);D.push(L)}if(L<1)return;const s=pos.length/3;
 pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],z=pts[Math.min(pts.length-1,i+1)];let dx=z[0]-a[0],dy=z[1]-a[1];const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;for(const e of[-1,1]){pos.push(p[0]-dy*w*e,.07,p[1]+dx*w*e);uv.push(D[i],e);info.push(L,sp,ph);col.push(...c)}if(i){const q=s+i*2;idx.push(q-2,q-1,q,q-1,q+1,q)}})};
const blue=[.3,.55,1],hot=[1,.45,.16];b.paths.forEach((p,i)=>ribbon(p.pts,p.w*1.9,blue,p.pts.length>3&&p.w>.21?26:9,(i*.37)%1));
for(let i=0;i<4;i++){const y=-24+i*16,l=y<0?-22:22;for(let k=0;k<3;k++){const o=(k-1)*1.5;ribbon([[-48,l],[-44,l],[-44+Math.min(4,Math.abs(y-l)),y+o],[-17,y+o]],.55,hot,30,(i*.23+k*.31)%1);ribbon([[-4,y+o],[6,y+o],[12,y*.42+o],[17,y*.42+o]],.55,hot,30,(i*.23+k*.31+.4)%1)}}
const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(pos,3));rg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));rg.setAttribute('info',new T.Float32BufferAttribute(info,3));rg.setAttribute('tint',new T.Float32BufferAttribute(col,3));rg.setIndex(idx);
const rm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},a:{value:1}},
 vertexShader:`attribute vec3 info,tint;varying vec2 u;varying vec3 i,c;void main(){u=uv;i=info;c=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t,a;varying vec2 u;varying vec3 i,c;void main(){float span=max(i.x,14.);float p=fract((t*i.y-u.x)/span*-1.+i.z);p=1.-p;float tail=pow(1.-p,7.);float e=1.-abs(u.y);float g=tail*(e*e*1.5+pow(e,8.)*2.5)+e*.05;gl_FragColor=vec4(mix(c,vec3(1.),tail*pow(e,6.)*.6)*g*a,1.);}`});
const flow=new T.Mesh(rg,rm);deck.add(flow);
let W=0,H=0,tx=0,ty=0,mx=0,my=0,ex=0,seen=true,last=-1,raf=0;
const size=()=>{W=stage.clientWidth;H=stage.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,W<800?1.75:2));r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();last=-1;once()};
const smooth=x=>x*x*(3-2*x);
const goal=()=>{const q=stage.parentElement.getBoundingClientRect(),n=q.height-innerHeight;return n>40?Math.min(1,Math.max(0,-q.top/n)):0};
function draw(now){const g=goal();ex+=(g-ex)*(calm?1:.09);if(Math.abs(g-ex)<.0004)ex=g;const e=smooth(Math.min(1,ex*1.15));mx+=(tx-mx)*.05;my+=(ty-my)*.05;
 parts.position.y=e*20;deck.position.y=e*3;layers.forEach((l,i)=>{l.visible=e>.004;l.position.y=-1.9+e*(3-13*(i+1))});
 if(Math.abs(e-last)>.0005){r.shadowMap.needsUpdate=true;last=e}
 const wide=W>860,idle=calm?0:Math.sin(now*.00022)*.09;root.rotation.y=-.52+idle+mx*.22+e*.5;root.position.y=e*7;
 const d=wide?Math.max(215,150*1.6/cam.aspect+95):Math.min(430,215/cam.aspect*.86);const f=d*(1+e*(wide?.2:.42));cam.position.set(0,f*(.62-e*.24+my*.05),f*(.8+e*.12));cam.lookAt(0,0,0);
 // keep the board clear of the copy: right on wide screens, upper half on phones
 cam.setViewOffset(W,H,wide?-W*(.215+e*.035):0,wide?H*(.06-e*.06):H*.2,W,H);
 rm.uniforms.t.value=calm?.6:now*.001;r.render(scene,cam)}
function loop(n){raf=0;draw(n);if(seen&&!document.hidden&&!calm)raf=requestAnimationFrame(loop)}
function once(){if(!raf)raf=requestAnimationFrame(loop)}
new ResizeObserver(size).observe(stage);new IntersectionObserver(e=>{seen=e[0].isIntersecting;seen&&once()}).observe(stage);
document.addEventListener('visibilitychange',once);addEventListener('scroll',()=>calm&&once(),{passive:true});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}},{passive:true});
size();document.documentElement.classList.add('live');
