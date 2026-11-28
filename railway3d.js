import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const old=document.getElementById('world'),stage=document.getElementById('stage');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x253b56);scene.fog=null;const camera=new THREE.PerspectiveCamera(42,1,.2,420);camera.position.set(78,52,95);
const root=new THREE.Group();scene.add(root);
let seed=1925;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}const R=(a,b)=>a+(b-a)*rnd();
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function tex(base,kind){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);if(kind==='brick'){for(let j=0;j<16;j++)for(let i=-1;i<9;i++){let xx=i*32+(j%2)*16,yy=j*16;x.fillStyle=['#8a7267','#a08b7f','#786b66','#9b8071','#b3a095'][Math.floor(rnd()*5)];x.fillRect(xx+1,yy+1,30,14);x.fillStyle='#ded1ba55';x.fillRect(xx+2,yy+1,28,1)}}if(kind==='roof'){for(let j=0;j<20;j++){x.fillStyle=j%2?'#3d4347':'#50585b';x.fillRect(0,j*13,256,12);for(let i=0;i<12;i++){x.fillStyle='#252d36';x.fillRect(i*24+(j%2)*12,j*13,1,12)}}}if(kind==='wood'){for(let y=0;y<256;y+=32){x.fillStyle=y%64?'#6f5845':'#80684f';x.fillRect(0,y,256,30);for(let k=0;k<18;k++){const yy=y+R(3,27),xx=R(0,256),len=R(14,95);x.strokeStyle=k%3?'rgba(47,35,27,.18)':'rgba(219,184,133,.14)';x.lineWidth=R(.5,1.4);x.beginPath();x.moveTo(xx,yy);x.lineTo(Math.min(255,xx+len),yy+R(-1.5,1.5));x.stroke()}x.fillStyle='rgba(44,34,28,.16)';x.fillRect(0,y+30,256,2)}}for(let i=0;i<12500;i++){let a=R(.015,.14);x.fillStyle=rnd()>.5?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+a+')';x.fillRect(R(0,256),R(0,256),R(1,3),R(1,3))}let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const snowTex=tex('#dce5e8','snow');snowTex.repeat.set(28,28);const brickTex=tex('#aa9283','brick'),roofTex=tex('#455058','roof'),woodTex=tex('#79614e','wood');
const mat=(color,roughness=.8,metalness=0,more={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,flatShading:false,...more});const plaster=mat(0xbeb093,.97);
const snow=mat(0xe8f0f2,.96,0,{map:snowTex}),snowCap=mat(0xe7f1f5,.93),stone=mat(0xffffff,.95,0,{map:brickTex}),roof=mat(0xffffff,.93,0,{map:roofTex}),wood=mat(0x8b7561,.9,0,{map:woodTex}),steel=mat(0x9da8ab,.33,.83),iron=mat(0x24272a,.48,.65),coal=mat(0x202023,.99),brass=mat(0xc9a66a,.28,.75),glass=mat(0xffd38b,.25,.08,{emissive:0xffa245,emissiveIntensity:1.4}),darkGlass=mat(0x363d44,.27,.25),pine=mat(0x29453e,.98),pine2=mat(0x203c35,.95),bark=mat(0x594737,.97),red=mat(0x70252a,.37,.32),green=mat(0x184a39,.4,.26),cream=mat(0xcdb99b,.65),black=mat(0x17191a,.45,.55),white=mat(0xd7d8d4,.8);
const geometryCache=new Map();function geo(type,args){let k=type+args.join(',');if(!geometryCache.has(k))geometryCache.set(k,new THREE[type](...args));return geometryCache.get(k)}
function mesh(p,g,m,x=0,y=0,z=0,shadow=true){let o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
const box=(p,w,h,d,m,x=0,y=0,z=0,s=true)=>mesh(p,geo('BoxGeometry',[w,h,d]),m,x,y,z,s);
const cyl=(p,r1,r2,h,m,x=0,y=0,z=0,n=24)=>mesh(p,geo('CylinderGeometry',[r1,r2,h,n]),m,x,y,z);
const ball=(p,r,m,x,y,z,n=12)=>mesh(p,geo('SphereGeometry',[r,n,8]),m,x,y,z);
const group=(p,x=0,y=0,z=0)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o};
const beam=(p,a,b,r,m)=>{let d=b.clone().sub(a),o=cyl(p,r,r,d.length(),m,...a.clone().add(b).multiplyScalar(.5).toArray(),8);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function tube(p,pts,r,m){return mesh(p,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length*2,r,6,false),m)}
const ground=mesh(root,new THREE.PlaneGeometry(260,220,1,1),snow,0,-.16,0,false);snow.bumpMap=snowTex;snow.bumpScale=.09;stone.bumpMap=brickTex;stone.bumpScale=.045;roof.bumpMap=roofTex;roof.bumpScale=.055;ground.rotation.x=-Math.PI/2;
const ambient=new THREE.HemisphereLight(0xc0d9fa,0x67717a,1.25);scene.add(ambient);const sun=new THREE.DirectionalLight(0xffe2b9,2.15);sun.position.set(-45,75,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-83,right:83,top:66,bottom:-66,near:1,far:175});sun.shadow.bias=-.00025;sun.shadow.normalBias=.04;scene.add(sun);scene.add(sun.target);
const fill=new THREE.DirectionalLight(0xa8c8ff,.7);fill.position.set(30,40,-65);scene.add(fill);
// Soft sky reflections give painted steel, brass and ice convincing highlights.
const envCanvas=document.createElement('canvas');envCanvas.width=512;envCanvas.height=256;const ex=envCanvas.getContext('2d');let eg=ex.createLinearGradient(0,0,0,256);eg.addColorStop(0,'#557ca0');eg.addColorStop(.48,'#bccfdc');eg.addColorStop(.54,'#eff3f1');eg.addColorStop(1,'#56616a');ex.fillStyle=eg;ex.fillRect(0,0,512,256);let eh=ex.createRadialGradient(120,65,1,120,65,75);eh.addColorStop(0,'#fff8e4');eh.addColorStop(1,'rgba(255,245,220,0)');ex.fillStyle=eh;ex.fillRect(0,0,512,256);const et=new THREE.CanvasTexture(envCanvas);et.colorSpace=THREE.SRGBColorSpace;et.mapping=THREE.EquirectangularReflectionMapping;const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(et).texture;et.dispose();pmrem.dispose();
const sky=new THREE.Mesh(new THREE.SphereGeometry(350,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color(0x14283d)},horizon:{value:new THREE.Color(0x6e8ca2)}},vertexShader:'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v; uniform vec3 top;uniform vec3 horizon;void main(){float h=pow(max(normalize(v).y,0.),.58);gl_FragColor=vec4(mix(horizon,top,h),1.);}'}));scene.add(sky);const moon=ball(scene,5,new THREE.MeshBasicMaterial({color:0xffe9c8}),-70,82,-145,32);moon.castShadow=false;const sunGlow=ball(scene,14,new THREE.MeshBasicMaterial({color:0xffbd58,transparent:true,opacity:.14,depthWrite:false}),-70,82,-145,32);sunGlow.castShadow=false;const sunDisc=ball(scene,7,new THREE.MeshBasicMaterial({color:0xffe6a6}),-70,82,-145,32);sunDisc.castShadow=false;
const starsGeo=new THREE.BufferGeometry(),starsArray=[];for(let i=0;i<1100;i++){let a=R(0,Math.PI*2),h=R(.12,1),r=Math.sqrt(1-h*h)*220;starsArray.push(r*Math.cos(a),h*220,r*Math.sin(a))}starsGeo.setAttribute('position',new THREE.Float32BufferAttribute(starsArray,3));const stars=new THREE.Points(starsGeo,new THREE.PointsMaterial({size:.35,color:0xfff3d8,transparent:true,opacity:.8}));scene.add(stars);
const alpineRock=mat(0xffffff,.96,0,{vertexColors:true});
function hill(x,z,rx,rz,height){let g=new THREE.PlaneGeometry(rx*2,rz*2,33,33);g.rotateX(-Math.PI/2);let a=g.attributes.position;for(let i=0;i<a.count;i++){let px=a.getX(i),pz=a.getZ(i),d=Math.sqrt((px/rx)**2+(pz/rz)**2);let h=Math.max(0,1-d);a.setY(i,Math.pow(h,.74)*height*(.85+.15*Math.sin(px*.26)+.10*Math.cos(pz*.33)) + Math.max(0,1-d)*R(0,1.8))}g.computeVertexNormals();
const shades=[],colour=new THREE.Color(),snowColour=new THREE.Color(0xe8f0f2),normal=g.attributes.normal;
for(let i=0;i<a.count;i++){
  const striation=.05*Math.sin(a.getX(i)*1.9+a.getZ(i)*.85);
  const cover=THREE.MathUtils.smoothstep(normal.getY(i)+striation,.60,.91);
  colour.setHex(0x677883).lerp(snowColour,cover);
  shades.push(colour.r,colour.g,colour.b);
}
g.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
mesh(root,g,alpineRock,x,-.13,z,false)}
for(let i=0;i<12;i++)hill(-125+i*24,-91-R(0,18),R(21,38),R(24,40),R(18,43));for(let i=0;i<7;i++)hill(-100+i*34,-62,R(16,23),R(12,20),R(4,12));
const trees=[];function tree(x,z,s,decorated=false){let h=s*R(5.2,7.3);trees.push({x,z,h,s,decorated})}
for(let i=0;i<260;i++){let x=R(-105,105),z=R(-88,-49);tree(x,z,R(.65,1.65))}for(let i=0;i<105;i++){let x=R(-87,87),z=R(-36,48);if(Math.abs(x)>55||z>34)tree(x,z,R(.7,1.45))}
for(let [x,z,s] of [[-25,-6,1.45],[4,-7,1.8],[24,-8,1.3],[-54,21,1.35],[38,24,1.1]])tree(x,z,s,true);
const dummy=new THREE.Object3D();function inst(p,g,m,rows){const o=new THREE.InstancedMesh(g,m,rows.length);rows.forEach((r,i)=>{dummy.position.set(...r.p);dummy.rotation.set(...(r.r||[0,0,0]));dummy.scale.set(...(r.s||[1,1,1]));dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)});o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
let trunks=[],fol=[],caps=[];const bulbs=[];for(let t of trees){trunks.push({p:[t.x,t.h*.24,t.z],s:[t.s*.25,t.h*.48,t.s*.25]});for(let k=0;k<5;k++){let h=t.h*(.36+k*.145),r=t.h*(.24-k*.035);fol.push({p:[t.x,h,t.z],s:[r,t.h*.41,r],r:[0,R(0,6),0]});caps.push({p:[t.x,h+t.h*.045,t.z],s:[r*.85,t.h*.33,r*.85],r:[0,R(0,6),0]})}if(t.decorated){for(let i=0;i<38;i++){let h=t.h*(.22+i/50),a=i*2.4,r=t.h*.23*(1-h/t.h);bulbs.push({p:[t.x+Math.cos(a)*r,h,t.z+Math.sin(a)*r],c:i%3})}ball(root,.25,brass,t.x,t.h*1.02,t.z)}}
inst(root,geo('CylinderGeometry',[.55,.8,1,7]),bark,trunks);inst(root,geo('ConeGeometry',[1,1,10]),pine,fol);inst(root,geo('ConeGeometry',[1,1,10]),snowCap,caps);
const festive=[mat(0xffce65,.3,0,{emissive:0xffa525,emissiveIntensity:4.5}),mat(0xff5148,.3,0,{emissive:0xff342e,emissiveIntensity:4.5}),mat(0x7dd9db,.3,0,{emissive:0x57d9ef,emissiveIntensity:4.5})];for(let i=0;i<3;i++)inst(root,geo('SphereGeometry',[.03,8,6]),festive[i],bulbs.filter(b=>b.c===i));
const jewelColours=[0xff303b,0xff9226,0xffe234,0x60ff43,0x17ebce,0x18baff,0x7952ff,0xff39bc,0xffdae8];
const jewelMaterials=jewelColours.map(colour=>new THREE.MeshBasicMaterial({color:colour,toneMapped:false}));
const jewelRows=jewelColours.map(()=>[]);
function building(x,z,w,d,h,angle=0,isStation=false){let p=group(root,x,0,z);p.rotation.y=angle;box(p,w,h,d,plaster,0,h/2,0);for(const face of [-1,1]){const faceZ=face*(d/2+.06);for(const y of [.22,h*.48,h-.22])box(p,w,.17,.16,wood,0,y,faceZ);for(let x=-w/2+.12;x<=w/2+.12;x+=Math.min(1.35,w/4))box(p,.16,h-.25,.16,wood,x,h/2,faceZ);for(let x=-w/2+.3;x<w/2-1;x+=2.7){const brace=box(p,2,.11,.15,wood,x+1,h*.72,faceZ);brace.rotation.z=-.48}}box(p,w+.22,.2,d+.22,snowCap,0,.1,0);let rise=w*.37;const sh=new THREE.Shape();sh.moveTo(-w/2-.35,0);sh.lineTo(0,rise);sh.lineTo(w/2+.35,0);sh.closePath();let g=new THREE.ExtrudeGeometry(sh,{depth:d+.65,bevelEnabled:false});g.translate(0,0,-d/2-.325);mesh(p,g,roof,0,h,0);const slope=Math.sqrt((w/2+.45)**2+rise**2);for(let side of [-1,1]){let a=box(p,slope,.17,d+.9,snowCap,side*(w/4+.18),h+rise*.5+.12,0);a.rotation.z=side*-Math.atan2(rise,w/2+.35)}
box(p,.68,1.9,.65,stone,w*.28,h+rise*.55,-d*.26);box(p,.85,.14,.82,snowCap,w*.28,h+rise*.55+.96,-d*.26);
function windowAt(xx,yy,zz,ww,hh){box(p,ww+.18,hh+.18,.12,wood,xx,yy,zz);box(p,ww,hh,.13,glass,xx,yy,zz+.05);box(p,.07,hh,.16,wood,xx,yy,zz+.15);box(p,ww,.07,.16,wood,xx,yy,zz+.15);box(p,ww+.25,.10,.28,snowCap,xx,yy-hh/2-.08,zz+.12)}
let count=isStation?6:2;for(let i=0;i<count;i++){let xx=-w*.37+(count===1?0:i*w*.74/(count-1));windowAt(xx,h*.65,d/2+.02,isStation?.92:.8,1.12);if(!isStation&&h>3.8)windowAt(xx,h*.28,d/2+.02,.8,.95)}
box(p,.8,1.75,.13,green,0,.875,d/2+.08);box(p,.95,.12,.35,snowCap,0,.06,d/2+.18);ball(p,.055,brass,.28,.88,d/2+.2);
 // Evergreen garland and coloured bulbs dress the front of every building.
 const garlandPoints=[],garlandLights=[];
 for(let i=0;i<=20;i++){
   const u=i/20,x=-w*.47+u*w*.94,y=h-.2-.52*4*u*(1-u),z=d/2+.27;
   garlandPoints.push(V(x,y,z));
   if(i%1===0)garlandLights.push({p:[x,y-.07,z+.025],c:i%3});
 }
 tube(p,garlandPoints,.075,pine);
 festive.map((material,index)=>inst(p,geo('SphereGeometry',[.075,8,6]),material,garlandLights.filter(item=>item.c===index)));
 // The shop window sequence also carries a line of warm miniature lights.
 const frontageLights=[];
 for(let i=0;i<Math.ceil(w/.48);i++)frontageLights.push({p:[-w/2+i*.48,h-.12,d/2+.32]});
 inst(p,geo('SphereGeometry',[.065,8,6]),festive[0],frontageLights);
 // A second coloured light string traces the snowy roofline.
 const roofBulbs=[];
 for(let i=0;i<=24;i++){
   const x=-w*.49+i*(w*.98/24),y=h+rise*(1-Math.abs(x)/(w*.49))+.18,z=d/2+.30;
   roofBulbs.push({p:[x,y,z],c:i%3});
 }
 for(let colour=0;colour<3;colour++)inst(p,geo('SphereGeometry',[.09,8,6]),festive[colour],roofBulbs.filter(bulb=>bulb.c===colour));
 // A green wreath with red berries sits prominently above the door.
 const wreath=mesh(p,geo('TorusGeometry',[.34,.09,8,24]),pine,0,2.03,d/2+.26);
 for(let i=0;i<8;i++){const angle=i*Math.PI/4;ball(p,.075,i%2?festive[1]:brass,Math.cos(angle)*.34,2.03+Math.sin(angle)*.34,d/2+.35,8)}

if(isStation){box(p,w+1,.13,2.25,roof,0,h*.48,d/2+1.05);box(p,w+1,.11,2.25,snowCap,0,h*.48+.11,d/2+1.05);for(let i=-2;i<=2;i++)cyl(p,.08,.11,h*.48,iron,i*w*.22,h*.24,d/2+1.92,8);let c=document.createElement('canvas');c.width=512;c.height=128;let a=c.getContext('2d');a.fillStyle='#1c3931';a.fillRect(0,0,512,128);a.strokeStyle='#d5bd83';a.lineWidth=5;a.strokeRect(5,5,502,118);a.fillStyle='#f2ddad';a.font='bold 48px Georgia';a.textAlign='center';a.fillText('FROSTHAVEN',256,79);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;box(p,5.1,1.25,.12,mat(0xffffff,.7,0,{map:t}),0,h*.82,d/2+.12)}
// Icicles collect beneath both overhanging eaves.
// Place strings under the eaves on all four sides and across both gables.
 const strand=(ax,ay,az,bx,by,bz,sag)=>{
   const n=Math.ceil(Math.hypot(bx-ax,by-ay,bz-az)/.14);
   for(let i=0;i<=n;i++){const u=i/n,lx=ax+(bx-ax)*u,lz=az+(bz-az)*u;
     jewelRows[i%jewelRows.length].push({p:[x+lx*Math.cos(angle)+lz*Math.sin(angle),ay+(by-ay)*u-4*sag*u*(1-u),z-lx*Math.sin(angle)+lz*Math.cos(angle)]});
   }
 };
 for(const side of [-1,1]){
   const edge=side*(w/2+.46),end=side*(d/2+.50);
   strand(edge,h,-d/2,edge,h,d/2,.23);
   strand(-w/2,h,end,0,h+rise+.14,end,0);strand(0,h+rise+.14,end,w/2,h,end,0);
   strand(-w/2,h*.56,end,w/2,h*.56,end,.27);
 }
 const icicles=[];
for(const side of [-1,1])for(let i=0;i<Math.floor(d*3);i++){
  const length=.12+.30*(.5+.5*Math.sin(i*7.61+w*2+side));
  icicles.push({p:[side*(w/2+.37),h-length/2,-d/2+i/3],r:[Math.PI,0,0],s:[.045,length,.045]});
}
inst(p,geo('ConeGeometry',[1,1,5]),snowCap,icicles);
return p}
let villageIndex=0;
for(let [x,z,w,d,h,a] of [[-36,-30,5,4,4.8,.07],[-26,-32,6,4.6,4.7,-.1],[-16,-34,5.7,4.8,5.6,.1],[-7,-35,5.2,4.3,4.9,0],[10,-35,6.6,5,5.4,-.12],[21,-33,5.2,4,4.6,.12],[32,-31,6,5,5.5,-.15],[-27,2,5.2,4.8,4.8,.1],[27,2,5,4.4,4.5,-.2]]){
  const cottage=building(x,z,w,d,h,a);
  if(villageIndex%2===0){
    const texture=new THREE.CanvasTexture(Frosthaven.fronts[(villageIndex/2)%4]);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const frontage=mat(0xffffff,.78,0,{map:texture,emissiveMap:texture,emissive:0xffdfac,emissiveIntensity:.30});
    mesh(cottage,geo('PlaneGeometry',[w*.96,w*.384]),frontage,0,w*.192+.04,d/2+.28,false);
  }
  villageIndex++;
}

const church=building(-20,8,7,9,6);box(church,2.8,9,2.8,stone,0,4.5,3.3);
const churchSign=document.createElement('canvas');churchSign.width=512;churchSign.height=128;
const signPaint=churchSign.getContext('2d');signPaint.fillStyle='#243d38';signPaint.fillRect(0,0,512,128);signPaint.strokeStyle='#d4b675';signPaint.lineWidth=8;signPaint.strokeRect(8,8,496,112);signPaint.fillStyle='#f3e3bf';signPaint.font='bold 76px Georgia';signPaint.textAlign='center';signPaint.textBaseline='middle';signPaint.fillText('St Thomas',256,66);
const churchSignTexture=new THREE.CanvasTexture(churchSign);churchSignTexture.colorSpace=THREE.SRGBColorSpace;
const churchSignMaterial=mat(0xffffff,.58,0,{map:churchSignTexture});
box(church,2.18,.56,.13,wood,0,3.65,4.73);
mesh(church,geo('PlaneGeometry',[2.05,.43]),churchSignMaterial,0,3.65,4.805,false);let sp=cyl(church,0,2.1,5.6,roof,0,11.8,3.3,4);sp.rotation.y=Math.PI/4;box(church,.12,1.3,.12,brass,0,15,3.3);box(church,.8,.12,.12,brass,0,15.2,3.3);let clock=cyl(church,.9,.9,.15,cream,0,7.3,4.78,32);clock.rotation.x=Math.PI/2;box(church,.05,.6,.06,iron,0,7.57,4.89);let hand=box(church,.48,.05,.06,iron,.2,7.3,4.89);hand.rotation.z=-.2;
const station=building(-4,9.6,16,5.5,4.6,0,true);box(root,23,.35,4.9,stone,-4,.03,13.9);box(root,23,.08,4.9,snowCap,-4,.25,13.9);
jewelRows.forEach((rows,i)=>inst(root,geo('SphereGeometry',[.035,8,6]),jewelMaterials[i],rows));
function lamp(x,z){let p=group(root,x,0,z);cyl(p,.07,.12,2.7,iron,0,1.35,0,10);box(p,.41,.47,.41,glass,0,2.82,0);for(let a of [-1,1])for(let b of [-1,1])box(p,.045,.55,.045,iron,a*.22,2.82,b*.22);let top=cyl(p,0,.36,.32,iron,0,3.2,0,4);top.rotation.y=Math.PI/4;ball(p,.09,brass,0,3.39,0)}
for(let i=0;i<8;i++)lamp(-14+i*3,15.8);for(let i=0;i<12;i++)lamp(-38+i*7,-28.3);const pool=new THREE.PointLight(0xffb45e,25,28,2);pool.position.set(-4,5,16);scene.add(pool);const villageLight=new THREE.PointLight(0xffbd6b,33,32,2);villageLight.position.set(4,6,-30);scene.add(villageLight);
const ice=mat(0x7496a8,.23,.35);let pond=mesh(root,geo('CircleGeometry',[1,64]),ice,29,.015,30,false);pond.rotation.x=-Math.PI/2;pond.scale.set(13,7,1);
for(let i=0;i<9;i++){let p=group(root,R(21,36),.04,R(27,33));p.rotation.y=R(0,6);let clothes=mat([0x783337,0x263f4c,0x506147,0x94734b][i%4],.9);cyl(p,.21,.3,.75,clothes,0,.7,0,9);ball(p,.18,cream,0,1.28,0);ball(p,.19,clothes,0,1.43,0);for(let sign of [-1,1]){beam(p,V(sign*.16,.96,0),V(sign*.43,.7,.08),.07,clothes);beam(p,V(sign*.13,.46,0),V(sign*.25,.14,.15),.08,iron)}}
for(let i=0;i<9;i++){let x=-13+i*2.5,z=14.4;let p=group(root,x,.27,z);let cloth=mat([0x88434a,0x40515e,0x7b6946,0x405949][i%4]);cyl(p,.22,.33,.86,cloth,0,.77,0,10);ball(p,.18,cream,0,1.4,0);ball(p,.20,cloth,0,1.53,0);for(let s of [-1,1]){beam(p,V(s*.19,1,0),V(s*.3,.65,0),.075,cloth);beam(p,V(s*.13,.42,0),V(s*.13,.08,.04),.09,iron)}}
for(let i=0;i<12;i++){let x=-22+i*4,z=-9.8;box(root,.11,.86,.11,wood,x,.43,z);box(root,.18,.08,.18,snowCap,x,.91,z);if(i<11){box(root,4,.09,.08,wood,x+2,.62,z);box(root,4,.09,.08,wood,x+2,.3,z)}}
function track(rx,rz){let pts=[];for(let i=0;i<48;i++){let a=i*Math.PI*2/48;pts.push(V(rx*Math.cos(a),.18,rz*Math.sin(a)))}const curve=new THREE.CatmullRomCurve3(pts,true,'centripetal');curve.arcLengthDivisions=1600;curve.updateArcLengths();const len=curve.getLength(),rows=[],ballast=[],rails=[[],[]];for(let i=0;i<Math.ceil(len/.39);i++){let u=i/Math.ceil(len/.39),p=curve.getPointAt(u),t=curve.getTangentAt(u),a=Math.atan2(t.x,t.z);rows.push({p:[p.x,.19,p.z],r:[0,a,0]});ballast.push({p:[p.x,.065,p.z],r:[0,a,0]})}
inst(root,geo('BoxGeometry',[1.66,.12,.17]),wood,rows);inst(root,geo('BoxGeometry',[2.10,.11,.43]),mat(0x777c7e,.95),ballast);for(let i=0;i<=520;i++){let u=(i%520)/520,p=curve.getPointAt(u),t=curve.getTangentAt(u),n=V(t.z,0,-t.x);for(let j=0;j<2;j++)rails[j].push(p.clone().addScaledVector(n,(j?1:-1)*.57).setY(.34))}for(let a of rails){let cr=new THREE.CatmullRomCurve3(a.slice(0,-1),true,'centripetal');mesh(root,new THREE.TubeGeometry(cr,720,.049,5,true),steel)}return {curve,len}}
const routes=[track(48,25),track(42,20)];
// Scattered ballast, sleeper clips, frost and roadside banks follow the actual rails.
let stones=[],clips=[],drifts=[];for(let route of routes){for(let i=0;i<Math.ceil(route.len*8);i++){let u=i/Math.ceil(route.len*8),p=route.curve.getPointAt(u),t=route.curve.getTangentAt(u),n=V(t.z,0,-t.x),side=i%2?1:-1;let q=p.clone().addScaledVector(n,side*R(.74,1.15));stones.push({p:[q.x,R(.12,.20),q.z],s:[R(.045,.14),R(.035,.09),R(.04,.12)],r:[R(0,3),R(0,6),R(0,3)]})}for(let i=0;i<Math.ceil(route.len/.39);i++){let u=i/Math.ceil(route.len/.39),p=route.curve.getPointAt(u),t=route.curve.getTangentAt(u),n=V(t.z,0,-t.x);for(let side of [-1,1]){let q=p.clone().addScaledVector(n,side*.57);clips.push({p:[q.x,.265,q.z],r:[0,Math.atan2(t.x,t.z),0]})}}for(let i=0;i<Math.ceil(route.len/.85);i++){let p=route.curve.getPointAt(i/Math.ceil(route.len/.85)),t=route.curve.getTangentAt(i/Math.ceil(route.len/.85)),n=V(t.z,0,-t.x);for(let side of [-1,1]){let q=p.clone().addScaledVector(n,side*R(1.25,1.7));drifts.push({p:[q.x,-.03,q.z],s:[R(.35,.70),R(.10,.25),R(.35,.70)]})}}}
inst(root,geo('DodecahedronGeometry',[1,0]),mat(0x687078,.96),stones);inst(root,geo('BoxGeometry',[.16,.06,.13]),iron,clips);inst(root,geo('SphereGeometry',[1,8,6]),snowCap,drifts);
const signalGreen=mat(0x63ff92,.4,0,{emissive:0x39ff76,emissiveIntensity:3}),signalRed=mat(0xc83d38,.5,0,{emissive:0xe12820,emissiveIntensity:2});
function signal(x,z,angle){let p=group(root,x,0,z);p.rotation.y=angle;box(p,.64,.15,.62,stone,0,.08,0);cyl(p,.07,.10,3.6,iron,0,1.8,0,8);box(p,.44,.92,.24,black,0,3.32,0);boiler(p,.14,.10,signalRed,0,3.55,.16);boiler(p,.14,.10,signalGreen,0,3.09,.16);for(let y=.45;y<2.8;y+=.23)box(p,.34,.035,.04,steel,0,y,-.18);box(p,.82,.12,.25,red,.36,2.7,0);box(p,.12,.12,.26,cream,.53,2.7,0)}
for(let [x,z,a] of [[-18,27,0],[17,14,Math.PI],[-50,-9,Math.PI/2],[49,10,-Math.PI/2]])signal(x,z,a);
function bench(x,z){let p=group(root,x,.29,z);for(let i=0;i<4;i++){box(p,1.5,.075,.11,wood,0,.54,-.18+i*.12);box(p,1.5,.12,.055,wood,0,.78+i*.13,-.24)}for(let x of [-.56,.56]){box(p,.09,.55,.30,iron,x,.28,0);box(p,.09,.65,.08,iron,x,.78,-.24)}}
for(let x of [-11,-4,3])bench(x,13.2);
for(let i=0;i<8;i++){let x=-15+i*.47,z=15.2;box(root,.36,.38,.33,wood,x,.44,z);box(root,.38,.04,.35,cream,x,.66,z);box(root,.04,.40,.35,red,x,.44,z)}
let polePoints=[];for(let i=0;i<12;i++){let x=-22+i*4,z=-10.5,p=group(root,x,0,z);cyl(p,.10,.17,4.5,wood,0,2.25,0,9);box(p,1.42,.10,.11,wood,0,4.22,0);for(let side of [-1,1]){cyl(p,.10,.10,.16,cream,side*.55,4.35,0,12)}polePoints.push(V(x,4.43,z))}
for(let i=0;i<polePoints.length-1;i++)for(let side of [-1,1]){let a=polePoints[i].clone().add(V(side*.55,0,0)),b=polePoints[i+1].clone().add(V(side*.55,0,0));tube(root,[a,a.clone().lerp(b,.5).add(V(0,-.39,0)),b],.014,iron)}
// Christmas market stalls in the village square, awnings, crates and garlands.
for(let i=0;i<5;i++){let p=group(root,-12+i*5.3,0,-12.2);box(p,2.7,.13,2.0,wood,0,.12,0);box(p,2.7,.83,.2,wood,0,.61,.93);box(p,2.8,.12,.48,wood,0,1.07,.8);for(let a of [-1,1])for(let b of [-1,1])box(p,.12,2.2,.12,wood,a*1.28,1.1,b*.88);for(let j=0;j<8;j++){let top=box(p,.37,.12,2.45,j%2?red:cream,-1.29+j*.37,2.18,0);top.rotation.x=.12}box(p,2.9,.06,2.45,snowCap,0,2.28,0);for(let j=0;j<7;j++)ball(p,.07,festive[j%3],-1.22+j*.4,2.05,1.1,8);for(let j=0;j<5;j++){box(p,.22,.22,.22,j%2?green:red,-.96+j*.45,1.23,.79);box(p,.04,.23,.23,brass,-.96+j*.45,1.23,.79)}}
// A low stone footbridge and icy brook beyond the village, plus rustic fencing.
let brook=mesh(root,geo('PlaneGeometry',[8,21]),ice,54,.005,-15,false);brook.rotation.x=-Math.PI/2;brook.rotation.z=.35;
let bridge=group(root,54,.03,-16);bridge.rotation.y=-.35;box(bridge,9,.24,2.6,stone,0,.62,0);for(let side of [-1,1]){box(bridge,9,.68,.28,stone,0,.92,side*1.23);box(bridge,9,.12,.42,snowCap,0,1.3,side*1.23)}for(let i=0;i<12;i++)box(bridge,.56,.12,2.1,wood,-3.85+i*.7,.78,0);

// Leafless orchard trees reveal their branching structure against the snow.
const limbs = [], barkSnow = [];
function orchardLimb(start, direction, length, radius, depth) {
  const end=start.clone().addScaledVector(direction,length);
  const middle=start.clone().lerp(end,.5);
  const rotation=new THREE.Euler().setFromQuaternion(
    new THREE.Quaternion().setFromUnitVectors(V(0,1,0),direction)
  );
  const pose=[rotation.x,rotation.y,rotation.z];
  limbs.push({p:middle.toArray(),r:pose,s:[radius,length,radius]});
  if(depth<3 && direction.y<.84){
    barkSnow.push({p:[middle.x,middle.y+radius*.76,middle.z],r:pose,s:[radius*.78,length*.91,radius*.78]});
  }
  if(depth===0)return;
  const phase=R(0,Math.PI*2);
  for(let j=0;j<(depth===3?4:3);j++){
    const angle=phase+j*2.19;
    const next=direction.clone().multiplyScalar(.58).add(V(Math.cos(angle)*.7,R(.08,.52),Math.sin(angle)*.7)).normalize();
    orchardLimb(end,next,length*R(.58,.77),radius*.54,depth-1);
  }
}
for(const [x,z] of [[-19,7],[18,8],[23,3],[-26,2],[4,34],[-7,36],[-21,34],[46,31],[57,-3],[-57,3]]){
  orchardLimb(V(x,-.15,z),V(R(-.11,.11),1,R(-.11,.11)).normalize(),R(1.6,2.9),R(.20,.34),3);
}
inst(root,geo('CylinderGeometry',[.68,1,1,7]),bark,limbs);
inst(root,geo('CylinderGeometry',[.62,1,1,6]),snowCap,barkSnow);

// Drystone pasture walls have staggered courses, coping stones and broken snow caps.
const masonry=[],coping=[];
for(const [x,z,count] of [[-25,8,14],[8,6,14],[-18,34,30],[47,34,18],[-65,18,14]]){
  for(let course=0;course<3;course++)for(let j=0;j<count;j++){
    const xx=x+j*.65+(course%2)*.32, zz=z+.22*Math.sin(j*.3);
    const length=R(.38,.45);
    masonry.push({p:[xx,.08+course*.22,zz],r:[0,R(-.14,.14),0],s:[length,.18,R(.26,.32)]});
    if(course===2)coping.push({p:[xx,.63,zz],s:[length,.09,.29]});
  }
}
inst(root,geo('DodecahedronGeometry',[1,0]),mat(0x748088),masonry);
inst(root,geo('DodecahedronGeometry',[1,0]),snowCap,coping);

function wheel(p,x,y,z,r,body){let w=group(p,x,y,z);let tire=cyl(w,r,r,.15,iron,0,0,0,28);tire.rotation.z=Math.PI/2;let rim=cyl(w,r*.89,r*.89,.17,body,0,0,0,24);rim.rotation.z=Math.PI/2;for(let i=0;i<12;i++){let a=i*Math.PI/6;beam(w,V(.10,0,0),V(.10,Math.cos(a)*r*.84,Math.sin(a)*r*.84),.026,steel)}let hub=cyl(w,r*.22,r*.22,.23,brass,0,0,0,16);hub.rotation.z=Math.PI/2;return w}
function boiler(p,r,l,m,x,y,z){let a=cyl(p,r,r,l,m,x,y,z,40);a.rotation.x=Math.PI/2;return a}
function loco(body,number){let p=group(root),wheels=[];box(p,1.32,.24,5.2,black,0,.72,-.1);box(p,1.5,.14,5.45,body,0,.92,-.1);boiler(p,.58,3.4,body,0,1.61,.28);boiler(p,.60,.48,black,0,1.61,2.13);for(let z of [-1.05,-.15,.75,1.45])boiler(p,.592,.065,brass,0,1.61,z);boiler(p,.42,.06,iron,0,1.61,2.4);ball(p,.09,brass,0,1.61,2.45);cyl(p,.15,.23,.62,black,0,2.46,1.8);cyl(p,.25,.25,.09,iron,0,2.79,1.8);cyl(p,.17,.23,.39,brass,0,2.35,-.03);ball(p,.17,brass,0,2.56,-.03);box(p,1.38,1.47,1.38,body,0,1.77,-1.92);box(p,1.57,.15,1.65,black,0,2.59,-1.92);box(p,1.64,.10,1.75,snowCap,0,2.70,-1.92);for(let s of [-1,1]){box(p,.05,.67,.62,brass,s*.72,2.04,-1.85);box(p,.061,.56,.51,darkGlass,s*.75,2.04,-1.85);box(p,.07,.06,.51,brass,s*.78,2.04,-1.85);beam(p,V(s*.72,1.46,-2.3),V(s*.72,2.2,-2.3),.035,brass);for(let z of [-1.25,-.15,.95])wheels.push(wheel(p,s*.65,.56,z,.56,body));wheels.push(wheel(p,s*.61,.35,2,.35,black));box(p,.12,.22,.34,iron,s*.63,.96,1.72)}
box(p,1.48,.20,.2,red,0,.83,2.6);for(let x of [-.55,.55])boiler(p,.12,.22,black,x,.84,2.78);box(p,.29,.31,.22,black,0,1.18,2.56);boiler(p,.105,.05,glass,0,1.18,2.72);let label=document.createElement('canvas');label.width=128;label.height=64;let l=label.getContext('2d');l.fillStyle='#70252a';l.fillRect(0,0,128,64);l.fillStyle='#f4d6a0';l.font='bold 36px Georgia';l.textAlign='center';l.fillText(number,64,44);let lt=new THREE.CanvasTexture(label);lt.colorSpace=THREE.SRGBColorSpace;for(let s of [-1,1])box(p,.03,.28,.58,mat(0xffffff,.6,0,{map:lt}),s*.72,1.32,-1.92);
const rods=[];for(let s of [-1,1]){let rod=box(p,.08,.095,2.2,steel,s*.79,.56,-.15);rods.push(rod);beam(p,V(s*.62,1.22,-1.45),V(s*.62,1.22,1.78),.025,brass);for(let z of [-.95,-.15,.65,1.4])beam(p,V(s*.62,1.22,z),V(s*.55,1.58,z),.018,brass);boiler(p,.19,.49,iron,s*.67,.75,1.55);boiler(p,.12,.55,steel,s*.67,.75,1.22);box(p,.07,.13,1.45,brass,s*.71,1.06,-1.89);for(let i=0;i<9;i++)ball(p,.026,brass,s*.69,.91,-2.18+i*.23,6)}
for(let j=0;j<18;j++){let a=j*Math.PI*2/18;ball(p,.026,steel,Math.cos(a)*.54,1.61+Math.sin(a)*.54,2.38,6)}
// Festive wreath on smokebox, chimney cap and cab grab rails.
let wreath=mesh(p,geo('TorusGeometry',[.29,.075,8,28]),pine,0,1.61,2.48);for(let i=0;i<7;i++){let a=i*Math.PI*2/7;ball(p,.045,festive[i%2],Math.cos(a)*.29,1.61+Math.sin(a)*.29,2.55,8)}box(p,.18,.10,.06,red,0,1.34,2.57);const head=new THREE.SpotLight(0xffd291,10,19,.42,.6,1.5);head.position.set(0,1.18,2.77);head.target.position.set(0,.6,15);p.add(head,head.target);return {p,wheels,rods,head}}
function tender(body){let p=group(root);box(p,1.41,.85,3.1,body,0,1.14,0);box(p,1.44,.08,3.16,brass,0,1.54,0);box(p,1.1,.3,2.8,coal,0,1.65,0);for(let i=0;i<18;i++)ball(p,R(.10,.21),coal,R(-.5,.5),R(1.72,1.87),R(-1.3,1.3),7);let wheels=[];for(let s of [-1,1])for(let z of [-1.05,0,1.05])wheels.push(wheel(p,s*.63,.36,z,.34,black));return{p,wheels}}
function coach(body){let p=group(root);box(p,1.58,.18,5.3,black,0,.66,0);box(p,1.6,1.34,5.3,body,0,1.4,0);box(p,1.64,.07,5.35,brass,0,.94,0);box(p,1.64,.07,5.35,brass,0,2.06,0);let roof=cyl(p,.85,.85,5.52,black,0,1.91,0,24);roof.rotation.x=Math.PI/2;roof.scale.set(1,1,.28); // rounded roof cap
box(p,1.58,.07,5.35,snowCap,0,2.18,0);let wheels=[];for(let s of [-1,1]){for(let i=0;i<7;i++){let z=-2.13+i*.71;box(p,.07,.81,.55,cream,s*.82,1.65,z);box(p,.085,.67,.44,glass,s*.86,1.65,z);box(p,.10,.67,.035,wood,s*.91,1.65,z);box(p,.10,.035,.44,wood,s*.91,1.65,z)}for(let z of [-1.93,-1.27,1.27,1.93])wheels.push(wheel(p,s*.65,.33,z,.32,black))}box(p,.54,.9,.055,cream,0,1.45,2.67);box(p,.54,.9,.055,cream,0,1.45,-2.67);return{p,wheels}}
const trains=[{route:routes[0],u:.19,dir:1,cars:[loco(red,'1225'),tender(red),coach(red),coach(red),coach(red)],offsets:[0,4.55,9.1,14.7,20.3]},{route:routes[1],u:.73,dir:-1,cars:[loco(green,'1896'),tender(green),coach(green),coach(green)],offsets:[0,4.55,9.1,14.7]}];let wheelAngle=0;
const steamCanvas=document.createElement('canvas');steamCanvas.width=steamCanvas.height=64;let sx=steamCanvas.getContext('2d');let sg=sx.createRadialGradient(32,32,2,32,32,32);sg.addColorStop(0,'rgba(255,255,255,.8)');sg.addColorStop(.45,'rgba(235,240,246,.42)');sg.addColorStop(1,'rgba(210,220,230,0)');sx.fillStyle=sg;sx.fillRect(0,0,64,64);const steamTexture=new THREE.CanvasTexture(steamCanvas);const puffs=[];for(let i=0;i<110;i++){let m=new THREE.SpriteMaterial({map:steamTexture,color:0xd9e0e7,transparent:true,opacity:0,depthWrite:false});let p=new THREE.Sprite(m);p.visible=false;scene.add(p);puffs.push({p,age:10,v:V(0,0,0)})}
let nextPuff=0,emitClock=0;function emit(tr){const a=puffs[nextPuff++%puffs.length];a.p.position.copy(tr.cars[0].p.localToWorld(V(0,2.85,1.8)));a.age=0;a.p.visible=true;const tangent=tr.route.curve.getTangentAt(tr.u).multiplyScalar(tr.dir);a.v.set(-tangent.x*2+R(-.4,.5),R(.8,1.7),-tangent.z*2+R(-.3,.3));a.p.material.opacity=.65}
const flakes=7500,fl=new Float32Array(flakes*3),fv=new Float32Array(flakes);for(let i=0;i<flakes;i++){fl[i*3]=R(-78,78);fl[i*3+1]=R(1,55);fl[i*3+2]=R(-58,65);fv[i]=R(1.6,4.1)}let fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fl,3));const fs=new THREE.Points(fg,new THREE.PointsMaterial({color:0xffffff,size:.5,map:steamTexture,transparent:true,opacity:1,depthWrite:false}));scene.add(fs);
let lastTheme='',lastReset=-1,lastMode=null,orbit=-1.13,wideDist=100,followDist=20,elev=.30,focus=V(0,0,0),camTarget=V(0,0,0),last=performance.now(),firstFrame=true;const pointers=new Map();
window.railway3D=false;const view=renderer.domElement;view.id='realistic-world';view.setAttribute('aria-label','Real-time three-dimensional Christmas steam railway');view.style.cssText='display:block;width:100%;height:clamp(390px,65vw,690px);touch-action:none;cursor:grab';stage.insertBefore(view,old);view.style.display='none';old.style.display='none';
const badge=document.createElement('div');badge.style.cssText='display:none;position:static;width:max-content;max-width:100%;margin-top:9px;background:#142334cc;color:#e7d4af;border:1px solid #cbb17a66;border-radius:16px;padding:7px 11px;font-size:10px;line-height:1.35;pointer-events:none';badge.textContent='3D LIVE · Drag to orbit · Pinch or scroll to zoom';stage.querySelector('.overlay h2').after(badge);
function resize(){let w=stage.clientWidth,h=(document.fullscreenElement===stage||stage.classList.contains('immersive'))?stage.clientHeight:(view.clientHeight||old.clientHeight||500);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}window.addEventListener('resize',resize);document.addEventListener('fullscreenchange',resize);resize();
function zoom(factor){if(window.railwayState().follow)followDist=Math.max(8,Math.min(55,followDist*factor));else wideDist=Math.max(25,Math.min(200,wideDist*factor))}
window.railwayZoom=zoom;window.railwayCameraMove=(dx,dy)=>{orbit-=dx*.045;elev=THREE.MathUtils.clamp(elev+dy*.035,.12,1.2)};
view.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});view.setPointerCapture(e.pointerId);view.style.cursor='grabbing'});
view.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;let prev=pointers.get(e.pointerId),other=[...pointers].find(([id])=>id!==e.pointerId);if(other){let p=other[1],before=Math.hypot(prev.x-p.x,prev.y-p.y),after=Math.hypot(e.clientX-p.x,e.clientY-p.y);if(before>2&&after>2)zoom(before/after)}else{orbit-=(e.clientX-prev.x)*.006;elev=Math.max(.12,Math.min(1.2,elev+(e.clientY-prev.y)*.005))}pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})});
const up=e=>{pointers.delete(e.pointerId);if(!pointers.size)view.style.cursor='grab'};view.addEventListener('pointerup',up);view.addEventListener('pointercancel',up);view.addEventListener('lostpointercapture',up);view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
function fallback(error){console.warn('3D renderer unavailable',error);window.railway3D=true;window.railwayZoom=null;view.style.display='none';badge.style.display='none';old.style.display='none';const notice=document.getElementById('sceneStatus');if(notice){notice.hidden=false;notice.textContent='The 3D railway could not start in this browser. Please enable WebGL to view the scene.'}window.dispatchEvent(new Event('resize'))}
view.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL context lost')});
function lighting(theme){const day=theme==='day',dusk=theme==='dusk';sky.material.uniforms.top.value.set(day?0x6f9cbf:dusk?0x414d70:0x173353);sky.material.uniforms.horizon.value.set(day?0xd8e8ef:dusk?0xe0b6ad:0x8baac7);ambient.intensity=day?2.65:dusk?2.35:2.6;sun.intensity=day?3.9:dusk?2.9:2.5;sun.color.set(day?0xfff2db:dusk?0xffc59e:0xd6e6ff);fill.intensity=day?1.2:dusk?1.35:1.45;moon.visible=!day;sunGlow.visible=day;sunDisc.visible=day;stars.visible=!day;glass.emissiveIntensity=day?.9:3.0;pool.intensity=day?0:40;villageLight.intensity=day?0:50;renderer.toneMappingExposure=day?1.3:dusk?1.72:1.78;for(let tr of trains)tr.cars[0].head.intensity=day?0:24}
function tick(now){let dt=Math.min(.05,(now-last)/1000);last=now;let st=window.railwayState();jewelMaterials.forEach((material,i)=>material.color.setHex(jewelColours[i]).multiplyScalar(.72+.28*Math.sin((st.running?now*.003:0)+i*1.47)));if(st.theme!==lastTheme){lastTheme=st.theme;lighting(lastTheme)}if(st.reset!==lastReset){lastReset=st.reset;trains[0].u=.19;trains[1].u=.73;orbit=-1.13;wideDist=100;followDist=20;elev=.30;wheelAngle=0;for(let a of puffs){a.age=10;a.p.visible=false}}
if(st.follow!==lastMode){lastMode=st.follow;orbit=st.follow?-1.13:.12;elev=st.follow?.30:.52}if(st.running){wheelAngle+=dt*st.speed*14;emitClock+=dt;for(let tr of trains)tr.u=(tr.u+tr.dir*dt*st.speed*13/tr.route.len+1)%1;if(emitClock>.12&&st.speed>.02){emitClock=0;for(let tr of trains)emit(tr)}for(let a of puffs){if(a.age>=4)continue;a.age+=dt;a.p.position.addScaledVector(a.v,dt);a.p.position.x+=dt*.36;let size=.45+a.age*.85;a.p.scale.set(size,size*.8,1);a.p.material.opacity=.59*Math.max(0,1-a.age/4);if(a.age>=4)a.p.visible=false}for(let i=0;i<flakes;i++){fl[i*3+1]-=dt*fv[i];fl[i*3]+=dt*.45;if(fl[i*3+1]<0){fl[i*3+1]=55;fl[i*3]=R(-78,78);fl[i*3+2]=R(-58,65)}}fg.attributes.position.needsUpdate=true}
fg.setDrawRange(0,Math.round(st.snow*flakes));for(let tr of trains){tr.cars.forEach((car,i)=>{let u=(tr.u-tr.dir*tr.offsets[i]/tr.route.len+1)%1;let p=tr.route.curve.getPointAt(u),t=tr.route.curve.getTangentAt(u).multiplyScalar(tr.dir);car.p.position.set(p.x,.32,p.z);car.p.rotation.y=Math.atan2(t.x,t.z);for(let w of car.wheels)w.rotation.x=wheelAngle*tr.dir;if(car.rods)for(let r of car.rods){r.position.y=.56+Math.sin(wheelAngle)*.14;r.position.z=-.15+Math.cos(wheelAngle)*.14}})}
const tr=trains[0],lead=tr.cars[0].p.position,heading=tr.route.curve.getTangentAt(tr.u).multiplyScalar(tr.dir);camTarget.copy(st.follow?lead.clone().addScaledVector(heading,-2.7):V(-4,2,10));if(st.follow)camTarget.y=1.9;let d=st.follow?followDist:wideDist;if(camera.aspect<1)d*=st.follow?1.22:1.2;let angle=orbit+(st.follow?Math.atan2(heading.x,heading.z):0);if(firstFrame){focus.copy(camTarget)}else focus.lerp(camTarget,.13);let target=V(focus.x+Math.sin(angle)*Math.cos(elev)*d,focus.y+Math.sin(elev)*d,focus.z+Math.cos(angle)*Math.cos(elev)*d);if(firstFrame)camera.position.copy(target);else camera.position.lerp(target,.13);camera.lookAt(focus);renderer.render(scene,camera);if(firstFrame){firstFrame=false;window.railway3D=true;const notice=document.getElementById('sceneStatus');if(notice)notice.hidden=true;resize()}const show3D=window.railway3D;view.style.display=show3D?'block':'none';badge.style.display=show3D?'block':'none';old.style.display=show3D?'none':'block';requestAnimationFrame(safeTick)}
function safeTick(now){try{tick(now)}catch(error){fallback(error)}}requestAnimationFrame(safeTick);
