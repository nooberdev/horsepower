import { expect,test } from 'bun:test'
import R from '@dimforge/rapier3d-compat'
import { Quaternion,Vector3 } from 'three'
import { Scenery } from '../src/devmap/Scenery'
import { garden,plots } from '../src/devmap/Biomes'
import { PhysicsWorld,attackGroups } from '../src/core/PhysicsWorld'
import { Traversal,traversalSchema } from '../src/core/Traversal'
import { DynamicTopDownCamera } from '../src/core/DynamicTopDownCamera'
import { Terrain } from '../src/devmap/Terrain'
import { rollDuration } from '../src/core/Locomotion'

test('RollRM conserva el impulso del sprint y vuelve directamente a la carrera',async()=>{
  const {world,actor,input,body,step}=await setup()
  input.direction.z=1
  input.sprint=true
  step(50)
  const start=body.translation().z
  input.roll=true
  for(let i=0;i<Math.round(rollDuration*60);i++){
    step()
    expect(actor.mode).toBe('ROLL')
    expect(body.linvel().z).toBeGreaterThanOrEqual(7.49)
    if(i===31)expect(body.translation().z-start).toBeCloseTo(4.9914,2)
  }
  step()
  expect(actor.mode).toBe('GROUND')
  expect(body.linvel().z).toBeCloseTo(7.5,1)
  world.dispose()
})

test('reposo y arranque en las laderas del bosque y del valle',async()=>{
  const world=await PhysicsWorld.create(),land=new Terrain()
  land.attach(world)
  const body=world.createBody(R.RigidBodyDesc.dynamic().lockRotations().setCcdEnabled(true),
    R.ColliderDesc.capsule(.565,.295).setMass(68).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min))
  const actor=new Traversal(world,body)
  const direction=new Vector3()
  const input={direction,roll:false,jog:false,sprint:false,vehicle:false}
  const tick=(n:number)=>{for(let i=0;i<n;i++){actor.step(1/60,input);world.step()}}
  for(const [x,z] of [[-31,0],[-10,-5],[-3,3],[3,9],[0,0]]){
    body.setTranslation({x,y:land.heightAt(x,z)+.87,z},true)
    body.setLinvel(new Vector3(),true)
    actor.restore()
    direction.setScalar(0)
    world.step()
    tick(25)
    const a=new Vector3().copy(body.translation())
    tick(120)
    expect(a.distanceTo(body.translation())).toBeLessThan(.005)
    direction.set(0,0,-1)
    input.sprint=false
    tick(30)
    expect(a.z-body.translation().z).toBeGreaterThan(.48)
    input.sprint=true
    tick(20)
    expect(a.z-body.translation().z).toBeGreaterThan(2)
    direction.setScalar(0)
    tick(25)
    a.copy(body.translation())
    tick(90)
    expect(a.distanceTo(body.translation())).toBeLessThan(.005)
  }
  world.dispose()
})

async function setup(y=.87){
  const world=await PhysicsWorld.create()
  world.box(0,-.3,0,300,.6,300)
  const body=world.createBody(R.RigidBodyDesc.dynamic().lockRotations().setTranslation(0,y,0).setCcdEnabled(true),
    R.ColliderDesc.capsule(.565,.295).setMass(68).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min))
  const actor=new Traversal(world,body)
  const input={direction:new Vector3(),roll:false,jog:false,sprint:false,vehicle:false,aim:undefined as Vector3|undefined}
  const step=(n=1)=>{
    for(let i=0;i<n;i++){
      actor.step(1/60,input)
      world.step()
      input.roll=false
    }
  }
  world.step()
  return {world,body,actor,input,step}
}

test('voltereta, inmunidad a sensores de ataque, recuperación y colisión con pared',async()=>{
  const {world,body,actor,input,step}=await setup()
  world.box(2,1,0,.2,3,5)
  const attack=world.createBody(R.RigidBodyDesc.fixed(),
    R.ColliderDesc.cuboid(6,3,3).setSensor(true).setCollisionGroups(attackGroups)).collider(0)
  const hit=()=>world.overlaps(body.collider(0),attack)
  step(5)
  expect(hit()).toBeTrue()
  input.roll=true
  input.direction.x=1
  step()
  expect(actor.mode).toBe('ROLL')
  expect(body.linvel().x).toBeGreaterThan(7)
  expect(hit()).toBeTrue()
  input.direction.set(0,0,-1)
  step(10)
  expect(actor.invulnerable).toBeTrue()
  expect(hit()).toBeFalse()
  const state=traversalSchema.parse(JSON.parse(JSON.stringify(actor.save())))
  actor.restore()
  actor.restore(state)
  input.roll=true
  step(6)
  expect(actor.stamina).toBe(85)
  expect(body.translation().x).toBeCloseTo(1.605,2)
  expect(hit()).toBeFalse()
  step(10)
  expect(actor.invulnerable).toBeFalse()
  expect(hit()).toBeTrue()
  step(20)
  expect(actor.mode).toBe('GROUND')
  expect(body.translation().y).toBeCloseTo(.86,2)
  world.dispose()
})

test('salto de borde al correr con apoyo inferior, sin salto al caminar, con techo o sobre un precipicio',async()=>{
  for(const mode of ['jog','sprint','walk','ceiling','deep','aim','vehicle']){
    const h=mode==='deep'?3:.8
    const {world,actor,input,step,body}=await setup(h+.87)
    world.box(-1,h/2,0,6,h,6)
    if(mode==='ceiling')world.box(2,h+1.88,0,2,.15,3)
    input.jog=mode!=='walk'
    input.sprint=mode==='sprint'
    input.vehicle=mode==='vehicle'
    if(mode==='aim')input.aim=new Vector3(1,0,0)
    step(5)
    input.direction.x=1
    let jumps=0
    for(let i=0;i<160;i++){
      const previous=actor.mode
      step()
      if(actor.mode==='JUMP' && previous!=='JUMP'){
        jumps++
        expect(body.linvel().y).toBeGreaterThan(1.9)
        input.roll=true
      }
    }
    expect([mode,jumps]).toEqual([mode,mode==='jog'||mode==='sprint'?1:0])
    expect(actor.mode).toBe('GROUND')
    world.dispose()
  }
})

test('sprint agota, fuerza jadeo y exige recuperación antes de volver a correr',async()=>{
  const {world,actor,body,input,step}=await setup()
  input.sprint=true
  input.direction.z=-1
  step(90)
  expect(body.linvel().z).toBeCloseTo(-7.5,2)
  step(360)
  expect(actor.tired).toBeTrue()
  expect(actor.stamina).toBe(0)
  expect(Math.abs(body.linvel().z)).toBeLessThan(2)
  input.sprint=false
  step(145)
  expect(actor.tired).toBeFalse()
  expect(actor.stamina).toBeGreaterThan(35)
  world.dispose()
})

test('escalada, desplazamiento lateral, reposo, salida por la cornisa y apoyo',async()=>{
  const {world,actor,body,input,step}=await setup()
  world.box(0,1.45,-1.5,6,2.9,2,0,{climbable:true})
  input.direction.z=-1
  step(36)
  expect(actor.mode).toBe('CLIMB')
  expect(body.translation().y).toBeGreaterThan(1.4)
  const stamina=actor.stamina
  input.direction.set(1,0,0)
  step(15)
  expect(body.translation().x).toBeGreaterThan(.29)
  input.direction.setScalar(0)
  step(12)
  expect(actor.stamina).toBeLessThan(stamina)
  input.direction.z=-1
  step(100)
  expect(body.translation().y).toBeCloseTo(3.76,1)
  expect(actor.mode).toBe('GROUND')
  world.dispose()
})

test('los límites invisibles y la utilería no ofrecen agarre sin etiqueta',async()=>{
  for(const h of [20,.96]){
    const {world,body,input,actor,step}=await setup()
    world.box(79,h/2,0,1,h,160)
    body.setTranslation({x:77,y:.87,z:0},true)
    input.direction.x=1
    step(180)
    expect(actor.mode).toBe('GROUND')
    expect(actor.stamina).toBe(100)
    expect(body.translation().y).toBeCloseTo(.86,2)
    expect(body.translation().x).toBeCloseTo(78.205,2)
    world.dispose()
  }
})

test('salir por un lateral o encontrar un techo bajo no impulsa a Eelce sobre una falsa cornisa',async()=>{
  for(const lateral of [true,false]){
    const {world,actor,input,step}=await setup()
    const height=lateral?8:2.9
    world.box(1,height/2,0,.85,height,1.5,0,{climbable:true})
    if(!lateral)world.box(1.1,4.24,0,1,.18,3)
    input.direction.x=1
    step(48)
    expect(actor.mode).toBe('CLIMB')
    if(lateral)input.direction.set(0,0,1)
    const modes=new Set<string>()
    for(let i=0;i<108;i++){step();modes.add(actor.mode)}
    expect(modes.has('MANTLE')).toBeFalse()
    expect(modes.has('FALL')).toBeTrue()
    world.dispose()
  }
})

test('las 91 piedras decorativas siguen visibles pero solo las instancias sólidas generan colisión',async()=>{
  const world=await PhysicsWorld.create()
  const scene=new Scenery(world)
  const place=scene.place.bind(scene)
  let count=0
  scene.place=(...args)=>{
    if((args[0]==='stone'||args[0]==='crag') && args[7]===false){
      count++
      place(...args)
    }
  }
  for(const i of [4,5])garden(plots[i],scene,300+i)
  expect(count).toBe(91)
  // Same source and cell, two different collision policies.
  place('stone',2,2,1,1,1,0,false)
  place('stone',4,2,1,1,1,0,true)
  await scene.build()
  scene.streamer.focus(0,0,8,true)
  world.step()
  expect(world.floorAt(2,3,2,4)).toBeNull()
  expect(world.floorAt(4,3,2,4)).not.toBeNull()
  let spawns=0
  for(let x=-24;x<72;x+=12)for(let z=-72;z<0;z+=12)spawns+=scene.cell(x,z).spawn.length
  expect(spawns).toBe(0)
  expect(scene.cell(2,2).group.children.length).toBeGreaterThan(0)
  scene.dispose()
  world.dispose()
})

test('deslizamiento automático en una cara de 51 grados, con dos etapas',async()=>{
  const {world,actor,body,step}=await setup(7)
  const q=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),.89)
  world.createBody(R.RigidBodyDesc.fixed().setTranslation(0,5,0).setRotation(q),R.ColliderDesc.cuboid(5,.12,10))
  const observed=new Set<string>()
  for(let i=0;i<90;i++){step();observed.add(actor.mode)}
  expect([...observed]).toContain('SLIDE_START')
  expect([...observed]).toContain('SLIDE_LOOP')
  expect(body.translation().z).toBeGreaterThan(2)
  world.dispose()
})

test('la interpolación de cámara es independiente de la escala de resolución',()=>{
  const cameras=[720,540].map(rows=>{
    const eye=new DynamicTopDownCamera()
    eye.resize(rows*16/9,rows)
    eye.orbit(91,32)
    eye.zoom(184)
    return eye
  })
  for(let i=0;i<90;i++){
    for(const eye of cameras){
      if(i===20)eye.mode='AIMING'
      eye.update(new Vector3(i*.01,.86,i*.25),4,1/60)
    }
    expect(cameras[0].camera.matrixWorld.equals(cameras[1].camera.matrixWorld)).toBeTrue()
  }
})

test('la roca Quaternius de la sierra da apoyo, desliza y descarga su colisión con la celda',async()=>{
  const {world,actor,body,step,input}=await setup(5.65)
  const scenery=new Scenery(world)
  scenery.place('bluff',0,0,6,5,6.05,.4,true,-.3)
  await scenery.build()
  scenery.streamer.focus(0,0,8,true)
  step(27)
  expect(actor.mode).toBe('GROUND')
  input.direction.z=1
  const modes=new Set<string>()
  for(let i=0;i<110;i++){step();modes.add(actor.mode)}
  expect([...modes]).toContain('SLIDE_START')
  expect([...modes]).toContain('SLIDE_LOOP')
  scenery.streamer.focus(140,0,8,true)
  input.direction.z=0
  body.setTranslation({x:0,y:5.65,z:0},true)
  body.setLinvel({x:0,y:0,z:0},true)
  step(90)
  expect(body.translation().y).toBeCloseTo(.86,1)
  scenery.dispose()
  world.dispose()
})
