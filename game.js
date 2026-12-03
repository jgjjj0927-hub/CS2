import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();scene.background=new THREE.Color(0x9aaeb0);scene.fog=new THREE.Fog(0x9aaeb0,28,95);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,180);
camera.position.set(0,1.7,9);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f4f4,0x354047,2.1));
const sun=new THREE.DirectionalLight(0xffe6c6,3.2);sun.position.set(-18,30,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;scene.add(sun);
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const concrete=mat(0x788589),dark=mat(0x26343a),sand=mat(0xb2a58b),metal=mat(0x52636a,.35,.7),accent=mat(0x56d4c0,.3,.25),glass=new THREE.MeshStandardMaterial({color:0x9bd3d0,roughness:.18,metalness:.4});
function block(x,y,z,w,h,d,material,shadow=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);return o}
block(0,-.35,0,100,.7,100,mat(0x4c5c59));
for(let i=-4;i<=4;i++){block(i*8,5,-24,7,10,1,concrete);block(i*8,5,24,7,10,1,concrete)}
for(let z=-16;z<=16;z+=8){block(-34,4,z,1,8,7,dark);block(34,4,z,1,8,7,dark)}
// Industrial training-yard structures
for(const [x,z,w,d,h] of [[-13,-8,8,7,5],[13,-10,9,8,6],[-15,12,7,9,4],[15,12,8,7,5],[0,-19,10,4,3],[0,17,12,4,3]]){
 block(x,h/2-.05,z,w,h,d,sand);
 block(x,h+.04,z,w+.2,.12,d+.2,metal);
 for(let k=-1;k<=1;k++)block(x+k*w*.27,h*.55,z-d/2-.07,.13,h*.65,.12,dark,false);
}
for(let i=0;i<18;i++){const x=(Math.random()-.5)*58,z=(Math.random()-.5)*42;if(Math.abs(x)<8&&Math.abs(z)<10)continue;const crate=block(x,.85,z,1.8,1.7,1.8,i%2?dark:concrete);crate.rotation.y=Math.random()*.4}
for(let i=0;i<12;i++){const pole=block(-27+i*5,2.7,-29,.12,5.4,.12,metal,false);const lamp=new THREE.PointLight(0x83c9c4,1.1,10);lamp.position.set(pole.position.x,5.1,-28.8);scene.add(lamp)}
// Player movement and mouse look
const keys={};let locked=false,playing=false,health=100,score=0,ammo=24,time=120;
const targets=[];const ray=new THREE.Raycaster();const clock=new THREE.Clock();
const dronesMat=mat(0x253d43,.38,.55),droneGlow=new THREE.MeshStandardMaterial({color:0x57e3d1,emissive:0x1b8c7c,emissiveIntensity:2});
function spawnDrone(x,z){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.55,20,16),dronesMat);body.scale.set(1.15,.8,.8);body.castShadow=true;g.add(body);const eye=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),droneGlow);eye.position.set(0,.05,-.48);g.add(eye);for(let s of [-1,1]){const fin=block(0,0,0,.12,.08,.75,metal,false);fin.position.set(s*.65,.12,0);g.add(fin)}g.position.set(x,1.35,z);g.userData={hp:3,phase:Math.random()*6,alive:true};scene.add(g);targets.push(g)}
[[-20,-2],[19,2],[-8,-17],[8,18],[25,-18],[-25,17],[0,-27]].forEach(p=>spawnDrone(...p));
const player={speed:7,vel:new THREE.Vector3()};
function updateHUD(){document.querySelector('#health').textContent=health;document.querySelector('#score').textContent=String(score).padStart(4,'0');document.querySelector('#targets').textContent=targets.filter(t=>t.userData.alive).length;document.querySelector('#ammo').textContent=ammo}
function start(){playing=true;document.querySelector('#menu').style.display='none';document.querySelector('#hud').style.display='block';renderer.domElement.requestPointerLock?.();clock.getDelta()}
document.querySelector('#play').addEventListener('click',start);
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(playing&&!locked)pause()});
document.addEventListener('mousemove',e=>{if(!locked)return;camera.rotation.order='YXZ';camera.rotation.y-=e.movementX*.002;camera.rotation.x-=e.movementY*.002;camera.rotation.x=Math.max(-1.48,Math.min(1.48,camera.rotation.x))});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&playing)pause()});
document.addEventListener('keyup',e=>keys[e.code]=false);
function pause(){playing=false;document.exitPointerLock?.();document.querySelector('#menu').style.display='grid';document.querySelector('#play').textContent='ПРОДОЛЖИТЬ';document.querySelector('.panel p').textContent='Матч приостановлен. Возвращайся на арену.'}
function scanPulse(){
  if(!playing||!locked||ammo<=0)return;
  ammo--;
  ray.setFromCamera(new THREE.Vector2(0,0),camera);
  const meshes=[];
  targets.filter(t=>t.userData.alive).forEach(t=>t.traverse(o=>{if(o.isMesh)meshes.push(o)}));
  const hits=ray.intersectObjects(meshes,false);
  if(hits.length&&hits[0].distance<65){
    let target=hits[0].object;
    while(target.parent&&!targets.includes(target))target=target.parent;
    if(targets.includes(target)){
      target.userData.alive=false;
      scene.remove(target);
      score+=100;
      document.querySelector('#status').textContent='TARGET SCANNED';
      document.querySelector('#hit').style.borderWidth='5px';
      setTimeout(()=>document.querySelector('#hit').style.borderWidth='0',100);
      updateHUD();
    }
  } else {
    document.querySelector('#status').textContent='NO TARGET LOCK';
  }
  updateHUD();
}
document.addEventListener('mousedown',e=>{if(e.button===0)scanPulse()});
function move(dt){const forward=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);forward.y=0;forward.normalize();const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).negate();let v=new THREE.Vector3();if(keys.KeyW)v.add(forward);if(keys.KeyS)v.sub(forward);if(keys.KeyD)v.add(right);if(keys.KeyA)v.sub(right);if(v.lengthSq())v.normalize();const speed=keys.ShiftLeft?11:7;camera.position.addScaledVector(v,speed*dt);camera.position.y=1.7;camera.position.x=THREE.MathUtils.clamp(camera.position.x,-31,31);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-31,31)}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(playing){if(locked)move(dt);time-=dt;if(time<=0){time=0;playing=false;document.exitPointerLock?.();document.querySelector('#status').textContent='ROUND COMPLETE';document.querySelector('#menu').style.display='grid';document.querySelector('.panel p').textContent='Раунд завершён. Итоговый счёт: '+score+'.';document.querySelector('#play').textContent='НОВЫЙ РАУНД'}targets.forEach(t=>{if(!t.userData.alive)return;t.userData.phase+=dt;t.position.y=1.35+Math.sin(t.userData.phase*1.7)*.22;t.rotation.y=Math.sin(t.userData.phase*.7)*.35});document.querySelector('#timer').textContent=`${String(Math.floor(time/60)).padStart(2,'0')}:${String(Math.floor(time%60)).padStart(2,'0')}`}renderer.render(scene,camera)}
animate();updateHUD();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
