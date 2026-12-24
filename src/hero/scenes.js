import {T,Board,mat,label,rnd} from './lib.js';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const P=Math.PI,mesh=(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);return q};
export const S={
gpu(){const b=new Board(110,74,{r:3});
 b.pour([[-52,-30],[-24,-30],[-24,30],[-52,30]]).pour([[-22,-32],[4,-32],[4,32],[-22,32]]).pour([[6,-26],[50,-26],[50,26],[6,26]]).stitch();
 for(const x of[-51,51])for(const y of[-33,33])b.hole(x,y,1.6,1.2);
 for(let i=0;i<4;i++){const y=-24+i*16;b.fet(-32,y-3.4,P/2,.9,'Q'+(2*i+1)).fet(-32,y+3.4,P/2,.9,'Q'+(2*i+2)).qfn(-23,y,4,['DRV'],0,6).ind(-10,y,11.5,7,'R15').caps(-41,y,3,3.2,0,1.05,1).caps(1.2,y,4,2.7,0,.85,1).silk('L'+(i+1),-10,y+7.1,1.3).vias(-16.8,y+7,1,1).bus(-21,y,-17,y,3,.6,.25)}
 b.bus(18,28,6,-31,5,.6,.22);b.lug(-48,-22,2.5).lug(-48,22,2.5).silk('48V IN',-47.6,-15.6,2).silk('GND',-47.6,15.6,2);
 // gpu
 b.outline(28,0,34,34);const g=new T.Group();g.add(mesh(new RB(32,1.4,32,2,.2),mat.sub,0,.9),mesh(new RB(17,.9,15,2,.1),mat.die,0,2.05));b.add(g,28,0);
 for(let i=0;i<8;i++){b.cap(17+i*3.1,-20.5,P/2,.8).cap(17+i*3.1,20.5,P/2,.8)}
 for(let i=0;i<6;i++){g.add(mesh(new RB(1.1,.6,.7,1,.08),mat.mlcc,-12,1.9,-10+i*4),mesh(new RB(1.1,.6,.7,1,.08),mat.mlcc,12,1.9,-10+i*4))}
 b.can(14,-30,3.2,5).can(23,-30,3.2,5).can(32,-30,3.2,5).can(41,-30,3.2,5).qfn(22,30,6,['PWM','4-PH'],0,10).grid(34,30,6,2,2.6,3).bus(18.5,30,-20,33.5,4,.6,.22).silk('0V9 / 80A PK',48.5,0,1.8,'center',P/2);
 return{gain:1.35,b,objs:[b.build()],cam:[-62,82,108],d:1.17,look:[0,-2,4],fov:32,ap:.9,scale:100,floor:-7}},
watch(){const b=new Board(30,30,{r:7,t:1});b.stitch(2,.9).pour([[-12,-12],[12,-12],[12,2],[-12,2]]);
 b.qfn(-4.5,-4.5,7,['BLE','SoC'],0,12).qfn(6.5,-5.5,4,['PMIC'],0,7).qfn(7,3,3,['IMU'],0,4).ind(1.6,-10.5,2.6,1.4,'2R2').ind(6,-11,2.6,1.4,'1R0').ind(11,-8,2.6,1.4,'1R0',P/2).grid(-5,3.2,6,2,2.1,1.9).caps(11.4,-2.5,3,1.8,0,.55,1).bus(-4.5,-.8,-2,9,6,.5,.16).qfn(-9.5,9.6,3,['CHG'],0,4).grid(1.5,9.4,4,3,2.2,1.8).silk('U1',-9.6,-8.8,1).silk('ANT',-6,-13,.9);
 b.g.add(mesh(new RB(4,1,1.6,2,.1),mat.white,-8.5,.5,-12));
 const G=new T.Group(),bg=b.build();G.add(bg);
 // flex ribbons: swept curve
 const rib=(dir,w,pts,m=mat.flex,t=.18,z0=0)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0]*dir,p[1],0))),N=90,sh=[];const pos=[],idx=[];for(let i=0;i<=N;i++){const p=c.getPoint(i/N),q=c.getTangent(i/N),nx=-q.y,ny=q.x;for(const[s,z]of[[t/2,-w/2],[t/2,w/2],[-t/2,w/2],[-t/2,-w/2]])pos.push(p.x+nx*s,p.y+ny*s,z+z0)}for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;idx.push(a,a+4,b,b,a+4,b+4)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);const f=g.toNonIndexed();f.computeVertexNormals();f.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(f.attributes.position.count*2),2));const q=new T.Mesh(f,m.clone());q.material.side=T.DoubleSide;return q};
 const path=[[14,-.5],[19,-.4],[25,.6],[31,3.2],[37,7],[43,9.5],[48,10]];G.add(rib(1,13,path));for(let i=0;i<9;i++)G.add(rib(1,.5,path.map(p=>[p[0],p[1]+.12]),mat.copper,.08,-4.8+i*1.2));
 const b2=new Board(17,17,{r:3,t:1});b2.stitch(2,.8).qfn(0,0,5.5,['HR','AFE'],0,8).caps(0,6,4,2.4,P/2,.6).caps(0,-6,4,2.4,P/2,.6).chipR(-6,0,P/2,.7).chipR(6,0,P/2,.7);const g2=b2.build();g2.position.set(55.5,10.6,0);G.add(g2);
 const p2=[[14,-.5],[18,-.7],[22,-1.6],[26,-3],[30,-3.6],[34,-3.6]];G.add(rib(-1,8,p2));for(let i=0;i<4;i++)G.add(rib(-1,1,p2.map(p=>[p[0],p[1]+.12]),mat.copper,.08,-2.4+i*1.6));
 const bat=new T.Group();bat.add(mesh(new RB(28,4.6,24,3,1.4),mat.pouch,0,0));const l=label(['LiPo','4.2V'],17,9,'#e9ebed','#22262c',false);l.position.y=2.33;bat.add(l);bat.position.set(-47,-2.6,0);G.add(bat);
 G.position.x=-2;return{objs:[G],cam:[-30,62,82],d:1.2,look:[-1,0,1],fov:41,ap:.6,floor:-5,scale:80}},
uav(){const G=new T.Group();const b=new Board(62,62,{r:5});b.stitch();for(const x of[-27,27])for(const y of[-27,27])b.hole(x,y,1.7,1.3);
 b.pour([[-24,-10],[24,-10],[24,10],[-24,10]]);for(let i=0;i<4;i++){const x=-18+i*12;b.fet(x,-15,0,1,'Q'+(i+1)).fet(x,14,P,1,'Q'+(i+5))}
 b.shunt(0,0).qfn(-15,0,7,['BMS','AFE'],0,11).qfn(14,0,5,['MCU'],0,8).grid(0,-24.5,9,2,3.4,2.8).grid(0,24,9,2,3.4,2.8).silk('BATT +',-24,-22,1.8).silk('ESC1',24,-22,1.8).bus(-11,0,-7,-5,4,.6,.22).bus(11,0,8,5,4,.6,.22);
 const pg=b.build();pg.position.y=19;G.add(pg);
 for(const x of[-27,27])for(const z of[-27,27])G.add(mesh(new T.CylinderGeometry(1.9,1.9,15,20),mat.aluDark,x,10,z));
 G.add(mesh(new RB(92,3,92,3,1.4),mat.carbon,0,1.5));
 const R=165;for(let i=0;i<4;i++){const a=P/4+i*P/2,A=new T.Group();A.add(mesh(new RB(R-20,5,17,3,1.5),mat.carbon,R/2+18,-3));A.add(mesh(new T.CylinderGeometry(17,17,4,48),mat.aluDark,R,2),mesh(new T.CylinderGeometry(17.5,17.5,12,48),mat.alu,R,11),mesh(new T.CylinderGeometry(12,17.5,3,48),mat.alu,R,18.5),mesh(new T.CylinderGeometry(3,3,12,24),mat.brass,R,24));
  for(let j=0;j<12;j++){const t=j/12*2*P;A.add(mesh(new RB(3,6,3,1,.6),mat.copper,R+Math.cos(t)*16.2,5,Math.sin(t)*16.2))}
  const pr=new T.Group();for(const s of[0,P]){const n=26,pos=[],ix=[];for(let k=0;k<=n;k++){const f=k/n,r=5+f*83,w=(5+12*Math.sin(Math.min(1,f*1.25)*P*.62))*(f>.93?Math.sqrt((1-f)/.07+.02):1),tw=.42-.3*f;for(const[u,v]of[[-.5,0],[0,.9],[.5,0],[0,-.5]])pos.push(r,Math.sin(tw)*w*u+v,Math.cos(tw)*w*u)}for(let k=0;k<n;k++)for(let j=0;j<4;j++){const a=k*4+j,c=k*4+(j+1)%4;ix.push(a,c,a+4,c,c+4,a+4)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));const m=mat.prop.clone();m.side=T.DoubleSide;const q=new T.Mesh(g,m);q.rotation.y=s;pr.add(q)}
  pr.add(mesh(new T.CylinderGeometry(7,7,5,32),mat.prop));pr.position.set(R,27,0);pr.rotation.y=.5+i*1.1;A.add(pr);
  for(const s of[-1,0,1]){const c=new T.CatmullRomCurve3([new T.Vector3(40,15,s*3),new T.Vector3(56,9,s*3.4),new T.Vector3(76,1.4,s*3.2),new T.Vector3(148,1.4,s*3.2)]);A.add(mesh(new T.TubeGeometry(c,30,1.3,8),s?mat.black:mat.red))}
  A.rotation.y=a;G.add(A)}
 const bt=new T.Group();bt.add(mesh(new RB(46,30,118,3,3),mat.wrap));const l=label(['LiPo'],38,19,'#20242e','#dfe6f5',false);l.rotation.x=0;l.position.y=15.1;l.rotation.y=P/2;bt.add(l);bt.position.set(0,-16,0);G.add(bt);
 for(const x of[-38,38])for(const s of[1]){G.add(mesh(new RB(4,48,4,2,1),mat.carbon,x,-24,40),mesh(new RB(4,48,4,2,1),mat.carbon,x,-24,-40),mesh(new RB(5,5,130,2,2),mat.carbon,x,-48,0))}
 G.rotation.y=.28;return{gain:1.8,objs:[G],cam:[-150,265,345],d:1.13,look:[-4,-10,30],fov:41,floor:-50.5,scale:330}}
};
