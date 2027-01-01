export const invitationPost=6400
export const signalNames={
 double:'Два жёлтых', flashing:'Два жёлтых · верхний мигает',
 stripe:'Зелёный мигающий + жёлтый + зелёная полоса',
 invite:'Пригласительный · лунно-белый мигающий'
}

export function createSafety(){
 return {
  movingTime:0, pending:false, tripped:false, invitation:false, document:false, log:[],
  tick(dt,moving){
   if(this.tripped||(!moving&&!this.pending))return ''
   this.movingTime+=dt
   if(!this.pending&&this.movingTime>=55){
    this.pending=true
    this.movingTime=0
    return 'check'
   }
   if(this.pending&&this.movingTime>=7){
    this.pending=false
    this.tripped=true
    return 'trip'
   }
   return ''
  },
  acknowledge(){
   if(this.tripped)return
   this.pending=false
   this.movingTime=0
  },
  reset(){
   this.tripped=false
   this.acknowledge()
  }
 }
}
