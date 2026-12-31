import * as T from 'three'
import { MeshoptSimplifier } from 'meshoptimizer/simplifier'
import R from '@dimforge/rapier3d-compat'
import type { PhysicsWorld } from '../core/PhysicsWorld'
import type { DynamicTopDownCamera } from '../core/DynamicTopDownCamera'
import { InstancedGrassSystem } from '../assets/nature/InstancedGrassSystem'
import { createProceduralTree, type BiomePreset } from '../assets/nature/ProceduralTreeGenerator'
import { garden, plots } from './Biomes'
import { groundAtlas,groundMaterial,soilDetail } from './Surfaces'
import { extent,scarp,Terrain } from './Terrain'
import { Scenery } from './Scenery'
import { plantValley, ValleyWind } from './Valley'
import { seeded } from './Workshop'
import { PlanarWater } from '../render/PlanarWater'
import { ValleyLight } from '../render/ValleyLight'
import { valleySky } from '../render/ValleySky'
import { terrainTiles } from '../render/MapDetail'
import { EnvironmentCohesion } from '../render/EnvironmentCohesion'
import { campLights } from './CampLights'

export async function createMap(scene:T.Scene,physics:PhysicsWorld,eye:DynamicTopDownCamera) {
  const terrain=new Terrain()
  const scenery=new Scenery(physics,terrain.heightAt)
  const crowns:T.Vector3[]=[]
  const water=new PlanarWater(terrain)
  const camp=campLights(terrain)
  scene.add(camp.root)
  const panorama=valleySky()
  scene.environment=panorama
  const map=groundAtlas(),detail=soilDetail()
  const clock={value:0}
  const soil=groundMaterial(map,detail,clock)
  const ground=terrainTiles(terrain.geometry(),soil)
  const grass=new InstancedGrassSystem()
  scene.add(ground,grass.root,water.root,scenery.root)
  const bounds=[terrain.attach(physics)]
  for(const side of [-1,1]){
    bounds.push(physics.box(side*79,9,0,1,20,160),physics.box(0,9,side*79,160,20,1))
  }
  await MeshoptSimplifier.ready
  const trees:ReturnType<typeof createProceduralTree>[]=[]
  const reseed:(()=>void)[]=[]
  function grove(seed:number,preset:BiomePreset,locations:number[][]){
    const tree=createProceduralTree(seed,preset)
    trees.push(tree)
    for(const child of tree.root.children){
      const g=(child as T.Mesh).geometry
      const [index]=MeshoptSimplifier.simplify(new Uint32Array(g.index!.array),new Float32Array(g.attributes.position.array),3,
        Math.floor(g.index!.count*.29/3)*3,.026,['Permissive'])
      g.setIndex(new T.BufferAttribute(index,1))
    }
    const cells=new Map<ReturnType<Scenery['cell']>,T.Matrix4[]>()
    locations.forEach(([x,z,scale],i)=>{
      scenery.features.push({kind:'tree',x,z,width:3*scale,depth:3*scale,yaw:i*2.4})
      const cell=scenery.cell(x,z),yaw=i*2.4
      const {radius,halfHeight,rotation,center}=tree.colliderDesc
      const y=terrain.heightAt(x,z)-.06
      cell.spawn.push(()=>physics.createBody(R.RigidBodyDesc.fixed().setTranslation(x,y,z)
        .setRotation({x:0,y:Math.sin(yaw/2),z:0,w:Math.cos(yaw/2)}),
        R.ColliderDesc.cylinder(halfHeight*scale,radius*scale)
          .setRotation(rotation).setTranslation(center.x*scale,center.y*scale,center.z*scale)))
      if(!cells.has(cell))cells.set(cell,[])
      cells.get(cell)!.push(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z))
    })
    for(const [cell,poses] of cells){
      const group=tree.createInstances(poses)
      group.userData.occluder=true
      cell.group.add(group)
    }
  }
  plots.forEach((plot,i)=>{
    garden(plot,scenery,300+i)
    const {x,z,id}=plot
    if(id==='valle'||id==='bosque'){
      const forest=id==='bosque', rng=seeded(400+i)
      const locations=forest?[[x-5.4,z-4.2,.78],[x+5.57,z-4.4,.67],[x-7.3,z+3.37,.6]]:
        [[x-5.31,z-5.25,.9],[x+5.55,z-3.7,.85],[x-6.1,z+3.37,.64]]
      for(let n=0;n<(forest?53:24);n++){
        const a=n*2.4,r=8.7+rng()*12
        const u=Math.cos(a)*r,v=Math.sin(a)*r
        if(Math.abs(u)>1.8&&Math.abs(v)>1.65)locations.push([x+u,z+v,.56+rng()*.53])
      }
      if(!forest){
        locations.push([-7.1,-2.1,1.42],[6.8,3.6,1.15],[-4.9,5.7,1.24],[1.85,-8.9,1.34],
          [5.6,13.1,1.35],[10,7.6,1.28],[14.4,10.7,1.35],[17,18,.94],[-9,10,1.45],
          [-14,14,1.13],[-15,17,1.51],[-13,-18,1.44],[8.4,-15.3,1.63],[14,-16,1.32])
      }
      locations.forEach(([u,v,k],j)=>{
        if(terrain.pathAt(u,v)<1.55 || terrain.bankAt(u,v)<1.13)return
        const species=forest?(j%3?'oak':'ash'):(['elm','oak','ash','beech','oak'] as const)[j%5]
        scenery.place(species,u,v,1,(forest?7.9:6.9)*k,1,j*2.39,true,-.16)
        if(!forest)crowns.push(new T.Vector3(u,terrain.heightAt(u,v)+6.9*k*.8,v))
      })
    }
  })
  const rng=seeded(905)
  const roadside:number[][]=[]
  for(let i=0;i<72;i++){
    const v=(rng()-.5)*78
    if(Math.abs(v)<15)continue
    roadside.push([(i%2?-1:1)*(4+rng()*10),v,.65+rng()*.48])
  }
  grove(125,'CENTRAL_VALLEY',roadside.filter(([x,z])=>Math.abs(z)>25 && !(z<scarp.z+9 && z>scarp.z-10 && x>0)))
  grove(130,'FLOODED_SWAMP',[[-5,48,.92],[6,55,.8],[8,47,.97],[-9,52,.79],[-4,57,1]])
  plantValley(scenery,terrain)
  // Movement course: two climbable ruins against the scarp and loose rocks below.
  for(const [i,x] of scarp.wall.entries()){
    const z=scarp.z-.36,ground=terrain.heightAt(x,scarp.z+.5)
    // 4.42 m wide scales the wall to 6.9 m high: its top meets the plateau
    // behind it (the authored 4.1 m span left a 0.5 m lip and a trap crevice).
    scenery.place('wall',x,z,4.42,6.4,.8,0,true,ground-terrain.heightAt(x,z)-.04)
    scenery.place('ivy',x+(i?-.5:.7),z+.44,1.9,3.1,.5,0,false,ground-terrain.heightAt(x,z+.44)+(i?.7:1.4))
  }
  for(const [x,z,w] of [[4.2,-28.9,1.9],[18.9,-28.3,1.5],[11.9,-28.9,.9],[2.9,-31,2.6]])
    scenery.place('crag',x,z,w,w*.7,w,x*2,true,-.12*w)
  // A single tessellation covers the entire heightfield without biome seams.
  const tile=10,atlas=new T.Vector3(0,0,extent)
  for(let z=-extent/2;z<extent/2;z+=tile)for(let x=-extent/2;x<extent/2;x+=tile){
    const center=new T.Vector3(x+tile/2,0,z+tile/2)
    const forest=center.x< -16 && Math.abs(center.z)<25
    const valley=Math.abs(center.z)<25 && center.x>=-56 && center.x<25
    const seed=608+reseed.length*71
    reseed.push(()=>grass.addChunk('field:'+x+':'+z,{
      center,size:tile,seed,atlas,map,terrain:forest?'#569356':'#70af49',
      biome:forest?'ANCIENT_FOREST':'CENTRAL_VALLEY',dense:true,
      density:valley?18600:9200,bladeHeight:forest?[.25,.56]:[.29,.67],
      heightAt:terrain.heightAt,growth:terrain.grassAt,
    }))
  }
  const grow=()=>reseed.forEach(fn=>fn())
  grow()
  await scenery.build()
  const wind=new ValleyWind(terrain,crowns,grass.sunDirection)
  scene.add(wind.pollen)
  const cohesion=new EnvironmentCohesion(terrain,map,detail)
  scenery.root.traverse(node=>{
    if(node.userData.occluder)node.traverse(child=>child.layers.enable(1))
    if(node.userData.asset)cohesion.attach(node,node.userData.asset)
    if(node.userData.tree)wind.attach(node)
    if(node.userData.occluder)eye.dissolveObstacles(node)
  })
  scenery.bakeContacts(map.image as HTMLCanvasElement,extent)
  map.needsUpdate=true
  const sun=new T.DirectionalLight(0xffedca,2.95)
  const sky=new T.HemisphereLight(0xcceaff,0xf8bb88,1.08)
  const fill=new T.DirectionalLight(0xf7efff,.74)
  const cinematic=new ValleyLight(sun,crowns,grass.sunDirection.value,wind.clock)
  const fire=new T.PointLight(0xff862c,0,5)
  // Planar reflections render only layer 1. Include the key and ambient
  // light so the reflected tree line has the same illumination as the bank.
  for(const light of [sun,sky,fire,fill])light.layers.enable(1)
  scene.add(sun,sun.target,sky,fire,fill,fill.target)
  sun.castShadow=true
  const shadow=sun.shadow
  shadow.autoUpdate=false
  shadow.bias=-.00024
  shadow.normalBias=.018
  shadow.intensity=.86
  function quality(size:number,high=false){
    cinematic.high=grass.high=water.high=high
    shadow.mapSize.set(size,size)
    shadow.map?.setSize(size,size)
    shadow.radius=Math.max(1,size/670)
    shadow.needsUpdate=true
  }
  quality(1024)
  const fog=new T.Fog(0xc7e0e9,13,48)
  scene.background=fog.color
  scene.fog=fog
  const climate={
    valle:[0xd9eae1,0x9fcaff,0xffeac8,3.44,44],
    pista:[0xc6e2ed,0xcceaff,0xffefce,2.98,34],
    bosque:[0xa5d3c5,0xa3c7df,0xffedbe,2.86,22],
    pantano:[0xa5cfd1,0xc4dee9,0xfff3dd,2.28,19],
    sierra:[0xb6a1a4,0xa8afd2,0xffc595,2.65,27],
    crater:[0xffdaac,0xffebcd,0xffe4bb,3.22,38],
  }
  const zones=plots.map(({id,x,z})=>{
    const [mist,fill,key,power,range]=climate[id]
    return {x,z,mist:new T.Color(mist),fill:new T.Color(fill),key:new T.Color(key),power,range}
  })
  function atmosphere(actor:T.Vector3,distance:number){
    let total=0,range=0
    for(const z of zones){
      const weight=1/(36+(actor.x-z.x)**2+(actor.z-z.z)**2)**2
      total+=weight
      const t=weight/total
      sky.color.lerp(z.fill,t)
      sun.color.lerp(z.key,t)
      sun.intensity=T.MathUtils.lerp(sun.intensity,z.power,t)
      fog.color.lerp(z.mist,t)
      range=T.MathUtils.lerp(range,z.range,t)
    }
    scene.environmentIntensity=.27+.067*sun.intensity
    fog.near=distance+2.6
    fog.far=distance+range*.84
  }
  function light(angle:number){
    scene.environmentRotation.y=angle
    sun.shadow.needsUpdate=true
    grass.sunDirection.value.set(Math.sin(angle),.84,Math.cos(angle)).normalize()
  }
  let lastShadow=-Infinity
  light(-1.15)
  const streamer=scenery.streamer
  const activate=(x:number,z:number)=>streamer.focus(x,z,8,true)
  activate(0,0)
  return {quality,grass,grow,light,streamer,water,ground,activate,terrain,features:scenery.features,cinematic,refreshShadows(){sun.shadow.needsUpdate=true},
    update(time:number,camera:T.PerspectiveCamera,actor:T.Vector3,vehicle:boolean){
      clock.value=wind.clock.value=time
      camp.update(time,actor)
      const dir=grass.sunDirection.value
      water.interact(actor,time,vehicle,dir)
      const distance=camera.position.distanceTo(actor)
      atmosphere(actor,distance)
      fill.target.position.copy(actor)
      fill.position.copy(camera.position)
      fill.position.y=actor.y+distance*.12
      fill.intensity=.84*(1-T.MathUtils.smoothstep(Math.max(Math.abs(actor.x),Math.abs(actor.z)),21,29))
      if(actor.x>23)fire.position.set(43.7,1.4,-41.8)
      else fire.position.set(1.81,1.5,-53.84)
      fire.intensity=fire.position.distanceToSquared(actor)<1600?10+Math.sin(time*7)+.6*Math.sin(time*17):0
      const radius=vehicle?24:14
      if(shadow.camera.right!==radius){
        Object.assign(shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:86})
        shadow.camera.updateProjectionMatrix()
        shadow.needsUpdate=true
      }
      // Quantize only the light's view plane so the camera remains continuous.
      const step=2*radius/shadow.mapSize.x
      const side=Math.hypot(dir.x,dir.z)
      const u=(actor.x*dir.z-actor.z*dir.x)/side
      const v=(actor.x*dir.x+actor.z*dir.z)/side
      const a=Math.round(u/step)*step,b=Math.round(v*dir.y/step)*step/dir.y
      if(time-lastShadow>=(cinematic.high?1/30:1/20)-1e-6 || shadow.needsUpdate){
        sun.target.position.set((a*dir.z+b*dir.x)/side,0,(b*dir.z-a*dir.x)/side)
        lastShadow=time
        shadow.needsUpdate=true
      }
      sun.position.copy(sun.target.position).addScaledVector(dir,38)
      for(const tree of trees)tree.time.value=time
      camera.far=fog.far+1
      camera.updateProjectionMatrix()
      grass.update(time,camera,actor,vehicle?actor:undefined)
    },
    dispose(){
      scene.environment=null
      panorama.dispose()
      camp.dispose()
      cohesion.dispose()
      cinematic.dispose()
      fill.dispose()
      wind.dispose()
      grass.dispose()
      water.dispose()
      scenery.dispose()
      for(const tree of trees)tree.dispose()
      for(const body of bounds)physics.remove(body)
      for(const tile of ground.children)(tile as T.Mesh).geometry.dispose()
      soil.dispose()
      detail.dispose()
      map.dispose()
      sun.dispose()
    },
  }
}
