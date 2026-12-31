import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { z } from 'zod'
import { Engine } from './core/Engine'
import { CHARACTER_STEP, CharacterClock } from './core/CharacterClock'
import { PhysicsWorld } from './core/PhysicsWorld'
import { EntitySystem, bodySchema } from './core/EntitySystem'
import { UIManager } from './core/UIManager'
import { HUDShowcase } from './ui/HUDShowcase'
import { Minimap } from './ui/Minimap'
import { gameStorage, SaveSystem } from './core/SaveSystem'
import { cameraSchema, DynamicTopDownCamera } from './core/DynamicTopDownCamera'
import { createMap } from './devmap/DevMap'
import { RollTrail } from './devmap/RollTrail'
import { DecalSystem } from './render/DecalSystem'
import { prepareMapCharacter } from './render/MapDetail'
import { RenderScale } from './render/RenderScale'
import { plots, sampleAt } from './devmap/Biomes'
import { createEelceModel } from './entities/models/EelceModel'
import { Traversal, traversalSchema, flipDuration } from './core/Traversal'
import { Locomotion } from './core/Locomotion'
import { catalog } from './data/catalog'

const saveSchema=z.strictObject({
  relief:z.literal(1).optional(),
  map:z.literal('devmap'), motion:traversalSchema.optional(), camera:cameraSchema, yaw:z.number(), vehicle:z.boolean(),
  bodies:z.record(z.string(),bodySchema), cuts:z.array(z.union([
    z.tuple([z.number(),z.number()]),z.tuple([z.number(),z.number(),z.literal(.46)]),
  ])).max(4096),
})

async function boot(){
  T.Cache.enabled=true
  const canvas=document.querySelector('canvas')!
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
  renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
    const message=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].join(' ')
    console.error(message)
    const notice=document.getElementById('notice')!
    notice.textContent='Error de shader '+message
    notice.hidden=false
  }
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  const daylight=.89
  renderer.toneMappingExposure=daylight
  const scene=new T.Scene(), eye=new DynamicTopDownCamera()
  const physics=await PhysicsWorld.create()
  const entities=new EntitySystem(physics)
  const map=await createMap(scene,physics,eye)
  const ui=new UIManager(plots)
  const saves=new SaveSystem(gameStorage(),saveSchema)
  const hero=createEelceModel()
  prepareMapCharacter(hero.root)
  await map.grass.prepareLOD()
  const root=new T.Group()
  scene.add(root)
  const flip=new T.Group()
  root.add(flip)
  flip.add(hero.root)
  hero.root.position.y=-.86
  hero.wind.set(.35,0,-.13)
  const motion=new Locomotion(hero.root,physics)
  const poses=new CharacterClock()
  let publishPose=false
  let speed=0, vehicle=false, aiming=false, orbiting=false, elapsed=0
  const spawnY=(x:number,z:number)=>map.terrain.heightAt(x,z)+.87
  const body=physics.createBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,spawnY(0,0),0).lockRotations().setCcdEnabled(true),
    RAPIER.ColliderDesc.capsule(.565,.295).setMass(68).setFriction(0).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min))
  const controller=new Traversal(physics,body)
  const projected=new T.Vector3(),aim=new T.Vector3()
  const axis=new T.Vector3(), travel=new T.Vector3()
  const trail=new RollTrail()
  const decals=new DecalSystem(map.terrain)
  scene.add(trail.points,decals.mesh)
  let roll=false
  function restoreMotion(yaw:number,state?:ReturnType<Traversal['save']>){
    controller.restore(state)
    motion.reset(yaw)
    poses.reset()
    facing.setScalar(0)
    roll=false
    trail.reset()
    decals.reset()
    speed=0
    flip.quaternion.identity()
    map.activate(root.position.x,root.position.z)
    map.refreshShadows()
  }
  entities.add('eelce',{body,root,animate(dt){
    hero.update(dt,eye.distance>9?'distant':'full')
  },dispose(){motion.dispose();hero.dispose()}})
  entities.step()
  const initial=entities.snapshot()
  const cuts:z.infer<typeof saveSchema>['cuts']=[]
  const direction=new T.Vector3(), facing=new T.Vector3()
  let runStart=0, previous=0
  let backup:ReturnType<typeof entities.snapshot> | undefined
  let previousMotion=controller.save()
  let previousCamera=eye.preferences, previousYaw=0, previousVehicle=false
  const frames:number[]=[]
  const intervals:number[]=[]
  const scaling=new RenderScale()
  let minimumWidth=0,maximumWidth=0
  function resize(scale:number){
    const ratio=window.devicePixelRatio*scale
    renderer.setSize(Math.max(1,Math.round(canvas.clientWidth*ratio)),Math.max(1,Math.round(canvas.clientHeight*ratio)),false)
    eye.resize(canvas.width,canvas.height)
  }
  function finishRun(message:string){
    if(!backup) return
    entities.restore(backup)
    backup=undefined
    eye.restore(previousCamera)
    restoreMotion(previousYaw,previousMotion)
    vehicle=previousVehicle
    mode()
    ui.result(message)
    ui.notice(message)
  }
  function benchmark(){
    if(backup){finishRun('Recorrido cancelado');return}
    backup=entities.snapshot()
    previousMotion=controller.save()
    previousCamera=eye.preferences
    previousYaw=hero.root.rotation.y
    previousVehicle=vehicle
    aiming=vehicle=false
    mode()
    eye.center()
    eye.restore(eye.preferences)
    const states=entities.snapshot()
    states.eelce={...initial.eelce,position:[-3.4,spawnY(-3.4,0),0]}
    entities.restore(states)
    restoreMotion(0)
    frames.length=intervals.length=0
    runStart=previous=performance.now()
    ui.result('Valle · 2 s de calentamiento y 10 s de medición')
    ui.notice('Midiendo el valle · 12 s')
  }
  const keys=new Set<string>()
  const held=(key:string)=>Number(keys.has(key))
  const engine=new Engine({
    fixedUpdate(dt){
      elapsed+=dt
      eye.horizontal(held('KeyD')+held('ArrowRight')-held('KeyA')-held('ArrowLeft'),
        held('KeyS')+held('ArrowDown')-held('KeyW')-held('ArrowUp'),direction).normalize()
      const sprinting=keys.has('ShiftLeft')||keys.has('ShiftRight')
      if(backup) direction.set(Math.floor((performance.now()-runStart)/2400)%2 ? -1 : 1,0,0)
      if(aiming)eye.aimDirection(root.position,aim)
      const p=body.translation()
      map.activate(p.x,p.z)
      controller.step(dt,{direction,aim:aiming?aim:undefined,vehicle,roll,
        jog:keys.has('KeyX')&&!backup,sprint:sprinting&&!backup})
      roll=false
      // The benchmark preserves the original 2.8 m/s straight run.
      if(backup)body.setLinvel({x:direction.x*2.8,y:body.linvel().y,z:0},true)
      entities.step()
      // Use the resolved displacement, including partial steps into obstacles.
      const position=body.translation()
      const velocity=travel.set(position.x-p.x,position.y-p.y,position.z-p.z).divideScalar(dt)
      const previousSpeed=speed
      speed=Math.hypot(velocity.x,velocity.z)
      facing.copy(controller.facing)
      const skid=previousSpeed>3 && (previousSpeed-speed>.4 || direction.dot(velocity)<speed*.93)
      decals.update(dt,root.position.copy(position),velocity,controller.mode==='GROUND',vehicle,skid)
      if(previousSpeed>5 && speed<previousSpeed*.5 && (vehicle||controller.mode==='ROLL')){
        const hit=physics.probe(body,facing,0,.45)
        if(hit)decals.impact(axis.copy(facing).multiplyScalar(hit.timeOfImpact).add(position),new T.Vector3().copy(hit.normal))
      }
      motion.orient(dt,facing,speed)
      publishPose=poses.advance(dt)>0
      if(publishPose && controller.mode==='BACKFLIP'){
        const t=T.MathUtils.smoothstep(controller.age/flipDuration,0,1)
        axis.set(facing.z,0,-facing.x).normalize()
        flip.quaternion.setFromAxisAngle(axis,-Math.PI*2*t)
      }else if(publishPose) flip.quaternion.identity()
      trail.update(dt,root.position,controller.mode==='ROLL')
      motion.sample(dt,speed,aiming,controller.mode,controller.tired,velocity,
        Math.min(1.5,Math.hypot(speed,velocity.y)/1.9),controller.age,controller.rollExitSpeed,publishPose)
    },
    animate(){
      if(!publishPose)return
      const gust=.5+.5*Math.sin(root.position.x*.32+root.position.z*.19-elapsed*1.22)
      hero.wind.set(.28+.64*gust,0,.16+.38*gust)
      entities.animate(CHARACTER_STEP)
    },
    render(alpha,dt){
      const ratio=scaling.update(dt)
      if(ratio!==undefined)resize(ratio)
      entities.interpolate(alpha)
      motion.interpolate(alpha)
      eye.update(root.position,speed,dt)
      map.update(elapsed,eye.camera,root.position,vehicle)
      map.water.render(renderer,scene,eye.camera,map.ground,elapsed)
      const stats=map.cinematic.render(renderer,scene,eye.camera,root.position)
      if(controller.stamina<100){
        const rect=canvas.getBoundingClientRect()
        projected.copy(root.position).project(eye.camera)
        const pixelsPerMeter=rect.height*eye.camera.projectionMatrix.elements[5]/(2*eye.distance)
        hud.stamina(controller.stamina,controller.tired,rect.x+rect.width*(1+projected.x)/2+Math.max(32,.49*pixelsPerMeter),
          rect.y+rect.height*(1-projected.y)/2)
      }else hud.stamina(100,false,0,0)
      hud.update(dt,eye.mode,speed,controller.mode==='ROLL',root.position,hero.root.rotation.y,eye.yaw)
      if(backup){
        const now=performance.now()
        if(previous-runStart>=2000){
          if(!frames.length)minimumWidth=maximumWidth=canvas.width
          minimumWidth=Math.min(minimumWidth,canvas.width)
          maximumWidth=Math.max(maximumWidth,canvas.width)
          frames.push(now-previous)
          intervals.push(dt*1000)
        }
        previous=now
        if(now-runStart>=12000 && frames.length){
          const fps=1000*frames.length/frames.reduce((a,b)=>a+b)
          const p95=frames.sort((a,b)=>a-b)[Math.ceil(.95*frames.length)-1]
          const cadence=intervals.sort((a,b)=>a-b)[Math.ceil(.95*intervals.length)-1]
          const resolution=minimumWidth===maximumWidth?canvas.width+'×'+canvas.height:minimumWidth+'–'+maximumWidth+' px de ancho'
          finishRun(resolution+' · '+fps.toFixed(1)+' FPS · p95 '+p95.toFixed(1)+' ms · p95 RAF '+cadence.toFixed(1)+' ms')
        }
      }
      if(elapsed>0){
        canvas.dataset.calls=String(stats.calls)
        canvas.dataset.triangles=String(stats.triangles)
      }
      const pos=root.position
      ui.update(eye.mode,sampleAt(pos.x,pos.z)?.name ?? 'Pista',
        canvas.width+'×'+canvas.height+' · '+Math.round(eye.distance)+' m · '+Math.round(eye.elevation)+'° · '+map.grass.visibleCount+' briznas · '+map.streamer.count+' celdas')
    },
  })
  function mode(){
    eye.mode=vehicle?'VEHICLE':aiming?'AIMING':'ON_FOOT'
    canvas.classList.toggle('aim',aiming)
  }
  function cut(x:number,z:number,radius=1.25){
    return map.grass.cutGrassInRadius(new T.Vector3(x,0,z),radius)
  }
  function reset(){
    entities.restore(initial)
    map.refreshShadows()
    engine.resetClock()
    eye.center()
    eye.restore(eye.preferences)
    restoreMotion(0)
    aiming=vehicle=false
    hud.reset()
    mode()
    cuts.length=0
    map.grow()
  }
  let busy=false
  ui.events.on('action',async event=>{
    if(busy) return
    if(event==='benchmark'){benchmark();return}
    if(backup) finishRun('Recorrido cancelado')
    busy=true
    try{
      if(event==='reset') reset()
      if(event==='regrow'){cuts.length=0;map.grow()}
      if(event==='save'){
        await saves.save({map:'devmap',relief:1,motion:controller.save(),camera:eye.preferences,yaw:hero.root.rotation.y,vehicle,bodies:entities.snapshot(),cuts})
        ui.notice('Pista guardada')
      }
      if(event==='load'){
        const state=await saves.load()
        if(!state){ui.notice('Aún no hay una partida guardada');return}
        // Older devmap saves also contained six retired crate bodies.
        if(!state.bodies.eelce)throw new Error('Falta Eelce')
        // Flat-map slots predate the heightfield. Preserve jump clearance
        // and avoid shifting the fixed-height swamp bridge.
        const p=state.bodies.eelce.position
        if(!state.relief && !(Math.abs(p[0])<1.2 && Math.abs(p[2]-51)<7.1)){
          p[1]+=map.terrain.heightAt(p[0],p[2])
        }
        entities.restore({eelce:state.bodies.eelce})
        engine.resetClock()
        eye.restore(state.camera)
        restoreMotion(state.yaw,state.motion)
        vehicle=state.vehicle
        aiming=false
        mode()
        cuts.splice(0,cuts.length,...state.cuts)
        map.grow()
        for(const [x,z,radius] of cuts) cut(x,z,radius)
        ui.notice('Pista recuperada')
      }
    }catch(error){
      console.error(error)
      ui.notice('No se pudo completar el guardado o la carga')
    }finally{busy=false}
  })
  ui.events.on('travel',i=>{
    if(backup) finishRun('Recorrido cancelado')
    const plot=plots[i]
    const states=entities.snapshot()
    const x=plot?.x??0,z=plot?.z??0
    states.eelce={...initial.eelce,position:[x,plot?.id==='pantano'?1:spawnY(x,z),z]}
    entities.restore(states)
    restoreMotion(0)
    eye.restore(eye.preferences)
    canvas.focus()
  })
  let lastDisplay=''
  ui.events.on('settings',s=>{
    const display=[canvas.clientWidth,canvas.clientHeight,window.devicePixelRatio,s.high,s.scale].join('/')
    if(lastDisplay!==display){
      lastDisplay=display
      resize(scaling.configure(canvas.clientWidth*canvas.clientHeight*window.devicePixelRatio**2,s.high,s.scale))
    }
    map.quality(s.shadow,s.high)
    map.cinematic.enabled=s.cinematic
    map.light(s.sun)
  })
  ui.settings()
  eye.update(root.position,0,0)
  const abort=new AbortController(), signal=abort.signal
  function toggleVehicle(){
    if(backup) return
    vehicle=!vehicle
    aiming=false
    mode()
  }
  const hud=new HUDShowcase(message=>ui.notice(message),toggleVehicle,
    dim=>{renderer.toneMappingExposure=dim?.22:daylight},signal,new Minimap(map.terrain,map.features))
  window.addEventListener('resize',()=>ui.settings(),{signal})
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat) return
    if(e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement){
      if(e.code.startsWith('Arrow') || e.code==='Enter' || e.code.startsWith('Digit')) return
    }
    if(e.code==='F8'){e.preventDefault();benchmark();return}
    if(backup) return
    if(e.code==='KeyH' && document.getElementById('hud')!.hidden) hud.silence()
    if(hud.handleKey(e.code)){e.preventDefault();return}
    keys.add(e.code)
    if(e.code==='Space' && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement)){roll=true;e.preventDefault()}
    if(e.code==='KeyR') eye.center()
    if(e.code==='KeyV') toggleVehicle()
    if(e.code==='KeyC'){
      const {x,z}=root.position
      const n=cut(x,z)
      if(n){
        if(cuts.length===4096)cuts.shift()
        cuts.push([x,z])
      }
      ui.notice(n ? n+' briznas cortadas' : 'Acércate a la pradera del valle o del bosque')
    }
    if(e.code==='Home') reset()
  },{signal})
  window.addEventListener('keyup',e=>keys.delete(e.code),{signal})
  const release=()=>{keys.clear();roll=false;aiming=orbiting=false;mode()}
  window.addEventListener('blur',release,{signal})
  canvas.addEventListener('contextmenu',e=>e.preventDefault(),{signal})
  canvas.addEventListener('wheel',e=>{e.preventDefault();eye.zoom(e.deltaY*(e.deltaMode===1?16:1))},{passive:false,signal})
  function pointer(e:PointerEvent){
    const rect=canvas.getBoundingClientRect()
    eye.pointer.set((e.clientX-rect.x)/rect.width*2-1,1-2*(e.clientY-rect.y)/rect.height)
    if(orbiting && e.type==='pointermove') eye.orbit(e.movementX,e.movementY)
  }
  canvas.addEventListener('pointerdown',e=>{
    canvas.focus()
    canvas.setPointerCapture(e.pointerId)
    pointer(e)
    orbiting=e.button===1
    aiming=e.button===2&&!vehicle
    mode()
    e.preventDefault()
  },{signal})
  canvas.addEventListener('pointermove',pointer,{signal})
  canvas.addEventListener('lostpointercapture',()=>{orbiting=aiming=false;mode()},{signal})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){finishRun('Recorrido cancelado');release();hud.silence();engine.stop()}
    else engine.start()
  },{signal})
  window.addEventListener('pagehide',e=>{
    if(e.persisted) return
    engine.stop()
    abort.abort()
    hud.dispose()
    ui.dispose()
    trail.dispose()
    decals.dispose()
    entities.dispose()
    map.dispose()
    physics.dispose()
    renderer.dispose()
  },{signal})
  console.info('Catálogo validado',Object.keys(catalog))
  // Upload shared source images before the first trip into the village.
  const uploaded=new Set<T.Texture['source']>()
  scene.traverse(node=>{
    if(!(node instanceof T.Mesh))return
    for(const m of Array.isArray(node.material)?node.material:[node.material]){
      for(const value of Object.values(m)){
        if(!(value instanceof T.Texture)||!value.image||uploaded.has(value.source))continue
        if(value.image instanceof HTMLImageElement&&!value.image.complete)continue
        renderer.initTexture(value)
        uploaded.add(value.source)
      }
    }
  })
  ui.notice('')
  document.getElementById('hud')!.hidden=false
  canvas.focus()
  engine.start()
}

boot().catch(error=>{
  document.getElementById('notice')!.textContent='Error al preparar la pista. '+String(error)
  console.error(error)
})
