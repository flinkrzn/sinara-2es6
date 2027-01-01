const T=THREE
let seed=422
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function texture(draw,n=512){
 const c=document.createElement('canvas');c.width=c.height=n;let p=c.getContext('2d')
 draw(p,n)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
export function surface(type){
 return texture((p,n)=>{
 p.fillStyle=type==='ballast'?'#66594d':'#fff';p.fillRect(0,0,n,n)
 for(let i=0;i<27000;i++){
 let x=rand()*n,y=rand()*n,r=rand()*5
 if(type==='ballast'){
 p.fillStyle=['#a69b90','#544c46','#807567','#433d36','#908b80'][i%5]
 p.beginPath();p.moveTo(x,y);p.lineTo(x+r,y-3);p.lineTo(x+r+1,y+2);p.lineTo(x-1,y+r);p.fill()
 }else{p.fillStyle='rgba(35,21,17,'+rand()*.16+')';p.fillRect(x,y,1,1+rand()*3)}
 }
 if(type==='paint'){
 let grad=p.createLinearGradient(0,0,0,n);grad.addColorStop(0,'#271a1340');grad.addColorStop(.16,'#41272100');grad.addColorStop(.7,'#22150e00');grad.addColorStop(1,'#21160f70');p.fillStyle=grad;p.fillRect(0,0,n,n)
 for(let i=0;i<150;i++){
 let x=rand()*n,y=rand()**3*95;if(i%2)y=n-y
 p.fillStyle='#54240630';p.fillRect(x,y,rand()*3,rand()*75)
 for(let k=0;k<15;k++){p.fillStyle=k%3?'#7b371b62':'#35282378';p.fillRect(x+rand()*5,y+rand()*7,rand()*2,rand()*3)}
 p.fillStyle='#ffffff88';p.fillRect(x,y,rand()*10,.8)
 }}
 })
}
export function facade(color,levels){
 let map=texture((p,n)=>{
 p.fillStyle=color;p.fillRect(0,0,n,n)
 let w=n/10,h=n/levels
 for(let j=0;j<levels;j++)for(let i=0;i<10;i++){
 let x=i*w,y=j*h
 p.fillStyle='#33271e33';p.fillRect(x,y,w,2);p.fillRect(x,y,1,h)
 if(j===levels-1){p.fillStyle='#57483b55';p.fillRect(x,y,w,h)}
 p.fillStyle='#24293388';p.fillRect(x+9,y+h*.18,w*.66,h*.6)
 p.fillStyle='#edebe3';p.fillRect(x+12,y+h*.2,w*.56,h*.52)
 let lit=rand()<.11
 p.fillStyle=lit?'#ffdc9e':['#354756','#586a73','#263543','#78878d'][Math.floor(rand()*4)]
 p.fillRect(x+14,y+h*.2+2,w*.56-4,h*.52-4)
 p.fillStyle='#d3d4c9';p.fillRect(x+w*.48,y+h*.2,2,h*.52)
 if(rand()<.4){p.fillStyle='#cbc7bccc';p.fillRect(x+14,y+h*.2+2,7,h*.46)}
 p.fillStyle='#28221e55';p.fillRect(x+9,y+h*.74,w*.66,3)
 if(rand()<.09){p.fillStyle='#eee';p.fillRect(x+27,y+h*.78,15,8);p.fillStyle='#555';p.fillRect(x+29,y+h*.8,6,6)}
 }
 for(let i=0;i<45000;i++){p.fillStyle='#36240f15';p.fillRect(rand()*n,rand()*n,2,2)}
 },1024)
 return new T.MeshStandardMaterial({map})
}
export function rounded(){
 const geo=new T.BoxGeometry(1,1,1,8,8,8),p=geo.attributes.position,n=geo.attributes.normal
 for(let i=0;i<p.count;i++){
 let a=new T.Vector3().fromBufferAttribute(p,i),b=a.clone().clampScalar(-.36,.36),v=a.sub(b).normalize()
 n.setXYZ(i,...v.toArray());p.setXYZ(i,...b.addScaledVector(v,.14).toArray())
 }
 return geo
}
const k=Math.PI/1200
export const bend=z=>19*Math.sin(3*k*z)+8*Math.sin(5*k*z)
export const angle=z=>Math.atan(k*(57*Math.cos(3*k*z)+40*Math.cos(5*k*z)))
export function reflection(){
 return texture((p,n)=>{
 const g=p.createLinearGradient(0,0,0,n)
 for(let [t,c] of [[0,'#1a2934'],[.47,'#446078'],[.59,'#648093'],[.6,'#293c47'],[1,'#10151d']])g.addColorStop(t,c)
 p.fillStyle=g;p.fillRect(0,0,n,n)
 for(let i=0;i<32;i++){
 let h=rand()*85
 p.fillStyle='#13283888';p.fillRect(i*16,312-h,16,h+24)
 }
 p.fillStyle='#d2ebff1a';p.beginPath();p.moveTo(40,0);p.lineTo(190,0);p.lineTo(365,512);p.lineTo(200,512);p.fill()
 })
}
export function foliage(){
 return texture((p,n)=>{
 p.fillStyle='#6b7544';p.fillRect(0,0,n,n)
 for(let i=0;i<11000;i++){
 p.fillStyle=['#354426','#889349','#5b6d38','#a6a951','#4e5e2e'][i%5]
 p.beginPath();p.ellipse(rand()*n,rand()*n,2+rand()*5,3,rand()*6,0,7);p.fill()
 }
 })
}
