import * as THREE from '../vendor/three.module.js';
import {advanceTime,positionAt,tangentAt,clampSpeed} from './motion.js';
const $ = id => document.getElementById(id);
const controls = {motion:$('motion'),speed:$('speed'),scene:$('scene'),color:$('fish-color'),view:$('view')};
const scenes = {ocean:{label:'Open water',bg:0x123744,key:0x9cecff,fill:0x6a9abb},reef:{label:'Coral light',bg:0x553138,key:0xffd5b8,fill:0x9e91ff},deep:{label:'Midnight blue',bg:0x101a39,key:0x88b7fa,fill:0x6865de}};
const palettes = {copper:[0xf69a58,0x266bb3],jade:[0x75f3c5,0x246b83],violet:[0xe5a1ef,0x7257e3]};
const views = {profile:[0,.75,6.3],'three-quarter':[3.6,1.8,5.5],above:[0,6.5,2.5]};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduced.matches, t=0, previous=null, frame=0, renderer, scene, camera, fish, tail, dorsal, lower, key, fill, bodyMaterial, finMaterial, particles;
function updatePlay(){$('play').textContent=playing?'Pause':'Play';$('play').setAttribute('aria-pressed',String(playing));}
function material(color){return new THREE.MeshStandardMaterial({color,roughness:.43,metalness:.26});}
function ellipsoid(color,scale,position){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),color);mesh.scale.set(...scale);mesh.position.set(...position);return mesh;}
function fan(kind){
  const positions=[], indices=[], rows=12, cols=22;
  for(let i=0;i<=rows;i++){
    const u=i/rows;
    for(let j=0;j<=cols;j++){
      const a=j/cols*2-1;
      let x,y,z;
      if(kind==='tail'){const angle=a*1.12;x=-u*(.82+.22*Math.cos(angle));y=u*Math.sin(angle)*1.12;z=.08*u*u*Math.cos(5*a);}
      else {x=-u*.95+a*.36;y=(kind==='dorsal'?1:-1)*Math.sin(Math.PI*u*.8)*(.32+.11*Math.cos(a*2));z=.075*u*Math.cos(a*4);}
      positions.push(x,y,z);
    }
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,finMaterial);return mesh;
}
function makeFish(){
  const group=new THREE.Group();
  bodyMaterial=material(palettes.copper[0]);finMaterial=new THREE.MeshStandardMaterial({color:palettes.copper[1],side:THREE.DoubleSide,roughness:.45,metalness:.18,transparent:true,opacity:.9});
  const body=ellipsoid(bodyMaterial,[.84,.34,.27],[.05,0,0]);group.add(body);
  group.add(ellipsoid(bodyMaterial,[.26,.22,.21],[-.59,0,0]));
  const iris=material(0xefcf83),pupil=material(0x0b121b);
  for(const side of [-1,1]){
    group.add(ellipsoid(iris,[.095,.095,.046],[.58,.11,.205*side]));
    group.add(ellipsoid(pupil,[.055,.06,.028],[.60,.114,.242*side]));
    const fin=ellipsoid(finMaterial,[.36,.075,.13],[.12,-.1,.26*side]);fin.rotation.z=-.32;group.add(fin);
  }
  tail=new THREE.Group();tail.position.x=-.74;tail.add(fan('tail'));group.add(tail);
  dorsal=fan('dorsal');dorsal.position.set(.18,.27,0);group.add(dorsal);
  lower=fan('lower');lower.position.set(.18,-.27,0);group.add(lower);
  // Small raised scales are geometry, not imported artwork.
  const scaleGeo=new THREE.SphereGeometry(.045,8,6);
  const scaled=new THREE.InstancedMesh(scaleGeo,material(0xf9cc9c),60);
  const temp=new THREE.Object3D();let n=0;
  for(const side of [-1,1])for(let i=0;i<10;i++)for(let j=-1;j<=1;j++){
    const x=-.52+i*.105,y=j*.1+(i%2)*.028;
    const z=Math.sqrt(Math.max(0,1-((x-.05)/.84)**2-(y/.34)**2))*.27*side;
    temp.position.set(x,y,z);temp.scale.set(1,.75,.32);temp.updateMatrix();scaled.setMatrixAt(n++,temp.matrix);
  }
  group.add(scaled);return group;
}
function configure(){
  const s=scenes[controls.scene.value]||scenes.ocean,p=palettes[controls.color.value]||palettes.copper;
  $('scene-caption').textContent=s.label;$('motion-caption').textContent=controls.motion.options[controls.motion.selectedIndex].text;
  $('speed-value').value=clampSpeed(controls.speed.value).toFixed(2).replace(/0$/, '')+'×';
  if(!renderer)return;
  scene.background.set(s.bg);scene.fog.color.set(s.bg);key.color.set(s.key);fill.color.set(s.fill);
  bodyMaterial.color.set(p[0]);finMaterial.color.set(p[1]);
  camera.position.set(...(views[controls.view.value]||views.profile));camera.lookAt(0,0,0);
  draw();
}
function draw(){
  if(!renderer || renderer.getContext().isContextLost())return;
  fish.position.set(...positionAt(controls.motion.value,t));
  const v=tangentAt(controls.motion.value,t);
  // Smooth bank without flipping the profile at rest or at a turning point.
  fish.rotation.set(.06*Math.sin(t*2),.53*Math.tanh(v[2]*2)+.28*Math.sin(t),.2*Math.tanh(v[1]*2));
  tail.rotation.y=.55*Math.sin(t*7);tail.rotation.z=.08*Math.sin(t*4);
  dorsal.rotation.x=.19*Math.sin(t*6);lower.rotation.x=-.17*Math.sin(t*6+.6);
  particles.rotation.y=Math.sin(t)*.08;particles.position.y=Math.sin(t)*.1;
  renderer.render(scene,camera);
}
function schedule(){
  if(playing && !document.hidden && renderer && !frame)frame=requestAnimationFrame(tick);
}
function tick(now){
  frame=0;if(!playing||document.hidden||!renderer){previous=null;return;}
  t=advanceTime(t,previous===null?0:(now-previous)/1000,controls.speed.value);previous=now;draw();schedule();
}
function pause(){playing=false;previous=null;if(frame)cancelAnimationFrame(frame);frame=0;updatePlay();}
function fail(message){pause();$('fallback').hidden=false;$('status').textContent=message;$('play').disabled=true;}
function start(){
  const viewport=$('viewport');
  try{
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-label','Procedurally modeled fish swimming in a lit aquatic scene');
    renderer.domElement.setAttribute('role','img');viewport.append(renderer.domElement);
    scene=new THREE.Scene();scene.background=new THREE.Color(scenes.ocean.bg);scene.fog=new THREE.Fog(scenes.ocean.bg,7,15);
    camera=new THREE.PerspectiveCamera(44,1,.1,40);
    scene.add(new THREE.HemisphereLight(0xe3f4ff,0x183b46,2.0));
    key=new THREE.DirectionalLight(0x9cecff,3.1);key.position.set(3,5,4);scene.add(key);
    fill=new THREE.DirectionalLight(0x6a9abb,2.4);fill.position.set(-3,.4,-4);scene.add(fill);
    fish=makeFish();scene.add(fish);
    const specks=[];for(let i=0;i<210;i++)specks.push(Math.sin(i*18.357)*5,Math.cos(i*7.87)*3,Math.sin(i*4.77)*3.2);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(specks,3));
    particles=new THREE.Points(g,new THREE.PointsMaterial({color:0xb7d9dc,size:.026,transparent:true,opacity:.65}));scene.add(particles);
    const resize=()=>{const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight);camera.aspect=w/h;camera.fov=w<h?54:44;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();};
    new ResizeObserver(resize).observe(viewport);
    renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();fail('Rendering stopped — reload to restart');renderer.domElement.hidden=true;});
    configure();resize();$('status').textContent='Ready';updatePlay();schedule();
  }catch{renderer=null;fail('WebGL unavailable');}
}
for(const control of Object.values(controls))control.addEventListener('input',configure);
$('play').addEventListener('click',()=>{if(playing)pause();else if(renderer){playing=true;previous=null;updatePlay();schedule();}});
$('reset').addEventListener('click',()=>{controls.motion.value='glide';controls.speed.value='1';controls.scene.value='ocean';controls.color.value='copper';controls.view.value='profile';t=0;previous=null;configure();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;previous=null;}else schedule();});
reduced.addEventListener('change',e=>{if(e.matches)pause();});
updatePlay();start();
