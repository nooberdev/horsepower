import { expect,test } from 'bun:test'
import R from '@dimforge/rapier3d-compat'
import { Quaternion,Vector3 } from 'three'
import { PhysicsWorld } from '../src/core/PhysicsWorld'
import { Traversal,flipDuration } from '../src/core/Traversal'
import { Locomotion } from '../src/core/Locomotion'
import { BodyTilt } from '../src/core/BodyTilt'
import { scarp,Terrain } from '../src/devmap/Terrain'
import { createEelceModel } from '../src/entities/models/EelceModel'

async function setup(at=new Vector3(0,.87,0),land?:Terrain){
  const world=await PhysicsWorld.create()
  if(land)land.attach(world)
  else world.box(0,-.3,0,300,.6,300)
  const body=world.createBody(R.RigidBodyDesc.dynamic().lockRotations().setTranslation(at.x,at.y,at.z).setCcdEnabled(true),
    R.ColliderDesc.capsule(.565,.295).setMass(68).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min))
  const actor=new Traversal(world,body),events:string[]=[]
  actor.notify=event=>events.push(event)
  const input={direction:new Vector3(),roll:false,jog:false,sprint:false,vehicle:false,aim:undefined as Vector3|undefined}
  const step=(n=1,each=()=>{})=>{
    for(let i=0;i<n;i++){actor.step(1/60,input);world.step();input.roll=false;each()}
  }
  world.step()
  step(4)
  return {world,body,actor,input,step,events}
}

test('Espacio al apuntar elige voltereta atrás, salto lateral o rodar según la dirección',async()=>{
  for(const [dx,dz,mode,cost] of [[0,0,'BACKFLIP',20],[0,-1,'BACKFLIP',20],[1,0,'HOP',12],[-1,0,'HOP',12],[0,1,'ROLL',15]] as const){
    const {world,actor,input,step,body,events}=await setup()
    input.aim=new Vector3(0,0,1)
    input.direction.set(dx,0,dz)
    input.roll=true
    let top=0
    step()
    expect([dx,dz,actor.mode]).toEqual([dx,dz,mode])
    expect(actor.stamina).toBe(100-cost)
    let safe=0
    for(let i=0;i<60 && actor.mode===mode;i++){
      step()
      top=Math.max(top,body.translation().y)
      if(actor.invulnerable)safe++
      expect(actor.facing.z).toBeGreaterThan(.95)
    }
    expect(safe).toBeGreaterThan(10)
    if(mode==='BACKFLIP'){
      expect(top).toBeGreaterThan(1.6)
      expect(body.translation().z).toBeLessThan(-4)
    }
    if(mode==='HOP')expect(body.translation().x*dx).toBeGreaterThan(1.5)
    step(30)
    expect(actor.mode).toBe('GROUND')
    if(mode!=='ROLL')expect(events).toContain('LAND')
    world.dispose()
  }
})

test('sin estamina la evasión se rechaza con aviso y no cambia de estado',async()=>{
  const {world,actor,input,step,events}=await setup()
  actor.restore({...actor.save(),stamina:9})
  input.aim=new Vector3(0,0,1)
  input.roll=true
  step()
  expect(actor.mode).toBe('GROUND')
  expect(events).toEqual(['DENIED'])
  world.dispose()
})

test('la voltereta atrás completa un giro exacto y vuelve a la vertical',async()=>{
  const {world,actor,input,step}=await setup()
  const tilt=new BodyTilt(),q=new Quaternion(),v=new Vector3()
  input.aim=new Vector3(0,0,1)
  input.roll=true
  let turned=0,last=new Quaternion()
  step(Math.ceil(flipDuration*60)+20,()=>{
    tilt.update(1/60,actor,v,q)
    turned+=last.angleTo(q)
    last=q.clone()
  })
  expect(turned).toBeWithin(6.1,6.6)
  expect(q.angleTo(new Quaternion())).toBeLessThan(.03)
  world.dispose()
})

test('salto de agarre en la pared, coste, soltarse y caída al agotarse',async()=>{
  const {world,actor,body,input,step,events}=await setup()
  world.box(0,15,-1.5,8,30,2,0,{climbable:true})
  input.direction.z=-1
  step(50)
  expect(actor.mode).toBe('CLIMB')
  const y=body.translation().y,stamina=actor.stamina
  input.roll=true
  step()
  expect(actor.mode).toBe('LEAP')
  expect(actor.stamina).toBeCloseTo(stamina-18,0)
  step(22)
  expect(body.translation().y-y).toBeGreaterThan(1.1)
  expect(actor.mode).toBe('CLIMB')
  // Climb until the wheel is empty.
  let grip=0
  for(;grip<900 && actor.mode==='CLIMB';grip++)step()
  expect(events).toContain('EXHAUSTED')
  expect(actor.tired).toBeTrue()
  expect(['FALL','GROUND']).toContain(actor.mode)
  actor.restore()
  body.setTranslation({x:0,y:4,z:-.18},true)
  step(20)
  expect(actor.mode).toBe('CLIMB')
  input.direction.setScalar(0)
  input.roll=true
  step()
  expect(actor.mode).toBe('FALL')
  world.dispose()
})

test('manos y pies se quedan fijos en el muro entre agarre y agarre',async()=>{
  const {world,actor,body,input,step}=await setup()
  world.box(0,8,-1.5,8,16,2,0,{climbable:true})
  const hero=createEelceModel(),motion=new Locomotion(hero.root,world)
  let holds=0
  motion.climbIK!.onHold=()=>{holds++}
  input.direction.z=-1
  const hand=hero.joints.hand_L,p=new Vector3(),last=new Vector3(),before=new Vector3()
  let still=0,total=0,depth=0
  step(150,()=>{
    const now=body.translation(),v={x:(now.x-before.x)*60,y:(now.y-before.y)*60,z:(now.z-before.z)*60}
    before.copy(now)
    hero.root.position.set(now.x,now.y-.86,now.z)
    motion.orient(1/60,actor.facing,0)
    motion.sample(1/60,0,false,actor.mode,actor.tired,v,1,actor.age)
    if(actor.mode!=='CLIMB' || actor.age<.6)return
    hand.getWorldPosition(p)
    total++
    if(p.distanceTo(last)<.006)still++
    depth=Math.max(depth,Math.abs(p.z+.5))
    last.copy(p)
  })
  expect(total).toBeGreaterThan(50)
  expect(holds).toBeGreaterThan(8)
  // The body never stops, so a hand at rest proves that it is planted.
  expect(still/total).toBeGreaterThan(.35)
  expect(depth).toBeLessThan(.26)
  motion.dispose()
  hero.dispose()
  world.dispose()
})

test('la ladera de práctica desliza, se deja dirigir y permite saltar',async()=>{
  const land=new Terrain(),x=scarp.x+1.2,z=scarp.z-5.2
  const {world,actor,body,input,step,events}=await setup(new Vector3(x,land.heightAt(x,z)+.9,z),land)
  expect(actor.mode).toBe('GROUND')
  input.direction.z=1
  const seen=new Set<string>()
  let i=0
  for(;i<200 && actor.mode!=='SLIDE_LOOP';i++){step();seen.add(actor.mode)}
  expect(seen.has('SLIDE_START')).toBeTrue()
  expect(actor.mode).toBe('SLIDE_LOOP')
  const start=body.translation().x
  input.direction.set(1,0,0)
  step(14)
  expect(body.translation().x-start).toBeGreaterThan(.3)
  input.roll=true
  step()
  expect(events).toContain('VAULT')
  expect(actor.mode).toBe('JUMP')
  input.direction.setScalar(0)
  step(150)
  expect(actor.mode).toBe('GROUND')
  expect(body.translation().z).toBeGreaterThan(scarp.z-1)
  world.dispose()
})
