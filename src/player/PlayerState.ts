// The single source of truth for what Eelce owns. The HUD only reads it.
// Position, stamina and stance belong to Traversal.
import { z } from 'zod'
import { catalog } from '../data/catalog'
import { dialogue } from '../dialogues'
import { DialogueSession } from '../dialogues/DialogueSession'
import { EventBus } from '../core/EventBus'

export const materials=['chatarra','cables','polvora','plastico'] as const
export type Material=typeof materials[number]
export const materialNames:Record<Material,string>={chatarra:'chatarra',cables:'cables',polvora:'pólvora',plastico:'plástico'}
export const summonCost=20

export const itemOf=(id:string)=>catalog.items.find(item=>item.id===id)!
export const arsenal=['glock_9mm','recortada','hoja_alba'].map(id=>({
  ...catalog.weapons.find(w=>w.id===id)!,name:itemOf(id).name,
}))
export type Weapon=typeof arsenal[number]

const amount=z.int().min(0).max(9999)
export const playerSchema=z.strictObject({
  health:z.int().min(0).max(30),charge:z.number().min(0).max(100),fuel:z.number().min(0).max(100),
  materials:z.strictObject({chatarra:amount,cables:amount,polvora:amount,plastico:amount}),
  equipped:z.int().min(0).max(arsenal.length-1),
  magazines:z.array(amount).length(arsenal.length),
  reserve:z.record(z.string(),amount),
  flags:z.array(z.string()),stage:z.int().min(0),objective:z.string(),
})
export type PlayerSave=z.infer<typeof playerSchema>

export type PlayerEvents={
  notice:string
  hurt:{amount:number;dead:boolean}
  weapon:Weapon
  shot:Weapon
}

export class PlayerState {
  readonly events=new EventBus<PlayerEvents>()
  readonly healthMax=6
  health=6
  charge=80
  fuel=74
  materials:Record<Material,number>={chatarra:12,cables:8,polvora:3,plastico:6}
  objective='Habla con Tarek en el patio'
  private equipped=0
  private magazines=arsenal.map(w=>w.type==='firearm'?w.magazine:0)
  private readonly reserve=new Map([['cartucho_9mm',42],['cartucho_12',16]])
  private readonly stages=new Map([['discurso',0]])
  private readonly flags=new Set(['firearm_drawn'])
  readonly story=new DialogueSession({act:1,flags:this.flags,
    items:new Set([...arsenal.map(w=>w.id),...materials]),stages:this.stages})
  noisePulse=0

  constructor(){
    const bus=this.story.events
    bus.on('vane_enters',()=>this.story.start(dialogue('vane')))
    bus.on('vane_interrupted',()=>{
      this.spendRound()
      this.stages.set('discurso',1)
      this.objective='Recoge la llave del portón'
      this.notice('Sir Vane · Discurso interrumpido')
      this.story.start(dialogue('eelce'))
    })
    bus.on('tarek_training',()=>{
      this.objective=this.flags.has('trained_melee')?'Visita el taller de Borin':'Equipa la Hoja Sagrada'
    })
    bus.on('rumor_heard',()=>{this.objective='Investiga el rumor en el valle'})
  }

  notice(message:string){this.events.emit('notice',message)}

  get weapon(){return arsenal[this.equipped]}
  get rounds(){return this.magazines[this.equipped]}
  get spare(){
    const gun=this.weapon
    return gun.type==='firearm'?this.reserve.get(gun.ammo)??0:0
  }
  get reserved(){
    const id=this.story.current?.dialogue.id
    return id==='vane' || (id==='sign' && !this.flags.has('vane_down'))
  }
  get dead(){return this.health<=0}

  talk(id:string){
    this.story.cancel()
    if(id==='sign' && !this.flags.has('vane_down')){
      this.equip(0)
      if(!this.rounds){
        this.notice(this.spare?'Recarga la Glock con T antes de leer':'Sin balas de 9 mm')
        return
      }
    }
    this.story.state.act=id==='sign'?0:1
    return this.story.start(dialogue(id))
  }

  equip(index:number){
    this.equipped=index
    if(this.weapon.type==='firearm') this.flags.add('firearm_drawn')
    else this.flags.delete('firearm_drawn')
    this.events.emit('weapon',this.weapon)
  }

  cycle(){
    if(this.reserved) return this.notice('El prólogo necesita la Glock')
    this.equip((this.equipped+1)%arsenal.length)
  }

  // The trigger. The prologue keeps one round for Sir Vane.
  fire(){
    if(this.reserved){this.notice('Disparo reservado para Sir Vane');return false}
    return this.spendRound()
  }

  // Returns false when nothing was fired.
  spendRound(){
    if(this.weapon.type!=='firearm' || !this.rounds)return false
    this.magazines[this.equipped]--
    this.noisePulse=this.weapon.noiseRadius
    this.events.emit('shot',this.weapon)
    return true
  }

  get canReload(){
    const gun=this.weapon
    return gun.type==='firearm' && this.rounds<gun.magazine && this.spare>0
  }

  reload(limit=Infinity){
    const gun=this.weapon
    if(gun.type!=='firearm') return
    const count=Math.min(gun.magazine-this.rounds,this.spare,limit)
    if(count<=0)return
    this.reserve.set(gun.ammo,this.spare-count)
    this.magazines[this.equipped]+=count
  }

  hurt(amount:number){
    if(this.dead)return
    this.health=Math.max(0,this.health-amount)
    this.events.emit('hurt',{amount,dead:this.dead})
  }

  heal(amount:number){this.health=Math.min(this.healthMax,this.health+amount)}

  // Radius in metres at which the current activity can be heard.
  step(dt:number,speed:number,vehicle:boolean,mode:string){
    this.noisePulse=Math.max(0,this.noisePulse-dt*65)
    if(vehicle) this.fuel=Math.max(0,this.fuel-speed*dt*.18)
    const moving=mode==='ROLL'||mode==='SLIDE_LOOP'?10:mode==='CLIMB'?2:speed*1.8
    return Math.round(Math.max(this.noisePulse,vehicle?5+speed*3:moving))
  }

  save():PlayerSave{
    return {health:this.health,charge:this.charge,fuel:this.fuel,materials:{...this.materials},
      equipped:this.equipped,magazines:[...this.magazines],reserve:Object.fromEntries(this.reserve),
      flags:[...this.flags],stage:this.stages.get('discurso')??0,objective:this.objective}
  }

  restore(state:PlayerSave=initial){
    this.story.cancel()
    this.health=state.health||this.healthMax
    this.charge=state.charge
    this.fuel=state.fuel
    this.materials={...state.materials}
    this.magazines=[...state.magazines]
    this.reserve.clear()
    for(const [id,n] of Object.entries(state.reserve))this.reserve.set(id,n)
    this.flags.clear()
    for(const flag of state.flags)this.flags.add(flag)
    this.stages.set('discurso',state.stage)
    this.objective=state.objective
    this.noisePulse=0
    this.equip(state.equipped)
  }
}
const initial=new PlayerState().save()
