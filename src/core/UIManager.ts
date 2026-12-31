import { EventBus } from './EventBus'
import type { CameraMode } from './DynamicTopDownCamera'

export type UIEvents = {
  action: 'save'|'load'|'reset'|'regrow'|'benchmark'
  travel: number
  settings: { scale:0.75|1|'auto'; shadow:number; sun:number; cinematic:boolean; high:boolean }
}

const byId = <E extends HTMLElement = HTMLElement>(id:string) => document.getElementById(id) as E

export class UIManager {
  readonly events=new EventBus<UIEvents>()
  private readonly abort=new AbortController()
  private timer?:ReturnType<typeof setTimeout>
  private frames=0
  private since=performance.now()

  constructor(zones:readonly {name:string;id:string}[]){
    const panel=byId('panel')
    const signal=this.abort.signal
    const jump=byId<HTMLSelectElement>('jump')
    zones.forEach(({name,id},i)=>{
      jump.add(new Option(name,String(i)))
    })
    jump.addEventListener('change',()=>this.events.emit('travel',Number(jump.value)),{signal})
    panel.addEventListener('input',e=>{
      if(e.target===byId('quality')){
        const high=byId<HTMLSelectElement>('quality').value==='high'
        byId<HTMLSelectElement>('shadow').value=high?'1024':'512'
      }
      if(e.target!==jump)this.settings()
    },{signal})
    for(const action of ['save','load','reset','regrow','benchmark'] as const)
      byId(action).addEventListener('click',()=>this.events.emit('action',action),{signal})
    window.addEventListener('keydown',e=>{
      if(e.repeat) return
      if(e.code==='KeyH' && !e.ctrlKey && !e.altKey && !e.metaKey) byId('hud').hidden=!byId('hud').hidden
    },{signal})
  }

  settings(){
    const read=(name:string)=>{
      const input=byId<HTMLInputElement>(name)
      input.nextElementSibling!.textContent=input.value
      return input.valueAsNumber
    }
    const resolution=byId<HTMLSelectElement>('resolution').value
    this.events.emit('settings',{
      high:byId<HTMLSelectElement>('quality').value==='high',
      cinematic:byId<HTMLSelectElement>('cinematic').value==='on',
      scale:resolution==='auto'?'auto':resolution==='0.75'?.75:1,
      shadow:Number(byId<HTMLSelectElement>('shadow').value),sun:read('sun')*Math.PI/180})
  }

  notice(message:string) {
    clearTimeout(this.timer)
    const node=byId('notice')
    node.textContent=message
    node.hidden=!message
    if(message) this.timer=setTimeout(()=>node.hidden=true,2800)
  }

  result(message:string){
    byId('result').textContent=message
  }

  update(mode:CameraMode,zone:string,info:string) {
    this.frames++
    const now=performance.now()
    if(now-this.since>=700){
      byId('fps').textContent=Math.round(1000*this.frames/(now-this.since))+' FPS'
      byId('stats').textContent=info
      this.since=now
      this.frames=0
    }
    const label={ON_FOOT:'A pie',AIMING:'Apuntando',VEHICLE:'Cámara vehículo'}[mode]
    if(byId('mode').textContent!==label){
      byId('mode').textContent=label
    }
    if(byId('zone').textContent!==zone.toUpperCase()) byId('zone').textContent=zone.toUpperCase()
  }

  dispose(){
    clearTimeout(this.timer)
    this.abort.abort()
    this.events.clear()
  }
}
