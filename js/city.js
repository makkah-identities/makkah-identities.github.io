/* مدينة الهويات — بوابة مكة ثم حيّ لكل هوية. أي هوية تُضاف في index.html يظهر لها حيّ تلقائياً */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const {esc}=window.HUB;const {accentOf,ORDER}=window.HUBX;
const $=s=>document.querySelector(s);
const m3=$('#m3'),pin=$('#pin'),cv=$('#gl');
const LIST=ORDER.slice();
const kindOf=x=>x.scene||((x.url.match(/guides\/([^/]+)\//)||[])[1])||'default';

/* ================= المحرك ================= */
const QS0=new URLSearchParams(location.search);let MOB=matchMedia('(max-width:760px)').matches;
const LITE=MOB||matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!LITE,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,LITE?1.25:1.75));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=QS0.get("tm")==="aces"?THREE.ACESFilmicToneMapping:THREE.AgXToneMapping;renderer.toneMappingExposure=1.16;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();window.__gl3d=!!renderer.getContext();
const pmrem=new THREE.PMREMGenerator(renderer);
/* بيئة إضاءة واقعية: سماء متدرجة دافئة مع قرص شمس، بدل غرفة الاستوديو الرمادية */
{const es=new THREE.Scene();const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');const gr=x.createLinearGradient(0,0,0,256);
 gr.addColorStop(0,'#93abc9');gr.addColorStop(.42,'#d6c8b0');gr.addColorStop(.5,'#e6d5b6');gr.addColorStop(.56,'#a08a6a');gr.addColorStop(1,'#544636');x.fillStyle=gr;x.fillRect(0,0,64,256);
 const st=new THREE.CanvasTexture(c);st.colorSpace=THREE.SRGBColorSpace;
 es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({map:st,side:THREE.BackSide})));
 const sd=new THREE.Mesh(new THREE.SphereGeometry(4,16,8),new THREE.MeshBasicMaterial({color:new THREE.Color('#fff3d6').multiplyScalar(3)}));sd.position.set(-30,34,-12);es.add(sd);

 scene.environment=pmrem.fromScene(es,.03).texture}
const FOGC=new THREE.Color('#ecdcc0');scene.fog=new THREE.Fog(FOGC,120,520);
const cam=new THREE.PerspectiveCamera(MOB?54:40,1,.5,4000);
const hemi=new THREE.HemisphereLight('#dfe8f5','#a88a64',.5);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe1b0',3.0);sun.castShadow=true;
sun.shadow.mapSize.set(LITE?1024:2048,LITE?1024:2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:10,far:400});sun.shadow.bias=-.00025;sun.shadow.normalBias=.06;sun.shadow.radius=LITE?1:3;
scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight('#c9d6ff',.22);fill.position.set(80,45,40);if(!LITE)scene.add(fill);else hemi.intensity+=.05;
/* معالجة لاحقة للحاسب فقط: إطباق محيطي (GTAO) يثبّت الأجسام في أماكنها + توهّج خفيف للأنوار. الجوال يبقى على الرسم المباشر */
const QS=new URLSearchParams(location.search);let FX=(QS.get('fx')==='1')||(!LITE&&QS.get('fx')!=='0'&&renderer.capabilities.isWebGL2);
let composer=null,aoPass=null,bloomPass=null;const AOH={list:null,n:0};const FQ=[];try{if(sessionStorage.fxOff&&QS.get('fx')!=='1')FX=false}catch(e){}
if(FX){try{const rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4});composer=new EffectComposer(renderer,rt);
 /* نُبقي ضبط الألوان داخل رسم المشهد حتى تحافظ الشعارات والأنوار على ألوانها الأصلية */
 for(const t of [composer.renderTarget1,composer.renderTarget2]){t.isXRRenderTarget=true;t.texture.colorSpace=THREE.LinearSRGBColorSpace}
 composer.addPass(new RenderPass(scene,cam));
 aoPass=new GTAOPass(scene,cam,2,2);aoPass.blendIntensity=.85;aoPass.updateGtaoMaterial({radius:1.1,distanceExponent:1.6,thickness:1.2,scale:1,samples:12,distanceFallOff:.7});aoPass.updatePdMaterial({samples:8,rings:2,radius:6});
 aoPass.overrideVisibility=function(){if(!AOH.list||++AOH.n%240===0){const HL=AOH.list=[];this.scene.traverse(o=>{const m=o.material;if(o.isPoints||o.isLine||o.isSprite||(m&&!Array.isArray(m)&&((m.transparent&&!m.alphaTest)||m.depthWrite===false||m.blending===THREE.AdditiveBlending)))HL.push(o)})}this._hid=[];for(const o of AOH.list)if(o.visible){o.visible=false;this._hid.push(o)}};
 aoPass.restoreVisibility=function(){for(const o of this._hid)o.visible=true;this._hid=[]};
 composer.addPass(aoPass);
 bloomPass=new UnrealBloomPass(new THREE.Vector2(256,256),.22,.4,1.2);const bs=bloomPass.setSize.bind(bloomPass);bloomPass.setSize=(w,h)=>bs(Math.max(1,w>>1),Math.max(1,h>>1));{const bm=bloomPass.blendMaterial;bm.blending=THREE.CustomBlending;bm.blendEquation=THREE.AddEquation;bm.blendSrc=THREE.OneFactor;bm.blendDst=THREE.OneFactor;bm.blendEquationAlpha=THREE.AddEquation;bm.blendSrcAlpha=THREE.ZeroFactor;bm.blendDstAlpha=THREE.OneFactor}composer.addPass(bloomPass);
 const op=new OutputPass();const orr=op.render.bind(op);op.render=(...a)=>{const tm=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;orr(...a);renderer.toneMapping=tm};composer.addPass(op);
}catch(e){composer=null;FX=false}}
const draw=()=>{if(composer)composer.render();else renderer.render(scene,cam)};

/* ================= أدوات ================= */
const MATS=new Map();
/* تفاوت دقيق في الخشونة: لا يبدو أي سطح بلاستيكاً موحّداً */
const RMAP=(()=>{const n=LITE?128:256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');const d=x.createImageData(n,n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=((i*374761393+j*668265263)^(i*j*2246822519))>>>0;const v=200+((h>>>8)%56)-((i+j)%7===0?18:0);const k=(j*n+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}
 x.putImageData(d,0,0);x.globalAlpha=.25;for(let k=0;k<40;k++){x.fillStyle=k%2?'#ffffff':'#b0b0b0';x.beginPath();x.arc(Math.random()*n,Math.random()*n,6+Math.random()*24,0,7);x.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t})();
/* إطباق تلامس مزيّف: تعتيم خفيف لأسفل الأجسام فوق المنصات، يمنع مظهر «الألعاب الملصوقة» */
const GROUND=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vWY;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWY=(modelMatrix*vec4(transformed,1.)).y;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWY;').replace('#include <aomap_fragment>','#include <aomap_fragment>\nif(vWY>1.5){float g0=mix(.72,1.,smoothstep(1.56,2.5,vWY));reflectedLight.indirectDiffuse*=g0;reflectedLight.directDiffuse*=mix(.88,1.,smoothstep(1.56,2.1,vWY));}')};
const M=(c,o={})=>{const k=c+JSON.stringify(o,(k,v)=>v&&v.isTexture?v.uuid:v);if(!MATS.has(k)){const m=new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,envMapIntensity:.45,...(LITE||o.emissive||o.flat?{}:{roughnessMap:RMAP}),...o});if(!o.emissive){m.onBeforeCompile=GROUND;m.customProgramCacheKey=()=>'gnd'}MATS.set(k,m)}return MATS.get(k)};
const E=(c,i=1.6)=>M(c,{emissive:c,emissiveIntensity:i,roughness:.4,toneMapped:false});
const GLASS=(c='#1d2a2c')=>M(c,{roughness:.08,metalness:.6,envMapIntensity:1.3});
const METAL=(c='#c9cdd0',r=.3)=>M(c,{roughness:r,metalness:.9,envMapIntensity:1.1});
function put(p,geo,mat,x=0,y=0,z=0,ry=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;if(!geo.boundingSphere)geo.computeBoundingSphere();m.castShadow=geo.boundingSphere.radius>(LITE?.45:.3);m.receiveShadow=true;p.add(m);return m}
const box=(p,w,h,d,mat,x=0,y=0,z=0,ry=0)=>put(p,new THREE.BoxGeometry(w,h,d),mat,x,y+h/2,z,ry);
const rbox=(p,w,h,d,mat,x=0,y=0,z=0,ry=0,r=.25)=>put(p,new RoundedBoxGeometry(w,h,d,Math.min(w,h,d)<1.2?1:(LITE?2:3),Math.min(r,w/2-.01,h/2-.01,d/2-.01)),mat,x,y+h/2,z,ry);
const cyl=(p,rt,rb,h,mat,x=0,y=0,z=0,seg=28)=>put(p,new THREE.CylinderGeometry(rt,rb,h,seg),mat,x,y+h/2,z);
const ball=(p,r,mat,x,y,z,seg=20)=>put(p,new THREE.SphereGeometry(r,seg,Math.max(10,seg*.6|0)),mat,x,y,z);
const lathe=(p,pts,mat,x=0,y=0,z=0,seg=40)=>put(p,new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(r,h)),seg),mat,x,y,z);
const torus=(p,R,r,mat,x,y,z,seg=40)=>{const m=put(p,new THREE.TorusGeometry(R,r,10,seg),mat,x,y,z);m.rotation.x=Math.PI/2;return m};
function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LITE?4:8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
const rnd=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})();
const speck=(g,w,h,n,cols,a=.25,r=1.2)=>{for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.globalAlpha=a*Math.random();g.fillRect(Math.random()*w,Math.random()*h,r+Math.random()*r,r+Math.random()*r)}g.globalAlpha=1};
const stripes=(cols,n=12,rep)=>tex(256,64,(g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(i*w/n,0,w/n+1,h)}g.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<n;i++)g.fillRect(i*w/n,0,1.5,h)},rep);
const loader=new THREE.TextureLoader();
const patTex=(p,r=1)=>{const t=loader.load(`img/pt_${p}.webp`);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.anisotropy=LITE?4:8;return t};
function imgPlaneTex(src,W=640,H=400,bg='#fff',pad=45,rad=36){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LITE?4:8;
 const plate=()=>{g.clearRect(0,0,W,H);if(bg){g.fillStyle=bg;g.beginPath();g.roundRect(0,0,W,H,rad);g.fill()}};plate();
 const im=new Image();im.onload=()=>{plate();const iw=im.naturalWidth||W,ih=im.naturalHeight||H;const s=Math.min((W-pad*2)/iw,(H-pad*2)/ih);g.drawImage(im,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s);t.needsUpdate=true;try{renderer.initTexture(t)}catch(e){}};im.src=src;return t}
/* ضوضاء للتضاريس */
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y,o=5)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f);f*=2.02;a*=.5}return s};
const ridged=(x,y)=>{let s=0,a=.55,f=1,w=1;for(let i=0;i<6;i++){let n=1-Math.abs(vn(x*f+i*7.3,y*f-i*3.1)*2-1);n*=n*w;w=Math.min(1,n*1.6);s+=a*n;f*=2.05;a*=.5}return s};
const ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
/* دخان/بخار ناعم */
const PUFF=tex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.5,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const puff=(p,op=.6,col='#ffffff')=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:PUFF,color:col,transparent:true,opacity:op,depthWrite:false}));p.add(s);return s};
/* ظل تلامس ناعم */
const BLOB=tex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,8,64,64,63);r.addColorStop(0,'rgba(30,22,10,.55)');r.addColorStop(1,'rgba(30,22,10,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const blob=(p,w,d,x=0,z=0,y=.02)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:BLOB,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);p.add(m);return m};
const ANIM=[];

/* ================= التخطيط ================= */
const N=LIST.length,GAP=50,Z0=-72,DX=34;
const zOf=i=>Z0-i*GAP,sOf=i=>i%2?-1:1;
const ZEND=zOf(N-1)-60;const ZSTART=140;

/* ================= التضاريس: وادٍ رملي تحيط به جبال مكة ================= */
function heightAt(x,z){const ax=Math.abs(x),mX=ss(85,300,ax+28*vn(z/60,3.1)),mZ=Math.max(ss(ZEND-60,ZEND-260,z),ss(ZSTART+40,ZSTART+240,z)*ss(20,120,ax));const m=Math.max(mX,mZ);
 return m*(Math.pow(ridged(x/260,z/260),1.4)*190+fbm(x/70,z/70)*24)+(1-m)*fbm(x/30,z/30)*.6*ss(12,26,ax)}
{const W=1600,L=ZSTART-ZEND+900,zc=(ZSTART+ZEND)/2;const sx=LITE?150:240,sz=Math.round(sx*L/W);
 const g=new THREE.PlaneGeometry(W,L,sx,sz);g.rotateX(-Math.PI/2);g.translate(0,0,zc);
 const p=g.attributes.position,col=new Float32Array(p.count*3);
 const SAND=new THREE.Color('#e9d8b8'),SAND2=new THREE.Color('#dcc59f'),ROCK=new THREE.Color('#8e7562'),ROCK2=new THREE.Color('#54453b'),c=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);
  const h=heightAt(x,z);
  p.setY(i,h-.3);
  const t=Math.min(1,h/120);c.copy(SAND).lerp(SAND2,fbm(x/40,z/40));if(h>3)c.lerp(ROCK,ss(3,40,h));if(h>40)c.lerp(ROCK2,ss(40,120,h)*.8);
  col.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
 const grain=tex(256,256,(g2,w,h)=>{g2.fillStyle='#ffffff';g2.fillRect(0,0,w,h);speck(g2,w,h,5000,['#b9a27c','#fff6e0','#a38a66'],.35,1)},[160,160]);
 const rip=tex(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=1){const v=128+60*Math.sin(y*.42+6*Math.sin(y*.031))*Math.sin(y*.11+1.3);x.fillStyle=`rgb(${v|0},${v|0},${v|0})`;x.fillRect(0,y,w,1)}speck(x,w,h,6000,['#ffffff','#000000'],.25,1)},[70,70]);
 const t=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:grain,...(LITE?{}:{bumpMap:rip,bumpScale:.7}),roughness:1,envMapIntensity:.3}));t.receiveShadow=true;scene.add(t)}

/* ================= الطريق ================= */
{const L=ZSTART-ZEND-20,zc=(ZSTART+ZEND-20)/2;
 /* أسفلت جديد نظيف: حبيبات ركام دقيقة، خطوط طلاء حادة، بلا تشققات */
 const AW=LITE?256:512,AH=AW*4;
 const asph=tex(AW,AH,(g,w,h)=>{g.fillStyle='#403e3c';g.fillRect(0,0,w,h);const k=w/256;speck(g,w,h,26000*k*k,['#2c2b2a','#5a5754','#6e6a66','#353331','#4a4745'],.55,1.1*k);
  g.fillStyle='#f2efe8';g.fillRect(10*k,0,6*k,h);g.fillRect(w-16*k,0,6*k,h);g.fillStyle='#e8c46a';for(let y=0;y<h;y+=128*k)g.fillRect(w/2-3*k,y,6*k,64*k)},[1,L/26]);
 const asphB=tex(AW,AW,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);speck(g,w,h,22000*(w/256)**2,['#ffffff','#000000','#bdbdbd','#3a3a3a'],.6,1.2*(w/256))},[3,L/6]);
 const road=put(scene,new THREE.PlaneGeometry(13,L),M('#ffffff',{map:asph,roughness:.88,...(LITE?{}:{bumpMap:asphB,bumpScale:.6})}),0,.06,zc);road.rotation.x=-Math.PI/2;road.castShadow=false;
 const pave=tex(128,128,(g,w,h)=>{g.fillStyle='#e8dcc6';g.fillRect(0,0,w,h);g.strokeStyle='#cbbb9f';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.stroke();g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}speck(g,w,h,600,['#d4c5aa','#f3ead8'],.4)},[1.5,L/3.4]);
 for(const s of [-1,1]){rbox(scene,.7,.32,L,M('#f1ebdf',{roughness:.6}),s*6.85,-.05,zc,0,.12).castShadow=false;
  const sw=put(scene,new THREE.PlaneGeometry(5,L),M('#ffffff',{map:pave,roughness:.95}),s*9.7,.08,zc);sw.rotation.x=-Math.PI/2;sw.castShadow=false}}

/* ================= نخيل واقعي (مكرر بالـInstancing) ================= */
const PALMS=[];
let PALMT=null;function buildPalms(list=PALMS){if(!list.length)return;if(!PALMT){
 const bark=tex(64,256,(g,w,h)=>{g.fillStyle='#6f5338';g.fillRect(0,0,w,h);for(let r=0;r<h/12;r++)for(let k=0;k<5;k++){const cx=k*16+(r%2)*8,cy=r*12;g.fillStyle=(r+k)%3?'#9a7a58':'#8a6b4c';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+8,cy+6);g.lineTo(cx,cy+12);g.lineTo(cx-8,cy+6);g.closePath();g.fill()}speck(g,w,h,600,['#5e4630','#a8896a'],.5)},[3,3]);
 const trunk=new THREE.LatheGeometry([...Array(12)].map((_,i)=>{const t=i/11;return new THREE.Vector2(.42-.14*t+(i%2?.03:0),t*9)}),12);
 {const p=trunk.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/9;p.setX(i,p.getX(i)+.9*t*t)}trunk.computeVertexNormals()}
 const leaf=tex(128,512,(g,w,h)=>{g.clearRect(0,0,w,h);
  for(let y=10;y<h-6;y+=6){const L=(w/2-3)*Math.sin(Math.PI*(y/h)*.95+.12);for(const s of [-1,1]){const gr=g.createLinearGradient(w/2,y,w/2+s*L,y+24);gr.addColorStop(0,'#3f5a22');gr.addColorStop(1,'#6d8a3a');g.fillStyle=gr;g.beginPath();g.moveTo(w/2,y-1.5);g.quadraticCurveTo(w/2+s*L*.55,y+3,w/2+s*L,y+24);g.quadraticCurveTo(w/2+s*L*.5,y+8,w/2,y+2.5);g.closePath();g.fill()}}
  g.strokeStyle='#8a8a4a';g.lineWidth=4;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()});
 const fr=[],dead=[];const NF=16;
 const mkF=(k,Lf,up,a,wid=2.3)=>{const seg=10;const pos=[],uv=[],idx=[];
  for(let i=0;i<=seg;i++){const s=i/seg,d=s*Lf,y=up*d*1.1-.75*d*d/Lf*1.6,w=wid*Math.sin(Math.PI*Math.min(1,s*1.05+.05))*.5;
   for(const sd of [-1,1]){pos.push(d,y-w*.35*Math.max(.25,s),sd*w*Math.cos(.5*s));uv.push(sd<0?0:1,s)}if(i<seg){const b=i*2;idx.push(b,b+1,b+2,b+1,b+3,b+2)}}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();
  gg.rotateY(a);gg.translate(.9,9,0);return gg};
 for(let k=0;k<6;k++)fr.push(mkF(k,4.2,1.1,k/6*Math.PI*2+.3,2));for(let k=0;k<10;k++)fr.push(mkF(k,5.6+(k%3)*.4,.35+(k%3)*.06,k/10*Math.PI*2));for(let k=0;k<5;k++)dead.push(mkF(k,3.6,-.9,k/5*Math.PI*2+.5,1.6));
 const fronds=mergeGeometries(fr);
 const boots=new THREE.CylinderGeometry(.55,.38,1.2,8);boots.translate(.9,8.6,0);
 PALMT={trunk,fronds,boots,dead:mergeGeometries(dead),leaf,bark,fmat:new THREE.MeshStandardMaterial({map:leaf,alphaTest:.5,side:THREE.DoubleSide,roughness:.75,envMapIntensity:.4}),dmat:new THREE.MeshStandardMaterial({map:leaf,color:'#c9a46a',alphaTest:.5,side:THREE.DoubleSide,roughness:1})}}const {trunk,fronds,boots,dead,fmat,dmat,bark}=PALMT;
 const tm=new THREE.InstancedMesh(trunk,M('#ffffff',{map:bark,roughness:.95}),list.length);
 const fm=new THREE.InstancedMesh(fronds,fmat,list.length);
 const bm=new THREE.InstancedMesh(boots,M('#7a5c3c',{roughness:1}),list.length);const dm=new THREE.InstancedMesh(dead,dmat,list.length);
 const o=new THREE.Object3D();list.forEach(([x,z,s,r,y=0],i)=>{o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.setScalar(s);o.updateMatrix();tm.setMatrixAt(i,o.matrix);fm.setMatrixAt(i,o.matrix);bm.setMatrixAt(i,o.matrix);dm.setMatrixAt(i,o.matrix);const q=(Math.sin(i*12.9898+x*.7)*43758.5453)%1,v=Math.abs(q);fm.setColorAt(i,new THREE.Color(.82+v*.2,.88+v*.14,.74+v*.16));tm.setColorAt(i,new THREE.Color(.85+v*.18,.85+v*.15,.85+v*.12))});
 const ms=[tm,fm,bm,dm];for(const m of ms){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}return ms}
for(let z=-12;z>ZEND+20;z-=LITE?20:15)for(const sx of [-1,1]){if(z>-10&&z<45)continue;const di=Math.round((Z0-z)/GAP);if(di>=0&&di<N&&Math.abs(z-zOf(di))<30&&sx===sOf(di))continue;
 {const dj=Math.round((Z0-z+36)/GAP);if(dj>=0&&dj<N&&Math.abs(z-(zOf(dj)+36))<14)continue}
 PALMS.push([sx*(10.5+rnd()*1.2),z+rnd()*3,.78+rnd()*.22,rnd()*6])}
/* شجيرات سمر وسدر متناثرة في الوادي */
{const pts=[];for(let i=0;i<(LITE?60:130);i++){const x=(rnd()<.5?-1:1)*(58+rnd()*45),z=ZSTART-rnd()*(ZSTART-ZEND);pts.push([x,z,.5+rnd()*.7])}
 const blobG=(sx,sy,sz,x,y,z)=>{const g=new THREE.IcosahedronGeometry(1,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.22*(vn(p.getX(i)*3+x*9,p.getZ(i)*3+z*7)-.5);p.setXYZ(i,p.getX(i)*sx*k,p.getY(i)*sy*k,p.getZ(i)*sz*k)}g.translate(x,y,z);return g};
 const crown=mergeGeometries([blobG(1.6,.45,1.3,0,2.5,0),blobG(1.1,.4,1,1.2,2.3,.6),blobG(1,.38,1.1,-1.1,2.35,-.5),blobG(.8,.35,.8,.3,2.7,-1)]);crown.computeVertexNormals();
 const tr=mergeGeometries([[0,0],[.7,.4],[-.6,-.3]].map(([dx,dz],k)=>{const c=new THREE.CylinderGeometry(.05,.11,2.5,5);c.translate(0,1.25,0);c.rotateZ(dx*.35);c.rotateX(dz*.35);return c}));
 const cm=new THREE.InstancedMesh(crown,M('#6f7d45',{roughness:1}),pts.length),km=new THREE.InstancedMesh(tr,M('#5f4a38',{roughness:1}),pts.length);const o=new THREE.Object3D();
 pts.forEach(([x,z,s],i)=>{o.position.set(x,heightAt(x,z)-.4,z);o.rotation.y=rnd()*6;o.scale.set(s*(1+rnd()*.3),s*(.8+rnd()*.4),s);o.updateMatrix();cm.setMatrixAt(i,o.matrix);km.setMatrixAt(i,o.matrix)});
 for(const m of [cm,km]){m.castShadow=true;m.frustumCulled=false;scene.add(m)}}

/* ================= بوابة مكة: رحل منبسط بساقين ممتدتين فوق الطريق، ومصحف مفتوح أعلاه، بزخارف شبكية ذهبية ================= */
{const g=new THREE.Group();scene.add(g);
 const lattice=(rep)=>tex(512,256,(x,w,h)=>{const bg=x.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#dcbf7c');bg.addColorStop(1,'#bf9a52');x.fillStyle=bg;x.fillRect(0,0,w,h);
  x.strokeStyle='#8c6c2e';x.lineWidth=2;const R=22;
  const star=(cx,cy,r)=>{x.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8+Math.PI/16,rr=i%2?r*.55:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.stroke()};
  for(let i=-1;i<=w/(R*2)+1;i++)for(let j=-1;j<=h/(R*2)+1;j++){const cx=i*R*2+(j%2?R:0),cy=j*R*1.75;star(cx,cy,R*.95);x.beginPath();x.arc(cx,cy,R*.3,0,7);x.stroke()}},rep);
 const WH=M('#eeebe4',{roughness:.65,emissive:'#7a6a55',emissiveIntensity:.3}),GD=METAL('#c9a862',.38);
 const LAT=M('#ffffff',{map:lattice([1/8,1/3]),roughness:.45,metalness:.3,emissive:'#6a5020',emissiveIntensity:.22,side:THREE.DoubleSide});
 const SP=38,HF=4.4,YC=13.5,DEP=12,UP=10.5;const slope=(YC-HF)/SP,th=Math.atan(slope);
 const hAt=u=>1.2+3.2*Math.pow(Math.max(0,(u-.2)/.8),1.4);
 for(const sx of [-1,1]){
  /* شكل الساق: حافة علوية مستقيمة من طرف الذراع حتى القدم، وأسفل يتعمّق نحو القدم */
  const tipX=-sx*UP,footX=sx*SP;
  const top=u=>{const x=tipX+(footX-tipX)*u;const y=YC-slope*(sx*x);return [x,y]};
  const S=new THREE.Shape();const N2=24;const pts=[];for(let i=0;i<=N2;i++){const u=i/N2;pts.push(top(u))}
  S.moveTo(...pts[0]);for(let i=1;i<=N2;i++)S.lineTo(...pts[i]);
  for(let i=N2;i>=0;i--){const u=i/N2;const [x,y]=top(u);S.lineTo(x,i===N2?0:y-hAt(u))}
  S.closePath();
  const geo=new THREE.ExtrudeGeometry(S,{depth:DEP,bevelEnabled:true,bevelThickness:.15,bevelSize:.15,bevelSegments:2});geo.translate(0,0,-DEP/2);
  put(g,geo,WH,0,0,sx*.01);
  /* لوح الشبك الذهبي على النصف الخارجي فقط */
  const P=new THREE.Shape();const pp=[];for(let i=0;i<=16;i++){const u=.45+.55*i/16;const [x,y]=top(u);pp.push([x,y-.45])}
  P.moveTo(...pp[0]);for(let i=1;i<pp.length;i++)P.lineTo(...pp[i]);
  for(let i=16;i>=0;i--){const u=.45+.55*i/16;const [x,y]=top(u);const bot=Math.max(.35,y-hAt(u)+.35);P.lineTo(x,y-.45-(y-.45-bot)*ss(.45,.62,u))}P.closePath();
  for(const sz of [-1,1]){const pm=put(g,new THREE.ShapeGeometry(P),LAT,0,0,sz*(DEP/2+.18));pm.castShadow=false}
  /* قاعدة منخفضة وحوض زرع */
  rbox(g,8,.5,DEP+2.5,WH,sx*(SP+1),0,0,0,.2);
  const bed=put(g,new THREE.CircleGeometry(1,32),M('#55703a',{roughness:1}),sx*(SP+2),.09,0);bed.rotation.x=-Math.PI/2;bed.scale.set(8,DEP*.9,1);bed.castShadow=false}
 /* المصحف المفتوح مستقر في التقاطع، وغلافه على الذراعين */
 const bk=new THREE.Group();bk.position.set(0,YC+.9,0);g.add(bk);
 const BW=12.5,BD=DEP+1.5;const PG=M('#f8f5ee',{roughness:.7,emissive:'#fffaf0',emissiveIntensity:.08});
 for(const sx of [-1,1]){const h=new THREE.Group();h.rotation.z=sx*(th+.04);bk.add(h);
  rbox(h,BW+.4,.45,BD+.4,LAT,sx*(BW/2+.1),-.75,0,0,.12);
  const pg=new THREE.BoxGeometry(BW,1,BD,24,1,1);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)+BW/2)/BW;if(p.getY(i)>0)p.setY(i,p.getY(i)+.55*Math.sin(Math.PI*Math.pow(sx>0?u:1-u,.8))-.2)}pg.computeVertexNormals()}
  put(h,pg,PG,sx*BW/2,-.05,0);
  box(h,.08,.9,BD+.1,GD,sx*(BW+.05),-.5,0)}
 blob(g,90,26,0,0,.1)}

/* ================= مباني الهويات ================= */
const BUILD={};
/* --- مبنى أمانة العاصمة المقدسة: نفس النموذج القديم (جناحان، أعمدة حجرية، كتلة وسطى، تاج منحني، الشعار) --- */
BUILD.amanah=(g,c)=>{const S=.046;const b=new THREE.Group();b.scale.setScalar(S);b.position.z=1.6;g.add(b);
 const stone=tex(256,256,(x,w,h)=>{x.fillStyle='#ece2cc';x.fillRect(0,0,w,h);speck(x,w,h,2500,['#ddd1b8','#f6eedc'],.45);x.strokeStyle='#d8ccb4';x.lineWidth=2;for(let r=0;r<8;r++){x.beginPath();x.moveTo(0,r*32);x.lineTo(w,r*32);x.stroke();for(let k=0;k<4;k++){const xx=k*64+(r%2)*32;x.beginPath();x.moveTo(xx,r*32);x.lineTo(xx,r*32+32);x.stroke()}}},[1/40,1/40]);
 const CR=M('#ffffff',{map:stone,roughness:.75}),SS=M('#d9b674',{roughness:.65}),SS2=M('#c8a160',{roughness:.6}),CO=M('#c4b8a3',{roughness:.7}),GL=M('#5d7a78',{roughness:.06,metalness:.7,envMapIntensity:1.6}),DK=M('#33393a',{roughness:.3,metalness:.4}),MUL=M('#ddd5c4'),PL=M('#b9ad99');
 /* (x,y,w,d,z0,h) بإحداثيات النموذج القديم: y عمق (الواجهة +y)، z ارتفاع */
 const B=(x,y,w,d,z0,h,m)=>box(b,w,h,d,m,x,z0,y);const FY=30;
 for(const s of [-1,1]){const cx=s*190;
  B(cx,-15,220,90,0,92,CR);B(cx,-15,226,96,90,5,CO);B(cx,-15,218,88,95,4,CR);B(cx,-15,224,94,44,3,CO);B(cx,-15,224,94,0,4,PL);B(cx,-15,224,94,99,3,CO);for(const ux of [-50,30])B(cx+ux,-20,22,16,102,8,M('#b5b2ab'));
  for(const px of [s*296,s*170]){B(px,FY+2,16,6,0,98,SS);B(px,FY+3,20,9,88,6,SS2);B(px,FY+3,20,9,0,5,SS2)}
  for(const [gx,n] of [[s*233,3],[s*125,2]])for(let k=0;k<n;k++){const x=gx+(k-(n-1)/2)*22;for(const z of [12,56]){B(x,FY+.2,12,1.2,z,25,GL);B(x,FY+1.2,14,2,z-1.5,1.5,SS2);B(x,FY+1.2,14,2,z+25,1.2,SS2);B(x,FY+.9,12,.6,z+12,.6,MUL)}}
  for(const y of [-40,-5])for(const z of [12,56])B(s*300.4,y,1.2,12,z,25,GL)}
 B(0,-20,160,100,0,130,CR);B(0,40,160,20,80,50,CR);B(0,42,176,28,75,5,CO);B(0,36,140,12,46,29,GL);
 for(let k=0;k<=5;k++)B(-70+k*28,42.4,2.4,1.2,46,29,MUL);B(0,42.6,140,1.2,60,1.6,MUL);B(0,48,166,38,40,6,CO);
 for(const s of [-1,1]){B(s*42,60,7,7,0,40,CR);B(s*42,60,10,10,0,3,SS2);B(s*42,60,10,10,37,3,SS2)}
 B(0,FY+.6,118,1.2,0,36,DK);B(0,FY+1,44,1.2,0,30,GLASS('#4b5f5a'));for(const s of [-1,1])B(s*22,FY+1.4,1.6,1.2,0,30,MUL);
 for(const s of [-1,1]){const x=s*87;B(x,43,18,30,0,137,SS);B(x,44,22,34,128,7,SS2);B(x,44,22,34,73,5,SS2);B(x,44,22,34,0,6,SS2);for(let z=12;z<128;z+=9)B(x,58.2,18.4,.6,z,.9,SS2)}
 /* التاج المنحني */
 const zc=x=>{const u=Math.abs(x)/95;return 133+21*Math.pow(Math.cos(Math.min(1,u)*Math.PI/2),1.6)+6*ss(.78,1,u)};
 {const pos=[],add=(a,bq,cq,d)=>{for(const v of [a,bq,cq,a,cq,d])pos.push(v[0],v[2],v[1])};const Nn=48,X0=-96,X1=96,YF=51,YC=55,YB=-74;const crPos=[],coPos=[];
  for(let i=0;i<Nn;i++){const x0=X0+(X1-X0)*i/Nn,x1=X0+(X1-X0)*(i+1)/Nn,z0=zc(x0),z1=zc(x1);
   add([x0,YF,128],[x1,YF,128],[x1,YF,z1-6],[x0,YF,z0-6]);add([x0,YB,z0],[x1,YB,z1],[x1,YC,z1],[x0,YC,z0]);add([x1,YB,128],[x0,YB,128],[x0,YB,z0],[x1,YB,z1]);
   const p0=pos.length;add([x0,YC,z0-6],[x1,YC,z1-6],[x1,YC,z1],[x0,YC,z0]);add([x0,YF,z0-6],[x1,YF,z1-6],[x1,YC,z1-6],[x0,YC,z0-6]);coPos.push(...pos.splice(p0))}
  for(const s of [-1,1]){const x=s*96,z=zc(x);add([x,YB,128],[x,YC,128],[x,YC,z],[x,YB,z])}
  for(const [arr,m] of [[pos,M('#e6dcc6',{roughness:.7,side:THREE.DoubleSide})],[coPos,M('#c4b8a3',{roughness:.7,side:THREE.DoubleSide})]]){const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));gg.computeVertexNormals();put(b,gg,m)}}
 /* الشعار على واجهة التاج */
 const lg=put(b,new THREE.PlaneGeometry(128,47),new THREE.MeshBasicMaterial({map:imgPlaneTex('img/amanah.webp',1024,380,null,10),transparent:true,toneMapped:false}),0,142,51.6);lg.castShadow=false;
 /* ساحة أمامية: نافورة ونخيل */
 const fnt=new THREE.Group();fnt.position.set(0,0,8.6);g.add(fnt);cyl(fnt,3.2,3.4,.5,M('#e7dccb'),0,0,0,40);cyl(fnt,2.9,2.9,.06,M('#7fb7b3',{roughness:.05,metalness:.2}),0,.45,0,40);lathe(fnt,[[0,0],[.5,0],[.35,.6],[.9,1.1],[.15,1.3],[0,1.6]],M('#e7dccb'),0,.4,0,24);
 const jet=puff(fnt,.5,'#e8f6f6');jet.position.y=2.2;jet.scale.set(1.2,2,1);ANIM.push(t=>{jet.material.opacity=.35+.15*Math.sin(t*3)});
 const P0=g.parent.position;for(const sx of [-1,1])for(const k of [0,1])PALMS.push([P0.x+sx*(6.5+k*3.4),P0.z+9.8-k*1.2,.5,rnd()*6,1.58])};
/* --- بطولة مكة: ملعب بمدرجات وسقف وكشافات --- */
BUILD.tour=(g,c)=>{const st=new THREE.Group();st.scale.set(1,1,.78);g.add(st);
 const seats=tex(512,256,(x,w,h)=>{const rows=16,rh=h/rows;x.fillStyle='#d9d6cf';x.fillRect(0,0,w,h);for(let r=0;r<rows;r++){const base=r%8<4?c[0]:(c[2]||c[0]);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,r*rh+rh-3,w,3);
 for(let k=0;k<w;k+=8){if(k%128<10)continue;const q=Math.random();x.fillStyle=q<.03?'#8a8a8a':q<.05?'#ffffff':base;x.beginPath();x.roundRect(k+1,r*rh+2,6,rh-6,2);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.fillRect(k+1,r*rh+2,6,2)}}
 x.fillStyle='#2b2b2b';for(let k=0;k<w;k+=128)x.fillRect(k,h*.45,10,h*.55)},[6,1]);
 const prof=[[8.4,0],[8.4,.6]];for(let i=0;i<6;i++){const r=8.6+i*.6,y=.8+i*.75;prof.push([r,y],[r+.55,y])}prof.push([12.5,5.4],[12.7,5.4],[12.7,0]);for(const q of prof)q[1]*=.72;
 lathe(st,prof,M('#ffffff',{map:seats,roughness:.75,side:THREE.DoubleSide}),0,0,0,72);
 const fac=tex(512,64,(x,w,h)=>{x.fillStyle=c[0];x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<w;i+=32)x.fillRect(i,0,3,h);x.fillStyle=c[1]||'#C5DD80';x.fillRect(0,h-10,w,5)},[8,1]);
 lathe(st,[[12.75,0],[12.95,.2],[12.95,3.8],[12.75,4]],M('#ffffff',{map:fac,roughness:.6}),0,0,0,72);
 const roof=put(st,new THREE.LatheGeometry([[13.1,5.2],[11.4,5.7],[9.8,5.9]].map(([r,y])=>new THREE.Vector2(r,y)),72,Math.PI/2,Math.PI),M('#fbfaf6',{roughness:.5,side:THREE.DoubleSide}));
 torus(st,13.1,.16,M(c[5]||'#FBE171',{metalness:.5,roughness:.35}),0,5.2,0,72);torus(st,9.8,.12,METAL('#e6e6e6'),0,5.9,0,72);

 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;cyl(st,.13,.16,5.4,METAL('#dcdcdc'),Math.cos(a)*13.05,0,Math.sin(a)*13.05,10)}
 const pitch=put(g,new THREE.PlaneGeometry(13,8.6),M('#ffffff',{map:tex(512,340,(x,w,h)=>{for(let i=0;i<12;i++){x.fillStyle=i%2?'#3a8b40':'#327d39';x.fillRect(i*w/12,0,w/12+1,h)}speck(x,w,h,2500,['#2a6a30','#4a9a4e'],.3);x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(14,14,w-28,h-28);x.beginPath();x.moveTo(w/2,14);x.lineTo(w/2,h-14);x.stroke();x.beginPath();x.arc(w/2,h/2,42,0,7);x.stroke();x.strokeRect(14,h/2-80,70,160);x.strokeRect(w-84,h/2-80,70,160);x.strokeRect(14,h/2-40,26,80);x.strokeRect(w-40,h/2-40,26,80)}),roughness:.95}),0,.12,0);pitch.rotation.x=-Math.PI/2;pitch.castShadow=false;
 for(const sx of [-1,1]){const gl=new THREE.Group();gl.position.set(sx*6.4,0,0);g.add(gl);const wm=M('#ffffff',{roughness:.3});for(const z of [-.9,.9])cyl(gl,.05,.05,.8,wm,0,0,z,8);const cb=put(gl,new THREE.CylinderGeometry(.05,.05,1.8,8),wm,0,.8,0);cb.rotation.x=Math.PI/2}
 for(const [x,z] of [[13.5,3],[-13.5,3],[11.5,-9],[-11.5,-9]]){cyl(g,.18,.28,13,METAL('#d8d8d8'),x,0,z,10);const h=new THREE.Group();h.position.set(x,13,z);h.lookAt(0,0,0);g.add(h);rbox(h,2.6,1.6,.4,M('#cfcfcf',{roughness:.4,metalness:.5}),0,-.8,0,0,.1);for(let a2=0;a2<4;a2++)for(let b2=0;b2<3;b2++){const lp=put(h,new THREE.BoxGeometry(.5,.36,.06),E('#fffbe8',3),-.84+a2*.56,-.4+b2*.42,.22);lp.castShadow=false}}
 const ball2=ball(g,.28,M('#ffffff',{roughness:.4}),0,.4,0,16);ANIM.push(t=>{ball2.position.x=Math.sin(t*.9)*4;ball2.position.z=Math.sin(t*1.3)*2.2;ball2.position.y=.4+Math.abs(Math.sin(t*3))*.7})};
/* ===== أدوات الفعاليات: ألعاب نارية، سلاسل إنارة، مسرح، شرر نار ===== */
const lumOf=h=>{const c=new THREE.Color(h);return .2126*c.r+.7152*c.g+.0722*c.b};
let NIGHT_N=0,FORCE_N=false;const nearCam=g=>{const p=g.parent?g.parent.position:g.position;return Math.abs(p.z-cam.position.z)<95};
function fireworks(g,cols,y0=13,n=3,spread=12){const P=LITE?50:110;n=LITE?Math.min(n,2):n;const C=cols.filter(c=>lumOf(c)>.18).concat(['#ffc24a']).map(c=>new THREE.Color(c).multiplyScalar(1.25));const B=[];
 for(let b=0;b<n;b++){const mk=(sz,op)=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P*3),3));geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(P*3),3));
   const mat=new THREE.PointsMaterial({size:sz,map:PUFF,vertexColors:true,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.visible=false;g.add(pts);return {geo,mat,pts}};
  const head=mk(LITE?2.4:2,1),tail=LITE?null:mk(1.2,.4);const fl=glow(g,0,0,0,6,'#ffffff',0);fl.userData.manual=true;
  B.push({head,tail,fl,vel:new Float32Array(P*3),cyc:-1,c:new THREE.Vector3(),shape:0})}
 const place=(b,k,arr,grav)=>{const p=arr.geo.attributes.position.array,d=k*(1-k*.2);for(let i=0;i<P;i++){p[i*3]=b.c.x+b.vel[i*3]*d;p[i*3+1]=b.c.y+b.vel[i*3+1]*d-grav*k*k;p[i*3+2]=b.c.z+b.vel[i*3+2]*d}arr.geo.attributes.position.needsUpdate=true};
 ANIM.push(t=>{const on=NIGHT_N>.35&&nearCam(g);B.forEach((b,bi)=>{b.head.pts.visible=on;if(b.tail)b.tail.pts.visible=on;if(!on){b.fl.material.opacity=0;return}
  const per=3.6,tt=t+bi*1.25,lt=tt%per,cyc=Math.floor(tt/per);
  if(b.cyc!==cyc){b.cyc=cyc;b.shape=cyc%2?0:2;b.c.set((rnd()-.5)*spread,y0+rnd()*4,-8-rnd()*4);const c1=b.shape===2?C[C.length-1]:C[(cyc+bi)%C.length],c2=C[(cyc+bi+1)%C.length];
   const col=b.head.geo.attributes.color.array;
   for(let i=0;i<P;i++){const a=rnd()*Math.PI*2;let v;if(b.shape===1){const sp=4.2;v=[Math.cos(a)*sp,Math.sin(a)*sp,(rnd()-.5)*.4]}else{const u=rnd()*2-1,r=Math.sqrt(1-u*u),sp=3.4+rnd()*1.4;v=[r*Math.cos(a)*sp,u*sp,r*Math.sin(a)*sp]}b.vel.set(v,i*3);const cc=(b.shape===0&&i%3===0)?c2:c1;col.set([cc.r,cc.g,cc.b],i*3)}
   b.head.geo.attributes.color.needsUpdate=true;if(b.tail){b.tail.geo.attributes.color.array.set(col);b.tail.geo.attributes.color.needsUpdate=true}b.fl.material.color.copy(c1).multiplyScalar(.6)}
  const grav=b.shape===2?3.2:1.4,life=b.shape===2?3.0:2.3;
  if(lt<.7){const p=b.head.geo.attributes.position.array;const y=b.c.y*(lt/.7);for(let i=0;i<P;i++){const k2=Math.min(i,6);p.set([b.c.x,y-k2*.25,b.c.z],i*3)}b.head.geo.attributes.position.needsUpdate=true;b.head.mat.opacity=.9;b.head.mat.size=.8;if(b.tail)b.tail.mat.opacity=0;b.fl.material.opacity=0}
  else{const k=lt-.7;place(b,k,b.head,grav);if(b.tail){place(b,Math.max(0,k-.12),b.tail,grav);b.tail.mat.opacity=.4*Math.max(0,1-k/life)}
   b.head.mat.size=(LITE?2.4:2)*Math.min(1,.3+k*1.4);let op=Math.max(0,1-k/life);if(k>1.2)op*=.75+.25*Math.sin(t*40+bi);b.head.mat.opacity=op*NIGHT_N;b.fl.position.copy(b.c);b.fl.material.opacity=Math.max(0,1-k/.25)*.9}})})}
function bulbs(g,a,b,n,sag,col,r=.12){n=LITE?Math.max(6,Math.round(n*.7)):n;const im=new THREE.InstancedMesh(new THREE.SphereGeometry(r,8,6),E(col,2.6),n);const o=new THREE.Object3D();
 for(let i=0;i<n;i++){const t=i/(n-1);o.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=false;g.add(im);
 const pts=[...Array(12)].map((_,i)=>{const t=i/11;return new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t)+.08,a[2]+(b[2]-a[2])*t)});
 g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#2a2a2a'})));return im}
function sparks(g,x,y,z,n=40,col='#ffb35a',spd=.6,hgt=4.5){n=LITE?Math.round(n/2):n;const geo=new THREE.BufferGeometry();const pos=new Float32Array(n*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:.3,map:PUFF,color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));pts.frustumCulled=false;g.add(pts);const seed=[...Array(n)].map(()=>[rnd(),rnd(),rnd()]);
 ANIM.push(t=>{if(!nearCam(g)){pts.visible=false;return}pts.visible=true;for(let i=0;i<n;i++){const [a,b,c2]=seed[i];const u=(t*spd+a)%1;pos.set([x+Math.sin(b*40+u*6)*.5*u,y+u*hgt,z+Math.cos(c2*40+u*5)*.5*u],i*3)}geo.attributes.position.needsUpdate=true})}
function glow(g,x,y,z,s,col,op=.5){const m=puff(g,op,col);m.material.blending=THREE.AdditiveBlending;m.material.toneMapped=false;m.position.set(x,y,z);m.scale.setScalar(s);const o0=op;ANIM.push(()=>{if(!m.userData.manual)m.material.opacity=o0*(.2+.8*NIGHT_N)});return m}
const FLAME=tex(128,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let k=0;k<3;k++){const cx=w*(.35+k*.15),gr=x.createRadialGradient(cx,h*.82,4,cx,h*.62,h*.55);gr.addColorStop(0,'rgba(255,250,215,1)');gr.addColorStop(.18,'rgba(255,205,95,.95)');gr.addColorStop(.45,'rgba(255,120,30,.7)');gr.addColorStop(.8,'rgba(170,40,10,.15)');gr.addColorStop(1,'rgba(120,20,0,0)');x.fillStyle=gr;x.beginPath();x.moveTo(cx-w*.3,h);x.bezierCurveTo(cx-w*.35,h*.55,cx-w*.05,h*.35,cx+(k-1)*w*.08,h*.04);x.bezierCurveTo(cx+w*.08,h*.35,cx+w*.36,h*.55,cx+w*.3,h);x.closePath();x.fill()}});
function fire(g,x,y,z,s=1){const fl=[];const fm=new THREE.MeshBasicMaterial({map:FLAME,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false,color:new THREE.Color(1.6,1.35,1.1)});
 for(let i=0;i<3;i++){const f=put(g,new THREE.PlaneGeometry(1.5*s,2.4*s),fm,x,y+1.15*s,z);f.rotation.y=i*Math.PI/3;f.castShadow=false;fl.push(f)}
 for(let i=0;i<5;i++){const l=put(g,new THREE.CylinderGeometry(.12*s,.14*s,1.6*s,6),M('#4a2e1c',{roughness:1}),x,y+.15*s,z);l.rotation.z=Math.PI/2;l.rotation.y=i/5*Math.PI*2}
 const emb=put(g,new THREE.CircleGeometry(.9*s,20),E('#ff5a1a',2),x,y+.12,z);emb.rotation.x=-Math.PI/2;emb.castShadow=false;
 const gw=glow(g,x,y+1.1*s,z,4*s,'#ff9a3c',.55);gw.userData.manual=true;const gd=put(g,new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({map:BLOB,color:'#ff8a3c',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.3}),x,y+.08,z);gd.rotation.x=-Math.PI/2;gd.scale.setScalar(5*s);gd.castShadow=false;
 sparks(g,x,y+1,z,LITE?20:44);
 ANIM.push(t=>{fl.forEach((f,i)=>{f.scale.y=1+.18*Math.sin(t*9+i*2)+.08*Math.sin(t*23+i);f.scale.x=1-.1*Math.sin(t*7+i);f.position.y=y+1.15*s*f.scale.y});const fk=Math.sin(t*13)*Math.sin(t*7);gd.material.opacity=(.18+.5*NIGHT_N)+.08*fk;gw.material.opacity=.35+.2*NIGHT_N+.08*fk})}
const arch2=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h-w/2);s.absarc(0,h-w/2,w/2,Math.PI,0,true);s.lineTo(w/2,0);s.closePath();return s};
/* مسرح: منصة، شاشة LED بالشعار، ترس، سماعات، إنارة متحركة */
function stage(g,o){const{w=12,d=5,z=-7,deck='#3a2a22',frame='#2a2a2a',logo,bg='#111',beam=['#ffffff'],h=1.1}=o;const s=new THREE.Group();s.position.z=z;g.add(s);
 rbox(s,w,h,d,M(deck,{roughness:.6}),0,0,0,0,.08);box(s,w+.1,.12,d+.1,METAL('#c9a862',.35),0,h-.06,0);
 for(let i=0;i<3;i++)box(s,3,h*(1-i/3),.7,M(deck,{roughness:.6}),0,0,d/2+.35+i*.7);
 const sw=w-2,sh=sw*.42;const scr=put(s,new THREE.PlaneGeometry(sw,sh),new THREE.MeshBasicMaterial({map:imgPlaneTex(logo,800,336,bg,50,0),toneMapped:false}),0,h+1.4+sh/2,-d/2+.4);scr.castShadow=false;
 rbox(s,sw+.5,sh+.5,.3,M('#151515'),0,h+1.15,-d/2+.2,0,.06);
 const tr=METAL(frame,.35),T=h+sh+2.6;for(const sx of [-1,1])box(s,.3,T,.3,tr,sx*(w/2-.2),0,-d/2+.3);box(s,w,.3,.3,tr,0,T,-d/2+.3);box(s,w,.3,.3,tr,0,T,d/2-.6);for(const sx of [-1,1])box(s,.3,.3,d-.9,tr,sx*(w/2-.2),T,-.15);
 for(const sx of [-1,1]){const sp=new THREE.Group();sp.position.set(sx*(w/2+.9),0,d/2-1);s.add(sp);rbox(sp,1.3,2.6,1.1,M('#161616',{roughness:.5}),0,0,0,0,.08);for(const y of [.7,1.8])cyl(sp,.38,.38,.05,M('#333',{metalness:.5}),0,y,.56,16).rotation.x=Math.PI/2}
 const heads=[];for(let i=0;i<5;i++){const hx=-w/2+1.5+i*(w-3)/4;const hd=new THREE.Group();hd.position.set(hx,T-.3,d/2-.6);s.add(hd);rbox(hd,.5,.6,.5,M('#111'),0,-.6,0,0,.08);
  const col=beam[i%beam.length];const ln=put(hd,new THREE.CircleGeometry(.18,12),E(col,3),0,-.45,.26);ln.castShadow=false;
  const bm=put(hd,new THREE.ConeGeometry(1.6,9,18,1,true),new THREE.MeshBasicMaterial({map:BEAMG,color:col,transparent:true,opacity:.09,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),0,-5,1.2);bm.castShadow=false;bm.rotation.x=.25;heads.push({hd,bm})}
 ANIM.push(t=>heads.forEach(({hd,bm},i)=>{hd.rotation.z=.45*Math.sin(t*.8+i*1.3);hd.rotation.x=.25*Math.sin(t*.6+i);bm.material.opacity=.03+.06*NIGHT_N}));
 const wash=put(s,new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:beam[0],transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),0,h+.02,0);wash.rotation.x=-Math.PI/2;wash.castShadow=false;
 s.userData={T,h,sw,sh,d};return s}

/* --- لمّة: حفل لقاء مسائي: شعار لمّة مجسّم مضيء فوق المسرح، قوس بالونات، أرضية رقص LED، مظلة أنوار شعاعية، طاولات حفل، ألعاب نارية --- */
BUILD.lammah=(g,c)=>{const P1=c[0],PK=c[1],OR=c[2],YL=c[3],NV=c[4]||'#1F224B',LM=c[5]||'#DEE350';
 const fl=put(g,new THREE.PlaneGeometry(20,15),M('#ffffff',{map:patTex('lam1',.18),roughness:.95}),0,.03,.4);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const st=stage(g,{w:12,d:4.6,z:-6.4,deck:NV,logo:'img/id_lammah.svg',bg:'#fbf3ee',beam:[PK,YL,OR]});
 box(st,st.userData.sw+.9,.12,.36,E(PK,2.2),0,st.userData.h+1.15+st.userData.sh+.5,-st.userData.d/2+.2);
 /* شعار لمّة مجسّم: إهليلج وأشعة تضيء بالتتابع */
 const lg=new THREE.Group();lg.position.set(0,st.userData.T+2.4,-6.4-2.1);g.add(lg);
 const ring=put(lg,new THREE.TorusGeometry(1.5,.07,10,64),E(PK,1.5),0,0,0);ring.scale.x=1.9;ring.castShadow=false;
 const rays=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.1,.1),new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),11);const o=new THREE.Object3D();const cc=new THREE.Color();
 for(let i=0;i<11;i++){const a=(i/10-.5)*1.5;const L2=1.2+1.2*Math.cos(a);o.position.set(1.5+Math.cos(a)*L2/2,Math.sin(a)*L2/2*.9,0);o.rotation.set(0,0,a);o.scale.set(L2,1,1);o.updateMatrix();rays.setMatrixAt(i,o.matrix);rays.setColorAt(i,cc.set(YL))}lg.add(rays);
 glow(lg,0,0,-.3,6,PK,.12);
 let lr=-1;ANIM.push(t=>{const k=Math.floor(t*12)%14;if(k===lr)return;lr=k;for(let i=0;i<11;i++)rays.setColorAt(i,cc.set(i<=k?YL:'#5a3a50'));rays.instanceColor.needsUpdate=true});
 for(const sx of [-1,1])box(g,.1,st.userData.T+2.4-st.userData.T,.1,METAL('#666'),sx*1.5,st.userData.T,-6.4-2.1);
 /* أرضية رقص LED */
 const LED=new THREE.InstancedMesh(new THREE.BoxGeometry(1.0,.08,1.0),new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),18);const pal=[P1,PK,OR,YL,LM,'#ffffff'];
 for(let i=0;i<18;i++){o.position.set(-2.75+(i%6)*1.1,.06,-1.6+Math.floor(i/6)*1.1);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();LED.setMatrixAt(i,o.matrix);LED.setColorAt(i,cc.set(pal[i%6]))}g.add(LED);LED.castShadow=false;
 let lt2=-1;ANIM.push(t=>{const k=Math.floor(t/.3);if(k===lt2)return;lt2=k;for(let i=0;i<18;i++){const x=i%6,y=Math.floor(i/6);LED.setColorAt(i,cc.set(pal[(x+y+k)%pal.length]).multiplyScalar(.2+.5*NIGHT_N))}LED.instanceColor.needsUpdate=true});
 /* طاولات حفل */
 const cloth=M('#ffffff',{map:tex(256,64,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w/12,0);gr.addColorStop(0,'#e9e3da');gr.addColorStop(.5,'#fbf8f3');gr.addColorStop(1,'#e9e3da');x.fillStyle=gr;for(let i=0;i<24;i++){x.save();x.translate(i*w/24,0);x.scale(.5,1);x.fillRect(0,0,w/12,h);x.restore()}const g2=x.createLinearGradient(0,0,0,h);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.12)');x.fillStyle=g2;x.fillRect(0,0,w,h)}),roughness:.85}),chair=M(P1,{roughness:.35}),gold=METAL('#d4ac55',.25);
 const tbl=(x,z,k)=>{const t=new THREE.Group();t.position.set(x,0,z);t.scale.setScalar(1.1);g.add(t);lathe(t,[[0,0],[1.38,0],[1.3,.08],[1.18,1.0],[1.15,1.05],[0,1.05]],cloth,0,0,0,32);box(t,.5,.02,2.5,M(OR),0,1.05,0);
  lathe(t,[[0,0],[.12,0],[.06,.2],[.05,.8],[.14,1],[0,1]],M('#ffffff',{roughness:.05,metalness:.1,transparent:true,opacity:.45}),0,1.06,0,14);for(let q=0;q<7;q++)ball(t,.16,M([PK,OR,YL][q%3],{roughness:.6}),Math.cos(q*.9)*.22,2.15+(q%2)*.12,Math.sin(q*.9)*.22,8);
  const ug=put(t,new THREE.CircleGeometry(1.6,24),new THREE.MeshBasicMaterial({map:BLOB,color:'#000000',transparent:true,depthWrite:false,opacity:.35}),0,.05,0);ug.rotation.x=-Math.PI/2;ug.castShadow=false;
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+k*.3;const ch=new THREE.Group();ch.position.set(Math.cos(a)*1.75,0,Math.sin(a)*1.75);ch.rotation.y=-a-Math.PI/2;t.add(ch);rbox(ch,.55,.12,.55,chair,0,.5,0,0,.05);box(ch,.55,.8,.05,gold,0,.55,-.27);rbox(ch,.48,.55,.08,gold,0,.75,-.23,0,.04);for(const [lx,lz] of [[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]])cyl(ch,.025,.025,.5,gold,lx,0,lz,6)}};
 [[-4.8,2.6],[4.8,2.6],[-8.2,5.4],[8.2,5.4],[0,6.2]].forEach(([x,z],k)=>tbl(x,z,k));
 /* مظلة أنوار شعاعية من سارية وسطية */
 cyl(g,.14,.18,9.5,M(NV),0,0,3.6,10);glow(g,0,9.4,3.6,2.4,PK,.6);
 const posts=[[-9.4,-3.2],[-9.6,3.6],[-9.4,8],[0,8.6],[9.4,8],[9.6,3.6],[9.4,-3.2]];for(const [x,z] of posts){cyl(g,.12,.15,5.4,M(NV),x,0,z,10);lathe(g,[[0,0],[.22,0],[.1,.3],[.18,.45],[0,.7]],gold,x,5.4,z,12)}
 posts.forEach(([x,z],i)=>bulbs(g,[0,9.2,3.6],[x,5.3,z],14,.7,['#fff1c4',YL,PK][i%3]));
 /* قوس بالونات يحيط بمقدمة المسرح */
 const NB=LITE?70:110;const bl=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10).scale(1,1.12,1),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.4,metalness:0,envMapIntensity:.7}),NB);bl.castShadow=false;const bp=[P1,PK,OR,YL,'#ffffff'];
 for(let i=0;i<NB;i++){const cl=Math.floor(i/3),a=Math.PI*(cl/(NB/3-1));const q4=i%4,qa=q4*Math.PI/2+cl*.7;o.position.set(Math.cos(a)*7.8+Math.cos(qa)*.3*Math.cos(a),Math.sin(a)*8.6+Math.sin(qa)*.3,-3.3+Math.cos(qa)*.3);o.rotation.set(0,0,0);o.scale.setScalar(.36+.04*rnd());o.updateMatrix();bl.setMatrixAt(i,o.matrix);bl.setColorAt(i,cc.set(bp[i%5]))}g.add(bl);
 fireworks(g,[PK,OR,YL,LM],13,3,14)};

/* --- بُن: مقهى حاويات مختص: حاويتان (إحداهما فوق الأخرى بواجهة زجاجية)، مجسّم حرف «ب» من الشعار، كوب ضخم ببخار حلزوني، محمصة دوّارة، جلسات وأنوار --- */
BUILD.bun=(g,c)=>{const NV=c[0],RD=c[1],CR=c[2]||'#f3ede0';const WD=M('#8a5a36',{roughness:.7}),WD2=M('#6b4a2e',{roughness:.75});
 const deck=put(g,new THREE.PlaneGeometry(21,16),M('#ffffff',{map:tex(256,256,(x,w,h)=>{x.fillStyle='#a77750';x.fillRect(0,0,w,h);for(let i=0;i<16;i++){x.fillStyle=i%2?'#9a6c46':'#b0835b';x.fillRect(0,i*16,w,15)}speck(x,w,h,2500,['#7a5434','#c49a70'],.35)},[3,3]),roughness:.7}),0,.03,.4);deck.rotation.x=-Math.PI/2;deck.castShadow=false;
 const corr=(col)=>tex(256,128,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);for(let i=0;i<w;i+=10){const gr=x.createLinearGradient(i,0,i+10,0);gr.addColorStop(0,'rgba(0,0,0,.25)');gr.addColorStop(.5,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=gr;x.fillRect(i,0,10,h)}},[3,1]);
 const CT=M('#ffffff',{map:corr(NV),roughness:.45,metalness:.35}),CT2=M('#ffffff',{map:corr(RD),roughness:.45,metalness:.35}),ISO=M('#1a2333',{roughness:.5});
 const iso=(p,w,h,d,x,y,z)=>{for(const a of [-1,1])for(const b of [0,1])for(const cz of [-1,1])box(p,.32,.32,.32,ISO,x+a*(w/2-.16),y+b*(h-.32),z+cz*(d/2-.16))};
 const k=new THREE.Group();k.position.set(-1.6,0,-4.6);g.add(k);
 box(k,12,3.2,3.6,CT,0,0,0);iso(k,12,3.2,3.6,0,0,0);
 box(k,7.4,2,.06,E('#ffd9a0',.8),0,1.05,1.6);
 box(k,7.6,1.05,.9,WD,0,0,2.1);box(k,7.8,.08,1.1,M(CR,{roughness:.5}),0,1.05,2.1);box(k,7.6,.06,.06,E(RD,2.2),0,.15,2.56);
 const flap=put(k,new THREE.BoxGeometry(7.6,.08,1.9),M(RD,{roughness:.5}),0,3.05,2.6);flap.rotation.x=-.3;for(const sx of [-1,1])cyl(k,.03,.03,1,METAL(),sx*3.6,2.1,3.2,6);
 const em=new THREE.Group();em.position.set(-1.6,1.13,1.95);k.add(em);rbox(em,1.5,.8,.6,METAL('#c9cdd1',.2),0,0,0,0,.08);for(const gx of [-.35,.35])cyl(em,.09,.11,.25,METAL('#888'),gx,-.15,.32,10);box(em,1.4,.12,.5,M(RD),0,.8,0);
 for(let q=0;q<3;q++){const pl=new THREE.Group();pl.position.set(-2.4+q*2.4,2.9,1.7);k.add(pl);cyl(pl,.01,.01,.6,M('#111'),0,-.3,0,4);lathe(pl,[[0,0],[.28,0],[.08,.3],[0,.3]],M('#111',{side:THREE.DoubleSide}),0,-.6,0,12);glow(pl,0,-.65,0,.9,'#ffcf7a',.8)}
 for(let q=0;q<10;q++)box(k,.3,.42,.25,M([CR,RD,'#b89b6e'][q%3]),-3.3+q*.72,1.6,1.25);
 const mb=put(k,new THREE.PlaneGeometry(2.4,1.2),new THREE.MeshBasicMaterial({map:imgPlaneTex('img/id_bn.svg',400,200,'#1c2638',30,12),toneMapped:false}),2.6,2.25,1.62);mb.castShadow=false;
 for(let q=0;q<4;q++)cyl(k,.04,.04,3,METAL('#888'),-6.03,0,-1.2+q*.8,6);
 /* حاوية ثانية فوقها بالعرض بواجهة زجاجية */
 const k2=new THREE.Group();k2.position.set(3.4,3.2,-.4);k.add(k2);box(k2,3.2,3.2,7,CT2,0,0,0);iso(k2,3.2,3.2,7,0,0,0);
 box(k2,2.9,2.7,.06,M('#3a4a55',{roughness:.05,metalness:.3,transparent:true,opacity:.5}),0,.25,3.52);box(k2,2.8,2.6,.05,E('#ffd9a0',.8),0,.3,3.2);for(let q=0;q<3;q++)rbox(k2,.6,.5,.6,M(CR),-.9+q*.9,.15,2.4,0,.1);
 const sg=put(k2,new THREE.PlaneGeometry(2.2,2.2),new THREE.MeshBasicMaterial({map:imgPlaneTex('img/id_bn.svg',400,400,CR,40,200),toneMapped:false}),-1.62,1.6,0);sg.rotation.y=-Math.PI/2;sg.castShadow=false;
 box(k,8.4,.08,3.6,WD2,-1.8,3.25,0);for(const z of [-1.75,1.75])box(k,8.4,.9,.06,M('#ffffff',{transparent:true,opacity:.35,roughness:.1}),-1.8,3.33,z);
 for(const x of [-4.6,-.6]){cyl(k,.04,.04,2.6,METAL('#ddd'),x,3.33,0,6);put(k,new THREE.ConeGeometry(1.7,.6,16,1,true),M('#ffffff',{map:stripes([RD,CR],16),side:THREE.DoubleSide}),x,5.75,0);glow(k,x,5.3,0,2,'#ffcf7a',.4);for(const s2 of [-1,1])rbox(k,.5,.45,.5,M(CR),x+s2*.8,3.33,0,0,.08)}
 for(let i=0;i<8;i++)box(k,1.4,.12,.4,WD2,-6.9,i*.42,1.6-i*.45);
 /* حرف «ب» مجسّم من الشعار */
 const lt=new THREE.Group();lt.position.set(5.6,0,4.2);lt.rotation.y=-.35;g.add(lt);rbox(lt,4.4,.6,1.8,M(NV),0,0,0,0,.1);glow(lt,0,3,-.8,7,'#ffe3b0',.3);
 import('three/addons/loaders/SVGLoader.js').then(({SVGLoader})=>new SVGLoader().load('img/id_bn.svg',data=>{const grp=new THREE.Group();const bb=new THREE.Box3();
  data.paths.forEach(p=>{const fill=p.userData&&p.userData.style&&p.userData.style.fill;if(!fill||fill==='none')return;const col=new THREE.Color().setStyle(fill);const isRed=col.r>col.b*1.3;
   SVGLoader.createShapes(p).forEach(sh=>{const ge=new THREE.ExtrudeGeometry(sh,{depth:30,bevelEnabled:true,bevelSize:2,bevelThickness:2,bevelSegments:LITE?1:2,curveSegments:LITE?6:10});const m=new THREE.Mesh(ge,isRed?E(RD,1.8):M(CR,{roughness:.4,emissive:CR,emissiveIntensity:.35}));m.castShadow=true;grp.add(m)})});
  bb.setFromObject(grp);const sz=bb.getSize(new THREE.Vector3()),ct=bb.getCenter(new THREE.Vector3());const s=4.6/Math.max(sz.y,1e-3);grp.children.forEach(m=>m.geometry.translate(-ct.x,-ct.y,0));grp.scale.set(s,-s,s);grp.position.set(0,.6+sz.y*s/2,-.3);lt.add(grp);grp.traverse(o=>o.userData.d=lt.userData.d);try{renderer.compileAsync(grp,cam,scene)}catch(e){}AOH.list=null;FORCE_N=true})).catch(()=>{});
 /* الكوب الضخم ببخار حلزوني */
 const cup=new THREE.Group();cup.position.set(7.6,0,-3.6);g.add(cup);rbox(cup,3.4,.8,3.4,M(NV),0,0,0,0,.1);torus(cup,1.95,.05,E(RD,2.2),0,.82,0,48);const cc=new THREE.Group();cc.position.y=.8;cup.add(cc);
 lathe(cc,[[0,0],[1.45,0],[1.5,.1],[2.05,5],[2.1,5.1],[0,5.1]],M(CR,{roughness:.6}),0,0,0,48);
 {const sl=put(cc,new THREE.CylinderGeometry(1.9,1.69,2.2,48,1,true),M('#ffffff',{map:imgPlaneTex('img/id_bn.svg',1024,256,RD,60,0)}),0,2.4,0);sl.rotation.y=-Math.PI/2}
 lathe(cc,[[0,5.05],[2.2,5.05],[2.25,5.35],[2.0,5.5],[1.9,5.9],[.6,6],[0,6]],M(NV,{roughness:.4}),0,0,0,48);torus(cc,2.22,.05,METAL('#d9dde0',.2),0,5.35,0,48);
 const hel=new THREE.CatmullRomCurve3([...Array(30)].map((_,i)=>{const t=i/29;return new THREE.Vector3(Math.cos(t*Math.PI*5)*.5*(1-t*.3),6.2+t*4,Math.sin(t*Math.PI*5)*.5*(1-t*.3))}));
 const sm2=put(cc,new THREE.TubeGeometry(hel,80,.16,8,false),new THREE.MeshBasicMaterial({color:CR,transparent:true,opacity:.5,toneMapped:false,depthWrite:false}),0,0,0);sm2.castShadow=false;ANIM.push((t,dt)=>{sm2.rotation.y+=dt*.4});
 /* محمصة نحاسية دوّارة بجانب الحاوية */
 const rs=new THREE.Group();rs.position.set(-8.6,0,1.6);rs.rotation.y=.6;g.add(rs);rbox(rs,1.8,1.2,1.4,M('#1c1c1c'),0,0,0,0,.08);
 const dr=put(rs,new THREE.CylinderGeometry(.75,.75,1.6,28),METAL('#b8733f',.25),0,1.75,0);dr.rotation.z=Math.PI/2;lathe(rs,[[0,0],[.15,0],[.6,.9],[0,.9]],METAL('#b8733f',.25),.2,2.4,0,20);cyl(rs,.12,.12,3,METAL('#888'),-.6,2.3,0,10);glow(rs,.2,2.5,0,1.2,'#ff8a3c',.5);
 lathe(rs,[[0,0],[.95,0],[1,.25],[0,.25]],METAL('#c9cdd1'),.9,.95,.9,24);const rsm=puff(rs,.45);ANIM.push((t,dt)=>{dr.rotation.x+=dt*2;const u=(t*.4)%1;rsm.position.set(-.6,5.4+u*2,0);rsm.scale.setScalar(1+u*1.2);rsm.material.opacity=.4*(1-u)});
 /* جلسات خشبية */
 for(const [x,z] of [[-5.4,3.6],[-1,4.8],[2.8,4.2]]){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);box(t,2.6,.1,1.1,WD,0,1.05,0);for(const sx of [-1,1])box(t,.1,1.05,.9,WD2,sx*1.1,0,0);for(const sz of [-1,1])box(t,2.6,.08,.4,WD,0,.6,sz*.95);
  for(let q=0;q<2;q++)lathe(t,[[0,0],[.1,0],[.12,.2],[0,.2]],M(q?CR:RD),-.5+q*.9,1.15,0,12)}
 for(let i=0;i<4;i++)rbox(g,.9,.7,.6,M('#b89b6e',{roughness:1}),-9.4+i*.2,0,-1.6+i*.9,rnd(),.28);
 const P0=g.parent.position;for(const [x,z] of [[-9,6.2],[9.4,6.6]]){lathe(g,[[0,0],[.55,0],[.7,.9],[0,.9]],M(NV),x,0,z,16);PALMS.push([P0.x+x*Math.cos(g.rotation.y)+z*Math.sin(g.rotation.y),P0.z-x*Math.sin(g.rotation.y)+z*Math.cos(g.rotation.y),.38,rnd()*6,2.4])}
 const pts=[[-9.6,6.8],[-4.8,7.6],[0,6.8],[4.8,7.6],[9.6,6.8]];for(const [x,z] of pts)cyl(g,.08,.1,4.4,M('#1c2638'),x,0,z,8);for(let i=0;i<pts.length-1;i++)bulbs(g,[pts[i][0],4.4,pts[i][1]],[pts[i+1][0],4.4,pts[i+1][1]],9,.5,'#ffcf7a',.14);
 bulbs(g,[-9.6,4.4,6.8],[-6,4.4,-2.8],12,.6,'#ffcf7a',.14);
 fireworks(g,[RD,CR,'#ffc24a'],12,2,10)};

/* --- شتاء مكة: مهرجان شتوي: مسرح بخلفية تراثية وشُرفات، بيت شعر فوق مجلس الشبّة، نار ودلال ومبخرة، دفايات، فوانيس، ألعاب نارية --- */
BUILD.winter=(g,c)=>{const BL=c[0],BR=c[1],DR=c[2],SK=c[3]||'#93A8D6',CR=c[4]||'#ECEBE0';
 const ground=put(g,new THREE.PlaneGeometry(20,15),M('#ffffff',{map:tex(LITE?256:512,LITE?256:512,(x,w,h)=>{x.fillStyle='#cbbb9e';x.fillRect(0,0,w,h);const S=w/512;let y=0;while(y<h){const rh=(48+Math.random()*16)*S;let xx=-Math.random()*40*S;while(xx<w){const rw=(48+Math.random()*30)*S;const t=Math.random();x.fillStyle=`rgb(${185+t*29|0},${168+t*32|0},${138+t*35|0})`;x.fillRect(xx+1,y+1,rw-2,rh-2);x.strokeStyle='rgba(60,40,25,.35)';x.lineWidth=2*S;x.strokeRect(xx,y,rw,rh);xx+=rw}y+=rh}speck(x,w,h,5000*S*S,['#c4b598','#ebe0cc','#b9a88a'],.4,1.5*S)},[2,2]),roughness:.9}),0,.03,.4);ground.rotation.x=-Math.PI/2;ground.castShadow=false;
 /* خلفية تراثية: جدار بشُرفات وقوس مضيء */
 const wall=new THREE.Group();wall.position.z=-8.4;g.add(wall);
 const mud=tex(256,256,(x,w,h)=>{const c0=new THREE.Color(DR).lerp(new THREE.Color('#b88a5c'),.35);x.fillStyle='#'+c0.getHexString();x.fillRect(0,0,w,h);speck(x,w,h,7000,['#7a5434','#c79f72','#5e3f27'],.35,1.6);x.fillStyle='rgba(0,0,0,.10)';for(let y=0;y<h;y+=32)x.fillRect(0,y,w,3);for(let k=0;k<40;k++){x.fillStyle='rgba(255,240,220,.06)';x.fillRect(Math.random()*w,0,2+Math.random()*4,h)}const g4=x.createLinearGradient(0,h,0,h*.75);g4.addColorStop(0,'rgba(40,25,15,.35)');g4.addColorStop(1,'rgba(40,25,15,0)');x.fillStyle=g4;x.fillRect(0,h*.75,w,h*.25)},[3,1.4]);
 const MUD=M('#ffffff',{map:mud,roughness:.95});rbox(wall,17,7,.7,MUD,0,0,0,0,.06);
 for(let i=0;i<15;i++){const x=-7.8+i*1.115;box(wall,.62,.5,.5,MUD,x,7,0);box(wall,.36,.4,.5,MUD,x,7.5,0)}
 const bandT=put(wall,new THREE.PlaneGeometry(17,1),M('#ffffff',{map:patTex(c.length?'win3':'win1',1)}),0,.6,.37);bandT.material.map.repeat.set(8,.5);
 const fr=new THREE.ExtrudeGeometry(arch2(12.4,7.2),{depth:.2,bevelEnabled:false});put(wall,fr,E(BR,1.1),0,.2,.36);
 const st=stage(g,{w:12,d:4.4,z:-5.9,deck:'#5a3a28',logo:'img/id_winter.svg',bg:BL,beam:['#ffd9a0',SK,'#ffffff']});
 for(let i=0;i<3;i++){const ln=new THREE.Group();ln.position.set(-4+i*4,st.userData.T-.6,-5.9-1.6);g.add(ln);lathe(ln,[[0,0],[.3,0],[.36,.1],[.32,.7],[.38,.75],[.16,1],[0,1.15]],METAL('#c9a253',.3),0,-1.2,0,8);put(ln,new THREE.CylinderGeometry(.26,.26,.56,8),E('#ffcf80',1.3),0,-.8,0).castShadow=false;glow(ln,0,-.8,0,1.8,'#ffb86a',.2)}
 sparks(g,-5.8,1.2,-3.6,48,'#ffd27a',1.2,3.2);sparks(g,5.8,1.2,-3.6,48,'#ffd27a',1.2,3.2);
 /* مجلس الشبّة تحت بيت الشعر */
 const fp=new THREE.Group();fp.position.set(0,0,3.2);g.add(fp);
 const rug=put(fp,new THREE.RingGeometry(1.6,4.8,48),M('#ffffff',{map:stripes([DR,CR,BR,BL],16,[6,1]),roughness:.95}),0,.06,0);rug.rotation.x=-Math.PI/2;rug.castShadow=false;
 lathe(fp,[[1.1,0],[1.45,0],[1.45,.45],[1.25,.5],[1.1,.3]],M('#6b5d52',{roughness:1}),0,0,0,24);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ball(fp,.28,M('#7a6b5e',{roughness:1,flatShading:true}),Math.cos(a)*1.32,.45,Math.sin(a)*1.32,6)}
 fire(fp,0,.1,0,1.3);
 {const fab=tex(256,64,(x,w,h)=>{x.fillStyle=DR;x.fillRect(0,0,w,h);x.fillStyle=CR;x.fillRect(0,h*.78,w,h*.1);x.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<w;i+=6)x.fillRect(i,0,1,h);x.fillStyle=BR;for(let i=0;i<w;i+=24)x.fillRect(i,h*.8,10,h*.06)},[2,1]);
  const MAT=M('#ffffff',{map:fab,roughness:.95}),CUS=M(BL,{roughness:.95}),PIL=M(CR,{roughness:.9});
  const side=(x,z,ry,L)=>{const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=ry;fp.add(q);rbox(q,L,.28,1.05,MAT,0,.04,0,0,.1);const n=Math.round(L/1.05);for(let k=0;k<n;k++){const b=rbox(q,.95,.75,.32,CUS,-L/2+.52+k*(L/n),.3,-.42,0,.12);b.rotation.x=-.18}for(let k=1;k<n;k+=2)rbox(q,.55,.3,.3,PIL,-L/2+.52+k*(L/n),.32,-.15,0,.1)};
  side(0,-3.3,0,6.4);side(-3.9,-.2,Math.PI/2,5.2);side(3.9,-.2,-Math.PI/2,5.2)}
 const brass=METAL('#c9a253',.22);const tray=put(fp,new THREE.CylinderGeometry(.9,.9,.06,24),brass,2.2,.06,.6);
 const dallah=(x,z,r)=>{const d=new THREE.Group();d.position.set(x,.12,z);d.rotation.y=r;fp.add(d);lathe(d,[[0,0],[.32,0],[.36,.1],[.3,.45],[.16,.62],[.2,.72],[.12,.9],[.16,1.0],[0,1.08]],brass,0,0,0,20);const sp=put(d,new THREE.CylinderGeometry(.03,.06,.55,8),brass,.3,.62,0);sp.rotation.z=-.9;const hd=put(d,new THREE.TorusGeometry(.2,.03,6,12,Math.PI),brass,-.28,.55,0);hd.rotation.z=Math.PI/2;return d};
 dallah(2,.4,.3);dallah(2.5,.9,-.4);for(let i=0;i<4;i++)lathe(fp,[[0,0],[.05,0],[.07,.1],[0,.1]],M(CR),1.8+i*.15,.12,1.1,10);
 const stm=puff(fp,.4);ANIM.push(t=>{const u=(t*.35)%1;stm.position.set(2.3,1.3+u*2,.6);stm.scale.setScalar(.5+u*1.6);stm.material.opacity=.4*(1-u)});
 const mb=new THREE.Group();mb.position.set(-2.4,.06,.9);fp.add(mb);lathe(mb,[[0,0],[.25,0],[.18,.25],[.3,.4],[.32,.6],[0,.6]],brass,0,0,0,12);const smk=puff(mb,.35,'#e8e2d8');ANIM.push(t=>{const u=(t*.3+.5)%1;smk.position.set(Math.sin(u*6)*.15,.8+u*2.4,0);smk.scale.set(.3+u*.8,.8+u*1.6,1);smk.material.opacity=.35*(1-u)});
 for(let i=0;i<6;i++){const l=put(fp,new THREE.CylinderGeometry(.1,.11,1.4,6),M('#5a3a22',{roughness:1}),-3.2+(i%3)*.22,.12+Math.floor(i/3)*.2,-1.6);l.rotation.z=Math.PI/2}
 /* بيت شعر بقمم ثلاث مفتوح من الأمام */
 const hair=tex(256,256,(x,w,h)=>{x.fillStyle='#2e221a';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){x.fillStyle=i%64?'rgba(255,255,255,.035)':'rgba(190,160,120,.18)';x.fillRect(i,0,i%64?2:5,h)}speck(x,w,h,5000,['#3b2a1f','#120c08','#4a372a'],.45,1.2);const g3=x.createLinearGradient(0,0,0,h);g3.addColorStop(0,'rgba(0,0,0,0)');g3.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g3;x.fillRect(0,0,w,h)},[3,2]);
 const HM=M('#ffffff',{map:hair,roughness:1,side:THREE.DoubleSide});
 /* سقف من شُقق متدلية بين صفوف الأعمدة (انحناء طبيعي للقماش) */
 const tg=new THREE.PlaneGeometry(11,7.6,22,12);{const p=tg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const bay=Math.abs(Math.sin(Math.PI*(x+5.5)/5.5*1.0));const along=1-Math.pow(Math.abs(y)/3.8,2);p.setZ(i,-.6*bay-.55*Math.pow(Math.abs(y)/3.8,2)+.15)}tg.computeVertexNormals()}
 const tent=put(fp,tg,HM,0,3.6,-.4);tent.rotation.x=-Math.PI/2;
 /* ستائر جانبية وخلفية من نفس النسيج */
 {const cg=new THREE.PlaneGeometry(11,3.4,16,1);const p=cg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.12*Math.sin(p.getX(i)*3));cg.computeVertexNormals();put(fp,cg,HM,0,1.7,-4.15)}
 for(const sx of [-1,1]){const sw=put(fp,new THREE.PlaneGeometry(5.2,3.2),HM,sx*5.45,1.75,-1.5);sw.rotation.y=Math.PI/2}
 /* حزام السدو الأمامي والخلفي */
 const sadu=tex(512,64,(x,w,h)=>{const C=[DR,CR,'#7a1f1f',BL,CR];for(let i=0;i<5;i++){x.fillStyle=C[i];x.fillRect(0,i*h/5,w,h/5+1)}x.fillStyle=CR;for(let i=0;i<w;i+=32){x.beginPath();x.moveTo(i,h*.4);x.lineTo(i+16,h*.2);x.lineTo(i+32,h*.4);x.lineTo(i+16,h*.6);x.closePath();x.fill()}},[3,1]);
 put(fp,new THREE.PlaneGeometry(11,.55),M('#ffffff',{map:sadu,side:THREE.DoubleSide,roughness:.9}),0,3.55,3.4);put(fp,new THREE.PlaneGeometry(11,.5),M('#ffffff',{map:sadu,side:THREE.DoubleSide,roughness:.9}),0,.3,-4.12);
 const WP=M('#6a4a2e',{roughness:.9});for(const [x,z,hh] of [[-5.3,3.3,3.5],[0,3.3,3.9],[5.3,3.3,3.5],[-5.3,-4,3.3],[0,-4,3.7],[5.3,-4,3.3],[-2.7,-.4,4.1],[2.7,-.4,4.1]])cyl(fp,.08,.1,hh,WP,x,0,z,8);
 /* حبال الشد والأوتاد */
 {const rp=[];for(const [x,z] of [[-5.3,3.3],[0,3.3],[5.3,3.3]])rp.push(new THREE.Vector3(x,3.5,z),new THREE.Vector3(x*1.08,0,z+2.4));fp.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rp),new THREE.LineBasicMaterial({color:'#8a7a62'})))}
 /* دفايات خارجية */
 for(const sx of [-1,1]){const ht=new THREE.Group();ht.position.set(sx*8.2,0,5.4);g.add(ht);cyl(ht,.5,.6,.25,METAL('#888'),0,0,0,16);cyl(ht,.08,.08,3.2,METAL('#aaa'),0,.25,0,8);put(ht,new THREE.ConeGeometry(.7,.6,16,1,true),METAL('#bbb'),0,3.8,0).rotation.x=Math.PI;
  const fl=put(ht,new THREE.CylinderGeometry(.22,.22,.6,12),E('#ff6a1a',2.4),0,3.2,0);fl.castShadow=false;glow(ht,0,3.3,0,2.2,'#ff8a3c',.45)}
 for(const [x,z] of [[-9.4,-2.4],[9.4,-2.4],[-9.4,7.6],[9.4,7.6]]){cyl(g,.1,.14,4.6,M('#2b2b2b',{metalness:.5,roughness:.4}),x,0,z,8);const ln=new THREE.Group();ln.position.set(x,4.6,z);g.add(ln);
  lathe(ln,[[0,0],[.35,0],[.42,.1],[.38,.8],[.45,.85],[.2,1.15],[.05,1.35],[0,1.35]],M('#2b2b2b',{metalness:.5,roughness:.4}),0,0,0,8);put(ln,new THREE.CylinderGeometry(.3,.3,.66,8),E('#ffcf80',1.3),0,.45,0).castShadow=false;glow(ln,0,.5,0,2.2,'#ffb86a',.2)}
 bulbs(g,[-9.4,4.8,-2.4],[9.4,4.8,-2.4],20,.8,SK);bulbs(g,[-9.4,4.8,7.6],[9.4,4.8,7.6],20,.9,'#ffcf7a');
 fireworks(g,[SK,BR,'#ffc24a',CR],13,3,12)};

/* --- الطاهي: استوديو مسابقة طهي تلفزيونية: فريقان، محطات طبخ، لوحة عدّ تنازلي معلّقة، طاولة الحكام وكأس، خلفية أقواس مضيئة، كاميرات تصوير --- */
BUILD.chef=(g,c)=>{const OL=M(c[2],{roughness:.6}),CR=M(c[4]||'#e2ddd0',{roughness:.7}),ST=METAL('#c9cdd1',.22),BK=M('#1b1b1b',{roughness:.4}),CU=METAL('#b8733f',.28);
 const TEAM=[M(c[3],{roughness:.45}),M(c[1],{roughness:.45})];
 /* أرضية فاتحة بمربعات وممر نحاسي */
 const fl=put(g,new THREE.PlaneGeometry(21,17),M('#ffffff',{map:tex(256,256,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#e2ddd0':'#cfc6b3';x.fillRect(i*32,j*32,32,32)}speck(x,w,h,1500,['#bfb59f','#f2eee5'],.35)},[3,2.4]),roughness:.4}),0,.03,.5);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 const run=put(g,new THREE.PlaneGeometry(2.2,13),M(c[1],{roughness:.8}),0,.05,0);run.rotation.x=-Math.PI/2;run.castShadow=false;
 for(const [w,d,x,z] of [[21.3,.2,0,9],[21.3,.2,0,-8],[.2,17.2,10.6,.5],[.2,17.2,-10.6,.5]])box(g,w,.08,d,CU,x,0,z);
 /* الخلفية: ثلاثة أقواس مضيئة، الوسطى فيها شاشة الشعار */
 const wall=new THREE.Group();wall.position.z=-7.6;g.add(wall);rbox(wall,20,7.6,.6,M(c[0],{roughness:.55}),0,0,0,0,.08);
 const arch=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h-w/2);s.absarc(0,h-w/2,w/2,Math.PI,0,true);s.lineTo(w/2,0);s.closePath();return s};
 for(const [x,w,h] of [[-6.4,4.2,6],[0,8.6,7],[6.4,4.2,6]]){const fr=new THREE.ExtrudeGeometry(arch(w+.6,h+.3),{depth:.2,bevelEnabled:false});put(wall,fr,OL,x,.15,.3);
  const ln=put(wall,new THREE.ShapeGeometry(arch(w,h)),x?E('#f0c890',1.3):M(c[4]||'#e2ddd0',{roughness:.6}),x,.3,.52);ln.castShadow=false}
 const scr=put(wall,new THREE.PlaneGeometry(7.2,4.05),new THREE.MeshBasicMaterial({map:imgPlaneTex('img/id_chef.svg',640,360,c[4]||'#e2ddd0',36,0),toneMapped:false}),0,3.3,.56);scr.castShadow=false;
 /* رفوف المكونات داخل القوسين الجانبيين (Instancing) */
 const prod=['#c8362b','#e8b43a','#5f8f3a','#96440c','#7a2f5a','#f1d36b'];const crates=[],balls=prod.map(()=>[]);
 for(const sx of [-1,1])for(let r=0;r<3;r++){box(wall,3.6,.1,.6,M('#6b4a2e'),sx*6.4,.9+r*1.5,.7);for(let k=0;k<4;k++){const px=sx*6.4-1.32+k*.88,py=1+r*1.5;crates.push([px,py]);const ci=(k+r*2+(sx>0?3:0))%prod.length;for(let q=0;q<4;q++)balls[ci].push([px-.2+(q%2)*.4,py+.42,.6+(q>>1)*.2])}}
 {const o=new THREE.Object3D();const cm=new THREE.InstancedMesh(new THREE.BoxGeometry(.78,.38,.55),M('#a4835a',{roughness:.85}),crates.length);crates.forEach(([x,y],i)=>{o.position.set(x,y+.19,.75);o.updateMatrix();cm.setMatrixAt(i,o.matrix)});wall.add(cm);
  balls.forEach((B,ci)=>{if(!B.length)return;const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.14,8,6),M(prod[ci],{roughness:.5}),B.length);B.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});wall.add(im)})}
 /* قبعة الشيف شعاراً ثابتاً فوق القوس الأوسط */
 const hat=new THREE.Group();hat.position.set(0,8.3,-7.3);hat.scale.setScalar(.7);g.add(hat);
 put(hat,new THREE.CylinderGeometry(1,1,.8,40,1,true),M('#fbfaf6',{roughness:.85,side:THREE.DoubleSide}),0,.4,0);
 const top=new THREE.LatheGeometry([...Array(14)].map((_,i)=>{const a=i/13*Math.PI;return new THREE.Vector2(Math.max(0,1+.45*Math.sin(a)-a*.32),.75*(1-Math.cos(a)))}),40);{const p=top.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k2=1+.07*Math.cos(a*6);p.setX(i,p.getX(i)*k2);p.setZ(i,p.getZ(i)*k2)}top.computeVertexNormals()}
 put(hat,top,M('#ffffff',{roughness:.9}),0,.78,0);
 /* محطات الطبخ: فريقان بالألوان */
 const station=(x,z,k,team)=>{const s=new THREE.Group();s.position.set(x,0,z);g.add(s);
  rbox(s,4.2,1.55,2,CR,0,0,0,0,.06);box(s,4.36,.1,2.16,ST,0,1.55,0);box(s,4.2,.5,.06,TEAM[team],0,.5,1.01);
  for(const bx of [-1.2,-.4])torus(s,.28,.04,BK,bx,1.67,-.3,18);
  const pot=new THREE.Group();pot.position.set(-1.2,1.66,-.3);s.add(pot);lathe(pot,[[0,0],[.42,0],[.45,.05],[.45,.5],[.49,.53],[.43,.53],[.41,.08],[0,.08]],CU,0,0,0,20);
  const pan=new THREE.Group();pan.position.set(-.4,1.66,-.3);s.add(pan);lathe(pan,[[0,0],[.38,0],[.42,.12],[.39,.12],[0,.04]],M('#2a2a2a',{roughness:.35,metalness:.6}),0,0,0,20);box(pan,.8,.04,.08,BK,.6,.1,0);
  const fl2=put(pan,new THREE.ConeGeometry(.22,.4,8),M('#ffb347',{emissive:'#ff6a1a',emissiveIntensity:2.4,transparent:true,opacity:.85}),0,-.02,0);fl2.castShadow=false;fl2.rotation.x=Math.PI;
  box(s,1.1,.06,.7,M('#c9a37a',{roughness:.7}),1,1.65,.2);for(let q=0;q<3;q++)cyl(s,.09,.09,.22,M(prod[(q+k)%prod.length],{roughness:.5}),.2+q*.25,1.65,.55,10);
  const wash=put(g,new THREE.CircleGeometry(2.4,24),new THREE.MeshBasicMaterial({color:team?c[1]:c[3],transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false}),x,.06,z);wash.rotation.x=-Math.PI/2;wash.castShadow=false;
  const st=puff(s,.45);ANIM.push(t=>{const u=(t*.45+k*.17)%1;st.position.set(-1.2+Math.sin(u*5)*.2,2.3+u*2,-.3);st.scale.setScalar(.6+u*1.8);st.material.opacity=.45*(1-u);fl2.scale.y=1+.3*Math.sin(t*11+k)})};
 [[-6,-3.2,0],[0,-3.2,0],[6,-3.2,0],[-6,1.4,1],[0,1.4,1],[6,1.4,1]].forEach(([x,z,tm],k)=>station(x,z,k,tm));
 /* لوحة العدّ التنازلي المعلّقة بأربعة أوجه */
 const ck=document.createElement('canvas');ck.width=256;ck.height=96;const kx=ck.getContext('2d');const ckt=new THREE.CanvasTexture(ck);ckt.colorSpace=THREE.SRGBColorSpace;
 const drawClock=sec=>{kx.fillStyle='#0d0d0d';kx.fillRect(0,0,256,96);kx.fillStyle=sec<10?'#ff3b1f':'#ff8a3d';kx.font='bold 66px monospace';kx.textAlign='center';kx.textBaseline='middle';kx.fillText(String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0'),128,52);ckt.needsUpdate=true};drawClock(59);
 const sb=new THREE.Group();sb.position.set(0,6.4,-.9);g.add(sb);rbox(sb,3.2,1.4,3.2,BK,0,0,0,0,.1);
 for(let i=0;i<4;i++){const f=put(sb,new THREE.PlaneGeometry(2.9,1.1),new THREE.MeshBasicMaterial({map:ckt,toneMapped:false}),0,.7,0);f.rotation.y=i*Math.PI/2;f.translateZ(1.62);f.castShadow=false}
 for(const sx of [-1,1])cyl(sb,.03,.03,2.2,ST,sx*1.2,1.4,0,6);
 let lastS=-1;ANIM.push(t=>{sb.rotation.y=t*.15;const v=59-Math.floor(t*2)%60;if(v!==lastS){lastS=v;drawClock(v)}sb.scale.setScalar(v<10?1+.04*Math.sin(t*12):1)});
 /* هيكل إضاءة خلفي مفتوح (U) */
 const trs=METAL('#8a8f94',.35);for(const x of [-9.6,9.6])box(g,.22,8.6,.22,trs,x,0,-6.8);
 box(g,19.4,.22,.22,trs,0,8.6,-6.8);for(const x of [-9.6,9.6]){box(g,.22,.22,10,trs,x,8.6,-1.8);box(g,.22,8.6,.22,trs,x,0,3.2)}
 const beams=[];[[-9.6,-4],[-9.6,1.5],[9.6,-4],[9.6,1.5]].forEach(([x,z],i)=>{const sp=new THREE.Group();sp.position.set(x,8.3,z);g.add(sp);sp.lookAt(x*.35,0,z);
  cyl(sp,.22,.3,.7,BK,0,-.35,0,12).rotation.x=Math.PI/2;const ln=put(sp,new THREE.CircleGeometry(.24,16),E('#fff4dc',2.6),0,0,.36);ln.castShadow=false;
  beams.push(sp);beamCone(g,x,8.3,z,x*.62,1.7,z,i%2?'#fff1cf':c[3],1.5,.06)});
 ANIM.push(t=>beams.forEach((sp,i)=>{if(i%2)sp.rotation.y+=Math.sin(t*.5+i)*.0015}));
 /* طاولة الحكام */
 const jt=new THREE.Group();jt.position.set(0,0,6.6);g.add(jt);
 rbox(jt,9,.3,3.2,M(c[0],{roughness:.5}),0,0,0,0,.05);box(jt,9.1,.06,3.3,CU,0,.3,0);
 rbox(jt,6.4,1.1,1.3,M(c[1],{roughness:.45}),0,.3,-.4,0,.06);box(jt,6.6,.08,1.5,M('#efe9dc',{roughness:.4}),0,1.4,-.4);
 let cl=null;for(const x of [-2.2,2.2,0]){const ch=new THREE.Group();ch.position.set(x,.3,.6);jt.add(ch);rbox(ch,.9,.12,.9,M('#efe9dc'),0,.75,0,0,.08);rbox(ch,.9,1.3,.12,OL,0,.85,.42,0,.05);cyl(ch,.05,.05,.75,ST,0,0,0,8);
  if(x){lathe(jt,[[0,0],[.28,0],[.3,.04],[0,.04]],M('#ffffff',{roughness:.3}),x,1.48,-.6,20);put(jt,new THREE.SphereGeometry(.24,16,8,0,Math.PI*2,0,Math.PI/2),ST,x,1.52,-.6)}}
 lathe(jt,[[0,0],[.28,0],[.3,.04],[0,.04]],M('#ffffff',{roughness:.3}),-1.1,1.48,-.6,20);const plate=ball(jt,.16,M('#a8452a',{roughness:.5}),-1.1,1.58,-.6,10);
 cl=put(jt,new THREE.SphereGeometry(.26,16,8,0,Math.PI*2,0,Math.PI/2),ST,-1.1,1.52,-.6);ANIM.push(t=>{cl.position.y=1.52+Math.max(0,Math.sin(t*.7))*.55});
 const GDM=METAL('#d4ac55',.18);const tr=new THREE.Group();tr.position.set(1.1,1.48,-.2);tr.scale.setScalar(1.6);jt.add(tr);lathe(tr,[[0,0],[.4,0],[.4,.12],[.18,.2],[.12,.5],[.16,.6],[.5,.75],[.55,1.25],[.5,1.3],[0,.8]],GDM,0,0,0,28);for(const s of [-1,1]){const hh=put(tr,new THREE.TorusGeometry(.22,.05,8,16,Math.PI),GDM,s*.56,1,0);hh.rotation.z=-s*Math.PI/2}
 /* كاميرات تصوير: رافعة وحامل ثلاثي */
 const jib=new THREE.Group();jib.position.set(-8.6,0,6.6);g.add(jib);cyl(jib,.5,.6,.3,BK);cyl(jib,.12,.12,3,ST,0,.3,0,8);
 const arm=new THREE.Group();arm.position.y=3.3;jib.add(arm);box(arm,6,.18,.18,ST,1.5,0,0);box(arm,.6,.6,.6,BK,-1.6,-.3,0);rbox(arm,.7,.5,.9,BK,4.5,-.25,0,0,.08);
 ANIM.push(t=>{arm.rotation.y=.6+.35*Math.sin(t*.3);arm.rotation.z=.12*Math.sin(t*.45)});
 const tp=new THREE.Group();tp.position.set(8.4,0,6.4);tp.rotation.y=-.7;g.add(tp);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const l=put(tp,new THREE.CylinderGeometry(.04,.04,2.1,6),ST,Math.cos(a)*.35,1,Math.sin(a)*.35);l.rotation.z=Math.cos(a)*.18;l.rotation.x=-Math.sin(a)*.18}
 rbox(tp,.6,.55,1.1,BK,0,2,0,0,.08);cyl(tp,.18,.2,.4,BK,0,2.12,-.7,14).rotation.x=Math.PI/2;const tl=put(tp,new THREE.SphereGeometry(.07,8,6),E('#ff3030',3),0,2.65,.3);tl.castShadow=false};
/* --- درفت: حلبة وسيارات واقعية --- */
function makeCar(col,acc){const car=new THREE.Group();
 const body=new THREE.Shape();body.moveTo(-2.25,.32);body.lineTo(2.15,.32);body.quadraticCurveTo(2.35,.35,2.3,.62);body.lineTo(2.05,.78);body.quadraticCurveTo(1.2,.86,.65,.92);body.lineTo(-.15,1.32);body.quadraticCurveTo(-.9,1.38,-1.5,1.08);body.lineTo(-2.05,.98);body.quadraticCurveTo(-2.32,.92,-2.3,.6);body.lineTo(-2.25,.32);
 const bg=new THREE.ExtrudeGeometry(body,{depth:1.78,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:4,curveSegments:10});bg.translate(0,0,-.89);
 const paint=new THREE.MeshPhysicalMaterial({color:col,roughness:.35,metalness:.15,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1});
 put(car,bg,paint);
 const gl=new THREE.Shape();gl.moveTo(.62,.9);gl.lineTo(-.14,1.28);gl.quadraticCurveTo(-.85,1.33,-1.42,1.06);gl.lineTo(-1.2,.95);gl.lineTo(.62,.9);
 const gg=new THREE.ExtrudeGeometry(gl,{depth:1.74,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2});gg.translate(0,0,-.87);put(car,gg,GLASS('#0f1418'));
 box(car,4.1,.06,.36,M(acc,{roughness:.4,metalness:.3}),.05,1.0,0);box(car,4.6,.22,1.9,M('#111',{roughness:.6}),0,.1,0);for(const sz of [-1,1]){const rd=put(car,new THREE.CircleGeometry(.34,20),M('#ffffff',{map:tex(64,64,(x)=>{x.fillStyle='#fff';x.beginPath();x.arc(32,32,30,0,7);x.fill();x.fillStyle=acc;x.font='bold 36px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('7',32,34)})}),-.2,.62,sz*1.02);rd.rotation.y=sz>0?0:Math.PI;rd.castShadow=false}
 for(const sz of [-1,1]){const fl=put(car,new THREE.BoxGeometry(.06,.06,.45),E('#ffffff',3),2.36,.66,sz*.58);fl.castShadow=false;const tl=put(car,new THREE.BoxGeometry(.06,.1,.4),E('#ff2a2a',2),-2.42,.78,sz*.6);tl.castShadow=false}
 box(car,.08,.35,.08,M('#111'),-1.9,1.0,.55);box(car,.08,.35,.08,M('#111'),-1.9,1.0,-.55);rbox(car,.5,.07,2,M(acc,{roughness:.4}),-1.95,1.35,0,0,.03);
 const tire=M('#141414',{roughness:.7}),rim=METAL('#d9dde0',.2);const wheels=[];
 for(const [x,z] of [[1.38,.9],[1.38,-.9],[-1.4,.9],[-1.4,-.9]]){const w=new THREE.Group();w.position.set(x,.36,z);car.add(w);const t=put(w,new THREE.CylinderGeometry(.38,.38,.3,LITE?20:24),tire);t.rotation.x=Math.PI/2;const arc=put(car,new THREE.CylinderGeometry(.46,.46,.06,20),M('#0a0a0a'),x,.36,z*1.06);arc.rotation.x=Math.PI/2;arc.castShadow=false;
  const r=put(w,new THREE.CylinderGeometry(.25,.25,.32,20),rim);r.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const sp=put(w,new THREE.BoxGeometry(.05,.42,.04),rim,0,0,Math.sign(z)*.16);sp.rotation.z=i/5*Math.PI*2}wheels.push(w)}
 blob(car,5,2.4,0,0,.03);car.userData.wheels=wheels;return car}
BUILD.drift=(g,c)=>{const track=new THREE.Group();track.scale.set(1.18,1,1);g.add(track);
 const asp=tex(512,512,(x,w,h)=>{x.fillStyle='#3c3a38';x.fillRect(0,0,w,h);speck(x,w,h,12000,['#2c2a28','#55524f'],.5,1.4);x.strokeStyle='rgba(10,10,10,.55)';for(let i=0;i<14;i++){x.lineWidth=3+Math.random()*4;x.beginPath();x.arc(w/2,h/2,150+Math.random()*80,Math.random()*6,Math.random()*6+2);x.stroke()}});
 const tr=put(track,new THREE.RingGeometry(4.2,8.8,96,1),M('#ffffff',{map:asp,roughness:.9}),0,.12,0);tr.rotation.x=-Math.PI/2;tr.castShadow=false;
 const kerb=stripes([c[1]||'#d33','#ffffff'],48,[1,1]);for(const r of [8.9,4.1]){const k=put(track,new THREE.TorusGeometry(r,.22,6,128),M('#ffffff',{map:kerb,roughness:.6}),0,.16,0);k.rotation.x=Math.PI/2;k.scale.z=.5}
 const inner=put(track,new THREE.CircleGeometry(4.0,64),M('#ffffff',{map:patTex('drift1',.25),roughness:.9}),0,.11,0);inner.rotation.x=-Math.PI/2;inner.castShadow=false;
 const tireM=M('#161616',{roughness:.95});for(let i=0;i<14;i++){const a=i/14*Math.PI*2;for(let k=0;k<3;k++){const t=put(g,new THREE.TorusGeometry(.45,.2,8,16),tireM,Math.cos(a)*10.0*1.18,.2+k*.36,Math.sin(a)*10.0);t.rotation.x=Math.PI/2}}
 const arch=new THREE.Group();arch.position.set(0,0,-9.6);g.add(arch);for(const sx of [-1,1])rbox(arch,.6,5.4,.6,M(c[0]),sx*3,0,0,0,.1);
 rbox(arch,6.8,1.1,.5,M('#ffffff',{map:tex(256,48,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<3;j++){x.fillStyle=(i+j)%2?'#111':'#fff';x.fillRect(i*16,j*16,16,16)}})}),0,5.2,0,0,.08);
 const gs=new THREE.Group();gs.position.set(0,0,-12.2);g.add(gs);for(let i=0;i<4;i++)box(gs,9,.5,1,M(i%2?c[0]:'#eceae4'),0,i*.5,-i*.8+1.2);rbox(gs,9.6,.2,3.6,M(c[0]),0,3.4,0,0,.05);for(const sx of [-1,1])cyl(gs,.08,.08,3.4,METAL(),sx*4.6,0,1.6,8);
 const cars=[makeCar(c[1]||'#9BD6CF',c[0]),makeCar(c[2]||'#BF85BA',c[3]||'#fff')];cars.forEach(k=>{k.scale.setScalar(1.3);g.add(k)});
 const NS=LITE?16:28;const smoke=[...Array(NS)].map((_,j)=>{const p=puff(g,.5,'#ffffff');p.material.color.set(j%2?(c[2]||'#BF85BA'):(c[1]||'#9BD6CF')).lerp(new THREE.Color('#ffffff'),.55);return p});
 ANIM.push((t)=>cars.forEach((k,i)=>{const a=t*.5+i*Math.PI;const x=Math.cos(a)*6.5*1.18,z=Math.sin(a)*6.5;k.position.set(x,.12,z);k.rotation.y=-a-Math.PI/2+.75+.12*Math.sin(t*2+i);
  k.userData.wheels.forEach(w=>w.children[0].rotation.y+=.3);
  smoke.forEach((s,j)=>{if(j%2!==i)return;const u=((t*1.1+j/NS)%1);const b=a-.22-u*.4;s.position.set(Math.cos(b)*6.9*1.18,.5+u*1.8,Math.sin(b)*6.9);s.scale.setScalar(1.2+u*5);s.material.opacity=.6*(1-u)})}));
 /* سيارة الدونات في الوسط */
 const dn=makeCar(c[3]||'#E2E98F',c[0]);dn.scale.setScalar(1.1);g.add(dn);const dsm=[...Array(LITE?6:10)].map(()=>{const p=puff(g,.5,'#ffffff');p.material.color.set(c[3]||'#E2E98F').lerp(new THREE.Color('#fff'),.6);return p});
 ANIM.push(t=>{const a=t*2.2;dn.position.set(Math.cos(a)*1.2,.12,Math.sin(a)*1.2);dn.rotation.y=-a;dn.userData.wheels.forEach(w=>w.children[0].rotation.y+=.4);dsm.forEach((s,j)=>{const u=((t*.9+j/dsm.length)%1);const b=a-1.2-u*1.6;s.position.set(Math.cos(b)*2.6,.4+u*1.4,Math.sin(b)*2.6);s.scale.setScalar(1+u*4);s.material.opacity=.55*(1-u)})})};
/* --- بلايستيشن: صالة رياضات إلكترونية بشاشة LED --- */
BUILD.playstation=(g,c)=>{const DK=M('#ffffff',{map:tex(256,256,(x,w,h)=>{x.fillStyle='#231d48';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.fillStyle=`rgba(${(i*37+j*53)%2?255:0},${(i*37+j*53)%2?255:0},255,${.03+((i*7+j*3)%5)*.012})`;x.fillRect(i*64+2,j*64+2,60,60)}x.fillStyle='rgba(0,0,0,.45)';for(let i=0;i<=4;i++){x.fillRect(i*64-1,0,2,h);x.fillRect(0,i*64-1,w,2)}speck(x,w,h,1500,['#000','#fff'],.05)},[3.5,2]),roughness:.5,metalness:.25});const a=new THREE.Group();a.position.z=-2;g.add(a);
 rbox(a,14,7.5,8.5,DK,0,0,0,0,.15);for(const ex of [-1,1])for(const ez of [-1,1]){const st=box(a,.12,7.2,.12,E(c[0]||'#4b48ff',2.2),ex*6.95,.15,ez*4.2);st.castShadow=false}rbox(a,14.4,.5,8.9,M('#221d44',{roughness:.3,metalness:.5}),0,7.5,0,0,.2);
 const scv=document.createElement('canvas');scv.width=512;scv.height=224;const sx=scv.getContext('2d');const sct=new THREE.CanvasTexture(scv);sct.colorSpace=THREE.SRGBColorSpace;
 const drawS=t=>{const gr=sx.createLinearGradient(0,0,512,224);gr.addColorStop(0,c[4]||c[0]);gr.addColorStop(.5+.3*Math.sin(t*.7),c[0]);gr.addColorStop(1,c[2]||c[0]);sx.fillStyle=gr;sx.fillRect(0,0,512,224);sx.lineWidth=12;const o=Math.sin(t*1.2)*6;
  sx.strokeStyle=c[1];sx.beginPath();sx.moveTo(80,150+o);sx.lineTo(122,72+o);sx.lineTo(164,150+o);sx.closePath();sx.stroke();sx.strokeStyle=c[2];sx.beginPath();sx.arc(220,112-o,40,0,7);sx.stroke();
  sx.strokeStyle=c[3];sx.beginPath();sx.moveTo(292,72+o);sx.lineTo(372,152+o);sx.moveTo(372,72+o);sx.lineTo(292,152+o);sx.stroke();sx.strokeStyle='#fff';sx.strokeRect(408,74-o,76,76);
  sx.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<224;y+=4)sx.fillRect(0,y,512,1);sct.needsUpdate=true};drawS(0);
 const scr=put(a,new THREE.PlaneGeometry(10.6,4.64),new THREE.MeshBasicMaterial({map:sct,toneMapped:false}),0,4.85,4.28);scr.castShadow=false;let lt=0;ANIM.push(t=>{if(t-lt>.12){lt=t;drawS(t)}});
 box(a,4.4,2.2,.15,GLASS('#1b1840'),0,0,4.3);for(const dx of [-1.1,1.1])box(a,.06,2.2,.18,METAL('#b8bcc4',.3),dx,0,4.34);box(a,4.6,.08,.2,METAL('#b8bcc4',.3),0,2.2,4.34);
 rbox(a,6,.22,2,METAL('#2a2a33',.4),0,2.3,5.3,0,.06);{const ls=box(a,6,.05,.05,E(c[0]||'#4b48ff',2),0,2.27,6.28);ls.castShadow=false}for(const dx of [-2.8,2.8])cyl(a,.05,.05,2.3,METAL('#9aa0aa'),dx,0,6.2,8);
 {const P=[],C=[];for(let k=0;k<14;k++){const x=(rnd()-.5)*9,z=4.6+rnd()*4.2;P.push([x,0,z,Math.atan2(-x,2.2-z)+(rnd()-.5)*.6]);C.push(['#1d1d22','#eeeeee','#3b4a6b','#6b2f3a',c[0]||'#4b48ff'][k%5])}crowd(g,P,C,1,0)}for(const s2 of [-1,1])for(let i=0;i<7;i++)box(a,.4,7.2,.15,M('#2c2560',{roughness:.5}),s2*7.08,.1,-3.6+i*1.2,Math.PI/2);rbox(a,12,1.2,7,M('#2a2357',{roughness:.5}),0,8,-.4,0,.2);box(a,11,.12,.12,METAL('#9aa0aa'),0,7.17,4.28);box(a,11,.12,.12,METAL('#9aa0aa'),0,2.47,4.28);
 [[14.2,.14,.14,0,7.4,4.32,1],[14.2,.14,.14,0,.25,4.32,2],[.14,7.2,.14,7.05,.3,4.32,1],[.14,7.2,.14,-7.05,.3,4.32,2]].forEach(([w,h,d,x,y,z,k])=>{const n=box(a,w,h,d,E(c[k],2.4),x,y,z);n.castShadow=false});
 const syms=[];const mk=(geo,col,x)=>{const m=put(g,geo,M(col,{emissive:col,emissiveIntensity:.8,metalness:.4,roughness:.25}),x,12,-2);syms.push(m);return m};
 mk(new THREE.TorusGeometry(1.2,.26,12,3),c[1],-5.4);mk(new THREE.TorusGeometry(1.1,.26,14,40),c[2],-1.8);
 const xg=new THREE.Group();xg.position.set(1.8,12,-2);g.add(xg);for(const r of [.785,-.785]){const b=put(xg,new THREE.CapsuleGeometry(.26,2.2,6,12),M(c[3],{emissive:c[3],emissiveIntensity:.8}));b.rotation.z=r}syms.push(xg);
 const sq=mk(new THREE.TorusGeometry(1.25,.26,12,4),'#ffffff',5.4);sq.rotation.z=Math.PI/4;
 ANIM.push(t=>syms.forEach((s,i)=>{s.position.y=11.4+Math.sin(t*1.5+i)*.5;s.rotation.y=.5*Math.sin(t*.7+i)}));
 for(let i=0;i<4;i++){const ch=new THREE.Group();ch.position.set(-5+i*3.3,0,6.6);g.add(ch);rbox(ch,1,.5,1,M(i%2?c[1]:c[2],{roughness:.5}),0,.5,0,0,.12);rbox(ch,1,1.3,.3,M('#1a1a1a',{roughness:.5}),0,.9,.45,0,.12);cyl(ch,.06,.06,.5,METAL('#333'),0,0,0,8)}};
/* --- مرافد: ملتقى الإعاشة والإمداد: جناح عرض بسقف شدّ، أجنحة عارضين، شاحنات طعام، رافعة شوكية تنقل الطبليات، مستودع، بوفيه، زوار، أنوار وألعاب نارية --- */
BUILD.marafed=(g,c)=>{const MR=c[0],RU=c[1],GR=c[2],RS=c[3],OR=c[4]||c[1],TL=c[5]||c[2];const W=M('#f1ebe0',{roughness:.75});
 const floor=put(g,new THREE.PlaneGeometry(21,16),M('#ffffff',{map:tex(256,256,(x,w,h)=>{x.fillStyle='#e9e2d4';x.fillRect(0,0,w,h);x.strokeStyle='#d6ccb8';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}},[2.5,2]),roughness:.8}),0,.03,.4);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 const aisle=put(g,new THREE.PlaneGeometry(2.4,14),M(MR,{roughness:.8}),0,.05,0);aisle.rotation.x=-Math.PI/2;aisle.castShadow=false;
 /* الجناح الرئيسي: جدار شعار وسقف شدّ موجي */
 const pv=new THREE.Group();pv.position.z=-6.2;g.add(pv);
 rbox(pv,14,6.4,.6,M(MR,{roughness:.6}),0,0,-1.2,0,.08);
 const lg=put(pv,new THREE.PlaneGeometry(7.4,3.2),new THREE.MeshBasicMaterial({map:imgPlaneTex('img/id_marafed.svg',740,320,'#f6f1e7',34,16),toneMapped:false}),0,3.9,-.88);lg.castShadow=false;
 const pat=put(pv,new THREE.PlaneGeometry(14,1.2),M('#ffffff',{map:patTex('mr1',1)}),0,.6,-.88);pat.material.map.repeat.set(6,.5);
 const mem=new THREE.PlaneGeometry(15,6.5,30,12);{const p=mem.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.9*Math.cos(x/15*Math.PI*3)*(1-Math.abs(y)/3.25*.4)+(y/3.25)*.8)}mem.computeVertexNormals()}
 const roof=put(pv,mem,M('#fbf8f2',{roughness:.5,side:THREE.DoubleSide}),0,7.2,1.6);roof.rotation.x=-Math.PI/2;
 for(const x of [-7.2,-2.4,2.4,7.2])cyl(pv,.12,.14,7.4,METAL('#d0d0d0'),x,0,4.6,8);
 for(const x of [-6,-3,3,6]){const bf=new THREE.Group();bf.position.set(x,0,2.2);pv.add(bf);rbox(bf,2.4,.9,1,M('#f7f3ea'),0,0,0,0,.05);box(bf,2.5,.06,1.1,M(GR),0,.9,0);for(let q=0;q<3;q++){lathe(bf,[[0,0],[.3,0],[.32,.05],[0,.05]],METAL('#c9cdd1'),-.75+q*.75,.96,0,16);put(bf,new THREE.SphereGeometry(.28,14,8,0,Math.PI*2,0,Math.PI/2),METAL('#d9dde0',.2),-.75+q*.75,1,0)}}
 /* أجنحة العارضين على الجانبين */
 const booth=(x,z,ry,col)=>{const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=ry;g.add(b);box(b,3.2,.08,2.6,M('#d9d2c4'),0,0,0);box(b,3.2,2.8,.1,M('#f7f3ea'),0,0,-1.25);box(b,.1,2.8,2.6,M('#f7f3ea'),1.55,0,0);
  box(b,3.3,.55,.12,M(col,{roughness:.5}),0,2.8,-1.25);box(b,.12,.55,2.6,M(col),1.6,2.8,0);rbox(b,1.6,1,.6,M(col,{roughness:.5}),.4,0,.6,0,.06);box(b,1.7,.06,.7,M('#f7f3ea'),.4,1,.6);
  for(let q=0;q<3;q++)rbox(b,.5,.4,.4,M([RU,GR,OR][q]),-.9+q*.55,0,-.8,0,.05);glow(b,0,2.6,-.9,2,'#ffe7b8',.3)};
 booth(-8.2,-1.2,Math.PI/2,GR);booth(-8.2,2.4,Math.PI/2,RU);booth(8.2,-1.2,-Math.PI/2,RS);booth(8.2,2.4,-Math.PI/2,TL);
 /* شاحنتا طعام */
 const ftruck=(x,z,ry,col)=>{const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry;g.add(t);rbox(t,4.6,2.6,2.2,M(col,{roughness:.35,metalness:.2}),0,.45,0,0,.25);rbox(t,1.4,1.7,2.1,M(col,{roughness:.35}),2.8,.45,0,0,.25);box(t,.06,.8,1.8,GLASS('#1a1f24'),3.5,1.3,0);
  box(t,2.8,1.1,.06,E('#ffd9a0',.8),-.3,1.5,1.12);const fl=put(t,new THREE.BoxGeometry(2.9,.06,1.2),M('#f7f3ea'),-.3,2.75,1.5);fl.rotation.x=-.35;box(t,2.9,.12,.4,M('#f7f3ea'),-.3,1.35,1.3);
  for(const [wx,wz] of [[1.9,1.05],[1.9,-1.05],[-1.4,1.05],[-1.4,-1.05]]){const w=put(t,new THREE.CylinderGeometry(.42,.42,.3,16),M('#151515'),wx,.42,wz);w.rotation.x=Math.PI/2}
  const sm=puff(t,.4);ANIM.push(u=>{const k=(u*.35)%1;sm.position.set(-1.2,3.2+k*2,0);sm.scale.setScalar(.8+k*2);sm.material.opacity=.35*(1-k)})};
 ftruck(-4.6,6.2,.25,RU);ftruck(4.8,6.4,-.25,GR);
 /* رافعة شوكية تنقل طبلية ذهاباً وإياباً */
 const fk=new THREE.Group();fk.scale.setScalar(1.4);g.add(fk);rbox(fk,1.2,1,2,M('#f2b705',{roughness:.45}),0,.3,0,0,.1);box(fk,1,1.1,.08,METAL('#222'),0,1.3,-.3);box(fk,.08,2.4,.08,METAL('#333'),-.45,.3,-1.05);box(fk,.08,2.4,.08,METAL('#333'),.45,.3,-1.05);
 const fork=new THREE.Group();fork.position.set(0,.3,-1.4);fk.add(fork);box(fork,.15,.06,1,METAL('#333'),-.3,0,0);box(fork,.15,.06,1,METAL('#333'),.3,0,0);box(fork,1.2,.15,1,M('#a4835a'),0,.06,0);for(let q=0;q<4;q++)rbox(fork,.5,.45,.45,M([RU,OR,GR,RS][q],{roughness:.85}),-.27+(q%2)*.54,.21,-.24+(q>>1)*.48,0,.04);
 for(const [wx,wz] of [[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6]]){const w=put(fk,new THREE.CylinderGeometry(.3,.3,.2,12),M('#151515'),wx,.3,wz);w.rotation.z=Math.PI/2}
 ANIM.push(t=>{const u=(Math.sin(t*.45)+1)/2;fk.position.set(-2.6+u*5.2,0,2.6);fk.rotation.y=Math.PI/2+(Math.cos(t*.45)>0?0:Math.PI);fork.position.y=.3+Math.max(0,Math.sin(t*.9))*.8});
 /* زوار */
 const vis=[];for(let i=0;i<(LITE?20:34);i++){const x=(rnd()-.5)*12,z=-1.5+rnd()*7;if(Math.abs(x)<1.4&&z>2&&z<3.2)continue;vis.push([x,0,z,rnd()*6])}crowd(g,vis,[MR,GR,'#f4f1ea',RU,'#2b2b2b',TL],.9,.3);
 /* أعمدة إنارة وسلاسل */
 const posts=[[-9.6,-3.6],[9.6,-3.6],[-9.6,8],[9.6,8]];for(const [x,z] of posts){cyl(g,.1,.14,5.4,M('#2b2b2b',{metalness:.4}),x,0,z,8);glow(g,x,5.4,z,1.6,'#ffe7b8',.5)}
 bulbs(g,[-9.6,5.8,6.5],[9.6,5.8,6.5],22,.9,'#ffcf7a',.14);bulbs(g,[-9.6,5.2,-3.6],[-9.6,5.2,8],12,.6,'#ffcf7a',.14);bulbs(g,[9.6,5.2,-3.6],[9.6,5.2,8],12,.6,'#ffcf7a',.14);
 /* بوابة دخول من سنابل الشعار */
 {const gw=new THREE.Group();gw.position.set(0,0,9.2);g.add(gw);const N3=LITE?20:28;const bars=new THREE.InstancedMesh(new THREE.BoxGeometry(.18,1,.18),M('#ffffff',{roughness:.5}),N3);const o=new THREE.Object3D(),cc=new THREE.Color();
  for(let i=0;i<N3;i++){const side=i<N3/2?-1:1,k=i%(N3/2);const x=side*(1.6+k*.32);const H=2.5+2*Math.abs(Math.sin(k*1.7));o.position.set(x,H/2+.3,0);o.scale.set(1,H,1);o.updateMatrix();bars.setMatrixAt(i,o.matrix);bars.setColorAt(i,cc.set(k%2?MR:RU))}gw.add(bars);
  for(const sx of [-1,1]){box(gw,(N3/2)*.32+.4,.3,.6,M('#f1ebe0'),sx*(1.6+(N3/2)*.16-.16),0,0);box(gw,(N3/2)*.32+.4,.06,.62,E(TL,2),sx*(1.6+(N3/2)*.16-.16),.3,0)}}
 fireworks(g,[GR,OR,RS,TL],15,3,8)};

BUILD.default=(g,c)=>{for(const [x,z] of [[5,5],[-5,5],[5,-5],[-5,-5]])cyl(g,.22,.22,6,M(c[0]),x,0,z,12);
 put(g,new THREE.ConeGeometry(8,3,4,1),M('#ffffff',{map:stripes([c[0],c[1]||'#fff'],12)}),0,7.5,0).rotation.y=Math.PI/4;rbox(g,6,1,3,M(c[1]||c[0]),0,0,0)};
BUILD.tournament=BUILD.tour;BUILD.ps=BUILD.playstation;BUILD.bn=BUILD.bun;
/* ===== حياة إضافية: جماهير، لاعبون، أضواء، ألعاب نارية ===== */
const BEAMG=tex(4,64,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,w,h)});BEAMG.colorSpace=THREE.NoColorSpace;
function pool(g,x,y,z,s,col,op=.25){const m=put(g,new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({map:PUFF,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:0}),x,y,z);m.rotation.x=-Math.PI/2;m.scale.setScalar(s);m.castShadow=false;ANIM.push(()=>{m.material.opacity=op*NIGHT_N});return m}
function crowd(g,pts,cols,h=1,cheer=1){const n=pts.length;if(!n)return;const torso=new THREE.LatheGeometry([[0,0],[.15,0],[.145,.3],[.135,.5],[.16,.66],[.2,.8],[.205,.86],[.15,.92],[.06,.95],[0,.95]].map(([r,y])=>new THREE.Vector2(r*h,y*h)),9);torso.scale(1,1,.72);
 const arms=[-1,1].map(sx=>{const a=new THREE.CylinderGeometry(.045*h,.055*h,.5*h,6);a.translate(sx*.215*h,.6*h,0);a.rotateZ(sx*.06);return a});
 const body=mergeGeometries([torso,...arms].map(g2=>g2.index?g2.toNonIndexed():g2));body.computeVertexNormals();
 const head=mergeGeometries([new THREE.CylinderGeometry(.05*h,.055*h,.1*h,6).translate(0,.97*h,0),new THREE.SphereGeometry(.115*h,10,8).scale(1,1.12,1.02).translate(0,1.09*h,0)].map(g2=>g2.index?g2.toNonIndexed():g2));
 const bm=new THREE.InstancedMesh(body,M('#ffffff',{roughness:.8}),n),hm=new THREE.InstancedMesh(head,M('#c99a72',{roughness:.8}),n);const o=new THREE.Object3D(),cc=new THREE.Color();
 pts.forEach(([x,y,z],i)=>{bm.setColorAt(i,cc.set(cols.length===n?cols[i]:cols[i%cols.length]))});const SK=['#c99a72','#b07f59','#d8ad86','#9c6b48'];pts.forEach((_,i)=>hm.setColorAt(i,cc.set(SK[i%4])));const ph=pts.map(()=>rnd()*6);
 const upd=t=>{pts.forEach(([x,y,z,ry=0],i)=>{const b=cheer*Math.max(0,Math.sin(t*5+ph[i]))*.12*h;o.position.set(x,y+b,z);o.rotation.set(0,ry,0);o.scale.setScalar(1);o.updateMatrix();bm.setMatrixAt(i,o.matrix);hm.setMatrixAt(i,o.matrix)});bm.instanceMatrix.needsUpdate=hm.instanceMatrix.needsUpdate=true};
 upd(0);bm.castShadow=hm.castShadow=false;g.add(bm,hm);let f=0;ANIM.push(t=>{const p=g.parent&&g.parent.parent&&g.parent.parent.isScene?g.parent.position:(g.parent&&g.parent.parent?g.parent.parent.position:g.position);if(Math.abs(p.z-cam.position.z)>60)return;if((f++)%(LITE?3:2))return;upd(t)})}
function beamCone(g,x,y,z,tx,ty,tz,col,r=1.4,op=.08){if(LITE){pool(g,tx,ty+.14,tz,r*1.4,col,.3);return null}const L=Math.hypot(tx-x,ty-y,tz-z);const m=put(g,new THREE.ConeGeometry(r,L,18,1,true),new THREE.MeshBasicMaterial({map:BEAMG,color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),0,0,0);m.castShadow=false;
 m.position.set((x+tx)/2,(y+ty)/2,(z+tz)/2);m.lookAt(tx,ty,tz);m.rotateX(-Math.PI/2);ANIM.push(()=>{m.material.opacity=op*.15+op*NIGHT_N});pool(g,tx,ty+.14,tz,r*1.4,col,.3);return m}
const EXTRA={};
/* البطولة: جمهور في المدرجات، لاعبون، كشافات مضيئة، ألعاب نارية */
EXTRA.tour=(g,c)=>{const st=g.children.find(o=>o.isGroup&&Math.abs(o.scale.z-.78)<.01);const fans=[];const fc=[c[0],c[1]||'#C5DD80','#ffffff',c[5]||'#FBE171',c[2]||c[0]];
 const fcol=[];if(st){for(let i=0;i<6;i++){const r=8.6+i*.6+.28,y=(.8+i*.75)*.72;const n=LITE?34:56;for(let k=0;k<n;k++){if(rnd()<.08)continue;const a=k/n*Math.PI*2+i*.05;fans.push([Math.cos(a)*r,y,Math.sin(a)*r,-a-Math.PI/2]);fcol.push(i===5?(c[5]||'#FBE171'):(Math.floor(a/(Math.PI/3))%2?c[0]:(c[1]||'#C5DD80')))}}crowd(st,fans,fcol,.85,1.4)}
 const players=[];const pm=[M(c[0]),M(c[2]||'#115072')];for(let i=0;i<10;i++){const p=new THREE.Group();g.add(p);const b=put(p,new THREE.CapsuleGeometry(.16,.4,3,6),i<5?M(c[1]||'#C5DD80'):M(c[3]||'#9FDBEA'),0,.45,0);ball(p,.13,M('#c99a72'),0,.88,0,8);players.push({p,ph:rnd()*6,cx:(i<5?-1:1)*(1.5+rnd()*3.5),cz:(rnd()-.5)*5})}
 ANIM.push(t=>players.forEach(({p,ph,cx,cz})=>{p.position.set(cx+Math.sin(t*.7+ph)*1.6,.12,cz+Math.cos(t*.5+ph)*1.2)}));
 for(const [x,z] of [[13.5,3],[-13.5,3],[11.5,-9],[-11.5,-9]]){glow(g,x,13,z,4,'#fff6d6',.5);beamCone(g,x,13,z,x*.2,.12,z*.2,'#fff6d6',1.8,.05)}
 const sbd=new THREE.Group();sbd.position.set(0,0,-11.2);g.add(sbd);for(const sx of [-1,1])cyl(sbd,.12,.14,5,METAL('#888'),sx*3,0,0,8);rbox(sbd,7.6,3.4,.4,M('#111'),0,4.8,0,0,.08);const sbp=put(sbd,new THREE.PlaneGeometry(7,3),new THREE.MeshBasicMaterial({map:imgPlaneTex('img/id_tournament.svg',700,300,'#0e2a14',30,0),toneMapped:false}),0,6.5,.22);sbp.castShadow=false;
 const cc2=put(g,new THREE.TorusGeometry(1.2,.05,6,48),E(c[1]||'#C5DD80',2),0,.16,0);cc2.rotation.x=Math.PI/2;cc2.castShadow=false;
 fireworks(g,[c[1]||'#C5DD80',c[5]||'#FBE171',c[3]||'#9FDBEA'],15,3,14)};
EXTRA.tournament=EXTRA.tour;
/* درفت: أنوار السيارات، لهب العادم، جمهور، أبراج إضاءة، شريط LED */
EXTRA.drift=(g,c)=>{const ring=put(g,new THREE.TorusGeometry(9.15,.07,6,96),M(c[1]||'#9BD6CF',{emissive:c[1]||'#9BD6CF',emissiveIntensity:2,toneMapped:false}),0,.22,0);ring.rotation.x=Math.PI/2;ring.scale.x=1.18;ring.castShadow=false;ANIM.push(t=>{ring.material.emissiveIntensity=1+1.8*NIGHT_N*(.5+.5*Math.sin(t*4))});
 const ring2=put(g,new THREE.TorusGeometry(3.95,.06,6,64),E(c[2]||'#BF85BA',2.4),0,.2,0);ring2.rotation.x=Math.PI/2;ring2.scale.x=1.18;ring2.castShadow=false;
 const cars=g.children.filter(o=>o.isGroup&&o.userData.wheels);cars.forEach(car=>{for(const sz of [-1,1])beamCone(car,2.35,.62,sz*.58,7,.05,sz*1.4,'#fff6d6',.7,.1)
  const fl=[];for(const sz of [-.45,.45]){const f=put(car,new THREE.ConeGeometry(.12,.6,8),M('#ffb347',{emissive:'#ff5a1a',emissiveIntensity:3,transparent:true,opacity:.9,toneMapped:false}),-2.6,.35,sz);f.rotation.z=Math.PI/2;f.castShadow=false;fl.push(f)}
  glow(car,-2.6,.4,0,1.2,'#ff7a2a',.4);ANIM.push(t=>fl.forEach((f,i)=>{const on=Math.sin(t*1.7+i*2)>.6;f.visible=on;f.scale.set(1,1.2+.5*Math.sin(t*30),1)}))});
 const gs=g.children.find(o=>o.isGroup&&Math.abs(o.position.z+12.2)<.01);if(gs){const fans=[];for(let r=0;r<4;r++)for(let k=0;k<(LITE?10:16);k++)fans.push([-4.2+k*(8.4/((LITE?10:16)-1)),r*.5+.5,-r*.8+1.2,Math.PI]);crowd(gs,fans,[c[0],c[1]||'#9BD6CF','#ffffff',c[2]||'#BF85BA',c[3]||'#E2E98F'],.8)}
 for(const [x,z] of [[-12.5,6],[12.5,6],[-12.5,-6],[12.5,-6]]){cyl(g,.15,.22,9,METAL('#bbb'),x,0,z,8);glow(g,x,9,z,3.5,'#e9f6ff',.5);beamCone(g,x,9,z,x*.3,0,z*.3,'#e9f6ff',1.6,.035)}
 fireworks(g,[c[1]||'#9BD6CF',c[2]||'#BF85BA',c[3]||'#E2E98F'],14,3,14)};
/* الطاهي: جمهور الاستوديو، ألعاب نارية ذهبية، وهج الأقواس */
EXTRA.chef=(g,c)=>{const chefs=[],cc3=[];[[-6,-3.2,0],[0,-3.2,0],[6,-3.2,0],[-6,1.4,1],[0,1.4,1],[6,1.4,1]].forEach(([x,z,tm])=>{for(const dx of [-.9,.9]){chefs.push([x+dx,0,z-1.35,0]);cc3.push('#ffffff')}});crowd(g,chefs,cc3,1,.15);
 {const hats=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.13,.32,10),M('#ffffff'),chefs.length);const o=new THREE.Object3D();chefs.forEach(([x,y,z],i)=>{o.position.set(x,1.2,z);o.updateMatrix();hats.setMatrixAt(i,o.matrix)});g.add(hats)}
const fans=[];for(let r=0;r<2;r++)for(let k=0;k<(LITE?8:12);k++)fans.push([-10.2-r*.6,.4+r*.4,-4.6+k*.85,Math.PI/2]);for(let r=0;r<2;r++)for(let k=0;k<(LITE?8:12);k++)fans.push([10.2+r*.6,.4+r*.4,-4.6+k*.85,-Math.PI/2]);
 for(const [x0,rot] of [[-10.2,Math.PI/2],[10.2,-Math.PI/2]])for(let r=0;r<2;r++)box(g,.9,.4+r*.4,10.5,M(c[0],{roughness:.6}),x0+(x0<0?-r*.6:r*.6),0,.1);
 crowd(g,fans,[c[4]||'#e2ddd0',c[3],c[1],'#ffffff',c[2]],.85);
 glow(g,0,4,-7.2,6,'#f0c890',.2);fireworks(g,['#d4ac55','#ffc24a',c[1]],14,3,14)};


/* --- سليم وجميلة: حيّ سكني مكّي (مشربيات خشبية) تتوسطه الشخصيتان الرئيسيتان بالحجم الكبير، وخلفهما بقية الشخصيات كصورة عائلية، ولوحة الشعار --- */
BUILD.salim=(g,c)=>{const PU=c[0],PK=c[1],OR=c[2],RE=c[3],BE=c[4]||'#EDEAD7';const P='guides/salim/img/';
 /* أرضية الساحة: دائرة بيج بإطار وردي */
 const rug=put(g,new THREE.CircleGeometry(7.6,48),M(BE,{roughness:.85}),0,.03,1.2);rug.rotation.x=-Math.PI/2;rug.castShadow=false;
 torus(g,7.6,.12,M(PK,{roughness:.5}),0,.05,1.2,64);
 for(const [r0,r1,col] of [[6.6,6.9,PU],[6,6.2,OR],[5.5,5.65,PK]]){const rg=put(g,new THREE.RingGeometry(r0,r1,64),M(col,{roughness:.6}),0,.045,1.2);rg.rotation.x=-Math.PI/2;rg.castShadow=false}
 /* عمارتان سكنيتان بمشربيات خشبية مثل مواقع الدليل */
 const WH=M('#eadfc8',{roughness:.7}),ST=M('#d9bf91',{roughness:.8}),WD=M('#b8743c',{roughness:.6}),GL=M('#bcd6e4',{roughness:.1,metalness:0,emissive:'#bcd6e4',emissiveIntensity:.15,envMapIntensity:1.2});
 const louv=tex(64,128,(x,w,h)=>{x.fillStyle='#a8652f';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){x.fillStyle='#c98a4e';x.fillRect(0,y,w,4);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,y+4,w,1)}});
 const LV=M('#ffffff',{map:louv,roughness:.6});
 for(const sx of [-1,1]){const b=new THREE.Group();b.position.set(sx*9.2,0,-6.2);b.rotation.y=-sx*.38;g.add(b);
  rbox(b,7,10.5,5,WH,0,0,0,0,.15);box(b,7.1,2.2,5.1,ST,0,0,0);box(b,7.2,.25,5.2,ST,0,10.5,0);
  for(let f=0;f<3;f++)for(const wx of [-2.2,0,2.2]){const y=2.9+f*2.6;
   if(wx===0){box(b,1.3,1.9,.1,LV,wx,y,2.53)}else{box(b,1.2,1.7,.08,GL,wx,y+.1,2.53);box(b,1.4,.12,.3,ST,wx,y-.05,2.6)}}
  box(b,1.8,1.9,.1,M('#7a4a26',{roughness:.6}),0,.05,2.53);box(b,2.4,.2,1,ST,0,2.1,2.9);
  for(let f=1;f<3;f++){box(b,2.6,.12,1.1,ST,-sx*2.2,2.3+f*2.6,3.05);for(let k=0;k<6;k++)cyl(b,.03,.03,.7,METAL('#d8d8d8'),-sx*2.2-1.2+k*.48,2.42+f*2.6,3.55,6)}
  /* أحواض زهور أمام العمارة */
  rbox(b,5.6,.6,1,ST,0,0,3.4,0,.1);for(let k=0;k<12;k++)ball(b,.26,M([PK,'#ffffff','#e85d9a','#f7c5d8'][k%4],{roughness:.8}),-2.5+k*.45,.75+.1*Math.sin(k*2),3.4+.2*Math.cos(k*3),8)}
 /* لوحة الشعار بين العمارتين */
 const sg=new THREE.Group();sg.position.set(0,0,-7.4);g.add(sg);
 for(const sx of [-1,1])cyl(sg,.12,.14,10,METAL('#cfcfcf'),sx*2.6,0,0,10);
 rbox(sg,7,4.4,.4,M(PU,{roughness:.45}),0,9.9,0,0,.45);
 const lg=put(sg,new THREE.PlaneGeometry(6.2,3.83),new THREE.MeshBasicMaterial({map:imgPlaneTex('img/id_salim.webp',1024,632,null,8,0),transparent:true,toneMapped:false}),0,12.1,.22);lg.castShadow=false;
 /* أعلام زينة بين العمارتين */
 const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-.28,0,0,.28,0,0,0,-.55,0],3));tri.computeVertexNormals();
 const flags=[];for(const [a,b,sag] of [[[-6.4,9.6,-4.2],[6.4,9.6,-4.2],1.3],[[-6.8,7.4,-3],[6.8,7.4,-3],1]]){const n=18;
  for(let i=0;i<n;i++){const t=(i+.5)/n;const f=new THREE.Mesh(tri,M([PK,OR,RE,BE,PU][i%5],{side:THREE.DoubleSide,roughness:.7}));f.position.set(a[0]+(b[0]-a[0])*t,a[1]-sag*4*t*(1-t),a[2]);g.add(f);flags.push(f)}
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([...Array(12)].map((_,i)=>{const t=i/11;return new THREE.Vector3(a[0]+(b[0]-a[0])*t,a[1]-sag*4*t*(1-t),a[2])})),new THREE.LineBasicMaterial({color:'#555'})))}
 ANIM.push(t=>flags.forEach((f,i)=>{f.rotation.x=.25*Math.sin(t*2.2+i*.7)}));
 /* الشخصيات: لوحات مقصوصة تلتفت دائماً نحو الكاميرا */
 const ped=(x,z,r,col)=>{cyl(g,r,r*1.06,.45,M(col,{roughness:.4}),x,0,z,32);torus(g,r+.02,.05,M('#ffffff',{roughness:.4}),x,.45,z,40)};
 const tl=new THREE.TextureLoader();const figs=[];
 const fig=(img,x,z,h,col,r=1)=>{ped(x,z,r,col);const t=tl.load('img/sj_'+img+'.webp',tx=>{m.userData.a=tx.image.width/tx.image.height});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LITE?4:8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.12,side:THREE.DoubleSide,toneMapped:false}));m.scale.set(h*.45,h,1);m.position.set(x,.45,z);m.castShadow=false;g.add(m);blob(g,r*2.6,r*1.6,x,z,.5);m.userData.h=h;figs.push(m);return m};
 fig('ch_02_1',-2.6,3.8,7.6,OR,1.5);fig('ch_04_1',2.6,3.8,7.6,PK,1.5);
 const back=[['ch_09_1',-6.2,-2,4.6,RE],['ch_08_1',-4,-3.2,3.8,BE],['ch_13_1',-1.4,-3.6,3.5,PU],['ch_11_1',1.4,-3.6,3.4,PU],['ch_07_1',4,-3.2,3.7,BE],['ch_15_1',6.2,-2,3.3,RE]];
 for(const [im,x,z,h,col] of back)fig(im,x,z,h,col,.78);
 const robot=fig('ch_10_1',-5.2,4.6,2.9,'#1e7a4a',.75);
 const wp=new THREE.Vector3();
 ANIM.push(t=>{figs.forEach((m,i)=>{m.getWorldPosition(wp);m.lookAt(cam.position.x,wp.y,cam.position.z);const h=m.userData.h,a=m.userData.a||.45;m.scale.set(h*a,h*(1+.012*Math.sin(t*1.6+i)),1)});robot.position.y=.55+.22*Math.abs(Math.sin(t*2.4))});
 /* بالونات بألوان الهوية */
 const bl=new THREE.Group();bl.position.set(5.6,0,4.6);g.add(bl);
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2,bb=ball(bl,.42,M([PK,OR,RE,PU,BE][i%5],{roughness:.25}),Math.cos(a)*.6,4.2+(i%3)*.35,Math.sin(a)*.6,14);bb.scale.y=1.15;
  bl.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,1.2,0),new THREE.Vector3(Math.cos(a)*.6,3.8+(i%3)*.35,Math.sin(a)*.6)]),new THREE.LineBasicMaterial({color:'#888'})))}
 cyl(bl,.05,.05,1.2,M('#888'),0,0,0,6);ANIM.push(t=>{bl.rotation.z=.04*Math.sin(t*1.3);bl.rotation.x=.03*Math.sin(t*1.1)});
 /* أعمدة إنارة الشارع */
 for(const [x,z] of [[-7.2,4.8],[7.2,4.8]]){cyl(g,.08,.1,4.6,METAL('#9aa0a4'),x,0,z,10);const h2=box(g,.9,.12,.25,METAL('#9aa0a4'),x+(x<0?.4:-.4),4.5,z);h2.castShadow=false;glow(g,x+(x<0?.8:-.8),4.4,z,1.6,'#fff1c4',.4)}
 const P0=g.parent.position;for(const sx of [-1,1])PALMS.push([P0.x+sx*13.2,P0.z-4,.55,rnd()*6,1.58]);
};
/* ================= الأحياء ================= */
const DISTRICTS=[];
const tile=tex(256,256,(x,w,h)=>{x.fillStyle='#efe7d7';x.fillRect(0,0,w,h);speck(x,w,h,1500,['#e2d7c2','#f8f2e6'],.5);x.strokeStyle='#d6c8ae';x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}});
/* جانب المنصة: تدرّج أغمق للأسفل، حافة علوية فاتحة، وفواصل ألواح */
const sideTex=bg=>{const c0=new THREE.Color(bg),lo=c0.clone().multiplyScalar(.55),hi=c0.clone().lerp(new THREE.Color('#ffffff'),.22);
 return tex(256,128,(x,w,h)=>{const g2=x.createLinearGradient(0,0,0,h);g2.addColorStop(0,'#'+lo.getHexString());g2.addColorStop(.8,'#'+c0.getHexString());g2.addColorStop(.92,'#'+hi.getHexString());g2.addColorStop(1,'#'+hi.getHexString());x.fillStyle=g2;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<w;i+=64)x.fillRect(i,0,2,h*.9);speck(x,w,h,900,['#000000','#ffffff'],.06,1.2)},[1/4,1/1.3])};
const CSH=tex(256,256,(x,w,h)=>{const r=x.createRadialGradient(w/2,h/2,w*.2,w/2,h/2,w*.5);r.addColorStop(0,'rgba(40,28,14,.55)');r.addColorStop(.6,'rgba(40,28,14,.32)');r.addColorStop(1,'rgba(40,28,14,0)');x.fillStyle=r;x.fillRect(0,0,w,h)});
LIST.forEach((x,i)=>{const sx=sOf(i),z=zOf(i);const g=new THREE.Group();g.position.set(sx*DX,0,z);scene.add(g);
 const R=16,cols=x.colors.length?x.colors:[x.bg];
 const hs=new THREE.Shape();for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.PI/6;hs[k?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}hs.closePath();
 const hg=new THREE.ExtrudeGeometry(hs,{depth:1.3,bevelEnabled:true,bevelThickness:.25,bevelSize:.35,bevelSegments:3});hg.rotateX(-Math.PI/2);
 const top=patTex(x.floor||x.pats[0],1/9);
 const side=sideTex(x.bg);
 const base=put(g,hg,[M('#ffffff',{map:top,roughness:.85}),M('#ffffff',{map:side,roughness:.6,metalness:.05})],0,0,0);
 /* ظل تلامس ناعم يثبّت المنصة على الرمل */
 {const cs=put(g,new THREE.PlaneGeometry(R*2.9,R*2.9),new THREE.MeshBasicMaterial({map:CSH,transparent:true,depthWrite:false,opacity:.9}),0,.04,0);cs.rotation.x=-Math.PI/2;cs.castShadow=cs.receiveShadow=false;cs.renderOrder=-1}
 const rim=put(g,new THREE.TorusGeometry(R+.38,.14,6,6),METAL('#d1aa58',.3),0,1.42,0);rim.rotation.x=Math.PI/2;rim.rotation.z=Math.PI/6;
 const ps=new THREE.Shape();for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.PI/6;ps[k?'lineTo':'moveTo'](Math.cos(a)*R*.76,Math.sin(a)*R*.76)}ps.closePath();
 const pg=new THREE.ShapeGeometry(ps);pg.rotateX(-Math.PI/2);const tt=tile.clone();tt.wrapS=tt.wrapT=THREE.RepeatWrapping;tt.repeat.set(1/8,1/8);tt.needsUpdate=true;
 const plaza=put(g,pg,M('#ffffff',{map:tt,...(LITE?{}:{bumpMap:tt,bumpScale:.8}),roughness:.9}),0,1.56,0);plaza.castShadow=false;
 const L=new THREE.Group();L.position.y=1.58;g.add(L);
 /* المبنى يُبنى عند اقتراب الكاميرا (تحميل أسرع مهما زادت الهويات) */
 const build=()=>{const p0=PALMS.length,a0=ANIM.length;
  (BUILD[kindOf(x)]||BUILD.default)(L,cols);
  if(EXTRA[kindOf(x)])EXTRA[kindOf(x)](L,cols);
  if(!['amanah','marafed','playstation','ps','bun','bn','chef','lammah','winter','salim'].includes(kindOf(x)))L.rotation.y=sx>0?-.35:.35;
  if(['chef','lammah','bun','bn','winter','salim'].includes(kindOf(x))){L.rotation.y=Math.atan2(-sx*(DX+4),32)*.75;L.scale.setScalar(.95)}
  L.traverse(o=>o.userData.d=i);if(PALMS.length>p0){const ms=buildPalms(PALMS.slice(p0));DISTRICTS[i].palms=ms;ms.forEach(m=>{m.computeBoundingSphere&&m.computeBoundingSphere();m.frustumCulled=true})}
  const fns=ANIM.splice(a0);if(fns.length)ANIM.push((t,dt)=>{if(g.visible)for(const f of fns)f(t,dt)});FORCE_N=true};
 /* لوحة شعار منخفضة عند زاوية المنصة */
 const sg=new THREE.Group();const wide=['amanah','drift','tour','tournament'].includes(kindOf(x));const fx=-sx*(R*(wide?.72:.55)),fz=R*(wide?.62:.9);sg.position.set(fx,1.55,fz);g.add(sg);
 const tw=MOB?{x:-sx*2,z:z+42}:{x:-sx*4,z:z+32};sg.rotation.y=Math.atan2(tw.x-(sx*DX+fx),tw.z-(z+fz));sg.scale.setScalar(.62);
 rbox(sg,7.6,2.6,.9,M(x.bg,{roughness:.5}),0,0,-.25,0,.2);rbox(sg,7,1.9,.5,M(x.bg,{roughness:.5}),0,2.5,-.1,0,.15);
 const lp=put(sg,new THREE.PlaneGeometry(6.6,4.1),new THREE.MeshBasicMaterial({map:imgPlaneTex(x.logo),toneMapped:false}),0,4.5,.18);lp.rotation.x=-.12;lp.castShadow=false;
 box(sg,7.8,.25,1.1,METAL('#d1aa58',.3),0,2.5,-.25);
 g.traverse(o=>o.userData.d=i);
 DISTRICTS.push({x,g,L,i,sx,z,c:new THREE.Vector3(sx*DX,0,z),hit:base,build,built:false,ready:false});
});
buildPalms();
/* تجهيز مسبق: تجميع الشيدرات ورفع الخامات للحيّ قبل أن يُعرض، حتى لا يتجمّد الرسم أول ما يظهر (مهم للجوال) */
const texOf=root=>{const T=new Set();root.traverse(o=>{const ms=o.material?[].concat(o.material):[];for(const m of ms)for(const k in m){const v=m[k];if(v&&v.isTexture)T.add(v)}});return T};
const ensure=i=>{const d=DISTRICTS[i];if(d&&!d.built){d.built=true;d.build();d.ready=true}};
/* أول الأحياء تُبنى وتُجهَّز قبل أول إطار، والباقي يُبنى في أوقات فراغ الجهاز فقط (لا أثناء التمرير) ويُجهَّز قبل ظهوره.
   بهذا يبقى زمن الفتح ثابتاً مهما زاد عدد الهويات */
const KUP=LITE?3:4;DISTRICTS.slice(0,KUP).forEach(d=>ensure(d.i));
const BQ=DISTRICTS.slice(KUP);let lastSc=0;for(const ev of ['scroll','touchmove','wheel'])addEventListener(ev,()=>{lastSc=performance.now()},{passive:true});
const warmCam=new THREE.PerspectiveCamera(50,1,.5,600);warmCam.layers.set(5);
const later=f=>(window.requestIdleCallback?requestIdleCallback(f,{timeout:250}):setTimeout(f,50));
function pump(){const d=BQ[0];if(!d)return;if(performance.now()-lastSc<400)return setTimeout(pump,200);
 BQ.shift();d.built=true;d.L.visible=false;d.build();
 const parts=[];d.g.traverse(o=>{if(o.material)parts.push(o)});const tx=[...texOf(d.g)];let i=0,j=0;
 const step=()=>{if(performance.now()-lastSc<400)return setTimeout(step,150);const t0=performance.now();
  while(i<parts.length&&performance.now()-t0<8){const a=i,b=Math.min(parts.length,i+4);i=b;try{renderer.compile({traverse:cb=>{for(let q=a;q<b;q++)cb(parts[q])},traverseVisible(){}},cam,scene)}catch(e){}}
  while(i>=parts.length&&j<tx.length&&performance.now()-t0<8){const t=tx[j++];try{if(t.isCanvasTexture||(t.image&&(t.image.complete||t.image.width)))renderer.initTexture(t)}catch(e){}}
  if(i<parts.length||j<tx.length)return later(step);
  /* رسم بكسل واحد لهذا الحي فقط: يرفع أشكاله للذاكرة قبل أن يراه المستخدم */
  try{d.L.visible=true;d.g.traverse(o=>o.layers.enable(5));for(const l of [sun,hemi,fill])l.layers.enable(5);warmCam.position.set(d.c.x,24,d.c.z+40);warmCam.lookAt(d.c.x,4,d.c.z);
   const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;const vs=renderer.getSize(new THREE.Vector2());renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);renderer.setViewport(0,0,1,1);renderer.render(scene,warmCam);renderer.setScissorTest(false);renderer.setScissor(0,0,vs.x,vs.y);renderer.setViewport(0,0,vs.x,vs.y);renderer.shadowMap.autoUpdate=au}catch(e){}
  d.ready=true;AOH.list=null;setTimeout(pump,60)};later(step)}

/* ================= مسار الكاميرا ================= */
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const KEYS=[];const NIGHT=['lammah','winter','bun','bn','playstation','ps','tour','tournament','drift','chef','marafed'];
function buildKeys(){KEYS.length=0;cam.fov=MOB?54:40;cam.updateProjectionMatrix();
KEYS.push({p:V(0,MOB?4.5:4,MOB?125:96),l:V(0,MOB?17:19,0),off:0,kind:'intro'});
KEYS.push({p:V(0,9,-14),l:V(0,8,-80),off:0,kind:'pass'});
DISTRICTS.forEach(d=>{const k=MOB?{p:V(-d.sx*2,22,d.z+44),l:V(d.sx*DX,6,d.z),off:0,offY:.17,kind:'d',d}:{p:V(-d.sx*4,17,d.z+32),l:V(d.sx*DX,5,d.z-3),off:-.16,kind:'d',d};k.night=NIGHT.includes(kindOf(d.x))?1:0;KEYS.push(k)});
{const bb=new THREE.Box3().setFromPoints([V(-20,0,30),V(20,0,30),...DISTRICTS.flatMap(d=>[V(d.c.x-18,0,d.c.z-18),V(d.c.x+18,0,d.c.z+18)])]);const c=bb.getCenter(V()),r=bb.getSize(V()).length()/2;const fv=cam.fov*Math.PI/360;const dir=V(-.45,.78,.5).normalize();
 KEYS.push({p:c.clone().add(dir.multiplyScalar(r/Math.sin(fv)*(MOB?1.12:.64))),l:c.clone().add(V(0,MOB?-r*.12:-r*.16,0)),off:0,kind:'end'})}
}
buildKeys();
m3.style.height=(KEYS.length*80+40)+'vh';
/* إطار تسخين غير مرئي (بكسل واحد): يجمّع الشيدرات ويرفع الخامات والأشكال وظلالها مرة وحدة قبل العرض */
try{const K=KEYS[KEYS.length-1];cam.position.copy(K.p);cam.lookAt(K.l);cam.aspect=Math.max(.3,innerWidth/Math.max(1,innerHeight));cam.updateProjectionMatrix();
 renderer.setSize(Math.max(2,innerWidth),Math.max(2,innerHeight),false);
 Object.assign(sun.shadow.camera,{left:-320,right:320,top:320,bottom:-320});sun.shadow.camera.updateProjectionMatrix();sun.position.set(-80,115,-300);sun.target.position.set(0,0,-270);
 renderer.compile(scene,cam);texOf(scene).forEach(t=>{try{if(t.isCanvasTexture)renderer.initTexture(t)}catch(e){}});
 const fogF=scene.fog.far;scene.fog.far=5000;renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);renderer.setViewport(0,0,1,1);renderer.render(scene,cam);renderer.setScissorTest(false);const vs=renderer.getSize(new THREE.Vector2());renderer.setScissor(0,0,vs.x,vs.y);renderer.setViewport(0,0,vs.x,vs.y);if(composer){composer.setSize(2,2);composer.render()}scene.fog.far=fogF}catch(e){}

/* ================= الواجهة ================= */
const panel=$('#panel'),ovA=$('#ovA'),ovB=$('#ovB'),ovH=$('#ovH'),rail=$('#rail'),tags=$('#tags');
const span=()=>m3.offsetHeight-innerHeight;
const goKey=k=>scrollTo({top:m3.offsetTop+span()*k/(KEYS.length-1),behavior:RM?'auto':'smooth'});
rail.innerHTML=`<button type="button" data-k="0" aria-label="بوابة مكة"><i></i><span>بوابة مكة</span></button>`+DISTRICTS.map(d=>`<button type="button" data-k="${d.i+2}" aria-label="${esc(d.x.name)}"><i style="--c:${d.x.bg}"></i><span>${esc(d.x.name)}</span></button>`).join('')+`<button type="button" data-k="${KEYS.length-1}" aria-label="المدينة كاملة"><i></i><span>المدينة كاملة</span></button>`;
rail.querySelectorAll('button').forEach(b=>b.onclick=()=>goKey(+b.dataset.k));
const railBtns=[...rail.querySelectorAll('button')];
const placeLbl=b=>{const r=b.getBoundingClientRect(),sp=b.querySelector('span');sp.style.left=(r.right+8)+'px';sp.style.top=(r.top+r.height/2)+'px';sp.style.translate='0 -50%'};railBtns.forEach(b=>{b.addEventListener('mouseenter',()=>placeLbl(b));b.addEventListener('focus',()=>placeLbl(b))});
const tagEls=DISTRICTS.map(d=>{const a=document.createElement('a');a.className='tag';a.href=d.x.url;a.setAttribute('aria-label','فتح دليل '+d.x.name);a.innerHTML=`<span class="tl"><img src="${d.x.logo}" alt=""></span><span class="tn">${esc(d.x.name)}</span>`;a.style.setProperty('--c',d.x.bg);tags.appendChild(a);return a});
let shown=-1;
function showPanel(d){if(shown===d.i)return;shown=d.i;const x=d.x;
 $('#pN').textContent=$('#pN2').textContent=(d.i+1)+' من '+DISTRICTS.length;$('#pL').src=x.logo;$('#pL').alt='شعار '+x.name;
 $('#pH').textContent=x.name;$('#pS').textContent=x.sub;$('#pC').innerHTML=x.colors.slice(0,6).map(c=>`<i style="background:${c}"></i>`).join('');
 $('#pA').href=x.url;panel.style.setProperty('--c',x.bg);panel.style.setProperty('--ha',accentOf(x));$('#pT').style.backgroundImage=`url(img/pt_${x.pats[0]}.webp)`}

/* ================= التفاعل ================= */
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();let hover=-1,lastK=null;
const pick=e=>{const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam);
 const hit=ray.intersectObjects(DISTRICTS.filter(d=>d.g.visible).map(d=>d.g),true)[0];return hit?hit.object.userData.d??-1:-1};
let pmQ=null;cv.addEventListener('pointermove',e=>{pmQ=e});
cv.addEventListener('click',e=>{const i=pick(e);if(i>=0)location.href=DISTRICTS[i].x.url});
const DIM=DISTRICTS.map(()=>false);const qi=$('#q');const nz=t=>String(t).toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
const hits=()=>{const q=nz(qi.value);return DISTRICTS.filter(d=>!q||nz(d.x.name+' '+d.x.sub+' '+(d.x.keys||'')).includes(q))};
qi.addEventListener('input',()=>{const h=hits();DISTRICTS.forEach((d,i)=>{DIM[i]=!h.includes(d)})});
qi.addEventListener('keydown',e=>{if(e.key==='Enter'){const h=hits();if(h.length===1&&qi.value.trim()){e.preventDefault();e.stopImmediatePropagation();goKey(h[0].i+2)}}},true);

/* ================= الحلقة ================= */
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(v,a,b)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
let W=0,H=0;function size(){W=pin.clientWidth;H=pin.clientHeight;if(!W||!H)return;const mob=innerWidth<=760;if(mob!==MOB){MOB=mob;buildKeys()}const sz=renderer.getSize(new THREE.Vector2());if(!(MOB&&sz.x===W&&sz.y>0&&Math.abs(sz.y-H)<sz.y*.25))renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(W,H)}if(cam.position.lengthSq())draw()}
if(window.ResizeObserver)new ResizeObserver(()=>size()).observe(pin);
size();addEventListener('resize',size);
let pS=0,last=performance.now(),T=0,FI=0;const P=new THREE.Vector3(),Lk=new THREE.Vector3(),tmp=new THREE.Vector3();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);last=now;
 const r=m3.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 if(!RM)T+=dt;
 const pt=cl(-r.top/span());pS+=(pt-pS)*(1-Math.exp(-dt*9));const p=Math.abs(pt-pS)<.0003?pt:pS;
 const f=p*(KEYS.length-1),k=Math.min(KEYS.length-2,Math.floor(f)),t=f-k,A=KEYS[k],B=KEYS[k+1];
 const m=A.kind==='intro'?sm(t,.03,1):sm(t,.28,1);
 P.lerpVectors(A.p,B.p,m);Lk.lerpVectors(A.l,B.l,m);
 if(A.kind==='d'&&B.kind==='d')P.y+=Math.sin(m*Math.PI)*6;
 if(!RM&&A.kind==='intro'&&t<.3)P.x+=Math.sin(T*.25)*2;
 cam.position.copy(P);cam.lookAt(Lk);
 const off=(A.off+(B.off-A.off)*m),offY=((A.offY||0)+((B.offY||0)-(A.offY||0))*m);if((off&&!MOB)||offY)cam.setViewOffset(W,H,MOB?0:-off*W,-offY*H,W,H);else cam.clearViewOffset();
 const e=B.kind==='end'?m:0;
 const nA=A.night||0,nB=B.night||0;const nt=nA+(nB-nA)*sm(t,.2,.9);applyNight(nt);scene.fog.near=120+e*560;scene.fog.far=520+e*1500;
 const sc=40+e*260;Object.assign(sun.shadow.camera,{left:-sc,right:sc,top:sc,bottom:-sc});sun.shadow.camera.updateProjectionMatrix();
 sun.position.set(Lk.x-80,115,Lk.z-30);sun.target.position.set(Lk.x,0,Lk.z);
 {const ci=Math.max(0,k-2);for(let q=ci+2;q>=ci;q--){const d=DISTRICTS[q];if(d&&!d.built){const ix=BQ.indexOf(d);if(ix>0){BQ.splice(ix,1);BQ.unshift(d)}}}const dn=DISTRICTS[Math.min(DISTRICTS.length-1,Math.max(0,Math.round(f-2)))];if(dn&&Math.abs(f-2-dn.i)<.35&&e<.02){if(!dn.built){const ix=BQ.indexOf(dn);if(ix>=0)BQ.splice(ix,1);ensure(dn.i)}else if(!dn.ready)dn.ready=true}}
 DISTRICTS.forEach(d=>{const dz=d.z-cam.position.z;const v=(e>.02||(dz<60&&dz>-(scene.fog.far+20)));d.g.visible=v;if(d.built)d.L.visible=d.ready;if(d.palms)d.palms.forEach(m=>m.visible=v&&d.ready)});
 ANIM.forEach(a=>a(T,dt));
 if(pmQ){hover=pick(pmQ);pmQ=null;cv.style.cursor=hover>=0?'pointer':''}
 DISTRICTS.forEach(d=>{const s=(DIM[d.i]?.8:1)*(d.i===hover?1.03:1);d.g.scale.lerp(tmp.set(s,s,s),.2)});
 draw();
 /* تراجع تلقائي: لو الجهاز بطيء نطفئ المعالجة اللاحقة بدون أي توقف */
 if(composer&&QS.get('fx')!=='1'&&Math.abs(pt-pS)>.0005){FQ.push(dt);if(FQ.length>=70){const q=FQ.slice(10).sort((a,b)=>a-b),med=q[q.length>>1];FQ.length=0;if(med>.026){if(aoPass&&aoPass.enabled)aoPass.enabled=false;else{try{composer.dispose();aoPass.dispose();bloomPass.dispose()}catch(e){}composer=null;try{sessionStorage.fxOff=1}catch(e){}}}}}
 const ia=k===0?1-sm(t,.12,.3):0;if(scrollY>40)ovH.classList.add('gone');ovA.style.opacity=ia;ovA.style.transform=`translateY(${(1-ia)*-24}px)`;ovH.style.opacity=k===0?1-sm(t,.02,.1):0;
 const near=t<.5?A:B,vis=near.kind==='d'?(t<.5?1-sm(t,.2,.38):sm(t,.86,1)):0;
 if(near.kind==='d')showPanel(near.d);panel.style.opacity=vis;panel.style.transform=`translateY(${(1-vis)*18}px)`;panel.style.pointerEvents=vis>.8?'auto':'none';panel.inert=vis<.5;
 const ki=t<.5?k:k+1;if(ki!==lastK){lastK=ki;railBtns.forEach(b=>{const on=+b.dataset.k===ki;b.classList.toggle('on',on);if(on){b.setAttribute('aria-current','step');placeLbl(b)}else b.removeAttribute('aria-current')})}
 rail.style.opacity=1-e;rail.style.pointerEvents=e>.5?'none':'auto';
 ovB.style.opacity=e;ovB.style.transform=`translateY(${(1-e)*24}px)`;ovB.style.pointerEvents=e>.9?'auto':'none';ovB.inert=e<.9;
 const TP=[];tagEls.forEach((el,i)=>{el.inert=e<.9;if(e<.05){el.style.opacity=0;el.style.pointerEvents='none';return}const d=DISTRICTS[i];tmp.set(d.c.x,15,d.c.z).project(cam);const hw=el.offsetWidth/2+8;TP.push({el,i,x:Math.min(W-hw,Math.max(hw,(tmp.x*.5+.5)*W)),y:Math.max((-tmp.y*.5+.5)*H,MOB?90:110)})});
 TP.sort((a,b)=>b.y-a.y);for(let j=1;j<TP.length;j++)for(let q=0;q<j;q++){const A2=TP[j],B2=TP[q];if(Math.abs(A2.y-B2.y)<36&&Math.abs(A2.x-B2.x)<150)A2.y=B2.y-38}
 TP.forEach(({el,i,x,y})=>{el.style.opacity=sm(e,.4,.8)*(DIM[i]?.25:1);el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;el.style.pointerEvents=e>.9?'auto':'none'});
}
const DAY={fog:new THREE.Color('#ecdcc0'),sun:new THREE.Color('#ffe1b0')},DUSK={fog:new THREE.Color('#b98a86'),sun:new THREE.Color('#ff9f6a')};const dusk=$('#dusk');let lastN=-1;
DUSK.fog.set('#6b5566');const HD=[new THREE.Color('#dfe8f5'),new THREE.Color('#41507f'),new THREE.Color('#a88a64'),new THREE.Color('#2a1d1a')];
function applyNight(n){NIGHT_N=n;if(!FORCE_N&&Math.abs(n-lastN)<.002)return;FORCE_N=false;lastN=n;renderer.toneMappingExposure=1.16-.2*n;hemi.intensity=.5-.22*n;hemi.color.copy(HD[0]).lerp(HD[1],n);hemi.groundColor.copy(HD[2]).lerp(HD[3],n);sun.intensity=3-2.1*n;sun.color.copy(DAY.sun).lerp(DUSK.sun,n);scene.fog.color.copy(DAY.fog).lerp(DUSK.fog,n);MATS.forEach(m=>{if(m.userData.e0===undefined)m.userData.e0=m.envMapIntensity;m.envMapIntensity=m.userData.e0*(1-.55*n)});if(dusk)dusk.style.opacity=n}
m3.classList.add('ready');
requestAnimationFrame(frame);requestAnimationFrame(()=>setTimeout(pump,300));
