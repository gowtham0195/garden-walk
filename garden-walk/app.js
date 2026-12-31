import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';

// -------------------- PERSONALISE THESE VALUES --------------------
const CONFIG = {
  recipient: 'My favourite person',
  from: 'Someone who adores you ♡',
  letter: "If I could collect every little moment that made me smile, I would still run out of pages before I ran out of reasons to choose you. Thank you for being part of my story. Here's to all the beautiful chapters still waiting for us.",
  year: 2026,
  // Add a rigged GLB with animation clips to use realistic characters.
  // Example: { url: 'assets/models/couple.glb', scale: 1.0, position: [0,0,0] }
  characterModel: null
};

const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#07151a');
scene.fog = new THREE.FogExp2('#07151a', 0.01);
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, .1, 120);
camera.position.set(0, 4.8, 13.5);
const fitFov=()=>{camera.fov=innerWidth<innerHeight?68:48;camera.updateProjectionMatrix();};fitFov();
const isPhone=matchMedia('(pointer: coarse)').matches;
const controls = new OrbitControls(camera, renderer.domElement);
controls.minAzimuthAngle = -.7; controls.maxAzimuthAngle = .7;
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 7; controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI * .49; controls.target.set(0, 2.1, -3);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .72, .55, .78));

const hemisphere = new THREE.HemisphereLight(0xb6d7d3, 0x334139, .95); scene.add(hemisphere);
const daylight = new THREE.DirectionalLight(0xb7d6ed, .5); daylight.position.set(-7, 12, 6); daylight.castShadow = true; daylight.shadow.mapSize.set(2048,2048); scene.add(daylight);
const warm = new THREE.PointLight(0xffc984, 3.8, 32); warm.position.set(0,5,-2); scene.add(warm);
const morningSky = new THREE.Color('#a9d8ee'), nightSky = new THREE.Color('#07151a');
const dayUpper = new THREE.Color('#fff0d2'), nightUpper = new THREE.Color('#b6d7d3');
const dayGround = new THREE.Color('#58634d'), nightGround = new THREE.Color('#334139');
const dayKey = new THREE.Color('#ffedcf'), nightKey = new THREE.Color('#b7d6ed');
const dayWarm = new THREE.Color('#ffbd72'), nightWarm = new THREE.Color('#ffc984');
const skyColor = new THREE.Color(), upperColor = new THREE.Color(), groundColor = new THREE.Color(), keyColor = new THREE.Color(), warmColor = new THREE.Color();

const mat = (color, roughness=.8, metalness=0, emissive=null, intensity=0) => new THREE.MeshStandardMaterial({color,roughness,metalness,emissive:emissive||color,emissiveIntensity:intensity});
const groundMat=mat('#183b30',.9,0,'#10291f',.14), pathMat=mat('#8d795a',.9,0,'#3b2b18',.12), barkMat=mat('#49382b',.8,0,'#30231a',.08), leafMat=mat('#235a40',.8,0,'#1c4a34',.24), goldMat=mat('#e6bd79',.35,.25,'#b87932',.65);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),groundMat); ground.rotation.x=-Math.PI/2; ground.position.y=-.08; ground.receiveShadow=true; scene.add(ground);

// Path slabs lead from the entrance into the garden.
for(let i=0;i<19;i++){
  const slab=new THREE.Mesh(new THREE.BoxGeometry(2.15,.13,1.02),pathMat);
  slab.position.set(Math.sin(i*.35)*.18,-.005,4-i*1.12); slab.receiveShadow=true; slab.castShadow=true; scene.add(slab);
}

// Gate: pillars, curved arch, and two hinged leaves.
const gate=new THREE.Group(); gate.position.set(0,0,2.2); scene.add(gate);
for(const x of [-2.55,2.55]){
  const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.15,.22,3.2,12),barkMat); pillar.position.set(x,1.6,0); pillar.castShadow=true; gate.add(pillar);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),goldMat); cap.position.set(x,3.25,0); gate.add(cap);
}
const arch=new THREE.Mesh(new THREE.TorusGeometry(2.55,.13,12,64,Math.PI),goldMat); arch.position.set(0,3.2,0); gate.add(arch);
const gateLeaves=[];
for(const side of [-1,1]){
  const leaf=new THREE.Group(); leaf.position.set(side*2.5,.1,.12); gate.add(leaf); gateLeaves.push(leaf);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(2.48,2.45,.09),mat('#263d35',.55,.2)); panel.position.set(side*-1.22,1.22,0); leaf.add(panel);
  for(let j=0;j<5;j++){const bar=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.5,8),goldMat);bar.position.set(side*-2.35+j*side*.55,1.25,.08);leaf.add(bar);}
}

// Flower beds and stylised trees.
const flowerColors=['#e6a8b5','#f0d18c','#c6a5d9','#fff0d1'];
const flowerGroup=new THREE.Group(); scene.add(flowerGroup);
for(let i=0;i<230;i++){
  const side=Math.random()<.5?-1:1, x=side*(2.1+Math.random()*7), z=3-Math.random()*27;
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.025,.48,5),mat('#315d3d')); stem.position.set(x,.23,z); flowerGroup.add(stem);
  const blossom=new THREE.Mesh(new THREE.SphereGeometry(.105+Math.random()*.05,10,8),mat(flowerColors[i%4],.55,0,flowerColors[i%4],.3)); blossom.position.set(x,.5,z); flowerGroup.add(blossom);
}
for(let i=0;i<34;i++){
  const side=i%2?1:-1, x=side*(4.3+Math.random()*5), z=1-Math.random()*30, h=3+Math.random()*3;
  const tree=new THREE.Group(); tree.position.set(x,0,z); scene.add(tree);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.25,h*.55,8),barkMat); trunk.position.y=h*.27; trunk.castShadow=true; tree.add(trunk);
  for(let k=0;k<4;k++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1+Math.random()*.45,1),leafMat);crown.position.set((Math.random()-.5)*.8,h*.55+k*.35,(Math.random()-.5)*.8);crown.scale.y=1.05;crown.castShadow=true;tree.add(crown);}
}

// Lanterns switch on as the couple passes them and off when walking back.
const pathLamps=[];
for(let i=0;i<11;i++)for(const side of [-1,1]){
  const x=side*2.05,z=2-i*2.45, lamp=new THREE.Group();lamp.position.set(x,0,z);scene.add(lamp);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.035,.06,1.25,10),barkMat);post.position.y=.62;lamp.add(post);
  const housing=new THREE.Mesh(new THREE.BoxGeometry(.34,.14,.34),mat('#5a4730',.35,.3));housing.position.y=1.32;lamp.add(housing);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(.14,16,12),new THREE.MeshStandardMaterial({color:'#4a3c28',emissive:'#ffca80',emissiveIntensity:.04,roughness:.25}));glow.position.y=1.55;lamp.add(glow);
  glow.scale.setScalar(.75);
  let light=null;
  if(!isPhone||i%3===0){light=new THREE.PointLight('#ffca80',0,5);light.position.y=1.55;lamp.add(light);}
  pathLamps.push({glow,light,lit:false,z});
}

// A glowing, flower-lined 2026 welcome at the end of the garden.
function makeYearDisplay(){
  const art=document.createElement('canvas');art.width=1600;art.height=560;
  const ctx=art.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 450px Georgia, serif';
  ctx.lineJoin='round';ctx.lineWidth=24;ctx.shadowColor='#fff5da';ctx.shadowBlur=20;
  ctx.strokeStyle='rgba(255,248,233,.28)';ctx.strokeText(String(CONFIG.year),800,282);
  const texture=new THREE.CanvasTexture(art);texture.colorSpace=THREE.SRGBColorSpace;
  const display=new THREE.Mesh(new THREE.PlaneGeometry(12,4.2),new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  display.position.set(0,8,-27.5);display.scale.setScalar(.75);display.renderOrder=2;display.visible=false;scene.add(display);
  const lightsCanvas=document.createElement('canvas');lightsCanvas.width=art.width;lightsCanvas.height=art.height;
  const lightsCtx=lightsCanvas.getContext('2d');lightsCtx.font=ctx.font;lightsCtx.textAlign='center';lightsCtx.textBaseline='middle';lightsCtx.lineWidth=24;lightsCtx.strokeStyle='#fff';lightsCtx.strokeText(String(CONFIG.year),800,282);
  const pixels=lightsCtx.getImageData(0,0,art.width,art.height).data;
  const bulbMaterial=new THREE.MeshBasicMaterial({color:'#fff4d9',transparent:true,opacity:0});
  display.userData.bulbMaterial=bulbMaterial;
  const bulbGeometry=new THREE.SphereGeometry(.05,8,8);
  for(let y=8;y<art.height-8;y+=14)for(let x=8;x<art.width-8;x+=14){
    const offset=(y*art.width+x)*4;
    if(pixels[offset+3]<150)continue;
    if(Math.random()>.58)continue;
    const bulb=new THREE.Mesh(bulbGeometry,bulbMaterial);
    bulb.position.set((x/art.width-.5)*12,(.5-y/art.height)*4.2,.03);
    display.add(bulb);
  }
  const bed=new THREE.Group();bed.position.set(0,0,-26.4);scene.add(bed);
  const flowerGeometry=new THREE.SphereGeometry(.1,10,8);
  const finaleFlowerMaterials=flowerColors.map(color=>mat(color,.55,0,color,.42));
  for(let i=0;i<230;i++){
    const flower=new THREE.Mesh(flowerGeometry,finaleFlowerMaterials[i%finaleFlowerMaterials.length]);
    flower.position.set((Math.random()-.5)*13,.47+Math.random()*.1,(Math.random()-.5)*3.8);
    flower.scale.setScalar(.75+Math.random()*.6);bed.add(flower);
  }
  return display;
}
const yearDisplay=makeYearDisplay();
let yearRevealed=false;
function revealYearDisplay(){
  if(yearRevealed)return;
  yearRevealed=true;yearDisplay.visible=true;
  if(chapterIndex<3&&walkedSinceChapter)nextBtn.innerHTML='Continue <span>→</span>';
  gsap.to(yearDisplay.material,{opacity:1,duration:1.1,ease:'power2.out'});
  gsap.fromTo(yearDisplay.scale,{x:.72,y:.72,z:.72},{x:1,y:1,z:1,duration:1.7,ease:'back.out(1.4)'});
  gsap.to(yearDisplay.userData.bulbMaterial,{opacity:.8,duration:.9,ease:'power2.out',onComplete:()=>{
    gsap.to(yearDisplay.userData.bulbMaterial,{opacity:1,duration:1.2,repeat:-1,yoyo:true,ease:'sine.inOut'});
  }});
  gsap.to(yearDisplay.position,{y:8.16,duration:1.8,delay:1.1,repeat:-1,yoyo:true,ease:'sine.inOut'});
}

// A reflective lake at the far side of the garden.
const lakeGroup=new THREE.Group();lakeGroup.position.set(0,-.015,-27);scene.add(lakeGroup);
const lake=new THREE.Mesh(new THREE.PlaneGeometry(15,9,40,30),new THREE.MeshStandardMaterial({color:'#173d48',roughness:.16,metalness:.65,transparent:true,opacity:.92}));lake.rotation.x=-Math.PI/2;lake.position.z=-1;lakeGroup.add(lake);
const lakeRim=new THREE.Mesh(new THREE.TorusGeometry(5.3,.12,8,64),mat('#5b765d'));lakeRim.rotation.x=Math.PI/2;lakeRim.position.set(0,.02,-1);lakeGroup.add(lakeRim);
lakeGroup.visible=false;

// A softly graded sky dome keeps the night sky from reading as a flat black backdrop.
const skyMaterial=new THREE.ShaderMaterial({
  uniforms:{nightMix:{value:1}},
  vertexShader:`
    varying vec3 skyDirection;
    void main(){
      vec4 worldPosition=modelMatrix*vec4(position,1.0);
      skyDirection=normalize(worldPosition.xyz-cameraPosition);
      gl_Position=projectionMatrix*viewMatrix*worldPosition;
    }
  `,
  fragmentShader:`
    uniform float nightMix;
    varying vec3 skyDirection;
    void main(){
      float elevation=clamp(skyDirection.y,-0.15,1.0);
      vec3 dayHorizon=vec3(0.78,0.69,0.57);
      vec3 dayZenith=vec3(0.25,0.53,0.78);
      vec3 nightHorizon=vec3(0.055,0.085,0.14);
      vec3 nightZenith=vec3(0.004,0.008,0.022);
      vec3 daySky=mix(dayHorizon,dayZenith,smoothstep(-0.05,0.72,elevation));
      vec3 nightSky=mix(nightHorizon,nightZenith,smoothstep(-0.06,0.78,elevation));
      float horizonGlow=exp(-pow((elevation-0.02)*7.0,2.0));
      nightSky+=vec3(0.012,0.014,0.024)*horizonGlow;
      gl_FragColor=vec4(mix(daySky,nightSky,nightMix),1.0);
      #include <colorspace_fragment>
    }
  `,
  side:THREE.BackSide,depthTest:false,depthWrite:false,fog:false,toneMapped:false
});
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(90,32,24),skyMaterial);skyDome.renderOrder=-100;skyDome.frustumCulled=false;scene.add(skyDome);

function makeMoonTexture(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'),surface=ctx.createRadialGradient(90,78,12,128,128,190);
  surface.addColorStop(0,'#fff9e8');surface.addColorStop(.58,'#dddccf');surface.addColorStop(1,'#a8b1c1');
  ctx.fillStyle=surface;ctx.fillRect(0,0,256,256);
  ctx.save();ctx.globalAlpha=.16;
  for(const [x,y,r] of [[48,72,18],[124,44,12],[176,96,23],[91,145,15],[198,178,11],[138,215,19],[38,202,9]]){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle='#626c7c';ctx.fill();
    ctx.beginPath();ctx.arc(x-r*.16,y-r*.18,r*.72,0,Math.PI*2);ctx.fillStyle='#f6efd9';ctx.fill();
  }
  ctx.restore();return new THREE.CanvasTexture(canvas);
}
function makeMoonGlowTexture(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),glow=ctx.createRadialGradient(64,64,3,64,64,64);
  glow.addColorStop(0,'rgba(224,235,255,.5)');glow.addColorStop(.3,'rgba(174,199,244,.18)');glow.addColorStop(1,'rgba(128,160,220,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(canvas);
}
const moonGroup=new THREE.Group();moonGroup.position.set(18,23,-65);scene.add(moonGroup);
const moonGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:makeMoonGlowTexture(),transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));
moonGlow.scale.set(10,10,1);moonGroup.add(moonGlow);
const moonTexture=makeMoonTexture();moonTexture.colorSpace=THREE.SRGBColorSpace;
const moonDisc=new THREE.Mesh(new THREE.SphereGeometry(1.35,32,24),new THREE.MeshBasicMaterial({map:moonTexture,transparent:true,depthWrite:false,toneMapped:false,fog:false}));
moonDisc.renderOrder=1;moonGroup.add(moonDisc);

// Star field and floating pollen.
const starGeo=new THREE.BufferGeometry(), starPositions=[],starColors=[];
for(let i=0;i<2200;i++){
  const y=Math.random(),angle=Math.random()*Math.PI*2,r=Math.sqrt(1-y*y),brightness=.48+Math.random()*.52;
  starPositions.push(Math.cos(angle)*r*86,y*86,Math.sin(angle)*r*86);
  starColors.push(brightness*.88,brightness*.93,brightness);
}
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
starGeo.setAttribute('color',new THREE.Float32BufferAttribute(starColors,3));
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:'#fff',vertexColors:true,size:.07,transparent:true,opacity:0,depthWrite:false,fog:false}));scene.add(stars);
const pollen=new THREE.Group();scene.add(pollen);
for(let i=0;i<120;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.025,6,6),new THREE.MeshBasicMaterial({color:i%3?'#f4dba5':'#d9c3f2'}));p.position.set((Math.random()-.5)*18,Math.random()*6,2-Math.random()*32);p.userData.phase=Math.random()*6;pollen.add(p);}

const weather={night:1};let isNight=true;
const weatherToggle=document.querySelector('#weatherToggle');
function setWeather(night,duration=1.8){
  isNight=night;gsap.killTweensOf(weather);
  gsap.to(weather,{night:night?1:0,duration,ease:'power2.inOut'});
  const next=night?'daytime':'night';
  weatherToggle.textContent=night?'☀':'☾';
  weatherToggle.setAttribute('aria-label',`Switch to ${next}`);
  weatherToggle.setAttribute('title',`Switch to ${next}`);
  weatherToggle.setAttribute('aria-pressed',String(!night));
}
weatherToggle.addEventListener('click',()=>setWeather(!isNight));
function updateDayNight(){
  const nightProgress=weather.night;
  scene.fog.density=THREE.MathUtils.lerp(.008,.01,nightProgress);
  skyColor.copy(morningSky).lerp(nightSky,nightProgress);
  scene.background.copy(skyColor);scene.fog.color.copy(skyColor);
  skyMaterial.uniforms.nightMix.value=nightProgress;
  upperColor.copy(dayUpper).lerp(nightUpper,nightProgress);
  groundColor.copy(dayGround).lerp(nightGround,nightProgress);
  keyColor.copy(dayKey).lerp(nightKey,nightProgress);
  warmColor.copy(dayWarm).lerp(nightWarm,nightProgress);
  hemisphere.color.copy(upperColor);hemisphere.groundColor.copy(groundColor);
  hemisphere.intensity=THREE.MathUtils.lerp(1.7,.95,nightProgress);
  daylight.color.copy(keyColor);daylight.intensity=THREE.MathUtils.lerp(1.65,.5,nightProgress);
  warm.color.copy(warmColor);warm.intensity=THREE.MathUtils.lerp(.1,3.8,nightProgress);
  stars.material.opacity=.85*nightProgress;
  moonGroup.visible=nightProgress>.01;moonDisc.material.opacity=nightProgress;moonGlow.material.opacity=.8*nightProgress;
  characterFill.intensity=THREE.MathUtils.lerp(.7,2.4,nightProgress);
}

// Stylized boy and girl stand-ins, with distinct outfits and silhouettes.
function makeStandIn(outfit, hair, style){
  const root=new THREE.Group();
  const skin=mat('#d39a79',.8,0,'#d39a79',.22), clothes=mat(outfit,.55,0,outfit,.26), hairMat=mat(hair), shoe=mat('#704a30',.55,0,'#51321f',.08);
  const trouserMat=mat(style==='boy'?'#29415f':'#392f36',.75,0,'#24334b',.12);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.62,8,16),clothes);torso.position.y=1.05;torso.castShadow=true;root.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.255,24,20),skin);head.position.y=1.78;head.castShadow=true;root.add(head);
  const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.265,20,12,0,Math.PI*2,0,Math.PI*.58),hairMat);hairCap.position.set(0,1.85,-.025);root.add(hairCap);
  const eyeWhite=mat('#fff8eb',.3,0,'#fff8eb',.12),iris=mat('#4b2c20',.3,0,'#24130d',.08);
  const pupilMat=new THREE.MeshBasicMaterial({color:'#140d0b'}),highlightMat=new THREE.MeshBasicMaterial({color:'#fffdf7'});
  for(const x of [-.09,.09]){
    const white=new THREE.Mesh(new THREE.SphereGeometry(.066,16,12),eyeWhite);white.position.set(x,1.8,.22);root.add(white);
    const irisBall=new THREE.Mesh(new THREE.SphereGeometry(.045,14,12),iris);irisBall.position.set(x,1.8,.274);root.add(irisBall);
    const pupil=new THREE.Mesh(new THREE.SphereGeometry(.025,12,10),pupilMat);pupil.position.set(x,1.8,.312);root.add(pupil);
    const highlight=new THREE.Mesh(new THREE.SphereGeometry(.012,8,8),highlightMat);highlight.position.set(x-.012,1.82,.334);root.add(highlight);
  }
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.026,12,10),skin);nose.scale.set(.8,1,.65);nose.position.set(0,1.72,.252);root.add(nose);
  const mouth=new THREE.Mesh(new THREE.SphereGeometry(.026,12,8),mat(style==='girl'?'#8f3c45':'#74443a',.6,0,'#5b2925',.08));mouth.scale.set(1.7,.45,.35);mouth.position.set(0,1.65,.249);root.add(mouth);
  const cheekMat=mat('#e98e83',.8,0,'#e98e83',.08);
  for(const x of [-.15,.15]){const cheek=new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),cheekMat);cheek.scale.set(1.3,.7,.25);cheek.position.set(x,1.72,.21);root.add(cheek);}
  if(style==='boy'){
    const shirt=new THREE.Mesh(new THREE.BoxGeometry(.18,.62,.035),mat('#eadfc9',.8));shirt.position.set(0,1.08,.29);root.add(shirt);
    const tie=new THREE.Mesh(new THREE.ConeGeometry(.055,.34,4),mat('#b88558',.7));tie.position.set(0,1.03,.32);root.add(tie);
    for(let i=0;i<3;i++){const button=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),goldMat);button.position.set(.13,1.24-i*.16,.275);root.add(button);}
    const trousers=new THREE.Mesh(new THREE.BoxGeometry(.39,.27,.25),trouserMat);trousers.position.set(0,.68,0);root.add(trousers);
    const hairFringe=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),hairMat);hairFringe.scale.set(1,.32,.55);hairFringe.position.set(0,1.91,.2);root.add(hairFringe);
    for(const [x,y,z] of [[-.16,1.96,.1],[-.08,2.01,.14],[0,2.04,.15],[.08,2.01,.14],[.16,1.96,.1]]){
      const curl=new THREE.Mesh(new THREE.SphereGeometry(.075,12,10),hairMat);curl.scale.set(1,.78,.9);curl.position.set(x,y,z);root.add(curl);
    }
  }else{
    const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.48,.62,.48,24,1),clothes);skirt.position.set(0,.7,0);skirt.castShadow=true;root.add(skirt);
    const belt=new THREE.Mesh(new THREE.CylinderGeometry(.29,.34,.075,20),mat('#ead8ba',.65));belt.position.y=.96;root.add(belt);
    const hem=new THREE.Mesh(new THREE.CylinderGeometry(.62,.67,.06,24),mat('#f3e5d2',.6,0,'#f3e5d2',.12));hem.position.y=.48;root.add(hem);
    const collar=new THREE.Mesh(new THREE.BoxGeometry(.28,.11,.045),mat('#fff4e8',.6,0,'#fff4e8',.12));collar.position.set(0,1.39,.245);root.add(collar);
    const hairBack=new THREE.Mesh(new THREE.SphereGeometry(.29,18,14),hairMat);hairBack.scale.set(1.12,1.45,.62);hairBack.position.set(0,1.59,-.13);root.add(hairBack);
    for(const x of [-.22,.22]){const lock=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.46,6,10),hairMat);lock.position.set(x,1.53,.015);lock.rotation.z=x*.45;root.add(lock);}
    for(let i=0;i<3;i++){const button=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),goldMat);button.position.set(0,1.16-i*.14,.265);root.add(button);}
  }
  const armGeo=new THREE.CapsuleGeometry(.075,.5,6,10),legGeo=new THREE.CapsuleGeometry(.095,.55,6,10);
  const limb=(geo,material,x,y,drop)=>{const pivot=new THREE.Group();pivot.position.set(x,y,0);const m=new THREE.Mesh(geo,material);m.position.y=-drop;m.castShadow=true;pivot.add(m);root.add(pivot);return pivot;};
  const arms=[-1,1].map(x=>{const arm=limb(armGeo,clothes,x*.31,1.42,.29);arm.rotation.z=x*.18;return arm;});
  const legs=[-1,1].map(x=>limb(legGeo,trouserMat,x*.13,.72,.36));
  for(const x of [-.13,.13]){
    const boot=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.18,6,10),shoe);boot.position.set(x,.13,.06);root.add(boot);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),skin);hand.position.set(x*2.35,.96,.01);root.add(hand);
  }
  root.userData={arms,legs,torso,head};return root;
}
const couple=new THREE.Group();scene.add(couple);
const characterFill=new THREE.PointLight('#ffe3b5',2.4,10);characterFill.position.set(0,2.1,2.1);couple.add(characterFill);
const personA=makeStandIn('#315f9b','#2a1b19','boy'),personB=makeStandIn('#b72e4c','#30201b','girl');personA.position.x=-.38;personB.position.x=.38;personB.scale.setScalar(.96);couple.add(personA,personB);couple.position.set(0,0,1.1);couple.scale.setScalar(1.12);
const petalShower=new THREE.Group();petalShower.visible=false;scene.add(petalShower);
const petalShape=new THREE.Shape();petalShape.moveTo(0,0);petalShape.bezierCurveTo(-.16,.1,-.14,.32,0,.4);petalShape.bezierCurveTo(.14,.32,.16,.1,0,0);
const petalGeometry=new THREE.ShapeGeometry(petalShape,8);
const petalColors=['#f6a8c7','#ffe1e8','#ffd0a1','#f5e6ae','#d8b8ec'];
const petalMaterials=petalColors.map(color=>new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));
const petals=[];
function resetPetal(petal,initial=false){
  petal.position.set((Math.random()-.5)*18,initial?Math.random()*10+1:Math.random()*3+8,5-Math.random()*35);
  petal.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);
  petal.userData={speed:.65+Math.random()*.8,drift:(Math.random()-.5)*.8,phase:Math.random()*Math.PI*2,spin:(Math.random()-.5)*2};
}
for(let i=0;i<180;i++){
  const petal=new THREE.Mesh(petalGeometry,petalMaterials[i%petalMaterials.length]);petal.scale.setScalar(.45+Math.random()*.6);
  petal.userData={};resetPetal(petal,true);petals.push(petal);petalShower.add(petal);
}
let petalShowerActive=false;
function updatePetalShower(dt,t){
  if(!petalShowerActive)return;
  for(const petal of petals){
    const state=petal.userData;
    petal.position.y-=state.speed*dt;
    petal.position.x+=(Math.sin(t*1.8+state.phase)*.4+state.drift)*dt;
    petal.position.z+=Math.cos(t*1.2+state.phase)*.14*dt;
    petal.rotation.x+=dt*.8;petal.rotation.y+=dt*state.spin;petal.rotation.z+=dt*.55;
    if(petal.position.y<-.3)resetPetal(petal);
  }
}
let loadedMixer=null, loadedActions={};
if(CONFIG.characterModel?.url){new GLTFLoader().load(CONFIG.characterModel.url,gltf=>{couple.clear();couple.add(characterFill);const model=gltf.scene;model.scale.setScalar(CONFIG.characterModel.scale||1);model.position.fromArray(CONFIG.characterModel.position||[0,0,0]);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});couple.add(model);if(gltf.animations.length){loadedMixer=new THREE.AnimationMixer(model);gltf.animations.forEach(clip=>loadedActions[clip.name.toLowerCase()]=loadedMixer.clipAction(clip));playClip('idle');}},undefined,e=>console.warn('Could not load character GLB:',e));}
function playClip(name){if(!loadedMixer)return;const found=Object.keys(loadedActions).find(k=>k.includes(name));if(found){Object.values(loadedActions).forEach(a=>a.fadeOut(.25));loadedActions[found].reset().fadeIn(.25).play();}}

// Month-by-month memory frames. The uploaded photos are bundled in assets/photos.
const memoryFrames=new THREE.Group();scene.add(memoryFrames);const photoTextureLoader=new THREE.TextureLoader();
function addMonthLabel(frame, month){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,512,96);ctx.fillStyle='#f4dfb5';ctx.font='600 48px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(month.toUpperCase(),256,48);
  const labelTexture=new THREE.CanvasTexture(canvas);labelTexture.colorSpace=THREE.SRGBColorSpace;
  const label=new THREE.Mesh(new THREE.PlaneGeometry(1.12,.21),new THREE.MeshBasicMaterial({map:labelTexture,transparent:true,depthWrite:false}));label.position.set(0,-.76,.065);frame.add(label);
}
function addPhotoFrame(url,index,month){
  const frame=new THREE.Group();const z=-3-index*1.8,side=index%2?1:-1;
  const x=index===11?side*2.75:side*(2.75+Math.floor(index/2)*.15);
  frame.position.set(x,2.0,z);frame.rotation.y=side*-.18;
  const backing=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.78,.1),goldMat);frame.add(backing);
  const imageMaterial=new THREE.MeshBasicMaterial();
  const image=new THREE.Mesh(new THREE.PlaneGeometry(1.22,1.42),imageMaterial);image.position.z=.06;frame.add(image);
  const texture=photoTextureLoader.load(url,loadedTexture=>fitPhotoTexture(loadedTexture,image));texture.colorSpace=THREE.SRGBColorSpace;imageMaterial.map=texture;imageMaterial.needsUpdate=true;
  addMonthLabel(frame,month);
  frame.userData={url,month};memoryFrames.add(frame);
  gsap.from(frame.scale,{x:0,y:0,z:0,duration:.8,delay:index*.08,ease:'back.out(1.5)'});
}
function fitPhotoTexture(texture,image){
  const source=texture.image;if(!source?.width||!source?.height)return;
  const boxAspect=1.22/1.42,photoAspect=source.width/source.height;
  if(photoAspect>boxAspect){const visible=boxAspect/photoAspect;texture.repeat.set(visible,1);texture.offset.set((1-visible)/2,0);}
  else{const visible=photoAspect/boxAspect;texture.repeat.set(1,visible);texture.offset.set(0,(1-visible)/2);}
  texture.needsUpdate=true;
}

// Fireworks particles.
const fireworks=new THREE.Group();scene.add(fireworks);
const fireworkGeometry=new THREE.SphereGeometry(.045,8,6);
const fireworkColors=['#ffdc76','#ff72c6','#70e7ff','#c29bff','#ff8069'];
function launchFirework(){
  const origin=new THREE.Vector3((Math.random()-.5)*9,5+Math.random()*4,couple.position.z-10-Math.random()*10);
  const color=new THREE.Color(fireworkColors[Math.floor(Math.random()*fireworkColors.length)]);
  for(let i=0;i<120;i++){
    const sparkle=i%5===0;
    const dot=new THREE.Mesh(fireworkGeometry,new THREE.MeshBasicMaterial({
      color:sparkle?'#fff5cf':color,transparent:true,opacity:1,
      blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false
    }));
    dot.position.copy(origin);
    dot.scale.setScalar((sparkle?.65:1)*(0.75+Math.random()*.75));
    const dir=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(2.5+Math.random()*4);
    dot.userData={velocity:dir,life:1,phase:Math.random()*Math.PI*2,twinkleSpeed:8+Math.random()*12};
    fireworks.add(dot);
  }
}

let mode='intro', activityTimer=null, last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;const t=now*.001;
  controls.update();if(loadedMixer)loadedMixer.update(dt);
  pollen.children.forEach(p=>{p.position.y+=Math.sin(t*1.5+p.userData.phase)*.0015;p.position.x+=Math.sin(t*.35+p.userData.phase)*.001;});
  updateWalk(dt,t);updateDayNight();updatePetalShower(dt,t);
  fireworks.children.forEach(d=>{d.userData.life-=dt*.5;d.position.addScaledVector(d.userData.velocity,dt);d.userData.velocity.y-=dt*1.2;d.material.opacity=Math.max(0,d.userData.life)*(.62+.38*(.5+.5*Math.sin(t*d.userData.twinkleSpeed+d.userData.phase)));if(d.userData.life<=0){fireworks.remove(d);d.material.dispose();}});
  lake.material.opacity=.86+Math.sin(t*1.5)*.05;
  composer.render();
}requestAnimationFrame(animate);

// -------------------- STORY + UI --------------------
const intro=document.querySelector('#introPanel'),chapter=document.querySelector('#chapterPanel'),letterPanel=document.querySelector('#letterPanel'),bottom=document.querySelector('#bottomControls');
const chapterKicker=document.querySelector('#chapterKicker'),chapterTitle=document.querySelector('#chapterTitle'),chapterCopy=document.querySelector('#chapterCopy'),nextBtn=document.querySelector('#nextBtn');
const chapters=[
  {kicker:'CHAPTER 01 · THE BEGINNING',title:'A place made<br><em>for the two of us.</em>',copy:'The night is just beginning. Let’s wander somewhere beautiful.'},
  {kicker:'CHAPTER 02 · LITTLE MOMENTS',title:'Every picture<br><em>holds a universe.</em>',copy:'A path of memories, one small moment at a time. Add your own photographs using the picture icon above.'},
  {kicker:'CHAPTER 03 · STAY A LITTLE',title:'No rush. Just<br><em>you and me.</em>',copy:'Choose a little moment together below — a hug, a dance, a sky full of light, or a quiet lakeside pause.'},
  {kicker:'CHAPTER 04 · A NEW CHAPTER',title:`Our <em>${CONFIG.year}.</em>`,copy:''}
];let chapterIndex=0,gateViewEntered=false,walkedSinceChapter=false,enteringGate=false,walkCameraOffsetZ=-4.1;
function showChapter(i){
  chapterIndex=i;walkedSinceChapter=false;chapter.classList.remove('compact');chapter.classList.toggle('final',i===3);
  const c=chapters[i];chapterKicker.textContent=c.kicker;chapterTitle.innerHTML=c.title;chapterCopy.textContent=c.copy;
  nextBtn.innerHTML=i===3?'Open the letter <span>→</span>':yearRevealed?'Continue <span>→</span>':'Walk a little further <span>→</span>';
  nextBtn.disabled=i>0&&i<3;
  chapter.classList.remove('hidden');intro.classList.add('hidden');letterPanel.classList.add('hidden');bottom.classList.toggle('visible',i>=0);
}
function enterGarden(){
  mode='walk';
  petalShowerActive=true;petalShower.visible=true;
  gateLeaves.forEach((leaf,i)=>gsap.to(leaf.rotation,{
    y:i===0?-.95:.95,duration:2,ease:'power2.inOut',delay:.25
  }));
  showChapter(0);
}
function moveInsideGate(){
  const targetZ=-6;
  enteringGate=true;canWalk=false;heading=0;couple.rotation.y=0;nextBtn.disabled=true;chapter.classList.add('compact');
  nextBtn.innerHTML='Walk with the joystick <span>→</span>';
  gsap.to(camera.position,{x:0,y:3.2,z:6.5,duration:2.3,ease:'power2.inOut'});
  gsap.to(controls.target,{x:0,y:1.8,z:targetZ,duration:2.3,ease:'power2.inOut',onComplete:()=>{
    walkCameraOffsetZ=targetZ-couple.position.z;enteringGate=false;canWalk=true;
  }});
}
document.querySelector('#enterBtn').addEventListener('click',enterGarden);
nextBtn.addEventListener('click',()=>{
  if(chapterIndex===0&&!gateViewEntered){gateViewEntered=true;moveInsideGate();return;}
  if(chapterIndex<3){
    if(!walkedSinceChapter)return;
    const next=chapterIndex+1;if(next===1)memoryFrames.visible=true;if(next===3)nightfall();showChapter(next);
  }else openLetter();
});
function nightfall(){
  mode='nightfall';canWalk=false;revealYearDisplay();heading=0;couple.rotation.y=0;
  setWeather(true,3);
  gsap.to(couple.position,{x:0,z:-20,duration:4,ease:'power2.inOut'});
  controls.reset();controls.target.set(0,4.5,-27.5);camera.position.set(0,6.3,-10);controls.update();
}
function openLetter(){letterPanel.classList.remove('hidden');chapter.classList.add('hidden');bottom.classList.remove('visible');document.querySelector('#letterHeading').textContent=CONFIG.recipient+',';document.querySelector('#letterBody').textContent=CONFIG.letter;document.querySelector('#fromName').textContent=CONFIG.from;document.querySelector('#letterDate').textContent=`A little note for ${CONFIG.year}`;gsap.fromTo('.letter-paper',{rotationX:12,y:25,opacity:0},{rotationX:0,y:0,opacity:1,duration:1,ease:'power3.out'});}
document.querySelector('#closeLetter').addEventListener('click',()=>{letterPanel.classList.add('hidden');showChapter(3);});

const toast=document.querySelector('#toast');let toastTimer;function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2400);}
function setActivity(name){clearTimeout(activityTimer);mode=name;document.querySelectorAll('[data-action]').forEach(b=>b.classList.toggle('active',b.dataset.action===name));lakeGroup.visible=name==='lake';if(name==='hug'){playClip('hug');notify('A warm, lingering hug ♡');}else if(name==='dance'){playClip('dance');notify('A little dance under the stars ✧');}else if(name==='fireworks'){notify('Make a wish! ✺');for(let i=0;i<9;i++)setTimeout(launchFirework,i*350);}else if(name==='lake'){playClip('idle');notify('Let’s stay here for a while ≈');}activityTimer=setTimeout(()=>{mode='walk';document.querySelectorAll('[data-action]').forEach(b=>b.classList.remove('active'));lakeGroup.visible=false;playClip('walk');},7000);}
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>setActivity(b.dataset.action)));

// Preload all 12 uploaded memories in calendar order.
const drawer=document.querySelector('#photoDrawer'),photoInput=document.querySelector('#photoInput'),photoGrid=document.querySelector('#photoGrid'),photoCount=document.querySelector('#photoCount');
const monthPhotos=[
  ['January','assets/photos/01-january.jpg'],['February','assets/photos/02-february.jpg'],
  ['March','assets/photos/03-march.jpg'],['April','assets/photos/04-april.jpg'],
  ['May','assets/photos/05-may.jpg'],['June','assets/photos/06-june.jpg'],
  ['July','assets/photos/07-july.jpg'],['August','assets/photos/08-august.jpg'],
  ['September','assets/photos/09-september.jpg'],['October','assets/photos/10-october.jpg'],
  ['November','assets/photos/11-november.jpg'],['December','assets/photos/12-december.jpg']
];
let photoURLs=monthPhotos.map(([,url])=>url);
monthPhotos.forEach(([month,url],index)=>{
  addPhotoFrame(url,index,month);
  const item=document.createElement('div');item.className='month-thumb';
  const img=document.createElement('img');img.src=url;img.className='photo-thumb';img.alt=`${month} memory`;
  const caption=document.createElement('span');caption.textContent=month;item.append(img,caption);photoGrid.append(item);
});
photoCount.textContent='12 / 12 memories loaded';
function openDrawer(){drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');}function closeDrawer(){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');}
document.querySelector('#photoToggle').addEventListener('click',openDrawer);document.querySelector('#closeDrawer').addEventListener('click',closeDrawer);
photoInput.addEventListener('change',e=>{const files=[...e.target.files].filter(f=>f.type.startsWith('image/'));const room=12-photoURLs.length;files.slice(0,room).forEach(file=>{const url=URL.createObjectURL(file);photoURLs.push(url);addPhotoFrame(url,photoURLs.length-1,`Memory ${photoURLs.length}`);const item=document.createElement('div');item.className='month-thumb';const img=document.createElement('img');img.src=url;img.className='photo-thumb';img.alt='Additional memory';const caption=document.createElement('span');caption.textContent=`Memory ${photoURLs.length}`;item.append(img,caption);photoGrid.append(item);});photoCount.textContent=`${photoURLs.length} / 12 selected`;if(files.length>room)notify('You can add up to 12 photos.');if(photoURLs.length)memoryFrames.visible=true;e.target.value='';});
document.querySelector('#clearPhotos').addEventListener('click',()=>{notify('The bundled month memories are part of this version. Replace files in assets/photos to change them.');});

// Audio is opt-in because browsers block autoplay.
const audio=document.querySelector('#ambience');let soundOn=false;document.querySelector('#soundToggle').addEventListener('click',async()=>{try{if(!soundOn){await audio.play();soundOn=true;document.querySelector('#soundToggle').textContent='♫';notify('Rathinamo is playing');}else{audio.pause();soundOn=false;document.querySelector('#soundToggle').textContent='♪';notify('Sound paused');}}catch(error){console.error('Could not play the Rathinamo track:',error);notify('Could not play the song. Check browser audio settings.');}});

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;fitFov();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);});
playClip('idle');

// -------------------- WALKING (joystick + WASD / arrow keys) --------------------
let canWalk=false,heading=Math.PI,walkPhase=0,nearFrame=null,wasMoving=false;
const stick=document.querySelector('#joystick'),knob=document.querySelector('#knob'),viewBtn=document.querySelector('#viewBtn');
const lightbox=document.querySelector('#lightbox'),lightboxImg=document.querySelector('#lightboxImg'),lightboxCap=document.querySelector('#lightboxCap');
const joy={x:0,y:0,id:null},keys=new Set();

function setPathLamp(lamp,lit){
  if(lamp.lit===lit)return;
  lamp.lit=lit;
  gsap.killTweensOf(lamp.glow.material);gsap.killTweensOf(lamp.glow.scale);
  gsap.to(lamp.glow.material,{emissiveIntensity:lit?2.2:.04,duration:.4,ease:'power2.out'});
  gsap.to(lamp.glow.scale,{x:lit?1:.75,y:lit?1:.75,z:lit?1:.75,duration:.35,ease:'power2.out'});
  if(lamp.light){gsap.killTweensOf(lamp.light);gsap.to(lamp.light,{intensity:lit?1.55:0,duration:.45,ease:'power2.out'});}
}

function moveStick(e){
  const r=stick.getBoundingClientRect(),max=r.width*.34;
  let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  const len=Math.hypot(dx,dy);if(len>max){dx*=max/len;dy*=max/len;}
  joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;
}
function releaseStick(){joy.id=null;joy.x=joy.y=0;knob.style.transform='';}
stick.addEventListener('pointerdown',e=>{e.preventDefault();joy.id=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveStick(e);});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>stick.addEventListener(n,releaseStick));
addEventListener('keydown',e=>{if(e.key==='Escape')closePhoto();if(/^(arrow|[wasd]$)/i.test(e.key))keys.add(e.key.toLowerCase());});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>{keys.clear();releaseStick();});

const isBlocked=()=>!canWalk||enteringGate||!letterPanel.classList.contains('hidden')||lightbox.classList.contains('open')||drawer.classList.contains('open');
const ease=(from,to,dt,speed=10)=>from+(to-from)*Math.min(1,dt*speed);

function updateWalk(dt,t){
  const blocked=isBlocked();
  stick.classList.toggle('visible',!blocked);
  const held=(...k)=>k.some(n=>keys.has(n))?1:0;
  let ix=blocked?0:joy.x+held('d','arrowright')-held('a','arrowleft');
  let iz=blocked?0:joy.y+held('s','arrowdown')-held('w','arrowup');
  let amount=Math.min(1,Math.hypot(ix,iz));if(amount<.12)amount=0;
  const moving=amount>0;

  if(moving){
    if(!walkedSinceChapter){walkedSinceChapter=true;if(gateViewEntered&&chapterIndex<3){nextBtn.disabled=false;nextBtn.innerHTML=yearRevealed?'Continue <span>→</span>':'Walk a little further <span>→</span>';}}
    // "up" on the joystick always means away from the camera
    const az=controls.getAzimuthalAngle(),len=Math.hypot(ix,iz);
    const dx=(ix*Math.cos(az)+iz*Math.sin(az))/len,dz=(iz*Math.cos(az)-ix*Math.sin(az))/len;
    couple.position.x=THREE.MathUtils.clamp(couple.position.x+dx*amount*3.4*dt,-2.6,2.6);
    couple.position.z=THREE.MathUtils.clamp(couple.position.z+dz*amount*3.4*dt,-23,.8);
    heading=Math.atan2(dx,dz);walkPhase+=dt*9*amount;
    pathLamps.forEach(lamp=>setPathLamp(lamp,couple.position.z<=Math.max(lamp.z-1.3,-22.9)));
    if(mode==='hug'||mode==='dance')mode='walk';
    if(chapterIndex<3)chapter.classList.add('compact');
  }
  if(moving!==wasMoving){playClip(moving?'walk':'idle');wasMoving=moving;}

  // turn smoothly; face the camera while hugging or dancing
  const facing=(mode==='hug'||mode==='dance')?0:heading;
  couple.rotation.y+=Math.atan2(Math.sin(facing-couple.rotation.y),Math.cos(facing-couple.rotation.y))*Math.min(1,dt*8);

  if(!loadedMixer)[personA,personB].forEach((p,i)=>{
    const side=i===0?-1:1,{arms,legs}=p.userData;
    const swing=moving?Math.sin(walkPhase+i*.4)*.7*amount:0;
    legs.forEach((leg,j)=>{leg.rotation.x=ease(leg.rotation.x,j?-swing:swing,dt,14);});
    arms.forEach((arm,j)=>{
      const out=j?1:-1;
      let rx=j?swing*.8:-swing*.8,rz=out*.18;
      if(mode==='hug'){rx=-1.35;rz=-out*.15;}
      if(mode==='dance'){rx=Math.sin(t*5+i+j*2)*.5;rz=out*(2.2+Math.sin(t*6+j)*.35);}
      arm.rotation.x=ease(arm.rotation.x,rx,dt,14);arm.rotation.z=ease(arm.rotation.z,rz,dt);
    });
    p.position.x=ease(p.position.x,side*(mode==='hug'?.22:.38),dt,6);
    p.position.y=Math.abs(Math.sin(moving?walkPhase:t*2+i*.7))*(moving?.06:.02);
    p.rotation.y=mode==='dance'?Math.sin(t*4+i)*.55:mode==='hug'?-side*1.2:ease(p.rotation.y,0,dt);
    p.rotation.z=mode==='dance'?Math.sin(t*5+i)*.08:ease(p.rotation.z,0,dt);
  });

  // camera follows the couple
  if(canWalk&&moving){
    const fx=(couple.position.x*.6-controls.target.x)*Math.min(1,dt*3);
    const fz=(couple.position.z+walkCameraOffsetZ-controls.target.z)*Math.min(1,dt*3);
    controls.target.x+=fx;camera.position.x+=fx;controls.target.z+=fz;camera.position.z+=fz;
  }

  if(canWalk&&!yearRevealed&&Math.hypot(couple.position.x-yearDisplay.position.x,couple.position.z-yearDisplay.position.z)<14.5){
    revealYearDisplay();
  }

  // which photo are they standing near?
  nearFrame=null;let best=3.2;
  if(!blocked&&memoryFrames.visible)memoryFrames.children.forEach(f=>{
    const d=Math.hypot(f.position.x-couple.position.x,f.position.z-couple.position.z);
    if(d<best){best=d;nearFrame=f;}
  });
  if(canWalk)memoryFrames.children.forEach(f=>f.scale.setScalar(ease(f.scale.x,f===nearFrame?1.14:1,dt,8)));
  viewBtn.classList.toggle('visible',!!nearFrame);
  if(nearFrame)viewBtn.textContent=`⤢ View ${nearFrame.userData.month}`;
}

// -------------------- TAP A PHOTO TO ZOOM --------------------
let openedAt=0,down=null;
function openPhoto(frame){
  lightboxImg.src=frame.userData.url;lightboxImg.alt=`${frame.userData.month} memory`;lightboxCap.textContent=frame.userData.month;
  lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false');openedAt=performance.now();keys.clear();releaseStick();
}
function closePhoto(){lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true');}
// tapping the empty area (or ×) zooms back out; tapping the picture does nothing
lightbox.addEventListener('click',e=>{if(e.target!==lightboxImg&&performance.now()-openedAt>350)closePhoto();});
viewBtn.addEventListener('click',()=>{if(nearFrame)openPhoto(nearFrame);});

const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,id:e.pointerId};});
canvas.addEventListener('pointerup',e=>{
  // ignore camera drags
  if(!down||down.id!==e.pointerId||Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)return;
  if(isBlocked()||!memoryFrames.visible)return;
  pointer.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);raycaster.setFromCamera(pointer,camera);
  const hit=raycaster.intersectObjects(memoryFrames.children,true)[0];if(!hit)return;
  let frame=hit.object;while(frame.parent!==memoryFrames)frame=frame.parent;
  if(Math.hypot(frame.position.x-couple.position.x,frame.position.z-couple.position.z)<4.5)openPhoto(frame);
  else notify(`Walk closer to see ${frame.userData.month} ♡`);
});
