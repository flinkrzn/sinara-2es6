import {createSafety, invitationPost, signalNames} from './safety.mjs'
const safety=createSafety()
import {railway} from './railway.mjs'
import {Drive} from './traction.mjs'
import {reflection,foliage,surface,rand,rounded,bend,angle,facade} from './materials.js?v=20km'
import R from './route.js'
const T=THREE,$=id=>document.getElementById(id)
const scene=new T.Scene,cam=new T.PerspectiveCamera(48,1,.05,900),gl=new T.WebGLRenderer({antialias:true})
document.body.prepend(gl.domElement)
function resize(){gl.setPixelRatio(Math.min(devicePixelRatio,1.2));gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize()
scene.background=new T.Color(0xffefd2);scene.fog=new T.FogExp2(0xffeed3,.005)
const sky=new T.Mesh(new T.SphereGeometry(750,32,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;
float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(12.9898,78.233)))*43758.54);}
float noise(vec2 p){
 vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
void main(){
 vec3 d=normalize(v);float h=d.y;
 vec3 sky=mix(vec3(1.,.92,.78),vec3(.23,.55,.83),smoothstep(-.075,.36,h));
 vec2 p=d.xz*1.6/max(.025,h);
 float n=noise(p)*.57+noise(p*2.7)*.28+noise(p*6.)*.15;
 float clouds=smoothstep(.43,.75,n)*smoothstep(.0,.14,h);
 gl_FragColor=vec4(mix(sky,vec3(.99,.97,.94),clouds*.82),1.);
}` }))
scene.add(sky,new T.HemisphereLight(0xfffaff,0x988576,1.65))
const sun=new T.DirectionalLight(0xffebc6,2.1);sun.position.set(-6,9,5);scene.add(sun,sun.target)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:110})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;sun.shadow.bias=-.00015
const windowMap=reflection(),leafMap=foliage(),soft=rounded(),paint=surface('paint'),consist=[]
const cube=new T.BoxGeometry,round=new T.CylinderGeometry(.5,.5,1,24),pine=new T.ConeGeometry(.5,1,8),mats={},groups=[]
function group(parent=scene){let g=new T.Group;parent.add(g);return g}
const train=group(),world=group(),cab=group(train)
function box(g,c,x,y,z,w,h,d,geo=cube){
 if(g!==world&&g!==scene&&geo===cube&&Math.min(w,h,d)>.32&&Math.max(w,h,d)<18)geo=soft
 let m=new T.Mesh(geo,typeof c=='object'?c:mats[c]??=new T.MeshStandardMaterial({color:c===glass?0xaaaaaa:c,roughness:c===glass?.16:.71,map:c===glass?windowMap:typeof c==="number"&&[red,steel,0x68777b,0xcecfca,0x864532,0x3e675f,0x813831,0x693d31].includes(c)?paint:null}))
 m.position.set(x,y,z);m.scale.set(w,h,d);if(g===world)m.userData.layer=layer;g.add(m);return m
}
function rod(g,c,a,b,r=.04){let A=new T.Vector3(...a),B=new T.Vector3(...b)
 if(g===world){A.x+=bend(A.z);B.x+=bend(B.z)}
 let m=box(g,c,...A.clone().lerp(B,.5).toArray(),r,A.distanceTo(B),r,round);m.userData.aligned=g===world;m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return m}
function label(g,str,x,y,z,w,h,color='white',rot=0){
 let cv=document.createElement('canvas');cv.width=512;cv.height=128;let ctx=cv.getContext('2d');ctx.fillStyle=color;ctx.font='italic 900 106px Arial';ctx.textAlign='center';ctx.fillText(str,256,105,505)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y,z);m.rotation.y=rot;g.add(m);return m
}
const dark=0x141b23,red=0xd82120,steel=0x586371,glass=0x163245,white=0xe6e5dc,lit=new T.MeshBasicMaterial({color:0xfff1bb}),arms=[]
function wheels(g,z){
 box(g,dark,0,.78,z,2.65,.73,4.4)
 for(let s of [-1,1])for(let q of [-1,1]){
 let a=z+q*1.35
 for(let [x,c,d] of [[.85,steel,1.15],[.96,dark,1.05],[1.3,steel,.48]])box(g,c,s*x,.65,a,d,.23,d,round).rotation.z=1.57
 box(g,0x283039,s*1.36,.89,a,.25,.5,.75)
 for(let k=0;k<6;k++)box(g,k%2?dark:steel,s*1.29,.68+k*.09,a-q*.62,.32,.08,.32,round)
 }}
for(let j=0;j<2;j++){
 let g=group();consist.push({g,a:-j*34,reverse:j})
 const b=(...a)=>box(g,...a)
 for(let z of [-3.6,-13])wheels(g,z)
 b(dark,0,1.3,-8.4,3.04,.46,16.6);b(0x68777b,0,1.91,-8.4,3.22,1.02,16.6)
 b(0xcecfca,0,3.4,-8.45,3.24,2,16.6);b(red,0,4.35,-8.4,3.25,.25,16.65)
 b(red,0,3.54,-1.8,3.27,1.95,3.55)
 b(steel,0,4.59,-8.45,2.83,.3,16.55)
 for(let s of [-1,1]){
 b(steel,s*1.46,4.52,-8.4,.48,.12,16.6).rotation.z=-s*.69
 b(dark,s*1.64,3.74,-1.1,.04,.96,1.35);b(glass,s*1.67,3.74,-1.1,.03,.83,1.22)
 b(dark,s*1.645,3,-2.75,.04,2.59,1.12);b(red,s*1.67,3,-2.75,.04,2.54,1.07);b(glass,s*1.7,3.7,-2.75,.03,.8,.65)
 for(let z of [-3.4,-2.1])rod(g,steel,[s*1.74,1.4,z],[s*1.74,3.1,z],.05)
 for(let k=0;k<5;k++)b(steel,s*1.54,.48+k*.23,-2.75,.42,.065,.93)
 for(let k=0;k<4;k++){b(glass,s*1.63,3.83,-5-k*3.1,.04,.56,.75)
 for(let l=0;l<12;l++)b(dark,s*1.59,4.5,-5-k*3.1+l*.12,.07,.27,.055)}
 label(g,'ржд',s*1.65,3.3,-7,2.45,.82,'#e42020',s*1.57)
 }
 b(dark,0,3.78,0,2.73,1.09,.12);b(glass,0,3.8,.07,2.57,.91,.05)
 b(0x39576a,0,4.16,.101,2.54,.14,.01)
 for(let s of [-1,1]){
 rod(g,dark,[s*.85,3.17,.16],[s*.38,3.65,.16])
 b(dark,s*.38,3.66,.16,.75,.035,.04)
 b(white,s*1.08,2.39,0,.92,.19,.28)
 for(let k of [0,1])for(let d of [.26,.18])b(d===.26?dark:k?0x9e1914:lit,s*(.84+k*.38),2.49,d===.26?.13:.19,d,.11,d,round).rotation.x=1.57
 rod(g,dark,[s*.57,1.66,.2],[s*.76,.64,.54],.095)
 }
 const roofShape=new T.Shape()
 roofShape.moveTo(-1.59,4.4);roofShape.lineTo(-1.16,4.98);roofShape.lineTo(1.16,4.98);roofShape.lineTo(1.59,4.4);roofShape.closePath()
 b(steel,0,0,-2.62,1,1,1,new T.ExtrudeGeometry(roofShape,{depth:2.59,bevelSegments:4,bevelThickness:.045,bevelSize:.038}))
 for(let s of [-1,1]){
 b(steel,s*1.02,3.21,.145,.75,.035,.044)
 b(dark,s*1.15,3.2,.165,.075,.075,.075,round).rotation.x=1.57
 for(let k=0;k<4;k++)b(0x45413c,s*(.63+k*.16),1.69,.097,.095,.051,.035)
 }
 b(dark,0,4.74,0,.55,.53,.2);b(lit,0,4.74,.12,.34,.1,.34,round).rotation.x=1.57
 b(red,0,2.94,.04,3.2,.56,.21);label(g,'ржд',0,2.94,.153,1.03,.39)
 b(dark,0,2.4,.13,1.31,.31,.16);label(g,'2ЭС6-645',0,2.4,.22,1.18,.24)
 b(0xf33716,0,1.88,.01,2.97,.31,.26);b(steel,0,.66,-.13,2.9,.45,.22);b(dark,0,1.28,.25,.47,.44,.98)
 for(let s of [-1,1]){
 for(let k=0;k<8;k++){
 let a=-4.35-k*1.59
 b(0x555453,s*1.63,2.8,a,.015,2.68,.016)
 for(let y of [1.65,2.24,3.54,4.14])b(0x797875,s*1.646,y,a,.052,.025,.052,round).rotation.z=1.57
 }
 for(let y of [1.53,2.37,4.23])b(steel,s*1.636,y,-10.1,.04,.034,12.95)
 for(let y of [1.65,1.84,2.03])b(0x444c4d,s*1.64,y,-6.5,.034,.024,3.45)
 for(let y of [3.45,3.91])b(dark,s*1.74,y,-1.62,.26,.055,.05)
 b(dark,s*1.88,3.67,-1.62,.09,.6,.31,soft)
 b(steel,s*1.92,3.67,-1.62,.035,.52,.24)
 for(let k=0;k<5;k++){
 let x=s*(.39+k*.21)
 b(0x302d28,x,.65,.03,.11,.5,.1).rotation.z=s*.24
 }
 for(let a of [-4,-12]){
 for(let k=0;k<7;k++)b(k%2?0x693d31:0x402821,s*.72,4.79+k*.055,a,k%2?.15:.31,.055,k%2?.15:.31,round)
 }
 for(let a of [-6.6,-10]){
 b(steel,s*.71,4.78,a,1.24,.15,2.2,soft)
 for(let k=0;k<16;k++)b(dark,s*.71,4.867,a-.95+k*.126,1.1,.018,.062)
 }
 for(let a of [-3.6,-13]){
 for(let k=0;k<3;k++){
 b(0x313539,s*1.42,.84+k*.1,a,.09,.072,3.6)
 for(let q of [-1,1])b(0x88847b,s*1.48,.84+k*.1,a+q*1.48,.07,.07,.07,round).rotation.z=1.57
 }}
 const hose=new T.CatmullRomCurve3([[s*.9,1.48,.18],[s*.86,.8,.69],[s*.61,.54,.51],[s*.55,1.05,.34]].map(p=>new T.Vector3(...p)))
 b(dark,0,0,0,1,1,1,new T.TubeGeometry(hose,28,.045,10))
 b(red,s*.9,1.48,.24,.14,.18,.18,soft)
 for(let k of [0,1])b(steel,s*(.84+k*.38),2.49,.241,1,1,1,new T.TorusGeometry(.117,.017,10,32))
 }
 b(0x292a29,0,1.23,.7,.62,.47,.45,soft)
 b(steel,.23,1.26,.94,.29,.45,.28,soft)
 b(0x191d21,0,1.22,.93,.14,.21,.08)
 for(let k=0;k<6;k++)b(0x332e2b,0,2.86,-16.76-k*.04,2.88,3,.036)
 for(let z of [-4]){
 for(let s of [-1,1])b(0x693d31,s*.62,4.95,z,.19,.46,.19,round)
 let arm=group(g);arm.position.set(0,5.1,z);arms.push(arm)
 for(let s of [-1,1]){rod(arm,dark,[s*.56,0,0],[s*.4,.65,1.45],.08);rod(arm,dark,[s*.4,.65,1.45],[s*.5,1.24,0],.065)}
 for(let a of [-.16,.16]){
 box(arm,steel,0,1.24,a,2.1,.07,.07)
 for(let s of [-1,1])rod(arm,dark,[s*1.04,1.24,a],[s*1.25,1.05,a],.052)
 }
 for(let s of [-1,1]){
 rod(arm,red,[s*.25,.06,0],[s*.25,.56,1.32],.065)
 rod(arm,steel,[s*.25,.56,1.32],[s*.25,1.14,0],.05)
 box(arm,steel,s*.38,.65,1.45,.17,.18,.17,round).rotation.z=1.57
 }
 }
}
for(let j=0;j<15;j++){
 let g=group(),z=0;consist.push({g,a:-41-j*14,reverse:0,wagon:true});let c=[0x864532,0x3e675f,0x813831][j%3]
 wheels(g,z-4);wheels(g,z+4);box(g,c,0,2.58,z,3,2.8,13.65)
 for(let s of [-1,1])for(let y of [1.42,3.95])box(g,steel,s*1.53,y,0,.14,.16,13.68)
 for(let s of [-1,1])for(let k=-6;k<=6;k++)box(g,c,s*1.55,2.6,z+k,.15,2.8,.16)
}
const ballast=new T.MeshStandardMaterial({map:surface('ballast')})
const grass=new T.MeshStandardMaterial({color:0x939450,map:surface('grain')})
const blocks=['#d7c9ae','#c28060','#d7d0bc','#9d9894','#d6b17e','#bfb49d'].map((c,i)=>facade(c,[9,5,12,16,5,9][i]))
const greens=[0xb2bb89,0xe1e18f,0xffffff].map(color=>new T.MeshStandardMaterial({color,map:leafMap})),leaf=new T.SphereGeometry(.5,12,9),asphalt=0x505357
const flat=new T.MeshStandardMaterial()
const verts=leaf.attributes.position
for(let i=0;i<verts.count;i++){
 let x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i),k=1+.22*Math.sin(x*23+y*38+z*28)
 verts.setXYZ(i,x*k,y*k,z*k)
}
leaf.computeVertexNormals()
const cars=[]
const cover=surface('grain');cover.repeat.set(340,24000)
const meadow=new T.MeshStandardMaterial({map:cover,color:0x838348})
// Only the scenery repeats. Station buildings, yard and signals have absolute coordinates.
let layer="line"
function chooseYard(){
 let pick=Math.floor(Math.random()*3)
 try{
 const key='sinara-yard'
 if(localStorage.getItem(key)===String(pick))pick=(pick+1+Math.floor(Math.random()*2))%3
 localStorage.setItem(key,String(pick))
 }catch{}
 return pick
}
const choice=chooseYard(),side=-7-choice*2
const smooth=x=>x*x*(3-2*x)
const spur=d=>side*(1-smooth(T.MathUtils.clamp((d+80)/170,0,1)))
const lateral=d=>bend(d)+spur(d)
const branchHeading=d=>Math.atan((lateral(d+1)-lateral(d-1))/2)
const stopBoard=148+Math.floor(Math.random()*78)
const jitter=()=>Math.floor(Math.random()*42)
const goals=[-723+jitter(),-414+jitter(),-121+jitter(),stopBoard,-12]
if(choice!==0)goals.splice(1,0,-826+jitter())
if(choice!==1)goals.splice(goals.indexOf(stopBoard),0,-250+jitter())
if(Math.random()<.5)goals.splice(goals.indexOf(stopBoard),0,-62+jitter())
let leg=0,auxPos=2,tc=0
const legs=goals.map((goal,i)=>{
 const start=i?goals[i-1]:-934,back=goal<start
 return {goal,back,start,id:'М'+(i*2+(back?2:1)),signal:start+(back?-55:22)}
})
const ruralAt=d=>d>700&&Math.floor(d/2400)%5!==0&&!R.points.some(p=>Math.abs(p-d)<460)
const faultKm=R.points.slice(0,-1).map((p,i)=>p+900+Math.random()*1800)
const colorsOfDay=[[0xffedd4,0xffd695,1.92],[0xdfeef7,0xfff0d7,2.1],[0xffe6c6,0xffbd81,2.32]][Math.floor(Math.random()*3)]
scene.fog.color.setHex(colorsOfDay[0]);sun.color.setHex(colorsOfDay[1]);sun.intensity=colorsOfDay[2]

cover.repeat.set(340,240)
const ground=box(scene,meadow,0,-.5,0,1200,.8,1140)
for(let z=-360;z<2040;z+=6){
 layer="line"
 for(let x of [0,5]){
 box(world,ballast,x,.015,z,4.55,.18,6.12)
 for(let s of [-1,1]){
 box(world,0x604336,x+s*.76,.237,z,.1,.15,6.06)
 box(world,0xa39e92,x+s*.76,.311,z,.122,.035,6.06)
 }
 for(let k=-3;k<3;k+=.75)box(world,0x64594d,x,.14,z+k,2.77,.125,.29)
 }
 layer="road"
 for(let s of [-1,1]){
 let x=s===1?5:0
 if(s<0&&z<145)continue
 box(world,grass,x+s*6.8,-.09,z,9,.13,6.2)
 box(world,asphalt,x+s*16.5,.01,z,11,.12,6.2)
 box(world,0xe5e2c9,x+s*16.5,.085,z,.12,.02,3)
 for(let d of [10.5,23])box(world,0xb6aea1,x+s*d,.08,z,2,.19,6.2)
 if(!(s<0&&R.points.some(p=>z>p-125&&z<p+50))&&z%48!==0&&!(s<0&&z>2280)){
 box(world,0x514f47,x+s*8.6,.68,z,.09,.08,6.1)
 box(world,0x514f47,x+s*8.6,.32,z,.09,.06,6.1)
 box(world,0x514f47,x+s*8.6,.44,z,.12,1,.12)}
 if(z%30===0){
 let a=x+s*10
 box(world,steel,a,3.8,z,.16,7.6,.16)
 rod(world,steel,[a,7.4,z],[a+s*2.6,8.2,z],.12)
 box(world,0x383c42,a+s*2.6,8.18,z,1.15,.22,.46)
 box(world,lit,a+s*2.6,8.05,z,.95,.05,.38)}
 if(!(s<0&&R.points.some(p=>z>p-125&&z<p+50))&&rand()<.78&&!(s<0&&z<32&&z>-40)&&z<2280){
 let a=x+s*(6+rand()*1.7),h=3+rand()*5
 box(world,0x554738,a,h*.32,z,.27,h*.67,.27,round)
 for(let k=0;k<5;k++)box(world,greens[k%3],a+rand()*2-1,h*(.61+rand()*.34),z+rand()*2-1,2.5+rand(),h*.51,2.9,leaf)
 }
 }
}
layer="city"
for(let s of [-1,1])for(let row=0;row<3;row++)for(let z=-320;z<2040;z+=49){
 let x=(s>0?5:0)+s*(34+row*44),i=Math.floor(rand()*6),h=[27,15,36,48,15,27][i],w=31+rand()*9
 if(z>850&&z<1280&&row===0){
 box(world,0x92573e,x,5,z,19,10,40)
 for(let k=-16;k<=16;k+=4)box(world,glass,x-s*9.55,6,z+k,.1,4,3)
 for(let k=0;k<8;k++)box(world,k%2?white:red,x+4,3+k*6,z,3-k*.16,6,3-k*.16,round)
 continue}
 if(rand()<.12)continue
 box(world,blocks[i],x,h/2,z,17,h,w)
 box(world,0x645e55,x,h+.19,z,17.65,.42,w+.4)
 box(world,0xafa79a,x,h+1,z,7,2,9)
 for(let k of [-1,1]){
 box(world,steel,x+k*4,h+1,z+9,.7,2,.7)
 if(!row){
 let a=x-s*9.06
 box(world,0x4d5659,a,h*.54,z+k*w*.31,1.22,h*.88,4.1)
 for(let y=3;y<h;y+=3){
 box(world,0xcac1ae,a-s*.14,y,z+k*w*.31,1.36,1.12,4.29)
 box(world,0x83776a,a-s*.14,y+.63,z+k*w*.31,1.38,.13,4.32)}
 box(world,0x363f45,x-s*8.61,1.35,z+k*5,.32,2.7,2)
 box(world,0x71665d,x-s*9.34,2.9,z+k*5,2,.26,3.2)
 }}
 if(!row){
 for(let k=-14;k<16;k+=6){
 let a=x-s*10.8
 box(world,[0x8995a0,0x8e3023,0xe5e2da,0x364350][Math.floor(rand()*4)],a,.61,z+k,1.86,.87,4.2)
 box(world,glass,a,1.21,z+k,1.67,.62,2.66)}
 for(let d=-18;d<18;d+=6)box(world,asphalt,x+s*d,.008,z+23,6.2,.12,5)
 }
}
for(let k=0;k<26;k++){
 let g=group(),s=k%2?1:-1,c=[0x973329,0x273446,0xc1bdac,0xe0ac41][k%4]
 box(g,c,0,.68,0,1.84,.85,4.6,soft);box(g,glass,0,1.22,0,1.64,.72,2.72,soft);box(g,c,0,1.56,0,1.63,.1,2.5)
 for(let i of [-1,1])for(let j of [-1,1]){
 box(g,dark,i*.88,.42,j*1.45,.74,.24,.74,round).rotation.z=1.57
 box(g,j>0?lit:red,i*.62,.78,j*2.3,.46,.18,.05)}
 batch(g);cars.push({g,s,k})
}
layer="bridges"
for(let z of [360,1450]){
 box(world,0x968e7d,2,9,z,92,1.2,12)
 box(world,asphalt,2,9.64,z,92,.1,11)
 for(let x of [-21,-6,11,26])box(world,0xaa9e8f,x,4.2,z,2,8.6,7)
 for(let s of [-1,1]){
 box(world,steel,2,10.5,z+s*5.9,92,.16,.16)
 for(let x=-42;x<46;x+=2)box(world,steel,x,10,z+s*5.9,.13,1.1,.13)}
}
layer="wires"
for(let x of [0,5]){
 for(let z=-371;z<2029;z+=50){
 let a=x?9:(z>=-90&&z<95?-16:-4)
 box(world,0x777870,a,4.7,z,.24,9.5,.24)
 rod(world,dark,[a,7.53,z],[x,7.53,z],.085);rod(world,dark,[a,5.7,z],[x,7.53,z],.07)
 for(let k=0;k<10;k++)rod(world,dark,[x,6.35,z+5*k],[x,6.35,z+5*k+5],.036)
 for(let i=0;i<10;i++){
 let h=k=>6.65+.88*((k-5)/5)**2
 rod(world,dark,[x,h(i),z+i*5],[x,h(i+1),z+i*5+5],.03)
 rod(world,dark,[x,h(i),z+i*5],[x,6.35,z+i*5],.022)
 }
 }}
const weeds=new T.BufferGeometry(),blades=[]
for(let i=0;i<60;i++){
 let x=rand()*1.35,y=.1+rand()*.32,d=rand()*4
 blades.push(x,0,d,x+.04,0,d,x+rand()*.17,y,d+.07,x,0,d,x+rand()*.12,y,d+.04,x-.04,0,d)
}
weeds.setAttribute('position',new T.Float32BufferAttribute(blades,3));weeds.computeVertexNormals()
for(let d=-360;d<2040;d+=4)for(let a of [-4.5,-7,8,11])box(world,rand()>.45?0x879440:0xb5ab59,a,-.02,d,1,1,1,weeds)
layer='forest'
const conifer=new T.MeshStandardMaterial({map:leafMap,color:0x80966e})
const crown=new T.ConeGeometry(.5,1,13,6)
const pv=crown.attributes.position
for(let i=0;i<pv.count;i++){
 let k=.78+rand()*.45
 pv.setXYZ(i,pv.getX(i)*k,pv.getY(i)+rand()*.07,pv.getZ(i)*k)
}
crown.computeVertexNormals()
for(let i=0;i<1530;i++){
 let s=i%2?1:-1,d=-360+rand()*2400,x=(s>0?5:0)+s*(12+rand()**1.5*85),h=6+rand()*17
 box(world,0x534135,x,h*.3,d,.32,h*.65,.32)
 for(let j=0;j<3;j++)box(world,conifer,x,h*(.38+.2*j),d,h*(.41-j*.085),h*.56,h*(.41-j*.085),crown).rotation.y=rand()*6.28
 if(i%2===0)box(world,greens[i%3],(s>0?5:0)+s*(6+rand()*5),.55,d,3.5,2.4,4,leaf)
 if(i%11===0)box(world,0x466344,x+s*92,-12,d,130,38+rand()*65,110,leaf)
}
layer='fixed'
// Station throat and the depot road converge just beyond the parked wagons.
for(let d=-1140;d<90;d+=3){
 let x=spur(d)
 box(world,ballast,x,.006,d,4.2,.17,3.15).rotation.y=branchHeading(d)-angle(d)
 for(let j=-1.5;j<1.5;j+=.75)box(world,0x695b50,spur(d+j),.142,d+j,2.64,.12,.27).rotation.y=branchHeading(d+j)-angle(d+j)
 for(let s of [-1,1])rod(world,steel,[spur(d-1.5)+s*.76,.276,d-1.5],[spur(d+1.5)+s*.76,.276,d+1.5],.125)
 rod(world,dark,[spur(d-1.5),6.35,d-1.5],[spur(d+1.5),6.35,d+1.5],.035)
 if(d%30===0&&d<-65){
 box(world,steel,x-4,4,d,.19,8,.19)
 rod(world,steel,[x-4,7,d],[x,6.45,d],.09)}
}
const depotStart=world.children.length
for(let d=-290;d<=-218;d+=6){
 for(let s of [-1,1]){
 box(world,0x954f38,side+s*4.5,4,d,.45,8,6.22)
 box(world,glass,side+s*4.77,5,d,.17,2,4.9)
 box(world,0xb7b9b3,side+s*4.8,4,d,.17,8,.27)
 }
 box(world,0x596066,side,8.3,d,10,.63,6.4)
 box(world,lit,side,7.9,d,4,.09,.22)
}
box(world,0x303f48,side,7.62,-214.6,9.7,1.6,.38)
label(world,'ТЧ • ВОСКРЕСЕНСК',side,7.66,-214.35,7,.98)
// Service apron, workshops and spare rail stacks.
const cement=new T.MeshStandardMaterial({color:0xb6aea1,map:surface('grain'),roughness:.91})
for(let d=-306;d<110;d+=6){
 box(world,cement,-13,-.071,d,24,.12,6.03)
 for(let s of [-1,1])box(world,0xd4b957,spur(d)+s*2.7,.015,d,.1,.02,5.75).rotation.y=branchHeading(d)-angle(d)
 if(d<-214||d>-92)continue
 box(world,0xae654a,16,4.75,d,8,9.5,6.05)
 box(world,0x43494c,15.7,9.68,d,9,.46,6.2)
 box(world,0xb6ada0,11.9,4.56,d+.05,.32,9.13,.37)
 for(let k=0;k<4;k++){
 box(world,glass,11.93,6.23,d+k*1.25-2.1,.2,2.1,1.08)
 box(world,0x908582,11.79,6.23,d+k*1.25-2.1,.07,.07,1.13)
 }
 box(world,0x616362,11.78,2,d,.36,4,4.6)
 for(let k=0;k<8;k++)box(world,0x474949,11.54,.4+k*.45,d,.1,.052,4.6)
 if(d%24===0){
 box(world,steel,side-6.5,4.3,d,.14,8.6,.14)
 box(world,steel,side-6.5,8.6,d,.28,.16,2)
 for(let k of [-.65,.65])box(world,lit,side-6.5,8.44,d+k,.5,.18,.61)
 }
}
for(let d of [-191,-157,-128]){
 let x=side-6
 for(let k=0;k<5;k++)for(let j=0;j<3;j++)
 box(world,k%2?0x53463a:0x685a4b,x+j*.34,.13+k*.24,d,.32,.21,3.8)
}
for(let d of [-198,-151]){
 box(world,0x285365,11.45,8.61,d,.31,1.55,15)
 label(world,'ДЕПО  •  ВОСКРЕСЕНСК',11.24,8.6,d,13.7,1.12,'white',-Math.PI/2)
}


for(let m of world.children.slice(depotStart))m.position.z-=770
for(let d=-666;d<-110;d+=8){
 for(let side of [-1,1]){
 let x=side<0?-22:14
 box(world,0x585954,x,1,d,.115,2,.115)
 for(let y of [.4,1.1,1.85])box(world,0x494941,x,y,d,.11,.08,8.15).rotation.y=angle(d)
 if(d%32===0)box(world,greens[1],x+side*2,2,d,5,5,5,leaf)
 }
}
// Approximate river crossings on the Kolomna and Shchurovo approaches.
const rivers=[23900,29100]
const riverTexture=surface('grain')
riverTexture.repeat.set(28,16)
const water=new T.MeshStandardMaterial({color:0x426e85,map:riverTexture,roughness:.27,metalness:.18})
for(const mid of rivers){
 box(world,water,0,-.06,mid,810,.16,192)
 for(let t=-96;t<96;t+=12){
 let d=mid+t
 box(world,0x535f64,2.5,.015,d,11,.17,12.65)
 for(let x of [-2.9,7.9]){
 const c=0x455b60
 rod(world,c,[x,.28,d],[x,8.5,d],.29)
 rod(world,c,[x,8.5,d],[x,8.5,d+12],.41)
 rod(world,c,[x,.34,d],[x,.34,d+12],.38)
 rod(world,c,[x,.4,d],[x,8.4,d+12],.21)
 rod(world,c,[x,8.4,d],[x,.4,d+12],.21)
 rod(world,steel,[x,1.4,d],[x,1.4,d+12],.07)
 }
 rod(world,steel,[-2.9,8.48,d],[7.9,8.48,d],.34)
 rod(world,steel,[-2.9,8.48,d],[7.9,8.48,d+12],.19)
 }
}

const rail=railway(R),routeX=d=>bend(d)+rail.offset(d)
const routeAngle=d=>Math.atan((routeX(d+1)-routeX(d-1))/2)
const inYard=d=>rail.yards.some(y=>d>y.a-75&&d<y.b+75)
const onRoad=d=>rail.roads.some(a=>Math.abs(a-d)<60)
const crossings=[]
for(const d of rail.roads){
 box(world,asphalt,2.5,.14,d,97,.32,9)
 for(let i=-43;i<47;i+=5)box(world,white,i,.311,d,2.7,.02,.13)
 const gates=[]
 for(const s of [-1,1]){
  const x=2.5+11*s
  box(world,white,x,.323,d+s*2, .28,.02,3.8)
  box(world,steel,x,.97,d+4.4*s,.5,1.6,.48)
  const arm=group();arm.position.set(x+bend(d+4.4*s),1.58,d+4.4*s)
  for(let i=0;i<8;i++)box(arm,i%2?white:red,0,0,-s*(i+.5)*.57,.14,.18,.58)
  const lamp=new T.MeshBasicMaterial()
  for(let i of [-1,1]){
   box(world,white,x,3.7,d+5*s,.13,1.8,.18).rotation.x=i*.83
   box(world,dark,x,2.63,d+5*s+i*.27,.21,.53,.53,round).rotation.z=1.57
   box(world,lamp,x+.13*s,2.63,d+5*s+i*.27,.22,.33,.33,round).rotation.z=1.57
  }
  box(world,steel,x,1.83,d+5*s,.1,3.6,.1)
  const car=cars[s>0?0:1].g.clone();scene.add(car)
  gates.push({arm,car,s,lamp,u:-36+(s>0?15:0)})
 }
 crossings.push({d,gates,angle:1})
}
for(const [a,b,l] of rail.works){
 for(const [d,t] of [[a-900,String(l)],[a,'Н'],[b,'К']]){
  box(world,steel,-2.36,1.4,d,.1,2.8,.1)
  box(world,0xffbe13,-2.36,2.6,d,1.3,1,.1)
  label(world,t,-2.36,2.6,d-.07,1.2,.83,'black',Math.PI)
 }
 for(let d=a;d<b;d+=12){
  box(world,0xff6721,-2,.65,d,.15,1.25,.15)
  box(world,white,-2,1,d,.16,.17,.16)
  if(d%48===a%48){
   for(let i of [-1,1])box(world,dark,-3+i*.14,.38,d,.19,.76,.25)
   box(world,0xff6100,-3,1.05,d,.59,.65,.38)
   box(world,white,-3,1,d,.61,.09,.41)
   box(world,0xc38963,-3,1.51,d,.29,.32,.28)
   box(world,0xffb400,-3,1.72,d,.4,.19,.4,round)
   for(let i=0;i<5;i++)box(world,steel,-5,.26+i*.17,d,2.4,.15,.46)
  }
 }
}
for(const y of rail.yards){
 const mid=(y.a+y.b)/2
 for(let d=y.a+40;d<y.b;d+=52){
  for(const s of [-1,1]){
   const x=s<0?-34:y.count*5+23
   if(Math.cos(d*.17)>0){
    const h=5+Math.abs(Math.sin(d))*9
    box(world,blocks[Math.floor(d/52+100)%blocks.length],x,h/2,d,17,h,30)
    box(world,steel,x,h,d,17.4,.4,30.4)
   }
   for(let j=0;j<5;j++){
    const a=x-11*s+Math.sin(d+j)*2
    box(world,0x443733,a,2.4,d+j*7,.38,4.8,.38)
    box(world,greens[j%3],a,5,d+j*7,4.5,6,5,leaf)
   }
  }
 }
 if(y.park){
  for(let d=y.a+135;d<y.b;d+=320){
   box(world,steel,-2.2,2,d,.12,4,.12)
   box(world,0x18488c,-2.2,3.6,d,3.3,.96,.16)
   label(world,y.name.toUpperCase(),-2.2,3.6,d-.1,3.1,.71,'white',Math.PI)
  }
 }
 for(let d=y.a;d<y.b;d+=48){
  for(const x of [0,5]){
   rod(world,dark,[x,6.35,d],[x,6.35,Math.min(y.b,d+48)],.038)
   rod(world,dark,[x,8.6,d],[x,6.35,d],.04)
  }
  const edge=y.count*5+2
  box(world,steel,edge,4.4,d,.32,8.8,.32)
  box(world,steel,-16,4.4,d,.32,8.8,.32)
  box(world,steel,(edge-16)/2,8.6,d,edge+16,.35,.4)
 }
 for(let j=2;j<y.count-Number(y.loop);j+=2){
  for(let k=-6;k<=6;k++){
   let d=mid+k*14
   if(d<y.a+j*67||d>y.b-j*67)continue
   let x=j*5,c=[0x864532,0x3e675f,0x693d31][(j+6+k)%3]
   box(world,c,x,2.55,d,3,2.65,13.55)
   box(world,dark,x,3.9,d,2.73,.1,13)
   for(let i=-6;i<=6;i+=2)box(world,steel,x-1.52,2.55,d+i,.09,2.7,.13)
   for(let i of [-5,5])box(world,dark,x,.85,d+i,2.85,1.08,3.6)
  }
 }
}
// Stream the turnout geometry in short sections using reusable instanced buffers.
const trackMesh=new T.InstancedMesh(cube,flat,36000),matrix=new T.Object3D(),tint=new T.Color()
trackMesh.frustumCulled=false;trackMesh.count=0;scene.add(trackMesh)
let centerTile
function sidings(z){
 const tile=Math.round(z/60)*60
 if(tile===centerTile)return
 centerTile=tile;trackMesh.count=0
 function piece(x,y,d,w,h,l,a,c){
  const i=trackMesh.count++
  matrix.position.set(x,y,d);matrix.rotation.y=a;matrix.scale.set(w,h,l);matrix.updateMatrix()
  trackMesh.setMatrixAt(i,matrix.matrix);trackMesh.setColorAt(i,tint.set(c))
 }
 for(const p of rail.paths){
  if(p.b<tile-300||p.a>tile+300)continue
  const far=p.at((p.a+p.b)/2)>24
  const stride=far?12:4
  for(let d=Math.max(p.a,p.a+Math.floor((tile-300-p.a)/stride)*stride);d<p.b&&d<tile+300;d+=stride){
   const b=Math.min(p.b,d+stride),x1=p.at(d)+bend(d),x2=p.at(b)+bend(b)
   const x=(x1+x2)/2,u=(d+b)/2,a=Math.atan((x2-x1)/(b-d)),l=Math.hypot(x2-x1,b-d)
   piece(x,.01,u,4.5,.17,l+.3,a,0x736b60)
   if(!far)for(let i=0;i<5;i++)piece(x1+(x2-x1)*i/5,.14,d+(b-d)*i/5,2.8,.12,.27,a,0x6a5849)
   for(let s of [-1,1]){
    piece(x+s*.76,.227,u,.12,.17,l+.04,a,0x6c4231)
    piece(x+s*.76,.316,u,.123,.036,l+.04,a,0xb9c0c1)
   }
   piece(x,6.35,u,.045,.045,l+.03,a,0x242522)
   if(d===p.a||b===p.b){
    const nose=d===p.a?d:b
    const base=p.at(nose)+bend(nose)
    const dir=d===p.a?1:-1
    for(const side of [-1,1]){
     piece(base+side*.67,.312,nose+dir*2.7,.065,.044,5.4,angle(nose)-dir*side*.03,0x93989b)
    }
    piece(x+1.85,.29,u,.6,.35,1,a,0x313336)
    piece(x,.24,u,3.7,.11,.14,a,0x98989a)
    if(p.dead&&b===p.b&&p.len<p.b-p.a)piece(x,1,u,3,1,.4,a,0xbb3429)
   }
  }
 }
 trackMesh.instanceMatrix.needsUpdate=true
 if(trackMesh.instanceColor)trackMesh.instanceColor.needsUpdate=true
}

const signals=[]
const lineSignals=rail.blocks
for(let d of [...legs.map(l=>l.signal),...lineSignals]){
 const l=legs.find(l=>l.signal===d),sh=!!l,reverse=sh&&l.back,face=reverse?1:-1
 const x=sh?((l===legs.at(-1)?0:spur(d))+face*2.52):rail.offset(d)-2.83,lamps={}
 const height=sh?2.45:4.4
 box(world,steel,x,height/2,d,.17,height,.17,round)
 box(world,dark,x,height,d,.73,sh?1.32:3.1,.45)
 box(world,0xddd8c6,x,height-(sh?1.17:2.18),d,.76,.38,.16)
 label(world,sh?l.id:String(lineSignals.indexOf(d)+1),x,height-(sh?1.17:2.18),d+.095*face,.65,.31,'#101722',reverse?0:Math.PI)
 for(let [j,key] of (sh?['white','blue']:['green','yellow','red','yellow2','moon']).entries()){
 let m=lamps[key]=new T.MeshBasicMaterial(),y=height+(sh?.28:.55)-j*.55
 box(world,steel,x,y,d+face*.24,.51,.12,.51,round).rotation.x=1.57
 box(world,m,x,y,d+face*.32,.4,.11,.4,round).rotation.x=1.57
 box(world,dark,x,y+.25,d+face*.44,.58,.05,.5)
 }
 if(!sh&&(d===10400||d===44400||d===78400)){
  lamps.stripe=new T.MeshBasicMaterial()
  box(world,lamps.stripe,x,height-1.83,d-.28,1.08,.16,.13)
 }
 if(sh){
 for(let j=0;j<4;j++)box(world,j%2?0xb22421:white,x,.26+j*.26,d,.205,.26,.205,round)
 }
 signals.push({d,lamps,l})
}
for(let [station,point] of R.points.entries()){
 const start=world.children.length
 let base=point-2400+(station===0?400:0)
for(let k=(2290+base);k<(2435+base);k+=5)box(world,0xafaba1,-5,.38,k,6,.86,5.1)
for(let a=(2290+base);a<(2435+base);a+=5){
 box(world,0xffdb65,-2.48,.825,a,.18,.024,5.08)
 box(world,steel,-4.88,4.52,a,5,.22,5.11)
 box(world,red,-2.37,4.47,a,.07,.29,5.09)
 box(world,lit,-3.65,4.39,a,.24,.055,2.1)
 if(a%10===0){
 box(world,steel,-5,.5+2,a,.21,4,.21)
 for(let s of [-1,1])rod(world,steel,[-5+rail.offset(point),3.12,a],[-5+rail.offset(point)+1.6*s,4.47,a],.12)
 box(world,0x743c23,-5,1.42,a+2,.63,.1,2.4)
 for(let s of [-1,1])box(world,dark,-5,1.1,a+2+s,.49,.59,.14)
 }
}
for(let a=(2370+base);a<=(2390+base);a+=5){
 box(world,0xefe9d2,-10,3,a,7,6,5.1)
 box(world,0x71463d,-10,6,a,8,.6,5.1)
 box(world,glass,-6.47,2.45,a,.14,2.4,2.96)
}
for(let a of [2320+base,2360+base,2400+base]){
 box(world,0x20486d,-2.55,3.87,a,.09,.78,4.6)
 label(world,R.stations[station].toUpperCase(),-2.49,3.87,a,4,.56,'white',1.57)
}
label(world,R.stations[station].toUpperCase(),-6.42,4,2380+base,7,1.3,'black',1.57)
 for(const m of world.children.slice(start))if(!m.userData.aligned)m.position.x+=rail.offset(point)
}
// Batch repeated meshes by geometry and material.
function batch(g){
 let bins={}
 for(let m of [...g.children].reverse())if(m.isMesh&&!m.material.transparent){
 let id=(m.userData.layer||'')+'-'+(g===world?Math.floor(m.position.z/80):0)+'-'+m.geometry.id+'-'+(g===world&&!m.material.map&&!m.material.isMeshBasicMaterial?'flat':m.material.id);(bins[id]??=[]).push(m);m.parent=null}
 g.children=g.children.filter(m=>m.parent===g)
 for(let list of Object.values(bins)){
 let m=new T.InstancedMesh(list[0].geometry,g===world&&!list[0].material.map&&!list[0].material.isMeshBasicMaterial?flat:list[0].material,list.length)
 list.forEach((v,i)=>{if(m.material===flat)m.setColorAt(i,v.material.color);v.updateMatrix();m.setMatrixAt(i,v.matrix)});m.receiveShadow=true;m.castShadow=g!==world||list[0].geometry===leaf||list[0].geometry===crown||list[0].userData.layer==="fixed";g.add(m);m.userData.z=list[0].position.z;m.userData.layer=list[0].userData.layer}
}
for(let m of world.children){
 if(m.userData.aligned)continue
 let d=m.position.z,a=angle(d)
 m.position.x+=bend(d)
 if((Math.abs(m.position.x-bend(d))<9&&m.scale.z<10)||m.scale.z>=6&&m.scale.z<6.4){
 m.rotateOnWorldAxis(new T.Vector3(0,1,0),a)
 if(m.geometry===cube&&m.scale.z>=5)m.scale.z/=Math.cos(a)
 }
}
batch(world);for(let {g} of consist)batch(g)
function place(g,d,x=0,reverse=0){
 g.position.set(bend(d)+x,0,d);g.rotation.y=angle(d)+reverse*Math.PI
}
const opposing=consist.slice(0,10).map(({g,a})=>{
 let copy=g.clone(true);scene.add(copy)
 return {g:copy,a}
})
let incoming=360+Math.random()*380,otherSpeed=17+Math.random()*10,passGain=0
function passing(dt){
 if(phase==='run'){incoming-=dt*otherSpeed;if(!passing.sounded&&incoming-z<=100){play('horn');passing.sounded=true}}
 if(incoming<z-350){passing.sounded=false;incoming=z+1550+Math.random()*1600;otherSpeed=16+Math.random()*12}
 passGain=Math.max(0,1-Math.abs(incoming+65-z)/165)
 for(let [i,{g,a}] of opposing.entries()){
 let d=incoming-a
 g.visible=Math.abs(d-z)<230
 if(!g.visible)continue
 if(i<2){
 place(g,d+(i?-8.5:8.5),5,i?0:1);g.translateZ(8.5)
 for(let child of g.children)if(child.isGroup)child.scale.y=.98
 }else place(g,d,5,1)
 }
}
const express=[]
for(let j=0;j<7;j++){
 const g=group()
 box(g,white,0,2.65,0,3.18,3.35,22.7,soft)
 box(g,steel,0,4.27,0,3.13,.37,22.55,soft)
 box(g,red,0,1.66,0,3.21,.56,22.75)
 for(let s of [-1,1]){
  for(let k=-8;k<=8;k+=2)box(g,glass,s*1.6,3,k,.08,1.04,1.6)
  for(let k of [-10,10])box(g,red,s*1.6,2.61,k,.08,2.82,1.12)
  box(g,dark,0,.91,s*7.9,2.84,1.16,4.2)
 }
 if(!j){
  box(g,red,0,2.61,11,3.26,3.36,1.7,soft)
  box(g,glass,0,3.29,11.86,2.89,1.23,.12)
  for(let x of [-1,1])box(g,lit,x,2,11.91,.56,.27,.15)
 }
 batch(g);express.push(g)
}
const freight=consist.slice(0,10).map(({g,a})=>{const copy=g.clone();scene.add(copy);return {g:copy,a}})
function networkView(dt){
 sidings(z)
 const active=rail.events.find(e=>!e.clear&&Math.abs(z-e.d)<2900)
 express.forEach((g,i)=>{
  g.visible=!!active?.pass&&active.active&&Math.abs(active.head-i*23-z)<275
  if(g.visible)place(g,active.head-i*23)
 })
 for(const {g,a} of freight){
  g.visible=!!active&&!active.pass&&Math.abs(active.head+a-z)<270
  if(g.visible)place(g,active.head+a,0,a===-34?1:0)
 }
 if(active?.pass&&active.active&&!active.horn&&active.head>z-95){
  active.horn=true;play('horn')
 }
 if(active?.pass&&active.active)passGain=Math.max(passGain,1-Math.abs(active.head-z-70)/180)
 for(const c of crossings){
  const d=c.d
  if(Math.abs(d-z)>1100)continue
  const state=rail.crossing(d,z,incoming,c.angle,dt)
  const close=state.closed
  c.angle=state.angle
  for(const gate of c.gates){
   const {car,arm,lamp,s}=gate
   arm.rotation.x=s*c.angle*1.47
   lamp.color.set(close&&Math.floor(elapsed*3)%2?0xff2211:0x331618)
   if(gate.u>-14||(!close&&c.angle===1))gate.u+=dt*9
   else gate.u=Math.min(-14,gate.u+dt*9)
   if(gate.u>47)gate.u=-47
   car.position.set(bend(d)-s*gate.u,.31,d+s*2.15)
   car.rotation.y=-s*Math.PI/2
  }
 }
}

function inDepot(){return !coupled&&phase!=='reverse'&&phase!=='contact'}
function backwards(){return cabB}

let elapsed=0
function traffic(dt){
 elapsed+=dt;passing(dt);networkView(dt)
 for(let {g,a,reverse,wagon} of consist){
 let d=(wagon&&!coupled?-12:z)+a,mid=wagon?d:d+(reverse?8.5:-8.5)
 place(g,mid,rail.offset(mid),reverse);g.rotation.y=routeAngle(mid)+reverse*Math.PI
 if(!wagon&&inDepot()){g.position.x=lateral(mid);g.rotation.y=branchHeading(mid)+reverse*Math.PI}
 if(!wagon)g.translateZ(8.5)
 g.visible=(!inside||!!wagon&&phase==='reverse')&&(!wagon||a> -160)
 }
 for(let {g,s,k} of cars){
 let d=((elapsed*11*s+k*119+3400)%3100)-300;d+=Math.round((z-d)/3100)*3100
 g.visible=Math.abs(d-z)<220&&d>145&&!ruralAt(d)&&!inYard(d)&&!onRoad(d)
 if(g.visible)place(g,d,(s>0?5:0)+s*(k%3?14:19),s<0?1:0)
 }
 let eye=backwards()?z-33:z
 place(train,eye,rail.offset(eye),backwards()?1:0);train.rotation.y=routeAngle(eye)+(backwards()?Math.PI:0)
 if(inDepot()){train.position.x=lateral(eye);train.rotation.y=branchHeading(eye)+(backwards()?Math.PI:0)}
}
for(let s of [-1,1]){
 box(cab,0x242526,s*1.54,3.77,1.25,.25,2,.26)
 rod(cab,dark,[s*1.2,3.04,1.26],[s*.89,3.33,1.26],.016)
 rod(cab,dark,[s*1.24,3.04,1.26],[s*.66,3.54,1.26],.019)
}
box(cab,dark,0,4.29,1.24,4,.29,.26)
const system=new Drive()
let cabB=false,eb=0,detail='',cabButtons=[],valveButtons=[],lastHot=false,lastSlip=false
const switchNames=['АКБ','ВК','ТП','БВ','МК','МВ','РЕВ','ОТП']
function showCab(value){
 inside=value;cab.visible=value;document.body.classList.toggle('inCab',value)
 hud()
}
function handover(destination=!cabB,after=null){
 if(v>.01||power||eb||shunting())return tip('Остановитесь и переведите контроллер в ноль')
 if(destination===cabB){after?.();return}
 const letter=destination?'Б':'А'
 menu('Переход в кабину '+letter,'Локомотив закреплён на время перехода. Управление будет передано другой секции.')
 const transfer=btn(modal,'Занять кабину '+letter,()=>{
  cabB=destination;modal.close();showCab(true);play('relay')
  after?.();hud();tip('Управление из кабины '+letter)
 },'gold')
 modal.insertBefore(transfer,modal.querySelector('hr'))
}
function controller(n){
 n=Math.round(T.MathUtils.clamp(n,-10,shunting()?2:10))
 if(!n){eb=power=0;controls();return}
 if(next()!==-1||(!shunting()&&phase!=='run')||incident||done)return tip('Сначала выполните задание рейса')
 if(cabB!==(phase==='reverse'||phase==='setback'))return tip('Перейдите в нужную кабину на стоянке')
 if(n<0&&(phase!=='run'||v<.65||!live()))return tip('ЭДТ доступен на линии при питании и скорости выше 3 км/ч')
 if(system.hot)return tip('Сработала тепловая защита. Охладите ТЭД')
 if(auxiliary()?auxPos>2||tc>.2:brake>.08||valve!==2)return tip('Выберите II и дождитесь отпуска')
 if((power&&n<0)||(eb&&n>0)){power=eb=0;controls();return tip('Ноль · повторите набор нужного режима')}
 power=Math.max(n,0);eb=Math.max(-n,0)
 controls()
}
function chooseValve(i){
 if(next()!==-1)return tip('Завершите запуск')
 if(!auxiliary())return setValve(i)
 auxPos=i;if(i>2)power=eb=0
 play('air');controls();hud()
}
function panelRow(a,b,style=''){return '<span class="'+style+'">'+a+'<em>'+b+'</em></span>'}
function gauge(id,title,a,b,c){
 $(id).innerHTML='<span><small>'+title+'</small>'+a+'</span>'+b+c
}
function showDetails(which){
 detail=which
 menu(['МПСУиД · электропривод','БЛОК · поездная информация','Двигатели и пневматика'][which-1],'<section id="detailGrid"></section>')
 if(which===3)btn(modal,'Переключить вентиляцию',()=>{system.cooling=!system.cooling;detailValues()})
 detailValues()
}
function detailValues(){
 if(!detail||!modal.open||!$('detailGrid'))return
 let m=system
 const rows=[
 [['Режим',m.actual],['Сеть',Math.round(m.volts)+' В'],['Ток сети',Math.round(m.amps)+' А'],['Мощность',Math.round(m.kw)+' кВт'],['Усилие',Math.round(m.force)+' кН'],['Ток ТЭД',Math.round(m.motorAmps)+' А'],['Контроллер',(power-eb)*10+'%'],['Возврат в сеть',m.returned.toFixed(2)+' кВт·ч'],['На реостатах',m.dissipated.toFixed(2)+' кВт·ч']],
 [['Кабина',cabB?'Б':'А'],['Скорость',(v*3.6).toFixed(1)+' км/ч'],['Допустимая',speedLimit()+' км/ч'],['Сигнал',$('aspect').textContent],['До сигнала',$('range').textContent],['Положение',(z/1000).toFixed(3)+' км'],['Автоторможения',overspeeds],['Следующий пункт',phase==='run'?R.stations[stop]:'Воскресенск']],
 [['Секция А',m.temps[0].toFixed(1)+' °C'],['Секция Б',m.temps[1].toFixed(1)+' °C'],['Вентиляция',on[5]&&live()?m.cooling?'Полная':'Пониженная':'Откл.'],['Защита',m.hot?'Охлаждение до 103 °C':'Отключение при 144 °C'],['Вращение',Math.round(m.rpm)+' об/мин'],['Сцепление',m.slip?'Боксование':m.wet?'Влажно':'Сухо'],['Песок',m.sand.toFixed(0)+'%'],['ГР / ТМ',air.toFixed(1)+' / '+pipe.toFixed(1)+' бар'],['УР / ТЦ',ur.toFixed(1)+' / '+cylinder().toFixed(1)+' бар']]
 ][detail-1]
 $('detailGrid').innerHTML=rows.map(([a,b])=>'<div>'+a+'<output>'+b+'</output></div>').join('')
}
function speedLimit(){return phase==='run'?approach():shunting()?yardLimit():0}
function cylinder(){return auxiliary()?tc:brake*.76}
function refreshDesk(){
 const m=system,hot=Math.max(...m.temps),p=power-eb
 let active=auxiliary()?auxPos:valve
 let warning=m.hot?'ПЕРЕГРЕВ':m.slip?'БОКСОВАНИЕ':hot>=113?'НАГРЕВ':m.sanding>0?'ПЕСОК':m.wet?'ВЛАЖНО':'НОРМА'
 gauge('mp','МПСУиД','<em>'+Math.round(m.volts)+' В</em>',panelRow('<output>'+Math.round(m.force)+' кН</output>',Math.round(m.amps)+' А'),panelRow(m.actual,''))
 gauge('blok','БЛОК','<b class="signalLamp"></b>',panelRow('<output>'+Math.round(v*3.6)+' км/ч</output>','/ '+speedLimit()),panelRow($('range').textContent,alsn().label))
 $('blok').style.setProperty('--lamp',alsn().color)
 gauge('engine','ТЭД','<em>'+Math.round(hot)+' °C</em>',panelRow(warning,'',hot>=113||m.slip?'warn':''),panelRow('ГР '+air.toFixed(1),'ТМ '+pipe.toFixed(1)))
 $('notch').textContent=p>0?'Тяга '+p*10+'%':p<0?'ЭДТ '+(-p*10)+'%':'Ноль'
 $('handle').value=p
 $('valveType').textContent=(auxiliary()?'КВТ ':'КМ ')+positions[active]
 $('pressure').textContent='УР '+ur.toFixed(1)+' · ТЦ '+cylinder().toFixed(1)
 $('sand').textContent=m.sanding>0?'Песок '+Math.ceil(m.sanding)+' с':'Песок'
 $('walk').textContent='Кабина '+(cabB?'Б':'А')
 $('regen').textContent=m.mode==='auto'?'Авто ЭДТ':'Реостат'
 $('regen').classList.toggle('active',m.mode==='resistor')
 cabButtons.forEach((b,i)=>{
  b.classList.toggle('active',i===2?raised.some(Boolean):on[i])
  b.classList.toggle('due',i===next())
  b.setAttribute('aria-pressed',String(i===2?raised.some(Boolean):on[i]))
 })
 valveButtons.forEach((b,i)=>b.classList.toggle('selected',active===i+1))
}
function initDesk(){
 switchNames.forEach((name,i)=>{
  let b=btn($('bank'),name,()=>toggle(i),'rocker')
  b.title=names[i];b.setAttribute('aria-label',names[i]);cabButtons.push(b)
 })
 for(let i=1;i<=6;i++){
  let b=btn($('brakes'),positions[i],()=>chooseValve(i),i===6?'emergency':'')
  $('brakes').insertBefore(b,$('sand'));valveButtons.push(b)
 }
 $('handle').oninput=e=>{controller(+e.target.value);refreshDesk()}
 $('neutral').onclick=()=>controller(0)
 $('traction').onclick=()=>controller(power-eb+1)
 $('electric').onclick=()=>controller(power-eb-1)
 $('sand').onclick=()=>{if(!on[0]||air<3)return tip('Нет питания или воздуха');if(!system.scatter())return tip('Песок закончился');play('air')}
 $('regen').onclick=()=>{system.mode=system.mode==='auto'?'resistor':'auto';tip(system.mode==='auto'?'Рекуперация с переходом на реостат':'Принудительное реостатное торможение')}
 $('walk').onclick=()=>handover()
 ;['mp','blok','engine'].forEach((id,i)=>$(id).onclick=()=>showDetails(i+1))
 modal.addEventListener('close',()=>detail='')
}
function updateDrive(dt){
 system.update(dt,{v,z,raised:raised.some(Boolean),live:live(),fan:on[5],traction:power,electric:eb,shunt:shunting(),load:R.force,limit:R.power})
 if(system.hot!==lastHot){
  lastHot=system.hot
  if(lastHot){power=eb=0;controls();play('alert');tip('Перегрев ТЭД · тяга отключена. Включите полное охлаждение.',5000)}
  else tip('Защита снята · можно набирать тягу')
 }
 if(system.slip&&!lastSlip){play('alert');tip('Боксование · сбросьте тягу или подайте песок')}
 lastSlip=system.slip
}

const svg=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
$('view').innerHTML=svg('M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0')
$('panel').innerHTML=svg('M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10M10 4h4v4h-4zM14 10h4v4h-4zM6 16h4v4H6z')
$('pause').innerHTML=svg('M8 5h2v14H8zM15 5h2v14h-2z')
$('horn').innerHTML=svg('M3 9h6l9-5v16l-9-5H3zM21 7v10M6 15v4h4v-3')
let v=0,z=-934,air=0,pipe=0,power=0,brake=0,valve=2,ur=5.1,inside=false,yaw=-.73,pitch=.062,drag,timeout,done=false
const raised=[false,false],positions=['','I','II','III','IV','V','VI'],modes=['','Отпуск и зарядка','Поездное','Без питания','С питанием','Служебное','Экстренное']
function setValve(i){
 if(safety.tripped&&i!==6)return tip('ЭПК · восстановление после остановки')
 if(phase==='run'&&supervised&&v*3.6>=approach()-.3&&i<5)return tip('Автоторможение до разрешённой скорости')
 if(i!==valve)play([1,2,5,6].includes(i)?'air':'relay')
 valve=i
 if(i!==2)power=eb=0
 controls()
}
const auxiliary=()=>!coupled&&phase!=='contact'
function pneumatics(dt){
 tc=T.MathUtils.damp(tc,auxiliary()?[0,0,0,1.1,1.75,2.65,3.8][auxPos]:0,auxPos===1?4:1.8,dt)
 if(!on[4])return
 if(!on[7]){pipe=T.MathUtils.damp(pipe,5.1,1,dt);ur=pipe;return}
 if(valve===1)ur=Math.min(5.5,ur+dt*1.1)
 if(valve===2)ur=T.MathUtils.damp(ur,5.1,1,dt)
 if(valve===3)ur=Math.max(0,Math.min(pipe,ur)-dt*.018)
 if(valve===5)ur=Math.max(0,ur-.29*dt)
 if(valve===6)ur=Math.max(0,ur-2*dt)
 pipe=T.MathUtils.damp(pipe,ur,valve===6?4:1.55,dt)
 brake=T.MathUtils.damp(brake,T.MathUtils.clamp((5.1-pipe)*2.65,0,5),valve===6?2:.98,dt)
}
const names=['Аккумуляторная батарея','Вспомогательный компрессор','Токоприёмники','Быстродействующий выключатель','Главные компрессоры','Мотор-вентиляторы','Реверсор вперёд','Отпуск тормозов'],on=names.map(()=>false)
function tip(t,ms=2500){clearTimeout(timeout);$('tip').textContent=t;timeout=setTimeout(()=>$('tip').textContent='',ms)}
function next(){return on.findIndex((a,i)=>!a&&!(i===3&&incident))}
function toggle(i){
 if(incident)return tip("Сначала устраните неисправность")
 if(on[i]){
 if(i===2){raised.fill(!raised.some(Boolean));play('air');hud();return}
 if(v>.01||power||eb||shunting())return tip('Завершите манёвр и остановите поезд')
 on.fill(false,i);if(i<=2)raised.fill(false);brake=0;if(i<=1)air=pipe=0
 }else{
 if(i!==next())return tip('Сначала — '+names[next()])
 if(waiting())return tip('Дождитесь зарядки')
 play(i===2?"air":"relay");on[i]=true;if(i===2)raised.fill(true);if(i===7){brake=0;setValve(2)}
 }
 hud()
}
function waiting(){return next()===2&&air<5||next()===6&&pipe<5}
$('go').onclick=()=>toggle(next())
function hud(){
 let n=next(),drive=n<0
 $('start').style.display=drive?'none':'block';$('drive').style.display=drive?'grid':'none'
 $('step').textContent='ЗАПУСК ЭЛЕКТРОВОЗА　'+(n+1)+' / 8'
 $('title').textContent=names[n]||''
 const caption=waiting()?'Зарядка · '+(n===2?air:pipe).toFixed(1)+' / 5,0 бар':svg('M12 2v10M7 5a9 9 0 1 0 10 0')+(['Включить АКБ','Включить ВК','Поднять','Включить БВ','Включить МК','Включить','Вперёд','Отпустить'][n]||'')
 if($('go').dataset.caption!==caption){$('go').dataset.caption=caption;$('go').innerHTML=caption}
 $('speed').textContent=Math.round(v*3.6);$('dial').style.setProperty('--v',3+v*9+'deg')
 $('meters').innerHTML='<span>'+ Math.round(system.volts)+' В</span><small>СЕТЬ</small><br><span>'+air.toFixed(1)+' бар</span><small>ГР</small><br><span>'+pipe.toFixed(1)+' бар</span><small>ТМ</small>'

 if(drive)$('valve').textContent=auxiliary()?'КВТ · ТЦ '+tc.toFixed(1)+' бар':'КМ · '+modes[valve]+' · УР '+ur.toFixed(1)
 mission();if(inside){
 refreshDesk()
 if(n!==-1){$('mission').hidden=false;job(waiting()?caption:((n+1)+'/8 · '+names[n]))}
 }
}
function btn(parent,t,fn,c=''){let b=document.createElement('button');b.textContent=t;b.onclick=fn;b.className=c;parent.append(b);return b}
let phase='request',coupled=false,stop=1,incident='',ack=false,checked=false,checkSpeed=0,dwell=0,previousSignal='',action=null
$('route').onclick=()=>{
 const rows=R.stations.map((name,i)=>'<div class="point '+(i===stop?'next':'')+'"><span>'+name+(rail.yards.find(y=>y.name===name)?' · '+rail.yards.find(y=>y.name===name).count+' пут.':'')+'</span><span>'+(R.points[i]/1000).toFixed(1)+' км</span></div>').join('')
 menu('Воскресенск — Рязань I','Станции и остановочные пункты · 108,4 км<p>Обгоны по боковому пути · Пески, Луховицы, Дивово. После открытия выходного ограничение 40 действует до выхода хвоста.</p><p>Рыбное · приёмо-отправочные парки А, Г, Д, Е · сортировочный Б · сортировочно-отправочный В.</p>Предупреждения'+rail.works.map(([a,b,l])=>'<div class="point"><span>'+a/1000+' — '+b/1000+' км</span><span>'+l+' км/ч</span></div>').join('')+rows+'<br><a href="https://ru.wikipedia.org/wiki/Рязанское_направление_Московской_железной_дороги" target="_blank" rel="noopener">Схема направления</a>')
}
const target=()=>R.points[stop],remaining=()=>target()-z
const colors={blue:'#418aff',white:'#e9faff',red:'#ff3939',green:'#50eb91',yellow:'#ffcc32'}
const logbook=[]
function radio(msg,station=R.stations[Math.max(0,stop-1)]){
 const line='ДСП '+station+' · '+msg
 logbook.unshift(line);$('radio').classList.add('unread');play('ok')
 tip(line,6200)
}
$('radio').onclick=()=>{
 $('radio').classList.remove('unread')
 menu('Радиосвязь',logbook.length?logbook.map(s=>'<p>'+s+'</p>').join(''):'Вызовов пока нет')
 btn(modal,'ДУ-61 и журнал безопасности',showSafety)
}
const live=()=>raised.some(Boolean)&&on[3]
function collector(i){
 if(!on[2])return tip('Завершите подъём при запуске')
 raised[i]=!raised[i];play('air')
 tip('ТП '+(i+1)+(raised[i]?' поднят':' опущен')+(live()?'':' · выбег, позиция сохранена'))
 hud()
}
for(let i=0;i<2;i++)$('tp'+i).onclick=()=>collector(i)
const shunting=()=>['exit','reverse','setback'].includes(phase)
const finalDistance=()=>R.length-z
const approach=()=>finalDistance()<=100?5:finalDistance()<=500?20:finalDistance()<=2000?40:Math.min(rail.status(z).limit,safetyLimit())
function safetyLimit(){
 const gap=invitationPost-z
 if(gap>0&&gap<=2000&&!safety.invitation)return gap<=100?5:gap<=500?20:40
 if(safety.invitation&&gap<=100&&z<8400)return 20
 return 80
}
const yardGoal=()=>legs[leg].goal
const yardLimit=()=>phase==='reverse'&&z<18?3:phase==='setback'?7:15
function aspect(d){
 if(d<400)return shunting()&&legs[leg].signal===d?'white':'blue'
 if(d<z||d===R.length)return 'red'
 return rail.color(d)
}
function displayedAspect(d){
 const base=aspect(d)
 if(d===invitationPost&&d>=z){
  return safety.invitation?'invite':'red'
 }
 if(d===invitationPost-2000&&!safety.invitation&&base==='green')return 'yellow'
 if(d===10400||d===44400||d===78400){
  if(base==='yellow')return 'double'
  if(base==='green')return d===44400?'flashing':'stripe'
 }
 return base
}
function alsn(){
 if(phase!=='run')return {label:'АЛСН Б',color:colors.white}
 const c=displayedAspect(rail.next(z))
 if(c==='invite'||safety.invitation&&z>=invitationPost&&z<invitationPost+250)return {label:'АЛСН К',color:colors.red}
 if(c==='red')return {label:'АЛСН КЖ',color:colors.red}
 if(['yellow','double','flashing','stripe'].includes(c))return {label:'АЛСН Ж',color:colors.yellow}
 return {label:'АЛСН З',color:colors.green}
}
function recordViolation(message){
 safety.log.push({km:(z/1000).toFixed(3),message})
}
function safetyReport(){
 return '<p>Журнал безопасности · '+safety.log.length+' нарушений</p>'+
  safety.log.map(e=>'<p>'+e.km+' км · '+e.message+'</p>').join('')
}
function showSafety(){
 if(modal.open)modal.close()
 const warnings=rail.works.map(([a,b,l])=>'<p>'+a/1000+'–'+b/1000+' км · '+l+' км/ч · работы</p>').join('')
 menu('ДУ-61 и журнал безопасности','<p>Предупреждения на рейс Воскресенск — Рязань I</p>'+warnings+safetyReport())
 btn(modal,safety.document?'Закрыть':'Подтвердить получение ДУ-61',()=>{
  safety.document=true
  modal.close()
  hud()
 })
}
function signal(){
 let yard=phase!=='run'
 let d=yard?legs[leg].signal:lineSignals.find(s=>s>z)||R.length
 let c=displayedAspect(d)
 if(c!==previousSignal&&previousSignal&&phase==='run')play('ok');previousSignal=c
 for(let s of signals){
 let current=displayedAspect(s.d)
 const blink=Math.floor(performance.now()/420)%2===0
 const keyframe=current+(['flashing','stripe','invite'].includes(current)&&blink)
 if(keyframe===s.last)continue
 s.last=keyframe
 const litKeys=({
  double:['yellow','yellow2'],flashing:blink?['yellow','yellow2']:['yellow2'],
  stripe:blink?['green','yellow','stripe']:['yellow','stripe'],
  invite:blink?['red','moon']:['red']
 })[current]||[current]
 for(const [key,m] of Object.entries(s.lamps)){
  m.color.set(litKeys.includes(key)?(colors[key]||colors[{yellow2:'yellow',moon:'white',stripe:'green'}[key]]):'#242b34')
 }
 }
 $('light').style.background=colors[c]||(c==='invite'?colors.white:colors.yellow);$('light').style.color=$('light').style.background
 $('aspect').textContent=({blue:'Манёвры запрещены',white:'Манёвры разрешены',red:'Стой',green:'Путь свободен',yellow:'Следующий закрыт'})[c]||signalNames[c]
 $('range').textContent=yard?legs[leg].id:Math.max(0,Math.round(d-z))+' м'
}
function job(msg,label,fn){
 $('task').textContent=msg
 $('act').hidden=!label
 $('act').textContent=label||''
 action=fn
}
$('act').onclick=()=>{if(action){action();hud()}}
function switchCab(nextPhase){
 phase=nextPhase;power=0;auxPos=2;tc=0;setValve(2)
 yaw=backwards()?-1.98:-.73;pitch=.1
 radio(legs[leg].id+' открыт. Кабина '+(backwards()?'Б':'А')+' · '+(phase==='reverse'?'следуйте к составу':('до отметки, '+Math.round(Math.abs(yardGoal()-z))+' м.')))
}
function acceptLeg(){
 handover(legs[leg].back,()=>switchCab(leg===legs.length-1?'reverse':legs[leg].back?'setback':'exit'))
}
function mission(){
 signal()
 let line=phase==='run',dist=Math.max(0,remaining())
 $('station').textContent=line?R.stations[stop-1]+' → '+R.stations[stop]:'Воскресенск'
 $('dist').textContent=line?(dist/1000).toFixed(2)+' км · '+approach()+' км/ч':shunting()?Math.abs(yardGoal()-z).toFixed(1)+' м · '+yardLimit()+' км/ч':'Рейс 108,4 км'
 $('mission').hidden=next()!==-1
 $('aux').hidden=!on[2]
 $('clock').hidden=!shunting()&&!(phase==='run'&&checked&&!incident&&z<R.length-2400)
 for(let i=0;i<2;i++){
 let el=$('tp'+i);el.textContent='ТП'+(i+1)+(raised[i]?' ↑':' ↓');el.classList.toggle('up',raised[i])
 }
 if(next()!==-1)return
 if(phase==='request')return job('Депо · '+legs.length+' манёвров','Вызвать ДСП',acceptLeg)
 if(phase==='turn'){
 let change=legs[leg].back!==cabB
 return job(legs[leg].id+' · '+(change?'смените кабину':'запросите маршрут'),change?'В кабину '+(legs[leg].back?'Б':'А'):'Запрос ДСП',acceptLeg)
 }
 if(shunting())return job((backwards()?'Б':'А')+' · '+(leg+1)+'/'+legs.length+' · '+(phase==='reverse'?'к составу':(backwards()?'осаживание':'вперёд'))+' · '+(auxPos>2?'II для отпуска':'тяга +'))
 if(phase==='contact')return job('Автосцепки сомкнуты','Соединить рукава',()=>{coupled=true;phase='charge';controls();yaw=-.73;pitch=.062;ur=pipe=3.7;air=6;play('air')})
 if(phase==='charge')return job('Зарядка состава · кран II до 5 бар')
 if(phase==='apply')return job(ur<=4.55?'Проба на месте · выберите IV':'Проба на месте · V до 4,5 бар, затем IV')
 if(phase==='inspect')return job('IV · проверить тормоза вагонов','Осмотр',()=>{phase='release';tip('Колодки прижаты · отпуск II')})
 if(phase==='release')return job('Проба на месте · II до отпуска тормозов')
 if(phase==='ready')return job('Проба пройдена','Кабина А · отправление',()=>handover(false,depart))
 if(phase==='run'){
  if(safety.tripped)return job('ЭПК · экстренное торможение',v===0?'Восстановить ЭПК':null,()=>{
   safety.reset();setValve(2)
  })
  if(safety.pending)return job('Проверка бдительности · подтвердите','РБ',()=>safety.acknowledge())
 }
 if(incident){
 if(v>.01)return job(incident+' · остановитесь, кран V или VI')
 return job(incident,stop===9?'Восстановить БВ':'Проверить магистраль',()=>{if(stop===9)on[3]=true;incident='';ack=true;setValve(2);play('relay');radio('Неисправность устранена. Продолжайте движение.')})
 }
 if(system.hot)return job('Защита ТЭД · дождитесь охлаждения')
 if(supervised)return job('Автоторможение · до '+approach()+' км/ч')
 if(!live())return job('Выбег · тяга '+power*10+'% сохранена. Поднимите ТП')
 if(!checked&&stop===1)return job(checkSpeed?'Снизьте скорость на 5 км/ч · затем II':'Проба на ходу · от 20 км/ч выберите V')
  const distance=invitationPost-z
  if(distance>0&&distance<95&&!safety.invitation&&v===0)return job('ДСП · запросите пригласительный','Связь с ДСП',()=>{
   safety.invitation=true
   radio('Пригласительный открыт. Следуйте до следующего сигнала со скоростью до 20 км/ч.')
  })
  if(!safety.document)return job('Получите предупреждения на рейс','ДУ-61',showSafety)
  if(distance>0&&distance<2000&&!safety.invitation)return job('Закрытый сигнал · '+Math.ceil(distance)+' м')
 let left=finalDistance()
 if(left<2300)return job(left<=120?'Стойте за 10–50 м до красного':left<=650?'К 100 м снизьте до 5 км/ч':left<=1200?'К 500 м снизьте до 20 км/ч':'К жёлтому снизьте до 40 км/ч')
 const dispatch=rail.status(z)
 if(dispatch.msg)return job(dispatch.msg)
 job('ПК '+Math.max(0,Math.floor(z/100))+' · '+R.stations[stop]+' — '+(dist/1000).toFixed(2)+' км · без остановки')
}
function depart(){
 phase='run';yaw=-.73;pitch=.062;ack=false;setValve(2);radio('Маршрут до Рязани I готов. Промежуточные станции проходите без остановки.')
}
function end(title,msg){done=true;power=0;v=0;menu(title,msg+safetyReport())}
let stationCall=false,warning=0,overspeeds=0,supervised=false
function step(dt){
 if(shunting()){
 const distance=Math.abs(yardGoal()-z)
 const pace=Math.min(yardLimit()/3.6,Math.sqrt(.7*distance)+.18,phase==="reverse"?Math.sqrt(.69+Math.max(0,distance-30)*.66):10)
 v=Math.max(0,v+dt*(system.force/196-.022-tc*.32))
 v=Math.min(v,pace)
 z+=dt*v*(backwards()?-1:1)
 if(distance<=.1||dt*v>=distance){
 z=yardGoal();v=power=eb=0;system.force=0;controls()
 if(phase==='reverse'){phase='contact';auxPos=2;tc=0;controls();play('couple');radio('Сцепка выполнена. Проверьте тормоза.')}
 else {leg++;phase='turn';auxPos=6;radio('Остановка. Ожидайте открытия '+legs[leg].id+'.')}
 }
 return
 }
 if(phase==='charge'&&pipe>=5&&valve===2)phase='apply'
 if(phase==='apply'&&valve===4&&ur<=4.55&&pipe<=4.6&&brake>1)phase='inspect'
 if(phase==='inspect'&&valve!==4)phase='apply'
 if(phase==='release'&&valve===2&&pipe>=5&&brake<.08){phase='ready';play('ok')}
 if(phase!=='run')return
 v=Math.max(0,v+dt*(system.force/R.mass-.014-v*v*.000052-brake*.19))
 const nextPost=rail.next(z)
 const nextAspect=displayedAspect(nextPost)
 z+=dt*v
 if(z>=nextPost&&nextPost<R.length&&nextAspect==='red'&&nextPost!==invitationPost){
  recordViolation('Проезд запрещающего сигнала')
  return end('Проезд красного','Занятый блок-участок. Рейс завершён.')
 }
 if(z>=invitationPost&&nextPost===invitationPost&&!safety.invitation){
  recordViolation('Проезд без разрешения ДСП')
  return end('Проезд красного','Пригласительный сигнал закрыт.')
 }
 if(z>=invitationPost&&nextPost===invitationPost&&!safety.document)recordViolation('ДУ-61 не подтверждён')
 const message=rail.update(z,v,dt)
 if(message)radio(message)
 let left=finalDistance()
 if(supervised&&v*3.6<approach()-.3)supervised=false
 if(v*3.6>approach()+.5&&valve!==6&&valve!==5){
 if(!supervised){overspeeds++;recordViolation('Превышение скорости · '+Math.round(v*3.6)+' / '+approach()+' км/ч')}
 supervised=true
 setValve(5);play('alert');tip('Превышение · автоматическое торможение')
 }
 if(!checked&&stop===1){
 if(!checkSpeed&&v*3.6>=19.4&&valve===5)checkSpeed=v
 if(checkSpeed&&v<=checkSpeed-5/3.6&&brake>.35){checked=true;play('ok');tip('Проба пройдена · кран II')}
 if(checkSpeed&&valve===2&&!checked&&brake<.1)checkSpeed=0
 }
 if(!ack&&!incident&&[9,21].includes(stop)&&z>faultKm[stop-1]){
 power=eb=0;controls();play('alert')
 incident=stop===9?'Отключение БВ':'Утечка воздуха'
 if(stop===9)on[3]=false
 radio('Машинист, остановитесь. '+incident+'.')
 }
 if(incident&&stop===21){ur=Math.max(0,ur-dt*1.6);pipe=Math.max(0,pipe-dt*1.6)}
 if(!stationCall&&remaining()<1000){
 stationCall=true;radio(stop===R.points.length-1?'Приём с остановкой у закрытого сигнала.':rail.offset(target())?'Приём на боковой под обгон. Следите за выходным.':'Следуйте по сигналам.',R.stations[stop])
 }
 if(remaining()<=0&&stop<R.points.length-1){
 if(!checked)return end('Проба не выполнена','На первом перегоне требовалась проба тормозов.')
 radio('Проход отмечен. Следующая станция — '+R.stations[stop+1]+'.',R.stations[stop])
 stop++;ack=false;stationCall=false
 }
 if(left<=0){recordViolation('Проезд выходного сигнала');return end('Проезд красного','Поезд пересёк закрытый сигнал.')}
 if(left<=50&&!v)return end(left>=10?'Рейс завершён':'Слишком близко к сигналу','До красного '+left.toFixed(1)+' м. Пройдено '+(z/1000).toFixed(2)+' км. Автоторможений: '+overspeeds+'.')
 if(left<[2300,850,230,75][warning])radio(['Впереди жёлтый. Снижайте до 40 км/ч.','К 500 метрам не более 20 км/ч.','К 100 метрам не более 5 км/ч.','Остановка перед закрытым выходным.'][warning++],'Рязань I')
}
function controls(){
 let el=$('drive');el.replaceChildren()
 for(let s of [-1,1])btn(el,(eb?'ЭДТ ':'Тяга ')+(s<0?'−':'+')+'　'+(eb||power)*10+'%',()=>controller(Math.max(0,power-eb+s)),s>0?'gold':'')
 let info=document.createElement('div');info.id='valve';info.innerText='Кран · '+modes[valve];el.append(info)
 let row=document.createElement('div');row.id='detents';el.append(row)
 for(let i=1;i<=6;i++){let aux=auxiliary(),name=aux?['','Отпуск','Поездное','Ступень 1','Ступень 2','Ступень 3','Полное'][i]:modes[i]
 let b=btn(row,positions[i],()=>chooseValve(i),(aux?auxPos:valve)===i?'gold':'')
 b.title=name;b.setAttribute('aria-label',positions[i]+' '+name)}
}
controls()
let modal=$('modal')
function menu(t,msg='',equipment=false){
 modal.innerHTML='<h2>'+t+'</h2><p>'+msg+'</p>'
 if(equipment)btn(modal,'Сменить кабину',()=>{modal.close();handover()})
 if(equipment&&on[2]){
 raised.forEach((state,i)=>btn(modal,'Токоприёмник '+(i+1)+(state?' ↑':' ↓'),()=>{
 modal.close();collector(i)
 },state?'gold':''))
 modal.append(document.createElement('hr'))
 }
 if(equipment)names.forEach((name,i)=>btn(modal,(on[i]?'● ':'○ ')+name,()=>{modal.close();toggle(i)},on[i]?'gold':''))
 modal.append(document.createElement('hr'))
 if(!done)btn(modal,'Продолжить',()=>modal.close(),'gold')
 btn(modal,'Начать заново',()=>location.reload());modal.showModal()
}
modal.oncancel=e=>{if(done)e.preventDefault()}
$('panel').onclick=()=>menu('Оборудование','Отключение на стоянке сбрасывает последующие этапы.',true)
$('pause').onclick=()=>menu('Пауза')
$('help').onclick=()=>menu('Воскресенск — Рязань I','Нажимайте подсвеченные тумблеры слева направо. Нажмите на экран МПСУиД, БЛОК или ТЭД для подробностей. Контроллер вправо — тяга, влево — электротормоз. Переходите через ноль. В режиме «Авто ЭДТ» при невозможности возврата энергии используется реостат. При боксовании нажмите «Песок». Для смены кабины остановитесь и поставьте контроллер на ноль. Запустите электровоз и вызовите ДСП. Выполняйте задания над пультом. После смены кабины снова нажмите «Тяга +». КВТ — вспомогательный кран, I и II отпускают тормоз, III–VI повышают давление в тормозных цилиндрах. После сцепки включается поездной кран КМ. В манёврах скорость и остановка у указателя контролируются автоматически.<br><br>После прицепки выполните пробы на месте и на ходу. V снижает давление, IV удерживает его, II отпускает тормоза. VI — экстренное торможение.<br><br>После пробы на ходу кнопка ×1 ускоряет время до ×2, ×4, ×8 и ×16. Перед жёлтым или при отказе вернётся обычная скорость. ТП1 и ТП2 переключаются на ходу. При обоих опущенных тяга исчезает, позиция сохраняется. После подъёма тяга возвращается. ДСП открывает журнал вызовов.<br><br>Сигналы через 2 км. Промежуточные станции проходим без остановок. Игровые ограничения перед красным — 40 км/ч у жёлтого, 20 за 500 м и 5 за 100 м. Остановитесь за 10–50 м. Модель условная, не инструкция для машиниста.')
$('view').onclick=()=>{showCab(!inside);tip(inside?'Кабина '+(cabB?'Б':'А'):'Внешний вид')}
cab.visible=false
// Use native media for the horn and other recorded effects, without routing
// them through a Web Audio context. Native playback starts on a user gesture.
let muted=true,started=false,ac,engine,engineLevel,noise,noiseLevel
const media={}
for(const n of ['roll','compressor','couple','horn','air']){
 let a=new Audio('./'+n+'.mp3')
 a.preload='auto';a.loop=['roll','compressor'].includes(n);a.playsInline=true
 media[n]=a
}
function tone(hz,secs,volume,kind='sine'){
 if(!ac||muted)return
 const g=ac.createGain(),o=ac.createOscillator(),t=ac.currentTime
 o.type=kind;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.75,t+secs)
 g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+secs)
 o.connect(g).connect(ac.destination);o.start();o.stop(t+secs)
}
function enableSound(){
 const entering=!started
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 started=true;muted=false
 for(const a of Object.values(media))a.muted=false
 $('mute').classList.remove('off')
 const horn=media.horn
 horn.currentTime=0;horn.volume=1
 horn.play().then(()=>{ $('soundgate').hidden=true;if(entering)showCab(true);tip('Звук включён · нажмите на маршрут для списка станций',3600) }).catch(()=>{
 $('soundgate').hidden=false
 $('hear').textContent='Повторить проверку звука'
 tone(440,.7,.25)
 })
 for(const n of ['roll','compressor']){
 let a=media[n];a.muted=true;a.volume=0;a.pending=false
 }
 try{
 const Context=window.AudioContext||window.webkitAudioContext
 if(!ac&&Context){
 ac=new Context()
 engine=ac.createOscillator();engine.type='triangle';engineLevel=ac.createGain()
 engineLevel.gain.value=0;engine.connect(engineLevel).connect(ac.destination);engine.start()
 noise=ac.createOscillator();noise.type='sine';noiseLevel=ac.createGain()
 noiseLevel.gain.value=0;noise.connect(noiseLevel).connect(ac.destination);noise.start()
 }
 ac?.resume().catch(()=>{})
 }catch{}
}
$('hear').onclick=enableSound
$('quiet').onclick=()=>{$('soundgate').hidden=true;showCab(true);started=true;muted=true;mix()}
function play(n){
 if(!started||muted)return
 let a=media[n]
 if(a){
 a.currentTime=0;a.muted=false;a.volume=n==='air'?.7:1
 a.play().catch(()=>tone(n==='horn'?370:210,.45,.2))
 }else tone(n==='relay'?300:n==='alert'?820:620,n==='relay'?.06:.5,n==='relay'?.08:.14,n==='relay'?'square':'sine')
}
addEventListener('click',e=>{
 if(!muted&&ac?.state!=='running')ac?.resume().catch(()=>{})
 if(e.target.closest('button'))play('relay')
},true)
function mix(){
 const silent=!started||muted||modal.open||document.hidden
 for(const [name,vol,speed] of [['roll',Math.min(1,Math.min(.9,v*.4)+passGain),.55+v*.046+passGain*.25],['compressor',on[1]&&air<(on[4]?9:5)?.95:0,1]]){
 let a=media[name];let off=silent||vol===0
 if(a.muted!==off)a.muted=off
 if(Math.abs(a.volume-vol)>.02)a.volume=vol
 if(Math.abs(a.playbackRate-speed)>.025)a.playbackRate=speed
 if(!off&&a.paused&&!a.pending){a.pending=true;a.play().then(()=>a.pending=false).catch(()=>{setTimeout(()=>a.pending=false,2000)})}
 }
 if(!ac||!engineLevel||!noiseLevel)return
 let t=ac.currentTime
 engineLevel.gain.setTargetAtTime(!silent&&live()&&on[5]?.056+power*.009:0,t,.1)
 engine.frequency.setTargetAtTime(108+v*12+power*4,t,.2)
 noiseLevel.gain.setTargetAtTime(!silent&&v>.25?.007*(brake+tc):0,t,.08)
 noise.frequency.setTargetAtTime(1080+v*23+Math.sin(t*9)*7,t,.07)
}
$('horn').onclick=()=>{if(muted||!started)enableSound();else play('horn')}
$('mute').onclick=()=>{
 if(muted||!started)return enableSound()
 muted=true;for(let a of Object.values(media)){a.muted=true;a.pause()}
 $('mute').classList.add('off');mix();tip('Звук выключен')
}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen({navigationUI:'hide'})}
 catch{tip('Для полного экрана откройте игру с экрана «Домой»')}
}
document.addEventListener('fullscreenchange',resize)
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!modal.open)$('pause').click();mix()}})

gl.domElement.onpointerdown=e=>{drag=e;gl.domElement.setPointerCapture(e.pointerId)}
gl.domElement.onpointermove=e=>{if(drag&&!inside){yaw+=(e.clientX-drag.clientX)*.006;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.clientY)*.004,-.11,.8);drag=e}}
gl.domElement.onpointerup=gl.domElement.onpointercancel=()=>drag=null
let rate=1
$('clock').onclick=()=>{
 rate=rate===1?2:rate===2?4:shunting()?1:rate===4?8:rate===8?16:1
 $('clock').textContent='×'+rate
 tip('Скорость симуляции ×'+rate)
}
let last=performance.now(),tick=0
document.addEventListener('keydown',event=>{
 if(event.code==='KeyB'&&safety.pending&&!modal.open)safety.acknowledge()
})
function frame(t){
 let dt=Math.min(1.5,(t-last)/1000);last=t
 if(!modal.open){
 if(phase==='run'&&!done){
  const event=safety.tick(dt,v>.5)
  if(event==='check')play('alert')
  if(event==='trip'){
   recordViolation('Пропущена проверка бдительности · сработал ЭПК')
   play('alert')
  }
  if(safety.tripped){
   power=eb=0
   if(valve!==6)setValve(6)
  }
 }
 if((phase==='run'&&checked&&!incident&&z<R.length-2400)||shunting())dt*=shunting()?Math.min(rate,4):rate
 else if(rate!==1){rate=1;$('clock').textContent='×1'}
 if(on[1]&&(!on[4]||live()))air=Math.min(on[4]?9:5,air+dt*1.35)
 for(let arm of arms)arm.scale.y=T.MathUtils.damp(arm.scale.y,raised[arms.indexOf(arm)]?1:.1,4,dt)
 for(let left=dt;left>0&&!done;left-=.08){let h=Math.min(left,.08);pneumatics(h);updateDrive(h);if(next()<0)step(h)}
 if(t>tick){hud();tick=t+125}
 }
 ground.position.z=Math.round(z/114)*114
 detailValues();mix();traffic(modal.open?0:dt)
 sun.target.position.set(bend(z),0,z-4);sun.position.copy(sun.target.position).add(new T.Vector3(-22,38,28))
 gl.shadowMap.autoUpdate=false
 if(frame.lastShadow===undefined||Math.abs(frame.lastShadow-z)>.16||frame.prevView!==inside){gl.shadowMap.needsUpdate=true;frame.lastShadow=z;frame.prevView=inside}
 for(let m of world.children){
 let {layer:l,z:d}=m.userData
 if(!l){m.visible=Math.abs(m.position.z-z)<280;continue}
 let tile=l==="fixed"?0:Math.round((z-d)/2400)
 m.position.z=tile*2400
 let local=d+m.position.z
 if(Math.abs(local-z)>=290){m.visible=false;continue}
 if(l!=="fixed"&&l!=="line"&&rivers.some(p=>Math.abs(p-local)<105)){m.visible=false;continue}
 if(l!=='line'&&l!=='fixed'&&((l!=='wires'&&onRoad(local))||inYard(local)||l!=='wires'&&rail.works.some(([a,b])=>local>a-1000&&local<b+80))){m.visible=false;continue}
 let rural=ruralAt(local)
 m.visible=Math.abs(local-z)<290&&!(local<0&&['city','road','bridges'].includes(l))&&(l==="forest"?rural:!rural||!["city","road","bridges"].includes(l))
 }
 let a=innerWidth/innerHeight
 const visibleHeight=inside?Math.max(1,$('desk').getBoundingClientRect().top):innerHeight
 gl.setViewport(0,innerHeight-visibleHeight,innerWidth,visibleHeight)
 cam.aspect=innerWidth/visibleHeight
 if(inside){
 cam.near=.05;let sign=backwards()?-1:1,eye=sign<0?z-33:z,curve=inDepot()?lateral:routeX
 cab.scale.x=Math.min(1,cam.aspect*.56);cam.position.set(curve(eye+sign*.14),3.59,eye+sign*.14);cam.fov=cam.aspect<1?80:Math.max(38,70/Math.sqrt(cam.aspect));cam.lookAt(curve(eye+sign*1.14),3.51,eye+sign*1.14)
 }else{
 let span=Math.max(15,18/a),d=Math.min(23,span),center=['reverse','contact'].includes(phase)?z-32-Math.min(2,(z+12)*.5):z-4.6,curve=inDepot()?lateral:routeX
 cam.near=.12;cam.fov=2*Math.atan(Math.tan(Math.PI*23/180)*span/d)*180/Math.PI
 cam.position.set(curve(center)+d*Math.sin(yaw+angle(center)),2.6+d*pitch,center+d*Math.cos(yaw+angle(center)))
 cam.lookAt(curve(center),2.6-span*(a<1?.137:.096),center)
 }
 cam.updateProjectionMatrix();sky.position.copy(cam.position);gl.render(scene,cam);requestAnimationFrame(frame)
}
initDesk();arms.forEach(m=>m.scale.y=.1);hud();requestAnimationFrame(frame)
