import type { CameraMode } from '../core/DynamicTopDownCamera'
import type { Traversal } from '../core/Traversal'
import { DialogueBox } from './DialogueBox'
import type { Minimap } from './Minimap'
import { materialNames,materials,summonCost,type PlayerState } from '../player/PlayerState'
import { boxEmblem,heartArt,icon,materialArt,weaponArt,type Icon } from './HUDIcons'

const byId=(id:string)=>document.getElementById(id)!
const showText=(node:Element,value:string)=>{
  if(node.textContent!==value) node.textContent=value
}
const focusGame=()=>document.querySelector('canvas')?.focus()

// Definitive HUD. It holds no game data of its own: every frame it compares
// PlayerState and Traversal with what is on screen and touches only changes.
export class HUD {
  private readonly box=byId('black-box')
  private readonly gun=byId('weapon')
  private readonly noise=byId('noise')
  private readonly goal=byId('objective')
  private readonly wheel=byId('stamina')
  private readonly energy=byId('energy')
  private readonly spent=byId('spent')
  private readonly dashboard=byId('dashboard')
  private readonly voiceBox:DialogueBox
  private last={noise:-1,mode:undefined as CameraMode|undefined,kmh:-1,fuel:-1,goal:'',key:'',weapon:'',rounds:-1}
  private ghost=100
  private hold=0
  private full=1
  private menu=false
  private readonly reduced=matchMedia('(prefers-reduced-motion: reduce)')

  private accent(element:Element,frames:Keyframe[],duration=260){
    if(!this.reduced.matches)element.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.25,1)'})
  }

  constructor(private readonly player:PlayerState,private readonly minimap:Minimap,signal:AbortSignal){
    for(const node of document.querySelectorAll<HTMLElement>('[data-icon]'))
      node.innerHTML=icon(node.dataset.icon as Icon)
    this.voiceBox=new DialogueBox(player.story,signal)
    byId('waves').innerHTML='<i></i>'.repeat(11)
    byId('hearts').innerHTML=heartArt().repeat(player.healthMax)
    this.box.querySelector('.battery>i')!.innerHTML=boxEmblem(summonCost)
    byId('materials').innerHTML=materials.map(key=>
      `<div role="img" title="${materialNames[key]}">${materialArt(key)}<b id="${key}"></b></div>`).join('')
    byId('options').addEventListener('click',()=>this.toggleMenu(),{signal})
    byId('panel').addEventListener('click',event=>{
      const id=(event.target as Element).closest<HTMLElement>('[data-talk]')?.dataset.talk
      if(!id)return
      this.toggleMenu(false)
      this.talk(id)
    },{signal})
    document.addEventListener('pointerdown',event=>{
      const target=event.target as Node
      if(this.menu && !byId('panel').contains(target) && !byId('options').contains(target))this.toggleMenu(false)
    },{signal})
    player.events.on('hurt',()=>{
      this.accent(byId('hurt'),[{opacity:.95},{opacity:0}],520)
    })
  }

  private toggleMenu(open=!this.menu){
    this.menu=open
    byId('panel').hidden=!open
    byId('options').setAttribute('aria-expanded',String(open))
    if(!open) focusGame()
  }

  talk(id:string){
    this.player.talk(id)
    this.voiceBox.show()
  }

  handleKey(code:string){
    if(code==='Escape'){
      if(this.player.story.current)this.silence()
      else this.toggleMenu()
      return true
    }
    if(byId('hud').hidden) return false
    if(code==='KeyM'){this.minimap.toggle();return true}
    if(code==='KeyJ'){this.highlightGoal();return true}
    if(code==='Enter' && this.player.story.current && !(document.activeElement instanceof HTMLButtonElement)){
      this.voiceBox.advance()
      return true
    }
    return false
  }

  private highlightGoal(){
    this.accent(this.goal,[{scale:1},{scale:1.08,filter:'brightness(1.4)'},{scale:1}],620)
    this.accent(this.goal.querySelector('i')!,[{scale:1},{scale:1.5,rotate:'45deg'},{scale:1,rotate:'90deg'}],470)
  }

  private refresh(){
    const m=this.player,gun=m.weapon,last=this.last
    const key=[m.health,m.charge.toFixed(1),gun.id,m.rounds,m.spare,...materials.map(k=>m.materials[k])].join()
    if(key===last.key)return
    const first=!last.key
    last.key=key
    const hearts=byId('hearts')
    hearts.setAttribute('aria-valuemax',String(m.healthMax))
    hearts.setAttribute('aria-valuenow',String(m.health))
    hearts.classList.toggle('critical',m.health===1)
    Array.from(hearts.children).forEach((heart,i)=>{
      const empty=i>=m.health
      if(heart.classList.contains('empty')!==empty && !first)
        this.accent(heart,[{scale:1},{scale:empty?.64:1.34},{scale:1}])
      heart.classList.toggle('empty',empty)
    })
    const charge=Math.floor(m.charge)
    const meter=this.box.querySelector('.battery')!
    if(!first && charge<Number(meter.getAttribute('aria-valuenow'))-5)
      this.accent(meter,[{scale:1},{scale:.9,filter:'brightness(1.6)'},{scale:1}],360)
    meter.setAttribute('aria-valuenow',String(charge))
    this.box.style.setProperty('--charge',String(m.charge))
    this.box.classList.toggle('depleted',m.charge<summonCost)
    this.box.classList.toggle('last-use',m.charge>=summonCost && m.charge<summonCost*2)
    materials.forEach((name,i)=>{
      const count=byId(name)
      if(!first && Number(count.textContent)<m.materials[name])
        this.accent(count.parentElement!,[{translate:'0 0'},{translate:'0 -.43em',scale:1.14,offset:.36},{translate:'0 0'}],380+i*25)
      showText(count,String(m.materials[name]))
      count.parentElement!.setAttribute('aria-label',materialNames[name]+' '+m.materials[name])
    })
    this.gun.classList.toggle('melee',gun.type==='melee')
    this.gun.classList.toggle('dry',gun.type==='firearm' && !m.rounds)
    const art=byId('weapon-icon')
    if(last.weapon!==gun.id){
      art.innerHTML=weaponArt(gun.id)
      if(last.weapon)this.accent(art,[{opacity:0,translate:'.55em 0',rotate:'12deg'},{opacity:1,translate:'0 0',rotate:'0deg'}])
    }else if(last.rounds>m.rounds){
      this.accent(art,[{translate:'-.23em -.1em',rotate:'-9deg'},{translate:'0 0',rotate:'0deg'}],155)
    }else if(last.rounds<m.rounds){
      this.accent(byId('cartridges'),[{opacity:.3,translate:'0 .32em'},{opacity:1,translate:'0 0'}])
    }
    last.weapon=gun.id
    last.rounds=m.rounds
    showText(byId('weapon-name'),gun.name)
    showText(byId('rounds'),String(m.rounds))
    showText(byId('reserve'),'/ '+m.spare)
    byId('ammo').setAttribute('aria-label',m.rounds+' en cargador y '+m.spare+' de reserva')
    byId('cartridges').innerHTML=gun.type==='firearm'
      ?'<i></i>'.repeat(m.rounds)+'<i class="spent"></i>'.repeat(Math.max(0,gun.magazine-m.rounds)):''
  }

  // Shake the wheel when an action asks for more energy than there is.
  denied(){
    this.wheel.classList.remove('denied')
    void this.wheel.offsetWidth
    this.wheel.classList.add('denied')
    this.full=0
  }

  // The bright arc drops at once. The amber arc lingers on what was spent.
  stamina(dt:number,actor:Pick<Traversal,'stamina'|'tired'>,x:number,y:number){
    const value=actor.stamina
    if(value<this.ghost){
      this.hold=Math.max(0,this.hold-dt)
      if(!this.hold)this.ghost=Math.max(value,this.ghost-dt*70)
    }else{this.ghost=value;this.hold=.3}
    this.full=value>=100?this.full+dt:0
    const hidden=this.full>.5
    if(this.wheel.hidden!==hidden)this.wheel.hidden=hidden
    if(hidden)return
    this.wheel.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
    this.energy.setAttribute('stroke-dasharray',value.toFixed(2)+' 100')
    this.spent.setAttribute('stroke-dasharray',Math.max(0,this.ghost-value).toFixed(2)+' 100')
    this.spent.setAttribute('stroke-dashoffset',(-value).toFixed(2))
    this.wheel.setAttribute('aria-valuenow',String(Math.round(value)))
    this.wheel.classList.toggle('tired',actor.tired)
    this.wheel.classList.toggle('low',value<25)
    this.wheel.classList.toggle('full',this.full>.16)
  }

  update(dt:number,mode:CameraMode,speed:number,move:string,position:{x:number;z:number},yaw:number,view:number){
    const m=this.player,last=this.last,vehicle=mode==='VEHICLE'
    this.refresh()
    if(!byId('hud').hidden)this.minimap.update(dt,position.x,position.z,yaw,view,vehicle)
    this.voiceBox.tick()
    if(last.goal!==m.objective){
      showText(this.goal.querySelector('strong')!,m.objective)
      if(last.goal)this.highlightGoal()
      last.goal=m.objective
    }
    if(last.mode!==mode){
      last.mode=mode
      this.dashboard.hidden=!vehicle
    }
    const noise=m.step(dt,speed,vehicle,move)
    if(last.noise!==noise){
      last.noise=noise
      showText(byId('loudness'),noise?noise+' m':'Sigilo')
      const bars=Math.min(11,Math.ceil(Math.sqrt(noise)*1.85))
      Array.from(byId('waves').children).forEach((bar,i)=>bar.classList.toggle('lit',i<bars))
      this.noise.classList.toggle('loud',noise>=18)
    }
    if(!vehicle)return
    const kmh=Math.round(speed*3.6),fuel=Math.ceil(m.fuel)
    if(last.kmh!==kmh){
      last.kmh=kmh
      byId('kmh').textContent=String(kmh)
      byId('speed-arc').setAttribute('stroke-dasharray',Math.min(100,kmh/40*100)+' 100')
    }
    if(last.fuel!==fuel){
      last.fuel=fuel
      byId('petrol').textContent=fuel+'%'
      this.dashboard.style.setProperty('--level',fuel+'%')
      this.dashboard.classList.toggle('low',fuel<20)
    }
  }

  silence(){this.voiceBox.close()}
  dispose(){this.voiceBox.dispose()}
}
