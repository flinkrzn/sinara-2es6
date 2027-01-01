// Game model. SI units except speed in m/s, forces in kN, power in kW and energy in kWh.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const follow=(a,b,dt,t)=>a+(b-a)*(-Math.expm1(-dt/t))

export class Drive {
 constructor(){
  this.volts=this.amps=this.force=this.returned=this.dissipated=this.kw=this.rpm=0
  this.hot=false
  this.temps=[32,32]
  this.slip=false
  this.sand=100
  this.sanding=0
  this.cooling=true
  this.mode='auto'
  this.actual='Выбег'
 }
 scatter(){
  if(this.sand<=0)return false
  this.sanding=5
  return true
 }
 update(dt,{v,z,raised,live,fan,traction,electric,shunt,load,limit}){
  if(this.sanding>0){
   this.sand=Math.max(0,this.sand-Math.min(this.sanding,dt)*.72)
   this.sanding=this.sand>0?Math.max(0,this.sanding-dt):0
  }
  // Periodic supply zones and wet patches. Speed-dependent adhesion on rail.
  const span=Math.sin(z*Math.PI/6400)**2
  const emf=3260-165*span-80*Math.sin(z/1030)
  const resistance=.075+.115*span
  this.wet=z>=0&&(z<380||z%2900>2310)
  const grip=(this.wet?.148:.243)+(this.sanding>0?.09:0)
  const adhesion=1960*grip/(1+v*.013)
  const maxTemp=Math.max(...this.temps)
  if(maxTemp>144)this.hot=true
  if(maxTemp<103)this.hot=false
  const thermal=this.hot?0:clamp(1-(maxTemp-113)/64,.64,1)
  const braking=electric>0&&live&&!shunt&&!this.hot
  const request=live&&!braking?traction/10*thermal:0
  const effort=request*Math.min(load,limit/Math.max(1,v))
  const lineDemand=(effort*(v+1.6)/.89)*1000/emf
  const supply=emf-resistance*lineDemand
  const target=effort*clamp(supply/3000,.61,1)
  this.slip=target>adhesion*1.03
  const delivered=Math.min(adhesion,target)*(this.slip?.80:1)
  const retard=braking?Math.min(adhesion,315,5400/Math.max(1,v))*electric/10*clamp((v-.65)/2.8,0,1)*thermal:0
  this.force=live&&!this.hot?follow(this.force,braking?-retard:delivered,dt,braking?.68:.84):0
  if(braking&&this.force>0||!braking&&this.force<0)this.force=0
  if(Math.abs(this.force)<.025)this.force=0
  const generated=Math.max(0,-this.force*v*.87)
  const accepts=Math.cos(z/1050)>.0
  const regen=braking&&this.mode!=='resistor'&&accepts
  this.actual=this.hot?'Защита ТЭД':!live?'Нет питания':braking?(v<=.65?'Низкая скорость':regen?'Рекуперация':'Реостат'):this.force>.2?'Тяга':'Выбег'
  this.returned+=(regen?generated:0)*dt/3600
  this.dissipated+=(!regen?generated:0)*dt/3600
  this.kw=this.force>0?this.force*(v+1.6)/.89:regen?-generated:0
  const terminal=emf-this.kw*1000/emf*resistance
  this.volts=raised?follow(this.volts,clamp(terminal,2100,3900),dt,.22):0
  this.amps=this.volts>1000?1000*this.kw/this.volts:0
  this.rpm=follow(this.rpm,v*31+(this.slip?180:0),dt,.27)
  const current=Math.abs(this.force)/410
  this.motorAmps=current*780
  for(let i=0;i<2;i++){
   const heat=(current**2*1.17+(this.slip?.55:0))*(1+i*.047)
   const cooling=live&&fan?(this.cooling?.009:.0023):.001
   this.temps[i]+=dt*(heat-(this.temps[i]-25)*(cooling+v*.000045))
  }
  return this.force
 }
}
