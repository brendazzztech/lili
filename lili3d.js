// Lili • boneca articulada. Unidades em relação ao chão, eixo Y para cima.
// O desenho original permanece montado caso a TV não ofereça WebGL.
(function(){
'use strict';
const T=window.THREE;
if(!T)return;
const pi=Math.PI,sin=Math.sin,cos=Math.cos;
const canvas=document.getElementById('palco3d'),box=canvas.parentElement;
let render;
function fallback(){
  box.classList.remove('modelada');
  canvas.hidden=true;
}
try{
  render=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
}catch(e){fallback();return}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-3.6,3.6,7.05,-.37,.1,60);
cam.position.set(0,0,16);
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
function joint(p,name,x,y,z){const g=add(p,new T.Group(),x,y,z);g.name=name;return g}
const mat=(color,shine=0)=>new T.MeshPhongMaterial({color,shininess:22,specular:new T.Color(shine,shine,shine)});
const plain=color=>new T.MeshBasicMaterial({color});
const milk=mat(0xfff7ec,.035), cream=mat(0xfffcf5,.035),pink=mat(0xff8b9a,.05),rose=mat(0xff6f84,.11),
  plum=mat(0x512435),brown=mat(0x9f5c4d),dark=mat(0x24142a,.12),amber=mat(0x8d4b2a,.08),
  gold=mat(0xffb316,.14),yellow=mat(0xffc52b,.18),lilac=mat(0xa06ae9,.033),
  trim=mat(0x7841c4),thread=mat(0xedcaff),spark=plain(0xfffefb);
const unit=new T.SphereGeometry(1,32,22),small=new T.SphereGeometry(1,16,12);
function mesh(p,g,m,x,y,z){return add(p,new T.Mesh(g,m),x,y,z)}
function oval(p,m,x,y,z,a,b=a,c=a,geom=a<.18?small:unit){
  const o=mesh(p,geom,m,x,y,z);o.scale.set(a,b,c);return o;
}
function line(p,m,r,points){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  mesh(p,new T.TubeGeometry(curve,14,r,8,false),m);
  for(const t of [0,1]){const a=curve.getPoint(t);oval(p,m,a.x,a.y,a.z,r)}
}
function bend(geometry,fn){
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,...fn(pos.getX(i),pos.getY(i),pos.getZ(i)));
  geometry.computeVertexNormals();
  return geometry;
}
// Luz de frente, preenchimento quente e contorno frio.
add(scene,new T.HemisphereLight(0xfff7ff,0xffdbd3,1.81));
add(scene,new T.DirectionalLight(0xffeddc,1.84),-4,7,5);
add(scene,new T.DirectionalLight(0xd4e6ff,.75),4,2,3);
add(scene,new T.DirectionalLight(0xffebbf,3.9),-3,4,-4);
const shadowTex=document.createElement('canvas');
shadowTex.width=256;shadowTex.height=128;
const sc=shadowTex.getContext('2d');
sc.scale(2,1);
const grad=sc.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'rgba(73,38,14,.79)');grad.addColorStop(.62,'rgba(57,41,17,.33)');grad.addColorStop(1,'rgba(35,50,60,0)');
sc.fillStyle=grad;sc.fillRect(0,0,128,128);
const shade=new T.CanvasTexture(shadowTex);
function shadow(w,h,z){
  return mesh(scene,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,.025,z);
}
const ground=shadow(4.7,.82,-2);
// Fios afilados em coordenadas locais. Cada mecha acompanha a superfície
// e os ossos da peça que a sustenta. Geração determinística, uma vez por cena.
let seed=891;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const dense=window.devicePixelRatio>1||innerWidth>=1000;
function plush(base,count,len,kind='body'){
  const g=base.geometry,A=g.attributes,indices=g.index.array;
  const G=new T.BufferGeometry(),n=Math.floor(count*(dense?1:.58));
  const p=new Float32Array(n*9),normal=new Float32Array(n*9),c=new Float32Array(n*9);
  const scale=base.scale;
  const coords=new T.Vector3(),N=new T.Vector3(),B=new T.Vector3(),dir=new T.Vector3();
  const shade=new T.Color(),tint=new T.Color(0xffebdf);
  function interp(attr,a,b,d,f,h){return attr[a]+f*(attr[b]-attr[a])+h*(attr[d]-attr[a])}
  for(let i=0;i<n;i++){
    // Triangles de la sphère répartis par latitude. Densité plus forte sur les bords.
    const j=3*Math.floor(rand()*indices.length/3);
    let f=rand(),h=rand();
    if(f+h>1){f=1-f;h=1-h}
    const a=indices[j]*3,b=indices[j+1]*3,d=indices[j+2]*3;
    for(let k=0;k<3;k++){
      coords.setComponent(k,interp(A.position.array,a+k,b+k,d+k,f,h));
      N.setComponent(k,interp(A.normal.array,a+k,b+k,d+k,f,h));
    }
    N.divide(scale).normalize();
    const x=coords.x,y=coords.y,z=coords.z;
    const front=kind==='head'&&z>.62;

    const L=len*(.45+.83*rand())*(front?.52:1);
    // Peignage en éventail sur le museau, duvet vers le haut sur les oreilles.
    dir.set(.35*(rand()-.5)+(kind==='head'?x*.65:0),kind==='ear'?.72:-.78+rand()*.3,.44*(rand()-.5));
    dir.addScaledVector(N,-dir.dot(N)).addScaledVector(N,.49+rand()*.7).normalize();
    B.set(rand()-.5,rand()-.5,rand()-.5).cross(dir).normalize().multiplyScalar((.04+.125*rand())*len);
    if(A.color)shade.fromBufferAttribute(A.color,indices[j]);
    else shade.copy(base.material.color);
    const v=(.80+.22*rand());
    shade.lerp(tint,kind==='head'?.045:.075).multiplyScalar(v);
    for(let r=0;r<3;r++){
      const u=i*9+r*3;
      for(let k=0;k<3;k++){
        const m=r===2?L*dir.getComponent(k):(r?1:-1)*B.getComponent(k)-.009*N.getComponent(k);
        p[u+k]=coords.getComponent(k)+m/scale.getComponent(k);
        normal[u+k]=(N.getComponent(k)+.17*dir.getComponent(k)+.19*(rand()-.5))*scale.getComponent(k);
        c[u+k]=k===0?shade.r:k===1?shade.g:shade.b;
        c[u+k]*=r===2?1.32:.97;
      }
    }
  }
  G.setAttribute('position',new T.BufferAttribute(p,3));
  G.setAttribute('normal',new T.BufferAttribute(normal,3));
  G.setAttribute('color',new T.BufferAttribute(c,3));
  const wool=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  wool.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;');
  };
  mesh(base,G,wool).name='Pelagem';
}

const hips=joint(scene,'Quadril',0,1,0),body=joint(hips,'Tronco',0,0,0);
const head=joint(body,'Pescoço',0,1.23,0),face=joint(head,'Cabeça',0,1.27,0);
const ears=[],eyes=[],lids=[],arms=[],legs=[];
// A largura maior na altura das bochechas dá à cabeça o perfil da Lili.
const skull=bend(new T.SphereGeometry(1,112,76),(x,y,z)=>[x*1.705*(1-.167*y),1.40*y,z*1.22*(1-.09*y)]);
const colors=[],pos=skull.attributes.position;
for(let i=0;i<pos.count;i++){
  const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i);
  const flush=z<0?0:Math.exp(-(((x-1.1)/.30)**2+((y+.45)/.198)**2));
  const c=new T.Color(0xfffaf1).lerp(new T.Color(0xff898f),Math.min(.81,flush*1.05));
  colors.push(c.r,c.g,c.b);
}
skull.setAttribute('color',new T.Float32BufferAttribute(colors,3));
const headMesh=mesh(face,skull,new T.MeshPhongMaterial({vertexColors:true,specular:0x030201}));
plush(headMesh,106000,.101,'head');
function skin(x,y){
  const v=y/1.40;
  return 1.22*(1-.09*v)*Math.sqrt(Math.max(0,1-v*v-(x/(1.705*(1-.167*v)))**2));
}
for(const s of [-1,1]){
  const ear=joint(face,'Orelha '+s,s*.66,.89,-.19);ears.push(ear);
  plush(oval(ear,milk,0,.82,0,.465,1.39,.295),16400,.078,'ear');
  plush(oval(ear,mat(0xffa7aa),0,.91,.15,.314,1.085,.202),5000,.035,'ear');
  const eye=joint(face,'Olho '+s,s*.691,-.052,skin(.691,-.052)+.038);
  eye.rotation.y=s*.285;eye.scale.x=1.115;
  eyes.push(eye);
  oval(eye,plum,0,.027,-.009,.304,.367,.109);
  oval(eye,cream,0,-.018,0,.296,.361,.112);
  oval(eye,amber,0,-.003,.032,.265,.324,.126);
  oval(eye,dark,0,.038,.072,.255,.296,.124);
  oval(eye,spark,-.075,.152,.18,.075,.088,.036);
  oval(eye,spark,.108,-.07,.18,.038);
  oval(eye,spark,.011,.199,.178,.023);
  line(eye,plum,.023,[[s*.246,.12,.04],[s*.312,.176,.022],[s*.324,.216,.01]]);
  line(eye,plum,.032,[[s*.22,.07,.04],[s*.316,.107,.029],[s*.366,.171,.01]]);
  const lid=joint(face,'Pálpebra '+s,s*.72,-.05,skin(.72,-.05)+.075);lids.push(lid);
  lid.rotation.y=s*.335;
  line(lid,plum,.042,[[-.25,.02,-.02],[0,-.09,.01],[.25,.02,-.02]]);
  line(face,brown,.031,[[s*.54,.5,skin(.54,.5)+.043],[s*.68,.538,skin(.68,.538)+.043],[s*.806,.5,skin(.806,.5)+.043]]);
  for(const [x,y,r] of [[1.13,-.40,.035],[1.026,-.36,.023]])oval(face,spark,s*x,y,skin(x,y)+.009,r);
}
const mouth=joint(face,'Sorriso',0,-.426,skin(0,-.426)+.055);
oval(mouth,plum,0,-.123,-.045,.217,.181,.08).rotation.x=.32;
oval(mouth,pink,0,-.206,-.004,.145,.068,.041).rotation.x=.39;
for(const s of [-1,1])line(face,plum,.029,[[0,-.368,1.263],[s*.116,-.461,1.248],[s*.249,-.412,1.235]]);
const nose=bend(new T.SphereGeometry(1,28,20),(x,y,z)=>[x*(1+.32*y),y,z]);
oval(face,rose,0,-.302,1.245,.137,.098,.1,nose);
oval(face,spark,-.039,-.264,1.335,.036,.015,.01);
// Topete e laço com duas abas arredondadas e dobras internas.
for(let j=0;j<3;j++){
  const tuft=oval(face,milk,-.34+j*.223,1.30+(j%2)*.07,.196,.159,.25,.168);
  tuft.rotation.z=.96-j*.27;plush(tuft,1850,.115,'ear');
}
const bow=joint(face,'Laço de cetim',.967,1.08,.674);
bow.rotation.set(-.14,.29,-.32);
const loop=bend(new T.SphereGeometry(1,40,22),(x,y,z)=>[x, y*(1+.57*x),z*(1+.32*x)*(.98-.29*Math.exp(-y*y*14)*(1-x))]);
for(const s of [-1,1]){
  const wing=joint(bow,'Laçada '+s,0,0,0);
  if(s<0)wing.rotation.y=pi;
  oval(wing,yellow,.366,0,0,.426,.302,.212,loop);
  oval(bow,gold,s*.288,-.01,.14,.149,.035,.029).rotation.z=s*.19;
}
oval(bow,gold,0,0,.153,.207,.229,.165);
// Vestido torneado com barra ondulada, acabamento e margarida em relevo.
const profile=[[.01,-.21],[.98,-.21],[1.08,-.19],[1.125,-.13],[1.107,-.052],[1.04,.046],[.95,.26],[.86,.54],[.78,.865],[.735,1.10],[.64,1.22],[.41,1.30],[.01,1.30]];
const dress=bend(new T.LatheGeometry(new T.SplineCurve(profile.map(v=>new T.Vector2(...v))).getPoints(42),96),(x,y,z)=>{
  const r=1+.055*Math.cos(10*Math.atan2(x,z))*Math.max(0,.8-y);
  return [x*r,y,z*r*.79];
});
mesh(body,dress,lilac);
// Anágua com babados e costura na barra do vestido.
for(let j=0;j<26;j++){
  const a=2*pi*j/26,r=.991+.047*cos(10*a);
  oval(body,thread,sin(a)*r,-.17,cos(a)*r*.79,.166,.098,.139).rotation.y=a;
}
for(let j=0;j<17;j++){
  const a=(j-8)*.16,r=1.007+.036*cos(10*a);
  oval(body,thread,sin(a)*r,.13+.032*cos(j*pi),cos(a)*r*.795,.025);
}
for(let i=0;i<22;i++){
  const a=(i/21-.5)*2.84,r=1.10+.051*cos(10*a);
  oval(body,thread,sin(a)*r,-.007,cos(a)*r*.79,.046,.018,.023).rotation.y=a;
}
for(const s of [-1,1])oval(body,cream,s*.264,1.025,.497,.288,.183,.164).rotation.z=s*.38;
const daisy=joint(body,'Margarida',0,.49,.74);
daisy.rotation.x=-.22;
for(let i=0;i<6;i++){
  const a=i*pi/3;
  oval(daisy,cream,.177*sin(a),.177*cos(a),0,.093,.156,.064).rotation.z=-a;
}
oval(daisy,yellow,0,0,.053,.127,.127,.094);
plush(oval(body,milk,-.87,.088,-.59,.32),3700,.148);
// Braços com ombro, cotovelo e pulso. A sola continua no chão quando apoia o peso.
for(const s of [-1,1]){
  const shoulder=joint(body,'Ombro '+s,s*.714,.985,.132);
  plush(oval(shoulder,milk,s*.335,0,0,.53,.205,.212),4000,.054);
  const elbow=joint(shoulder,'Cotovelo '+s,s*.652,0,0);
  plush(oval(elbow,milk,s*.237,0,0,.49,.201,.20),4100,.054);
  const hand=joint(elbow,'Patinha '+s,s*.594,0,0);
  plush(oval(hand,milk,0,0,0,.293,.263,.229),3400,.052);
  oval(hand,pink,-s*.038,-.007,.218,.108,.103,.033);
  for(const a of [-1,0,1])oval(hand,pink,s*(.136-.035*Math.abs(a)),.119*a,.188,.049,.049,.031);
  arms.push({shoulder,elbow,hand,s});
  const foot=joint(scene,'Pé '+s,s*.51,.27,0);
  plush(oval(foot,milk,0,0,.119,.493,.285,.563),6800,.063);
  for(const a of [-1,1])line(foot,mat(0xe0c7c5),.012,[[a*.108,-.038,.669],[a*.12,.04,.657],[a*.125,.118,.603]]);
  const thigh=oval(scene,cream,0,0,0,.225,.445,.22);
  const shin=oval(scene,milk,0,0,0,.214,.38,.21);
  legs.push({s,foot,thigh,shin,spot:shadow(1.49,.255,-1)});
}
const up=new T.Vector3(0,1,0),delta=new T.Vector3(),knee=new T.Vector3(),hip=new T.Vector3();
function segment(part,a,b){
  delta.subVectors(b,a);
  part.position.lerpVectors(a,b,.5);
  part.scale.y=delta.length()*.5+.139;
  part.quaternion.setFromUnitVectors(up,delta.normalize());
}
const ease=x=>.5-.5*cos(pi*Math.max(0,Math.min(1,x)));
function stepPath(b,s){
  // Dois passos laterais de quatro tempos. Cada pé só muda de lugar no ar.
  const step=b%12;
  let x=0,h=0;
  for(let i=0;i<8;i++){
    const dir=i<4?-1:1;
    if((i%2===0?dir:-dir)!==s)continue;
    const t=step-4-i;
    x+=dir*.446*ease(t);
    if(t>=0&&t<1)h=.241*sin(pi*t)**2;
  }
  return {x,h};
}
function pose(t,name,b,rest,quiet,expression,singing){
  const dance=!!name&&!quiet;
  const slow=name==='balanco',steps=name==='passinhos',stop=name==='estatua';
  const bar=Math.floor(b/4);
  const high=stop?ease((b-16)*1.25)*(1-ease((b-32)*1.4)):0;
  const frozen=stop&&bar%4===3;
  if(frozen)b=bar*4;
  // Aproximação suave à pose e retomada sem saltar de uma perna para outra.
  const cycle=b%16;
  const still=stop?(b>=16&&cycle<.65?1-ease(cycle/.65):ease((cycle-11.3)/.7)):0;
  const freezeSide=stop&&b>=15.999&&cycle<.65?Math.floor(b/16)-1:Math.floor(b/16);
  const raised=freezeSide===1;
  if(dance)t=b;
  const bounce=dance?sin(pi*b)**2*(1-still):0;
  const sway=dance?sin(pi*b/(slow?3:2)):sin(t*1.55);
  const wave=dance?(1-still)*sin(pi*b/(slow?1.5:1)):sin(2.75*t);
  const jubilant=expression==='win'&&!rest,point=expression==='point';
  const elev=quiet?0:dance?(slow?.05:steps?.074:.145)*bounce:jubilant?.08*sin(t*3.8)**4:.022*sin(2.25*t);
  const left=stepPath(b,-1),right=stepPath(b,1);
  const shift=steps&&dance?(left.x+right.x)/2+.44+.09*wave:dance?(slow?.31*sway:.175*sway-.21*wave+still*(raised?.26:-.26)):0;
  const jump=dance&&stop&&!frozen?(1-still)*.118*Math.max(0,1-((b%1-.49)/.35)**2):0;
  hips.position.set(shift,.98+elev+jump,0);
  body.rotation.set(rest?.07:.02,dance?.32*sway:.061*sway,rest?.033:dance?-.119*sway+.035*wave:.021*sway);
  head.rotation.set(rest?.19:dance?.04*cos(b*pi):.016*sin(t*2),-.38*body.rotation.y,rest?.19:dance?.09*wave:.058*sin(t*1.52));
  ground.position.x=shift;ground.material.opacity=.88-jump;
  const blink=rest?.024:quiet?1:dance&&slow&&b>12&&b<14?.01:Math.max(.04,Math.min(1,Math.abs((t+.62)%4.7-4.4)*11));
  mouth.scale.y=rest?.005:singing&&!quiet?.59+.41*cos(t*(dance?9:16)):dance||jubilant?.86:.46;
  mouth.visible=!rest;
  for(let i=0;i<2;i++){
    const {shoulder,elbow,hand,s}=arms[i];
    eyes[i].scale.y=blink*1.09;lids[i].visible=blink<.28;eyes[i].visible=!lids[i].visible;
    ears[i].rotation.set(.055+sin(t*(dance?pi:2)-.7)*(dance?.116:.043),0,-s*.32+(dance?.125:.042)*sin(t*(dance?pi:2)-.62));
    let arm=-.865,bend=-.28;
    if(dance){
      arm=slow?.01+.40*sway*s:steps?-.085+.34*wave*s:.02+.36*s*wave;
      bend=slow?.125+.29*sway*s:steps?.09+.64*s*wave:.28+.52*s*wave;
      arm+=(.37+.07*bounce-arm)*high;
      bend+=(.54+.11*wave-bend)*high;
      arm+=((raised?.43:s*(freezeSide===0?.32:-.31))-arm)*still;
      bend+=(.47-bend)*still;
    }else if(!rest){
      if(jubilant){arm=.33;bend=.72}
      else if(s===1){arm=point?-.01:expression==='count'?.11:-.12;bend=point?.04:1.12+.34*wave}
    }
    shoulder.rotation.set(0,-s*(arm>0?.026:.2),s*arm,'ZYX');
    elbow.rotation.set(0,-s*.135,s*bend,'ZYX');
    hand.rotation.set(0,s*.17,s*(.15+(quiet?0:.11*wave)));
    const {foot,thigh,shin,spot}=legs[i];
    const p=i?right:left;
    let lift=0,x=s*.508,z=.1;
    if(dance){
      if(steps){x+=p.x+.44;lift=p.h}
      else if(slow){lift=.134*Math.max(0,-s*sway)**2;z+=lift*1.55}
      else{
        lift=.276*Math.max(0,s*wave)**2;
        lift+=(((raised?-s:s)>0?.32:0)-lift)*still;
        x+=s*lift*.69;z+=lift*.95;
      }
    }
    foot.position.set(x,.271+lift+jump,z);
    foot.rotation.set(-lift*.72,s*.128,s*lift*.69);
    spot.position.x=x;spot.material.opacity=.9-1.6*(jump+lift);
    hip.set(shift+s*.473,1.14+elev+jump,0);
    knee.lerpVectors(hip,foot.position,.54);knee.z+=.077+.61*lift;
    segment(thigh,hip,knee);segment(shin,knee,foot.position);
  }
}
let running=true,dirty=true,last=-100,previousBeat=-1,prev='',frozenPose=false;
function resize(){
  const r=canvas.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);
  const ratio=Math.min(devicePixelRatio||1,1.6,1040/h);
  render.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
  cam.left=-3.71*w/h;cam.right=-cam.left;cam.updateProjectionMatrix();dirty=true;
}
function paint(now){
  if(!running)return;
  requestAnimationFrame(paint);
  if(document.hidden||now-last<30)return;
  const dancing=world.classList.contains('dancing')&&!!track;
  if(dancing&&player.classList.contains('exibir'))return;
  const song=dancing?track:'',b=dancing?player.currentTime*songs[song].bpm/60:0;
  const frozen=song==='estatua'&&Math.floor(b/4)%4===3;
  const key=world.className+song+(frozen?Math.floor(b/4):'');
  if(!dirty&&prev===key&&(reduced.matches||frozen&&frozenPose||dancing&&player.paused&&previousBeat===b))return;
  if(!dirty&&prev===key&&!dancing&&now-last<48&&!world.classList.contains('talk'))return;
  last=now;previousBeat=b;prev=key;frozenPose=frozen;dirty=false;
  const state=world.classList;
  pose(reduced.matches?0:now/1000,song,b,state.contains('sleep'),reduced.matches,
    state.contains('win')?'win':state.contains('count')?'count':state.contains('point')?'point':'',
    state.contains('talk')||state.contains('guide'));
  render.render(scene,cam);
}
canvas.addEventListener('webglcontextlost',()=>{running=false;fallback()});
canvas.hidden=false;
resize();
if(window.ResizeObserver)new ResizeObserver(resize).observe(box);
window.addEventListener('resize',resize);
try{paint(performance.now());box.classList.add('modelada')}catch(e){running=false;fallback()}
})();
