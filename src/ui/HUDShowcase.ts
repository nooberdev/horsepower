import type { CameraMode } from '../core/DynamicTopDownCamera'
import { DialogueBox } from './DialogueBox'
import type { Minimap } from './Minimap'
import { HUDPreview,materials,summonCost } from './HUDPreview'
import { boxEmblem,heartArt,icon,materialArt,weaponArt,type Icon } from './HUDIcons'

const byId=(id:string)=>document.getElementById(id)!
const themes=['Orgánico','Táctico','Real y chatarra','Cinemático','Pro']
const names=['Chatarra','Cables','Pólvora','Plástico']
const shortcuts:Record<string,string>={KeyQ:'cycle',KeyF:'fire',KeyT:'reload',KeyE:'salvage',KeyG:'hit',KeyJ:'track'}
const menuIds=['voices','tests','options']
const showText=(node:Element,value:string)=>{
  if(node.textContent!==value) node.textContent=value
}
const focusGame=()=>document.querySelector('canvas')?.focus()
const hide=(element:HTMLElement,hidden:boolean)=>{
  if(element.hidden!==hidden) element.hidden=hidden
}

export class HUDShowcase {
  private readonly root=byId('showcase')
  private readonly lab=byId('lab')
  private readonly box=byId('black-box')
  private readonly gun=byId('weapon')
  private readonly noise=byId('noise')
  private readonly goal=byId('objective')
  private readonly wheel=byId('stamina')
  private readonly dashboard=byId('dashboard')
  private readonly voiceBox:DialogueBox
  private model=new HUDPreview()
  private theme=1
  private until={gun:0,box:0,goal:0}
  private lastNoise=-1
  private lastRounds=-1
  private lastMode?:CameraMode
  private lastSpeed=-1
  private lastFuel=-1
  private lastGoal=''
  private seconds=0
  private menu=''
  private reduced=matchMedia('(prefers-reduced-motion: reduce)')
  private lastWeapon=''

  private accent(element:Element,frames:Keyframe[],duration=260){
    if(this.theme!==1 || this.reduced.matches)return
    element.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.25,1)'})
  }

  constructor(private report:(message:string)=>void,toggleVehicle:()=>void,
    private setDim:(dim:boolean)=>void,signal:AbortSignal,private minimap:Minimap){
    this.model.report=report
    for(const node of document.querySelectorAll<HTMLElement>('[data-icon]'))
      node.innerHTML=icon(node.dataset.icon as Icon)
    this.voiceBox=new DialogueBox(this.model.story,signal)
    byId('themes').innerHTML=themes.map((name,i)=>
      '<button title="'+(i+1)+' · '+name+'" aria-label="'+(i+1)+' · '+name+'">'+(i+1)+'</button>').join('')
    byId('waves').innerHTML='<i></i>'.repeat(11)
    const buttons=byId('themes').querySelectorAll('button')
    buttons.forEach((button,i)=>button.addEventListener('click',()=>this.choose(i+1),{signal}))
    for(const id of menuIds) byId(id).addEventListener('click',()=>this.openMenu(this.menu===id?'':id),{signal})
    document.addEventListener('pointerdown',event=>{
      const target=event.target as Node
      if(this.menu && !this.lab.contains(target) && !byId('panel').contains(target)) this.openMenu('')
    },{signal})
    this.lab.addEventListener('click',event=>{
      const button=(event.target as Element).closest('button')
      if(!button || menuIds.includes(button.id)) return
      this.openMenu('')
      if(button.id==='hide-lab') this.toggleLab()
      if(button.id==='corcel') toggleVehicle()
      if(button.id==='light-test') this.toggleLight()
      if(button.dataset.action) this.action(button.dataset.action)
      if(button.dataset.talk) this.talk(button.dataset.talk)
      focusGame()
    },{signal})
    this.choose(1)
    this.talk('tarek',true)
  }

  private openMenu(active:string){
    this.menu=active
    for(const id of menuIds){
      const button=byId(id)
      button.setAttribute('aria-expanded',String(id===active))
      byId(button.getAttribute('aria-controls')!).hidden=id!==active
    }
    if(!active) focusGame()
  }

  private toggleLab(){
    this.openMenu('')
    this.lab.hidden=!this.lab.hidden
  }

  private toggleLight(){
    const button=byId('light-test')
    const dim=button.getAttribute('aria-pressed')!=='true'
    button.setAttribute('aria-pressed',String(dim))
    this.setDim(dim)
  }

  private choose(index:number){
    this.theme=index
    byId('theme-name').textContent=themes[index-1]
    this.root.dataset.theme=String(index)
    byId('themes').querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index-1)))
    byId('hearts').innerHTML=heartArt(index).repeat(this.model.healthMax)
    this.box.querySelector('.battery>i')!.innerHTML=index===1?boxEmblem(summonCost):icon('box')
    byId('materials').innerHTML=materials.map((key,i)=>
      '<div role="img" title="'+names[i]+'">'+(index===1?materialArt(key):icon(key))+
      '<b id="'+key+'"></b><span>'+names[i]+'</span></div>').join('')
    if(index===5 && this.voiceBox.preview) this.voiceBox.close()
    this.refresh()
  }

  handleKey(code:string){
    if(code==='F2'){this.toggleLab();return true}
    if(code==='Escape'){
      if(this.menu) this.openMenu('')
      else this.voiceBox.close()
      return true
    }
    if(byId('hud').hidden) return false
    if(code==='KeyM' && this.theme===1){this.minimap.toggle();return true}
    if(code==='KeyL'){this.toggleLight();return true}
    if(/^Digit[1-5]$/.test(code)){this.choose(Number(code.slice(-1)));return true}
    if(code==='Enter' && !(document.activeElement instanceof HTMLButtonElement)){
      if(this.model.story.current) this.voiceBox.advance()
      else this.talk('tarek')
      return true
    }
    if(shortcuts[code]){this.action(shortcuts[code]);return true}
    return false
  }

  private talk(id:string,preview=false){
    this.model.start(id)
    if(id==='sign') this.until.gun=this.seconds+3
    this.voiceBox.show(preview)
    this.refresh()
  }

  reset(){
    this.model=new HUDPreview()
    this.model.report=this.report
    this.voiceBox.bind(this.model.story)
    this.until={gun:0,box:0,goal:0}
    this.refresh()
  }

  private action(name:string){
    const m=this.model
    switch(name){
      case 'fire': m.useWeapon();break
      case 'reload': m.reload();break
      case 'cycle': m.cycle();break
      case 'salvage': m.salvage();break
      case 'supply': m.charge=m.fuel=100;break
      case 'hit': m.health=Math.max(0,m.health-1);break
      case 'heal': m.health=Math.min(m.healthMax,m.health+1);break
      case 'track': this.until.goal=this.seconds+4;this.highlightGoal();break
      case 'reset': this.reset();this.report('Pruebas reiniciadas');return
    }
    if(['cycle','fire','reload'].includes(name)) this.until.gun=this.seconds+3
    if(['supply','salvage'].includes(name)) this.until.box=this.seconds+3
    this.refresh()
  }

  private highlightGoal(){
    this.accent(this.goal.querySelector('i')!,[{scale:1},{scale:1.5,rotate:'45deg'},{scale:1,rotate:'90deg'}],470)
  }

  private refresh(){
    const m=this.model,gun=m.weapon
    const hearts=byId('hearts')
    hearts.setAttribute('aria-valuemax',String(m.healthMax))
    hearts.setAttribute('aria-valuenow',String(m.health))
    hearts.classList.toggle('critical',m.health===1)
    Array.from(hearts.children).forEach((heart,i)=>{
      const empty=i>=m.health
      if(heart.classList.contains('empty')!==empty && this.lastRounds!==-1){
        this.accent(heart,[{scale:1},{scale:empty?.64:1.34},{scale:1}])
      }
      heart.classList.toggle('empty',empty)
    })
    if(byId('charge').textContent && byId('charge').textContent!==m.charge+'%')
      this.accent(this.box.querySelector('.battery')!,[{scale:1},{scale:.9,filter:'brightness(1.6)'},{scale:1}],360)
    byId('charge').textContent=m.charge+'%'
    this.box.style.setProperty('--level',m.charge+'%')
    this.box.style.setProperty('--charge',String(m.charge))
    this.box.classList.toggle('depleted',m.charge<summonCost)
    this.box.classList.toggle('last-use',m.charge===summonCost)
    this.box.querySelector('.battery')!.setAttribute('aria-valuenow',String(m.charge))
    materials.forEach((key,i)=>{
      const count=byId(key)
      if(count.textContent && Number(count.textContent)<m.materials[key])
        this.accent(count.parentElement!,[{translate:'0 0'},{translate:'0 -.43em',scale:1.14,offset:.36},{translate:'0 0'}],380+i*25)
      count.textContent=String(m.materials[key])
      count.parentElement!.setAttribute('aria-label',names[i]+' '+m.materials[key])
    })
    this.gun.classList.toggle('melee',gun.type==='melee')
    this.gun.classList.toggle('dry',gun.type==='firearm' && !m.rounds)
    const art=byId('weapon-icon')
    if(this.lastWeapon!==gun.id){
      art.innerHTML=weaponArt(gun.id)
      if(this.lastWeapon)this.accent(art,[{opacity:0,translate:'.55em 0',rotate:'12deg'},{opacity:1,translate:'0 0',rotate:'0deg'}])
    }else if(this.lastRounds>m.rounds){
      this.accent(art,[{translate:'-.23em -.1em',rotate:'-9deg'},{translate:'0 0',rotate:'0deg'}],155)
    }else if(this.lastRounds<m.rounds){
      this.accent(byId('cartridges'),[{opacity:.3,translate:'0 .32em'},{opacity:1,translate:'0 0'}])
    }
    this.lastWeapon=gun.id
    byId('weapon-name').textContent=gun.name
    this.lastRounds=m.rounds
    byId('rounds').textContent=String(m.rounds)
    byId('reserve').textContent='/ '+m.spare
    byId('ammo').setAttribute('aria-label',m.rounds+' en cargador y '+m.spare+' de reserva')
    byId('cartridges').innerHTML=gun.type==='firearm'?'<i></i>'.repeat(m.rounds)+'<i class="spent"></i>'.repeat(gun.magazine-m.rounds):''
  }

  stamina(value:number,tired:boolean,x:number,y:number){
    hide(this.wheel,value>=100)
    if(this.wheel.hidden) return
    this.wheel.style.transform='translate('+Math.round(x)+'px,'+Math.round(y-36)+'px)'
    byId('energy').setAttribute('stroke-dasharray',value+' 100')
    this.wheel.setAttribute('aria-valuenow',String(Math.round(value)))
    this.wheel.classList.toggle('tired',tired)
  }

  update(dt:number,mode:CameraMode,speed:number,rolling:boolean,position:{x:number;z:number},yaw:number,view:number){
    this.seconds+=dt
    const m=this.model,vehicle=mode==='VEHICLE'
    if(this.theme===1 && !byId('hud').hidden)this.minimap.update(dt,position.x,position.z,yaw,view,vehicle)
    this.voiceBox.tick()
    if(this.lastRounds!==m.rounds){
      this.until.gun=this.seconds+3
      this.refresh()
    }
    if(this.lastGoal!==m.objective){
      if(this.lastGoal){this.until.goal=this.seconds+4;this.highlightGoal()}
      this.lastGoal=m.objective
      this.goal.querySelector('strong')!.textContent=m.objective
    }
    if(this.lastMode!==mode){
      this.lastMode=mode
      this.dashboard.hidden=!vehicle
      byId('corcel').setAttribute('aria-pressed',String(vehicle))
    }
    const noise=m.step(dt,speed,vehicle,rolling)
    if(this.lastNoise!==noise){
      this.lastNoise=noise
      showText(byId('loudness'),noise?noise+' m':'Sigilo')
      const bars=Math.min(11,Math.ceil(Math.sqrt(noise)*1.85))
      Array.from(byId('waves').children).forEach((bar,i)=>bar.classList.toggle('lit',i<bars))
      this.noise.classList.toggle('loud',noise>=18)
    }
    if(vehicle){
      const kmh=Math.round(speed*3.6),fuel=Math.ceil(m.fuel)
      if(this.lastSpeed!==kmh){
        this.lastSpeed=kmh
        byId('kmh').textContent=String(kmh)
        byId('speed-arc').setAttribute('stroke-dasharray',Math.min(100,kmh/40*100)+' 100')
      }
      if(this.lastFuel!==fuel){
        this.lastFuel=fuel
        byId('petrol').textContent=fuel+'%'
        this.dashboard.style.setProperty('--level',fuel+'%')
        this.dashboard.classList.toggle('low',fuel<20)
      }
    }
    const pro=this.theme===5
    hide(this.gun,pro && mode!=='AIMING' && this.seconds>=this.until.gun)
    hide(this.box,pro && this.seconds>=this.until.box)
    hide(this.goal,pro && this.seconds>=this.until.goal)
    hide(this.noise,pro && !noise)
  }

  silence(){this.voiceBox.close()}
  dispose(){this.voiceBox.dispose()}
}
