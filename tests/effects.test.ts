import { expect,test } from 'bun:test'
import * as T from 'three'
import { Terrain } from '../src/devmap/Terrain'
import { RollTrail } from '../src/devmap/RollTrail'
import { DecalSystem } from '../src/render/DecalSystem'
import { valleySky } from '../src/render/ValleySky'

test('huellas, frenada con dos ruedas, impacto vertical y caducidad',()=>{
  const land=new Terrain(),decals=new DecalSystem(land)
  const p=new T.Vector3(0,land.heightAt(0,0)+.86,0),v=new T.Vector3(0,0,2)
  const tick=(vehicle=false,skid=false)=>decals.update(.25,p,v,true,vehicle,skid)
  tick()
  expect(decals.mesh.count).toBe(1)
  tick(true)
  expect(decals.mesh.count).toBe(1)
  tick(true,true)
  expect(decals.mesh.count).toBe(3)
  const normal=new T.Vector3(1,0,0)
  decals.impact(p,normal)
  const pose=new T.Matrix4()
  decals.mesh.getMatrixAt(3,pose)
  expect(new T.Vector3().setFromMatrixColumn(pose,2).dot(normal)).toBeCloseTo(1)
  for(let i=0;i<300;i++)decals.impact(p,normal)
  expect(decals.mesh.count).toBe(192)
  decals.update(17,p,v,false,false,false)
  expect(decals.mesh.visible).toBeFalse()
  decals.dispose()
})

test('la estela de polvo vive sin conexión al sistema de corte',()=>{
  const trail=new RollTrail(),p=new T.Vector3()
  trail.update(1/60,p,true)
  expect(trail.points.visible).toBeTrue()
  for(let i=0;i<36;i++)trail.update(1/60,p,false)
  expect(trail.points.visible).toBeFalse()
  trail.dispose()
})

test('la panorámica de iluminación conserva radiancia por encima del blanco',()=>{
  const sky=valleySky()
  expect(sky.mapping).toBe(T.EquirectangularReflectionMapping)
  expect(sky.image.data?.some(v=>T.DataUtils.fromHalfFloat(v)>5)).toBeTrue()
  sky.dispose()
})
