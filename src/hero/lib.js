import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {T};
let seed=7; export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
export const M=(c,r,m=0,x={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...x});
export const mat={
 epoxy:M('#17181b',.55), epoxy2:M('#2b2d31',.6), ferrite:M('#3b3d42',.75), tin:M('#d4d6d8',.28,1), mlcc:M('#b08a5c',.5),
 fr4:M('#1c2027',.6), gold:M('#e2b557',.25,1), copper:M('#c9773f',.3,1), brass:M('#cda34e',.3,1), white:M('#23262e',.45), black:M('#101113',.45),
 yellow:M('#eab21c',.42), alu:M('#c3c7cc',.32,1), aluDark:M('#3a3f47',.42,.9), die:M('#46506a',.06,.9), sub:M('#15263f',.4), carbon:M('#1b1c1f',.38,.2,{clearcoat:.6,clearcoatRoughness:.2}),
 flex:M('#c4781c',.32,0,{clearcoat:.7,clearcoatRoughness:.15}), pouch:M('#bfc4c9',.36,.85), red:M('#b8231e',.45), wrap:M('#20242e',.4), prop:M('#25272b',.35), glass:M('#0b0d12',.05,0,{clearcoat:1})};
const box=(w,h,d,r=.1)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01));
// label atlas
const AT=2048, atlas=document.createElement('canvas'); atlas.width=atlas.height=AT; const ax=atlas.getContext('2d'); ax.fillStyle='#17181b'; ax.fillRect(0,0,AT,AT);
let ai=0; export const atTex=new T.CanvasTexture(atlas); atTex.colorSpace=T.SRGBColorSpace; const atMat=new T.MeshPhysicalMaterial({map:atTex,roughness:.55});
const atCache={};
export function label(lines,w,d,bg='#17181b',fg='#a9adb3',dot=true){ // returns plane
 const k=JSON.stringify([lines,bg,fg,(w/d).toFixed(1),dot]); let c=atCache[k];
 if(!c){c=ai++;atCache[k]=c;const X=c%8*256,Y=(c>>3)*256;ax.fillStyle=bg;ax.fillRect(X,Y,256,256);ax.save();ax.translate(X+128,Y+128);
  const a=w/d; if(a>1)ax.scale(1/a,1);else ax.scale(1,a); const W=a>1?256*a:256,H=a>1?256:256/a; ax.fillStyle=fg;ax.textAlign='center';ax.textBaseline='middle';
  const fs=Math.min(H/(lines.length+1.2)*.8,W/Math.max(...lines.map(l=>l.length))*1.25);ax.font=`600 ${fs}px Helvetica`;lines.forEach((l,i)=>ax.fillText(l,0,(i-(lines.length-1)/2)*fs*1.2));
  if(dot){ax.beginPath();ax.arc(-W/2+20,H/2-20,8,0,7);ax.globalAlpha=.6;ax.fill();}ax.restore();}
 const g=new T.PlaneGeometry(w,d);const u=g.attributes.uv;const X=c%8,Y=c>>3;for(let i=0;i<4;i++)u.setXY(i,(X+.02+u.getX(i)*.96)/8,1-(Y+.02+(1-u.getY(i))*.96)/8);
 g.rotateX(-Math.PI/2);return new T.Mesh(g,atMat);}
export class Board{
 constructor(w,h,{t=1.6,r=2,color='#090b11',pour='#10141e',ppm,shape,flex}={}){this.w=w;this.h=h;this.t=t;this.g=new T.Group();
  const S=globalThis.BOARD_TEX||4096;this.paths=[];this.k=S/Math.max(w,h);const mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.scale(this.k,this.k);x.translate(w/2,h/2);x.lineJoin=x.lineCap='round';return x};
  this.c=mk();this.m=mk();this.e=mk();this.e.fillStyle='#000';this.e.fillRect(-w,-h,2*w,2*h);this.c.fillStyle=color;this.c.fillRect(-w,-h,2*w,2*h);this.m.fillStyle='rgb(0,95,0)';this.m.fillRect(-w,-h,2*w,2*h);this.pourC=pour;
  if(!shape){shape=new T.Shape();const a=w/2,b=h/2;shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.absarc(a-r,-b+r,r,-Math.PI/2,0);shape.lineTo(a,b-r);shape.absarc(a-r,b-r,r,0,Math.PI/2);shape.lineTo(-a+r,b);shape.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);shape.lineTo(-a,-b+r);shape.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);}
  this.shape=shape;}
 hole(x,y,r,ring=1){const p=new T.Path();p.absarc(x,-y,r,0,Math.PI*2,true);this.shape.holes.push(p);if(ring)this.pad(x-r-ring,y-r-ring,2*(r+ring),2*(r+ring),r+ring);return this}
 slot(x,y,w,h){const p=new T.Path();const a=x-w/2,b=x+w/2,c=-y-h/2,d=-y+h/2;p.moveTo(a,c);p.lineTo(a,d);p.lineTo(b,d);p.lineTo(b,c);p.closePath();this.shape.holes.push(p);return this}
 pour(pts){const c=this.c;c.fillStyle=this.pourC;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();c.strokeStyle='rgba(70,92,140,.55)';c.lineWidth=.22;c.stroke();return this}
 trace(pts,w=.25){this.paths.push({pts,w});{const c=this.e;c.strokeStyle='#4f86ff';c.lineWidth=w*.8;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}const c=this.c;c.strokeStyle='#31456f';c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();return this}
 bus(x,y,x2,y2,n,p=.5,w=.2){for(let i=0;i<n;i++){const o=(i-(n-1)/2)*p;const dx=x2-x,dy=y2-y;if(Math.abs(dx)>Math.abs(dy)){const m=x+dx/2-Math.sign(dy||1)*o*Math.sign(dx)*.4-Math.abs(dy)/2*Math.sign(dx);this.trace([[x,y+o],[m,y+o],[m+Math.abs(dy)*Math.sign(dx),y2+o],[x2,y2+o]],w)}else{const m=y+dy/2-Math.sign(dx||1)*o*Math.sign(dy)*.4-Math.abs(dx)/2*Math.sign(dy);this.trace([[x+o,y],[x+o,m],[x2+o,m+Math.abs(dx)*Math.sign(dy)],[x2+o,y2]],w)}}return this}
 pad(x,y,w,h,r=.12){for(const[c,f]of[[this.c,'#e8c06a'],[this.m,'rgb(0,70,255)']]){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fill()}return this}
 via(x,y,r=.28){this.pad(x-r,y-r,2*r,2*r,r);for(const[c,f]of[[this.c,'#20180a'],[this.m,'rgb(0,200,0)']]){c.fillStyle=f;c.beginPath();c.arc(x,y,r*.5,0,7);c.fill()}return this}
 vias(x,y,nx,ny,p=1){for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)this.via(x+(i-(nx-1)/2)*p,y+(j-(ny-1)/2)*p);return this}
 stitch(p=2.5,ins=1.2){for(let x=-this.w/2+3;x<=this.w/2-3;x+=p){this.via(x,-this.h/2+ins,.22);this.via(x,this.h/2-ins,.22)}for(let y=-this.h/2+3;y<=this.h/2-3;y+=p){this.via(-this.w/2+ins,y,.22);this.via(this.w/2-ins,y,.22)}return this}
 silk(s,x,y,h=1.4,al='center',rot=0){const c=this.c;c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#f1f3f5';c.font=`600 ${h}px Helvetica`;c.textAlign=al;c.textBaseline='middle';c.fillText(s,0,0);c.restore();return this}
 outline(x,y,w,h){const c=this.c;c.strokeStyle='#f1f3f5';c.lineWidth=.16;c.strokeRect(x-w/2,y-h/2,w,h);return this}
 add(o,x,y,rot=0,z=0){o.position.set(x,z,y);o.rotation.y=-rot;this.g.add(o);return o}
 _p(x,y,rot,list){const c=[this.c,this.m];c.forEach(q=>{q.save();q.translate(x,y);q.rotate(rot)});list.forEach(p=>this.pad(...p));c.forEach(q=>q.restore())}
 mk(parts){const g=new T.Group();for(const[geo,m,x=0,y=0,z=0]of parts){const q=new T.Mesh(geo,m);q.position.set(x,y,z);g.add(q)}return g}
 chipR(x,y,rot=0,s=1,m=mat.epoxy){const L=1.6*s,W=.8*s,H=.45*s;this._p(x,y,rot,[[-L*.72,-W*.6,L*.45,W*1.2],[L*.27,-W*.6,L*.45,W*1.2]]);this.add(this.mk([[box(L*.7,H,W,.04),m,0,H/2],[box(L*.2,H*1.04,W*1.03,.06),mat.tin,-L*.41,H/2],[box(L*.2,H*1.04,W*1.03,.06),mat.tin,L*.41,H/2]]),x,y,rot);return this}
 cap(x,y,rot=0,s=1){const L=2*s,W=1.25*s,H=1.1*s;this._p(x,y,rot,[[-L*.7,-W*.56,L*.42,W*1.12],[L*.28,-W*.56,L*.42,W*1.12]]);this.add(this.mk([[box(L*.62,H*.97,W*.97,.1),mat.mlcc,0,H/2],[box(L*.22,H,W,.12),mat.tin,-L*.39,H/2],[box(L*.22,H,W,.12),mat.tin,L*.39,H/2]]),x,y,rot);return this}
 caps(x,y,n,p,rot=0,s=1,dir=0){for(let i=0;i<n;i++){const o=(i-(n-1)/2)*p;this.cap(x+(dir?0:o),y+(dir?o:0),rot,s)}return this}
 ind(x,y,s=10,h=6,txt='R15',rot=0){this._p(x,y,rot,[[-s*.55,-s*.35,s*.2,s*.7],[s*.35,-s*.35,s*.2,s*.7]]);const g=this.mk([[box(s,h,s,.6),mat.ferrite,0,h/2+.1],[box(s*.04,h*.45,s*.55,.1),mat.tin,-s*.51,h*.25],[box(s*.04,h*.45,s*.55,.1),mat.tin,s*.51,h*.25]]);const l=label([txt],s*.6,s*.35,'#3b3d42','#d6d8da',false);l.position.y=h+.12;g.add(l);this.add(g,x,y,rot);return this}
 qfn(x,y,s=5,lines=['PMIC'],rot=0,n=8,h=.9){const L=[],p=s*.8/n;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*p-p*.3;L.push([o,-s/2-.35,p*.6,.7],[o,s/2-.35,p*.6,.7],[-s/2-.35,o,.7,p*.6],[s/2-.35,o,.7,p*.6])}this.fan(x,y,s,n);this._p(x,y,rot,L);const g=this.mk([[box(s,h,s,.08),mat.epoxy,0,h/2+.03]]);const l=label(lines,s*.92,s*.92);l.position.y=h+.045;g.add(l);this.add(g,x,y,rot);return this}
 fet(x,y,rot=0,s=1,txt='NMOS'){const w=5*s,d=6*s,h=1*s,L=[[-w*.46,-d*.6,w*.92,d*.75]],P=[[box(w,h,d*.92,.08),mat.epoxy,0,h/2+.05],[box(w*.86,h*.3,d*.12,.04),mat.tin,0,h*.18,-d*.5]];for(let i=0;i<4;i++){const o=(i-1.5)*w*.25;L.push([o-w*.075,d*.36,w*.15,d*.24]);P.push([box(w*.1,h*.28,d*.14,.03),mat.tin,o,h*.17,d*.5])}this._p(x,y,rot,L);const g=this.mk(P),l=label([txt],w*.8,d*.6);l.position.y=h+.065;g.add(l);this.add(g,x,y,rot);return this}
 soic(x,y,n=8,rot=0,lines=['DRV'],w=7.5,p=1.27){const len=n/2*p+.6,h=2,L=[],P=[[box(w,h,len,.15),mat.epoxy,0,h/2+.15]];for(let i=0;i<n/2;i++){const o=(i-(n/2-1)/2)*p;for(const s of[-1,1]){L.push([s*(w/2+1.1)-.8,o-.32,1.6,.64]);P.push([box(1.1,.2,.42,.05),mat.tin,s*(w/2+1.1),.12,o],[box(.2,1,.42,.05),mat.tin,s*(w/2+.6),.6,o],[box(.7,.2,.42,.05),mat.tin,s*(w/2+.3),1.1,o])}}this._p(x,y,rot,L);const g=this.mk(P),l=label(lines,w*.85,len*.85);l.position.y=h+.16;g.add(l);this.add(g,x,y,rot);return this}
 can(x,y,r=4,h=7,txt='330'){this.pad(x-r*1.15,y-.8,r*2.3,1.6);const g=this.mk([[box(r*2.05,1,r*2.05,.3),mat.black,0,.5],[new T.CylinderGeometry(r*.96,r*.96,h,40),mat.alu,0,h/2+1]]);const c=new T.Mesh(new T.CylinderGeometry(r*.97,r*.97,.05,40,1,false,Math.PI*.8,Math.PI*.35),mat.wrap);c.position.y=h+1.03;g.add(c);this.add(g,x,y);return this}
 lug(x,y,r=3.2){this.pad(x-r*1.6,y-r*1.6,r*3.2,r*3.2,r*1.6);const hx=new T.CylinderGeometry(r*.95,r*.95,2.4,6),w=new T.CylinderGeometry(r*1.4,r*1.4,.6,40),b=new T.CylinderGeometry(r*.55,r*.55,6,28);this.add(this.mk([[w,mat.tin,0,.3],[hx,mat.brass,0,1.8],[b,mat.brass,0,3]]),x,y,.3);return this}
 hdr(x,y,n=4,rot=0,p=2.5,m=mat.white){const W=n*p+2.4,P=[[box(W,.9,6,.2),m,0,.5],[box(W,6,.9,.15),m,0,3.2,-2.6],[box(W,4.6,.9,.15),m,0,2.6,2.6],[box(.9,5.4,6,.15),m,-W/2+.45,3],[box(.9,5.4,6,.15),m,W/2-.45,3]];for(let i=0;i<n;i++)P.push([box(.64,5,.64,.1),mat.tin,(i-(n-1)/2)*p,3]);this.add(this.mk(P),x,y,rot);return this}
 xt60(x,y,rot=0){const P=[[box(16,8,16,1.2),mat.yellow,0,4.3],[box(15,7,2,.8),mat.black,0,4.3,8.2]];for(const s of[-1,1]){const c=new T.CylinderGeometry(1.75,1.75,5,28);c.rotateX(Math.PI/2);P.push([c,mat.gold,s*3.6,4.3,10.5])}this.add(this.mk(P),x,y,rot);return this}
 shunt(x,y,rot=0){this._p(x,y,rot,[[-6.5,-3.4,4,6.8],[2.5,-3.4,4,6.8]]);const g=this.mk([[box(12,1.1,6,.15),mat.copper,0,.75],[box(6,1.3,6.1,.2),mat.epoxy2,0,.85]]);const l=label(['R0005'],5,3,'#2b2d31','#d6d8da',false);l.position.y=1.52;g.add(l);this.add(g,x,y,rot);return this}
 fan(x,y,s,n){const p=s*.8/n;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*p,sp=o*1.1,a=s/2+.3,l=.7+(i%2)*.75+s*.07,e=a+l+Math.abs(sp)*.9;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const f=(u,v)=>dx?[x+dx*u,y+v]:[x+v,y+dy*u];const E=f(e,o+sp*.8);this.trace([f(a,o),f(a+l*.6,o),f(e-.2,o+sp*.8),E],Math.min(.2,p*.4));if(i%2)this.via(...E,.2)}}return this}
 pass(x,y,w,h,n){for(let i=0;i<n;i++){const X=x+(rnd()-.5)*w,Y=y+(rnd()-.5)*h;(rnd()>.45?this.chipR(X,Y,rnd()>.5?0:Math.PI/2,.7):this.cap(X,Y,rnd()>.5?0:Math.PI/2,.62))}return this}
 grid(x,y,nx,ny,px,py,rot=0){for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const X=x+(i-(nx-1)/2)*px,Y=y+(j-(ny-1)/2)*py;((i*3+j)%4<2?this.chipR(X,Y,rot,.7):this.cap(X,Y,rot,.6))}return this}
 build(){const{w,h,t}=this;const ext=new T.ExtrudeGeometry(this.shape,{depth:t,bevelEnabled:false,curveSegments:24});ext.rotateX(-Math.PI/2);ext.translate(0,-t-.02,0);const body=new T.Mesh(ext,mat.fr4);
  const top=new T.ShapeGeometry(this.shape,24),p=top.attributes.position,u=top.attributes.uv,S=Math.max(w,h);for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+w/2)/S,1-(h/2-p.getY(i))/S);top.rotateX(-Math.PI/2);
  const map=new T.CanvasTexture(this.c.canvas);map.colorSpace=T.SRGBColorSpace;const mr=new T.CanvasTexture(this.m.canvas);
  const tm=new T.MeshPhysicalMaterial({map,roughnessMap:mr,metalnessMap:mr,roughness:1,metalness:1,side:T.DoubleSide,emissive:'#fff',emissiveMap:new T.CanvasTexture(this.e.canvas),emissiveIntensity:globalThis.EMI??1.5});tm.emissiveMap.colorSpace=T.SRGBColorSpace;const topM=new T.Mesh(top,tm);body.userData.board=topM.userData.board=1;this.top=topM;this.g.add(body,topM);return this.g}
}
