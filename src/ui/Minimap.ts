import { plots,sampleAt } from '../devmap/Biomes'
import type { MapFeature } from '../devmap/Scenery'
import { extent,type Terrain } from '../devmap/Terrain'
import { paintAtlas } from './MapAtlas'

const symbols={
  valle:'M10 2h4v20h-4zM3 5h15l4 3-4 3H3zM6 13h13v5H6l-4-2.5z',
  bosque:'M12 1 4 11h4l-6 7h8v5h4v-5h8l-6-7h4Z',
  pista:'M1 11 12 2l5 4V3h3v6l3 2-2 2-9-7-9 7zM5 13l7-5 7 5v8h-5v-6h-4v6H5z',
  pantano:'M1 8h22v3H1zM3 5h3v11H3zm15 0h3v11h-3zM1 18q3-2 6 0t6 0 6 0l4-1v3q-3 2-6 0t-6 0-6 0l-4 1z',
  sierra:'M1 21 10 3l5 9 3-5 6 14Zm6-9 3-2 3 2-3-6Z',
  crater:'M12 1 1 20h22Zm0 9 5 9H7Z',
}

export class Minimap {
  private readonly root=document.getElementById('minimap')!
  private readonly paper=this.root.querySelector<HTMLElement>('.map-paper')!
  private readonly player=this.root.querySelector<SVGElement>('.map-player')!
  private readonly pins=plots.map(plot=>{
    const pin=document.createElement('div')
    const rule=plot.id==='sierra'||plot.id==='crater'?'evenodd':'nonzero'
    pin.innerHTML=`<svg viewBox="0 0 24 24"><path fill-rule="${rule}" d="${symbols[plot.id]}"/></svg>`
    this.root.querySelector('.map-pins')!.append(pin)
    return {plot,pin}
  })
  private readonly reduced=matchMedia('(prefers-reduced-motion: reduce)')
  private wide=false
  private radius=39
  private lastX=Infinity
  private lastZ=Infinity
  private bearing=Infinity
  private heading=Infinity
  private readonly caption=document.createElement('span')
  private zone=''

  constructor(terrain:Terrain,features:readonly MapFeature[]){
    this.caption.className="zone-entry"
    this.root.append(this.caption)
    paintAtlas(this.paper.querySelector('canvas')!,terrain,features)
  }

  toggle(){this.wide=!this.wide}

  update(dt:number,x:number,z:number,yaw:number,view:number,vehicle:boolean){
    // The model faces +Z at rest. The SVG arrow points up, and CSS turns clockwise.
    const heading=Math.PI-yaw+view
    if(heading!==this.heading){
      this.heading=heading
      this.player.style.transform='rotate('+heading+'rad)'
    }
    const goal=this.wide?74:vehicle?51:39
    const zoom=goal!==this.radius
    if(!zoom && x===this.lastX && z===this.lastZ && this.bearing===view)return
    this.lastX=x
    this.lastZ=z
    if(zoom){
      this.radius+= (goal-this.radius)*(1-Math.exp(-12*dt))
      if(this.reduced.matches||Math.abs(this.radius-goal)<.03)this.radius=goal
    }
    if(this.bearing!==view){
      this.bearing=view
      this.root.style.setProperty('--bearing',view+'rad')
    }
    // Inverse of DynamicTopDownCamera.horizontal(). The map scrolls under
    // the fixed cursor while symbols stay upright and retain their size.
    const factor=extent/(2*this.radius)
    this.paper.style.transform=`rotate(${view}rad) scale(${factor}) translate(${-50-x/extent*100}%,${-50-z/extent*100}%)`
    const c=Math.cos(view),s=Math.sin(view)
    for(const {plot,pin} of this.pins){
      const u=plot.x-x,v=plot.z-z,d=Math.hypot(u,v)/this.radius
      const opacity=Math.min(1,(d-.12)*8,(.99-d)*9)
      pin.style.opacity=String(Math.max(0,opacity))
      if(opacity<=0)continue
      pin.style.left=50+(u*c-v*s)*50/this.radius+'%'
      pin.style.top=50+(u*s+v*c)*50/this.radius+'%'
    }
    const zone=sampleAt(x,z).name.split(' · ')[1]
    if(zone!==this.zone||zoom){
      if(zone!==this.zone){
        this.caption.textContent=zone
        this.caption.getAnimations().forEach(a=>a.cancel())
        this.caption.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.75},{opacity:0}],3200)
      }
      this.zone=zone
      this.root.setAttribute('aria-label',`Minimapa · ${zone} · radio de ${goal} metros`)
    }
  }
}
