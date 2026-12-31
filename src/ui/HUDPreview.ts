// Sandbox for features whose physical simulation ships in 2.2 and 2.3.
// No changes to the player's save slot or Rapier world.
import { catalog } from '../data/catalog'
import { dialogue } from '../dialogues'
import { DialogueSession } from '../dialogues/DialogueSession'

export const materials=['chatarra','cables','polvora','plastico'] as const
export const summonCost=20
const samples=['tostadora','extintor']
const weapons=['glock_9mm','recortada','hoja_alba'].map(id=>{
  const definition=catalog.weapons.find(w=>w.id===id)!
  return {...definition,name:catalog.items.find(item=>item.id===id)!.name}
})

export class HUDPreview {
  readonly healthMax=6
  health=5
  charge=80
  fuel=74
  materials={chatarra:12,cables:8,polvora:3,plastico:6}
  objective='Habla con Tarek en el patio'
  private salvageIndex=0
  private equipped=0
  private readonly magazines=weapons.map(w=>w.type==='firearm'?w.magazine:0)
  private readonly reserve=new Map([['cartucho_9mm',14],['cartucho_12',4]])
  private readonly stages=new Map([['discurso',0]])
  private readonly flags=new Set(['firearm_drawn'])
  readonly story=new DialogueSession({act:1,flags:this.flags,items:new Set([...weapons.map(w=>w.id),...materials]),stages:this.stages})
  report=(_message:string)=>{}
  noisePulse=0

  constructor(){
    const bus=this.story.events
    bus.on('vane_enters',()=>this.story.start(dialogue('vane')))
    bus.on('vane_interrupted',()=>{
      this.shoot()
      this.stages.set('discurso',1)
      this.objective='Recoge la llave del portón'
      this.report('Sir Vane · Discurso interrumpido')
      this.story.start(dialogue('eelce'))
    })
    bus.on('tarek_training',()=>{
      this.objective=this.flags.has('trained_melee')?'Visita el taller de Borin':'Equipa la Hoja Sagrada'
    })
    bus.on('rumor_heard',()=>{this.objective='Investiga el rumor en el valle'})
  }

  get weapon(){return weapons[this.equipped]}
  get rounds(){return this.magazines[this.equipped]}
  get spare(){
    const gun=this.weapon
    return gun.type==='firearm'?this.reserve.get(gun.ammo)??0:0
  }
  get reserved(){
    const id=this.story.current?.dialogue.id
    return id==='vane' || (id==='sign' && !this.flags.has('vane_down'))
  }

  start(id:string){
    this.story.cancel()
    if(id==='sign' && !this.flags.has('vane_down')){
      this.equip(0)
      if(!this.rounds){
        this.report(this.spare?'Recarga la Glock con T antes de leer':'Sin balas de 9 mm. Reinicia las pruebas.')
        return
      }
    }
    this.story.state.act=id==='sign'?0:1
    return this.story.start(dialogue(id))
  }

  private equip(index:number){
    this.equipped=index
    if(this.weapon.type==='firearm') this.flags.add('firearm_drawn')
    else this.flags.delete('firearm_drawn')
  }

  cycle(){
    if(this.reserved) return this.report('El prólogo necesita la Glock')
    this.equip((this.equipped+1)%weapons.length)
  }

  private shoot(){
    this.magazines[this.equipped]--
    this.noisePulse=this.weapon.noiseRadius
  }

  useWeapon(){
    if(this.reserved) return this.report('Disparo reservado para Sir Vane')
    if(this.weapon.type==='melee'){this.noisePulse=this.weapon.noiseRadius;return}
    if(this.rounds) this.shoot()
    else this.report(this.spare?'Cargador vacío · T para recargar':'Sin munición')
  }

  reload(){
    const gun=this.weapon
    if(gun.type!=='firearm') return this.report('La hoja se usa sin munición')
    const count=Math.min(gun.magazine-this.rounds,this.spare)
    if(count===0) return this.report(gun.magazine===this.rounds?'Cargador lleno':'Sin munición de reserva')
    this.reserve.set(gun.ammo,this.spare-count)
    this.magazines[this.equipped]+=count
  }

  salvage(){
    if(this.charge<summonCost) return this.report('Batería agotada · Recarga en Pruebas')
    const id=samples[this.salvageIndex++%samples.length]
    const item=catalog.items.find(item=>item.id===id)!
    this.charge-=summonCost
    const summary:string[]=[]
    for(const key of materials){
      const amount=item.salvage?.[key]??0
      if(!amount) continue
      this.materials[key]+=amount
      const label={chatarra:'chatarra',cables:'cables',polvora:'pólvora',plastico:'plástico'}[key]
      summary.push('+'+amount+' '+label)
    }
    this.flags.add('salvaged')
    this.report(item.name+' · '+summary.join(' · '))
  }

  step(dt:number,speed:number,vehicle:boolean,rolling:boolean){
    this.noisePulse=Math.max(0,this.noisePulse-dt*65)
    if(vehicle) this.fuel=Math.max(0,this.fuel-speed*dt*.18)
    return Math.round(Math.max(this.noisePulse,vehicle?5+speed*3:rolling?10:speed*1.8))
  }
}
