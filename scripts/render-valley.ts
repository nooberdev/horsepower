// Deterministic WebGL regression fixture. No game boot, input, save slot or UI.
import * as T from 'three'
import { createMap } from '../src/devmap/DevMap'
import { PhysicsWorld } from '../src/core/PhysicsWorld'
import { DynamicTopDownCamera } from '../src/core/DynamicTopDownCamera'
import { Locomotion } from '../src/core/Locomotion'
import { createEelceModel } from '../src/entities/models/EelceModel'
import R from '@dimforge/rapier3d-compat'
import { Traversal } from '../src/core/Traversal'
import { RollTrail } from '../src/devmap/RollTrail'
import { prepareMapCharacter } from '../src/render/MapDetail'
import { DecalSystem } from '../src/render/DecalSystem'

async function render(){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(1280,720)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.89
  const errors:string[]=[]
  renderer.debug.onShaderError=(gl,program,v,f)=>{
    errors.push([gl.getProgramInfoLog(program),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].join(' '))
  }
  T.Cache.enabled=true
  const scene=new T.Scene(),eye=new DynamicTopDownCamera(),physics=await PhysicsWorld.create()
  eye.resize(1280,720)
  const map=await createMap(scene,physics,eye)
  map.quality(1024,true)
  map.light(-116*Math.PI/180)
  const hero=createEelceModel(),motion=new Locomotion(hero.root,physics)
  prepareMapCharacter(hero.root)
  scene.add(hero.root)
  await map.grass.prepareLOD()
  const pending=new Set<HTMLImageElement>()
  scene.traverse(mesh=>{
    if(!(mesh instanceof T.Mesh))return
    for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
      for(const v of Object.values(m)){
        if(v instanceof T.Texture && v.image instanceof HTMLImageElement)pending.add(v.image)
      }
    }
  })
  await Promise.all([...pending].map(image=>image.decode()))
  const stats=[]
  const timings:number[]=[]
  const animation:number[]=[],physicsOnly:number[]=[],faceAndCloth:number[]=[]
  async function capture(path:string){
    const blob=await new Promise<Blob>((resolve,reject)=>renderer.domElement.toBlob(
      b=>b?resolve(b):reject(new Error('Sin imagen')),'image/jpeg',.96))
    // Each path is idempotent. Retry a dropped loopback connection with
    // the same encoded frame, without advancing the simulation.
    for(let attempt=0;attempt<3;attempt++){
      try{
        const response=await fetch(path,{method:'POST',body:blob})
        await response.text()
        if(response.ok)return
        throw new Error('HTTP '+response.status)
      }catch(error){
        if(attempt===2)throw new Error('No se pudo guardar '+path+' '+error)
        await new Promise(resolve=>setTimeout(resolve,250))
      }
    }
  }
  const poses=[[0,0,0,15,50],[6,11,-2.7,17,38],[-8,-5,.25,12,42],[0,-64.5,0,15,50],
    [0,1,2.78,11,35],[0,1,2.78,11,35],[1.35,-55.2,-.55,7.7,34]]
  for(const [x,z,yaw,distance,elevation] of poses){
    map.activate(x,z)
    physics.step()
    const y=map.terrain.heightAt(x,z)
    const subject=new T.Vector3(x,y+.86,z)
    hero.root.position.set(x,y,z)
    motion.reset(yaw)
    if(stats.length===6)map.cinematic.mode='cinematic'
    if(stats.length<4 || stats.length===6){
      for(let i=0;i<15;i++){
        motion.sample(1/60,0,false)
        hero.update(1/60,distance>9?'distant':'full')
      }
    }else{
      const body=physics.createBody(R.RigidBodyDesc.dynamic().lockRotations().setCcdEnabled(true)
        .setTranslation(x,y+.87,z),R.ColliderDesc.capsule(.565,.295)
        .setMass(68).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min))
      physics.step()
      const controller=new Traversal(physics,body)
      const input={direction:new T.Vector3(0,0,-1),jog:true,sprint:false,roll:false,vehicle:false}
      const velocity=new T.Vector3()
      for(let i=0;i<63;i++){
        const now=performance.now(),p=body.translation()
        controller.step(1/60,input)
        physics.step()
        const moved=performance.now()
        subject.copy(body.translation())
        velocity.subVectors(subject,p).multiplyScalar(60)
        hero.root.position.copy(subject)
        hero.root.position.y-=.86
        motion.orient(1/60,controller.facing,velocity.length())
        motion.sample(1/60,velocity.length(),false,controller.mode,controller.tired,velocity)
        const posed=performance.now()
        hero.update(1/60,distance>9?'distant':'full')
        if(i>12){
          const end=performance.now()
          timings.push(end-now)
          animation.push(posed-moved)
          physicsOnly.push(moved-now)
          faceAndCloth.push(end-posed)
        }
      }
      if(subject.z>-2.9)throw new Error('Ruta bloqueada')
      physics.remove(body)
    }
    eye.restore({distance,elevation,yaw})
    eye.update(subject,0,0)
    const time=2+Math.min(4,stats.length)
    map.cinematic.enabled=stats.length!==5
    map.refreshShadows()
    map.update(time,eye.camera,subject,false)
    map.water.render(renderer,scene,eye.camera,map.ground,time)
    const frame=map.cinematic.render(renderer,scene,eye.camera,subject)
    if(errors.length)throw new Error(errors.join('\n'))
    if(renderer.getContext().getError()!==0)throw new Error('Error de WebGL')
    stats.push({x,z,...frame,blades:map.grass.visibleCount,hdr:renderer.extensions.has('EXT_color_buffer_float')})
    await capture('/frame/'+stats.length)
  }
  if(location.search==='?clip'){
    map.cinematic.mode='gameplay'
    const dt=1/60,land=map.terrain
    const body=physics.createBody(R.RigidBodyDesc.dynamic().lockRotations().setCcdEnabled(true)
      .setTranslation(0,land.heightAt(0,-8.45)+.87,-8.45),R.ColliderDesc.capsule(.565,.295)
      .setMass(68).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min))
    const trail=new RollTrail()
    const decals=new DecalSystem(land)
    scene.add(trail.points,decals.mesh)
    map.activate(0,-8.45)
    physics.step()
    const controller=new Traversal(physics,body),subject=new T.Vector3(),velocity=new T.Vector3()
    const direction=new T.Vector3()
    motion.reset(0)
    eye.restore({distance:10.5,elevation:35,yaw:-1.32})
    map.cinematic.enabled=true
    const states=new Set<string>()
    let dust=false,launchZ=-Infinity
    for(let i=0;i<360;i++){
      const t=i*dt,p=body.translation()
      const moving=i>=12 && i<322
      direction.set(i>=110 && i<152?-.8:0,0,moving?1:0).normalize()
      controller.step(dt,{direction,jog:i>=86&&i<268,sprint:i>=152&&i<235,roll:i===162,vehicle:false})
      physics.step()
      subject.copy(body.translation())
      velocity.subVectors(subject,p).multiplyScalar(60)
      const speed=Math.hypot(velocity.x,velocity.z)
      trail.update(dt,subject,controller.mode==='ROLL')
      decals.update(dt,subject,velocity,controller.mode==='GROUND',false,false)
      dust ||= trail.points.visible
      if(controller.mode==='JUMP' && controller.age===0)launchZ=p.z
      map.activate(subject.x,subject.z)
      hero.root.position.copy(subject)
      hero.root.position.y-=.86
      motion.orient(dt,controller.facing,speed)
      motion.sample(dt,speed,false,controller.mode,controller.tired,velocity,1,controller.age,controller.rollExitSpeed)
      const gust=.5+.5*Math.sin(subject.x*.32+subject.z*.19-t*1.22)
      hero.wind.set(.28+.64*gust,0,.16+.38*gust)
      hero.update(dt,eye.distance>9?'distant':'full')
      states.add(controller.mode)
      eye.orbit(-1.19,.095)
      eye.update(subject,speed,dt)
      map.update(t,eye.camera,subject,false)
      map.water.render(renderer,scene,eye.camera,map.ground,t)
      map.cinematic.render(renderer,scene,eye.camera,subject)
      if(renderer.getContext().isContextLost())throw new Error('Se perdió WebGL en el fotograma '+i)
      if(errors.length)throw new Error(errors.join('\n'))
      await capture('/clip/'+i)
    }
    trail.dispose()
    decals.dispose()
    if(!dust || launchZ<5.1 || launchZ>5.51 || subject.z<6 || !states.has('ROLL') ||
       !states.has('FALL') || controller.mode!=='GROUND')
      throw new Error('Recorrido incompleto '+subject.z+' '+[...states]+' salto '+launchZ)
    stats.push({launchZ,dust})
    physics.remove(body)
  }
  const median=(v:number[])=>v.sort((a,b)=>a-b)[Math.floor(v.length*.5)]
  document.body.textContent='OK '+JSON.stringify({stats,tickMedian:median(timings),tickP95:timings[94],
    motion:median(animation),physics:median(physicsOnly),faceAndCloth:median(faceAndCloth)})
  motion.dispose()
  hero.dispose()
  map.dispose()
  physics.dispose()
  renderer.dispose()
}

render().catch(error=>document.body.textContent=String(error)+' '+error.stack).finally(()=>fetch('/done'))
