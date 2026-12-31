import { test, expect } from 'bun:test'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import { z } from 'zod'
import { Engine } from '../src/core/Engine'
import { EventBus } from '../src/core/EventBus'
import { PhysicsWorld } from '../src/core/PhysicsWorld'
import { WorldStreamer } from '../src/core/WorldStreamer'
import { EntitySystem } from '../src/core/EntitySystem'
import { DynamicTopDownCamera } from '../src/core/DynamicTopDownCamera'
import { SaveSystem } from '../src/core/SaveSystem'
import { catalog, catalogSchema } from '../src/data/catalog'

test('hit stop congela física y pose sin acumular pasos ni detener el render',()=>{
  let steps=0,frames=0,poses=0
  const engine=new Engine({fixedUpdate(){steps++},animate(){poses++},render(){frames++}})
  engine.hitStop(.05)
  for(let i=0;i<6;i++)engine.advance(1/60)
  expect([steps,poses,frames]).toEqual([3,3,6])
  engine.hitStop(.1)
  engine.resetClock()
  engine.advance(1/60)
  expect(steps).toBe(4)
})

test('60 pasos y 60 animaciones por segundo con render independiente',()=>{
  for (const hz of [30,60,144]){
    let steps=0,frames=0,poses=0
    const engine=new Engine({
      fixedUpdate(dt){expect(dt).toBe(1/60);steps++},
      animate(dt){expect(dt).toBe(1/60);poses++;expect(steps).toBe(poses)},
      render(alpha){expect(alpha>=0 && alpha<1).toBeTrue();frames++},
    })
    for(let i=0;i<hz;i++) engine.advance(1/hz)
    expect([steps,poses,frames]).toEqual([60,60,hz])
    engine.paused=true
    engine.advance(1)
    expect(steps).toBe(60)
    engine.paused=false
    engine.advance(8)
    expect(steps).toBe(72)
  }
})

test('eventos, altas y bajas y paso por coordenadas negativas',()=>{
  const events=new EventBus<{load:string}>()
  const active=new Set<string>()
  const off=events.on('load',id=>active.add(id))
  const stream=new WorldStreamer(10,(x,z)=>{
    const id=x+','+z
    events.emit('load',id)
    return ()=>active.delete(id)
  })
  stream.focus(0,0,1)
  expect(active.size).toBe(9)
  stream.focus(-.01,0,1)
  expect(active.has('-2,0')).toBeTrue()
  expect(active.has('1,0')).toBeFalse()
  stream.dispose()
  off()
  events.emit('load','x')
  expect(active.size).toBe(0)
})

test('Rapier real, interpolación, caída, guardado en movimiento y retirada',async()=>{
  const physics=await PhysicsWorld.create(), system=new EntitySystem(physics)
  physics.box(0,-.5,0,10,1,10)
  const body=physics.createBody(R.RigidBodyDesc.dynamic().setTranslation(0,2,0),R.ColliderDesc.ball(.5))
  const root=new T.Group()
  system.add('ball',{root,body})
  for(let i=0;i<16;i++) system.step()
  const prev=body.translation().y
  system.step()
  system.interpolate(.5)
  expect(root.position.y).toBeCloseTo((prev+body.translation().y)/2,6)
  const saved=system.snapshot()
  for(let i=0;i<120;i++) system.step()
  expect(body.translation().y).toBeCloseTo(.5,2)
  expect(()=>system.restore({})).toThrow()
  system.restore(saved)
  system.interpolate(0)
  expect(root.position.y).toBeCloseTo(saved.ball.position[1],6)
  expect(body.linvel().y).toBeCloseTo(saved.ball.velocity[1],6)
  system.remove('ball')
  expect(body.isValid()).toBeFalse()
  physics.dispose()
})

test('guardado versionado y rechazo de estados inválidos',async()=>{
  let raw:string|null=null
  const slot=new SaveSystem({async read(){return raw},async write(text){raw=text}},z.strictObject({n:z.int().positive()}))
  expect(await slot.load()).toBeNull()
  await slot.save({n:7})
  await expect(slot.save({n:-1})).rejects.toThrow()
  expect(await slot.load()).toEqual({n:7})
  raw='{"version":2,"state":{"n":4}}'
  await expect(slot.load()).rejects.toThrow()
  raw='{'
  await expect(slot.load()).rejects.toThrow()
})

test('apuntado anticipa, vehículo amplía, centro restaura y órbita respeta los límites',()=>{
  const eye=new DynamicTopDownCamera(), player=new T.Vector3()
  eye.resize(1280,720)
  eye.update(player,0,0)
  eye.pointer.set(1,.5)
  eye.mode='AIMING'
  eye.update(player,0,.01)
  expect(eye.elevation).toBeGreaterThan(38)
  expect(eye.elevation).toBeLessThan(50)
  eye.update(player,0,2)
  expect(eye.focus.x).toBeGreaterThan(0)
  expect(eye.focus.z).toBeLessThan(0)
  expect(eye.aimDirection(player,new T.Vector3()).x).toBeGreaterThan(0)
  eye.mode='VEHICLE'
  eye.update(player,0,2)
  const length=eye.distance
  eye.update(player,8,2)
  expect(eye.distance).toBeGreaterThan(length)
  eye.orbit(400,2000);eye.zoom(3000)
  expect(eye.preferences.elevation).toBe(73)
  expect(eye.preferences.distance).toBe(24)
  eye.center()
  expect(eye.preferences).toEqual({distance:15,elevation:50,yaw:0})
})

test('catálogos estrictos, referencias cruzadas, duplicados y ciclos',()=>{
  expect(catalogSchema.safeParse(catalog).success).toBeTrue()
  for(const change of [
    {items:[...catalog.items,catalog.items[0]]},
    {weapons:[{...catalog.weapons[1],ammo:'chatarra'}]},
    {enemies:[{...catalog.enemies[0],drops:[{item:'nada',amount:1}]}]},
    {quests:[{...catalog.quests[0],requires:['discurso']},catalog.quests[1]]},
    {items:catalog.items.map(i=>({...i,unknown:1}))},
  ]) expect(catalogSchema.safeParse({...catalog,...change}).success).toBeFalse()
})

test('el renderer entrega los materiales originales sin aplicar tintes',async()=>{
  const {create}=await import('../src/assets/models/StylizedNatureMegakit/RockMedium3')
  const rock=create()
  for(const mesh of rock.children){
    const {material}=mesh as import('three').Mesh<import('three').BufferGeometry,import('three').MeshStandardMaterial>
    expect(material.color.getHex()).toBe(0xffffff)
    expect(material.alphaTest).toBe(0)
    expect(material.roughness).toBe(1)
  }
})
