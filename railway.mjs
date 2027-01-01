// Distances measured from Voskresensk, in metres. Simulation, not an operating diagram.
export function railway(R){
 const blocks=Array.from({length:55},(_,i)=>400+i*2000)
 const loops=[12400,47000,80400]
 blocks.splice(blocks.indexOf(46400),1,45700,47000)
 const yards=[],paths=[],notices=[]
 const works=[[7300,7880,40],[35100,36000,25],[55100,55700,40],[73400,74200,35],[101000,101660,40]]
 const roads=[3050,9990,16650,25800,33600,39500,43300,51500,58100,65900,69100,76400,83100,85900,96600,100600,104800]
 const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 function branch(a,b,from,to,len=110,dead=false){
  const at=d=>from+(to-from)*ease((d-a)/len)*(dead?1:ease((b-d)/len))
  paths.push({a,b,at,dead,len})
 }
 function yard(name,a,b,count,loop=false,park=false){
  yards.push({name,a,b,count,loop,park})
  if(loop)branch(a,b,0,-5.5,145)
  const n=count-2-Number(loop)
  for(let i=0;i<n;i++){
   const k=i*67
   branch(a+k,b-k,5+5*i,10+5*i,65,name==='Голутвин'&&i===2)
  }
  branch(a+20,a+120,loop?5:0,loop?0:5,100,true)
 }
 for(const [i,n] of [[0,23],[1,4],[4,3],[9,7],[10,4],[14,6],[17,3],[18,4],[20,4],[31,5],[33,8]]){
  const p=R.points[i],exit=loops.find(d=>Math.abs(p-d)<=400)
  yard(R.stations[i],i===0?-1430:exit?exit-1190:p-650,i===0?1660:exit?exit+300:p+650,n,!!exit)
 }
 for(const [i,c] of [...'АБВГДЕ'].entries()){
  const a=87000+i*1400
  yard('Рыбное · '+c,a,a+1380,[7,11,9,6,6,7][i],false,true)
 }
 const events=[...loops.map(d=>({d,pass:true})),...[20400,60400,98400].map(d=>({d,pass:false}))].sort((a,b)=>a.d-b.d)
 for(const e of events){e.head=e.d+(e.pass?-950:190);e.speed=0;e.wait=0;e.end=e.d+(e.pass?510:4400)}
 const offset=d=>{
  const exit=loops.find(s=>d>=s-1190&&d<=s+300)
  return exit?-5.5*ease((d-exit+1190)/145)*ease((exit+300-d)/145):0
 }
 function crossing(d,z,incoming,angle,dt){
  const closed=(z>d-650&&z<d+310)||(incoming>d-230&&incoming<d+780)||events.some(e=>!e.clear&&e.head>d-230&&e.head<d+720)
  return {closed,angle:Math.min(1,Math.max(0,angle+(closed?-1:1)*dt/4))}
 }
 const next=d=>blocks.find(s=>s>d)??R.length
 function occupied(s){
  if(s>=R.length)return true
  const to=next(s)
  return events.some(e=>!e.clear&&(e.pass?s===e.d:e.head>=s&&e.head-145<to))
 }
 const color=s=>occupied(s)?'red':occupied(next(s))?'yellow':'green'
 function update(z,v,dt){
  for(const [a,b,l] of works){
   if(z>=a-1600&&z<a&&!notices.includes(a)){notices.push(a);return 'Работы на '+a/1000+' км. Ограничение '+l+' км/ч до прохода хвоста.'}
  }
  for(const e of events){
   if(z>e.end+300)e.clear=true
   if(e.clear||z<e.d-2600)continue
   if(!e.called){e.called=true;return e.pass?'На боковой путь под обгон. Стрелки 40 км/ч, выходной закрыт.':'Впереди грузовой. Следуйте по показаниям светофоров.'}
   if(!e.active&&z>=e.d-(e.pass?320:480))e.active=true
   if(!e.active)continue
   e.wait+=dt
   if(e.pass)e.speed=33
   else if(e.wait>10)e.speed=Math.min(25,e.speed+.42*dt)
   e.head+=dt*e.speed
   if(e.head>e.end&&(e.pass||e.head-z>850)){e.clear=true;if(e.pass)return 'Пассажирский прошёл. Выходной открыт, по стрелкам 40 км/ч.'}
  }
 }
 function status(z){
  let limit=R.limit,msg=''
  for(const [a,b,l] of works)if(z>=a-1600&&z<b+244){
   limit=z>=a?l:R.limit
   msg=z<a?'Ремонт через '+Math.ceil(a-z)+' м · '+l+' км/ч':'Ремонт · '+l+' км/ч · до выхода хвоста '+Math.ceil(b+244-z)+' м'
  }
  for(const d of loops)if(z>=d-1190&&z<d+544){limit=Math.min(limit,40);msg='Боковой путь · 40 км/ч · '+(occupied(d)?'пропуск пассажирского':'обгон завершён')}
  const s=next(z),dist=s-z
  if(s<R.length&&occupied(s)){
   limit=Math.min(limit,dist<=100?5:dist<=500?20:dist<=2000?40:80)
   msg='Стой перед красным · '+Math.ceil(dist)+' м · '+limit+' км/ч'
  }else if(s<R.length-2000&&occupied(next(s)))msg='За жёлтым закрыт · к жёлтому 40 км/ч'
  if(!msg){
   const road=roads.find(d=>d>z&&d-z<450)
   if(road)msg='Переезд через '+Math.ceil(road-z)+' м · подайте сигнал'
  }
  return {limit,msg}
 }
 return {crossing,blocks,roads,works,yards,paths,events,offset,next,color,status,update}
}
