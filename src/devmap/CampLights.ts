import * as T from 'three'
import { disposeModel } from '../assets/Model'
import { createCrystal2 } from '../assets/models/UltimateRPG/Crystal2'
import { createBatteryBig } from '../assets/models/Survival/BatteryBig'
import { selectiveBloom } from '../render/EnvironmentCohesion'
import type { Terrain } from './Terrain'

// Salvaged headlights on a battery stand at the mountain camp.
export function createHeadlights(){
  const lamps=new T.Group()
  const metal=new T.MeshStandardMaterial({color:0x443a31,metalness:.72,roughness:.42})
  const glass=new T.MeshStandardMaterial({color:0xffeab3,emissive:new T.Color(5.6,3.76,1.42)})
  selectiveBloom(glass)
  const bar=new T.Mesh(new T.BoxGeometry(.82,.075,.16),metal)
  lamps.add(bar)
  const rim=new T.CylinderGeometry(.175,.141,.19,16).rotateX(Math.PI/2)
  const lens=new T.SphereGeometry(.141,16,8)
  for(const x of [-.24,.24]){
    const shell=new T.Mesh(rim,metal),bulb=new T.Mesh(lens,glass)
    shell.position.set(x,.18,0)
    bulb.position.set(x,.18,.098)
    bulb.scale.z=.35
    lamps.add(shell,bulb)
  }
  return lamps
}

export function campLights(terrain:Terrain){
  const root=new T.Group(),battery=createBatteryBig(),lamps=createHeadlights()
  const core=createCrystal2()
  const crystal=(core.children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material
  crystal.color.setHex(0x064e61)
  crystal.emissive.setRGB(.024,2.3,3.8)
  selectiveBloom(crystal)
  battery.scale.setScalar(1.38)
  lamps.position.y=.65
  lamps.rotation.x=-.26
  const base=new T.Mesh(new T.CylinderGeometry(.23,.33,.22,8),
    new T.MeshStandardMaterial({color:0x514542,metalness:.48,roughness:.58}))
  base.position.set(-.84,.085,.05)
  core.position.set(-.84,.74,.05)
  root.position.set(2.58,terrain.heightAt(2.58,-55.51),-55.51)
  root.rotation.y=-.49
  root.add(battery,lamps,base,core)
  root.traverse(child=>{
    if(child instanceof T.Mesh){
      child.castShadow=child.receiveShadow=true
      child.layers.enable(1)
    }
  })
  return {root,update(time:number,actor:T.Vector3){
    root.visible=root.position.distanceToSquared(actor)<40*40
    if(!root.visible)return
    core.rotation.y=.82*time
    core.position.y=.755+.047*Math.sin(time*2.4)
    crystal.emissiveIntensity=.96+.26*Math.sin(time*4)
  },dispose(){root.removeFromParent();disposeModel(root)}}
}
