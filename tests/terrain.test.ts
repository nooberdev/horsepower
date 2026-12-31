import {expect,test} from 'bun:test'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import {PhysicsWorld} from '../src/core/PhysicsWorld'
import {Traversal} from '../src/core/Traversal'
import {Locomotion} from '../src/core/Locomotion'
import {DynamicTopDownCamera} from '../src/core/DynamicTopDownCamera'
import {Terrain,streamX,paths} from '../src/devmap/Terrain'
import {groundMaterial,soilDetail} from '../src/devmap/Surfaces'
import {seeded} from '../src/devmap/Workshop'
import {createEelceModel} from '../src/entities/models/EelceModel'
import {InstancedGrassSystem} from '../src/assets/nature/InstancedGrassSystem'

test('malla, muestreo entre triángulos y heightfield coinciden a ambos lados de los ejes',async()=>{
  const w=await PhysicsWorld.create(),land=new Terrain()
  const collider=land.attach(w).collider(0)
  w.step()
  expect(collider.shapeType()).toBe(R.ShapeType.HeightField)
  const mesh=new T.Mesh(land.geometry(),new T.MeshBasicMaterial()),rng=seeded(551)
  const ray=new T.Raycaster()
  for(let i=0;i<180;i++){
    const x=rng()*158-79,z=rng()*158-79
    const hit=w.floorAt(x,16,z,28)!
    expect(hit.height).toBeCloseTo(land.heightAt(x,z),4)
    if(i<12){
      ray.set(new T.Vector3(x,16,z),new T.Vector3(0,-1,0))
      expect(ray.intersectObject(mesh)[0].point.y).toBeCloseTo(hit.height,4)
    }
  }
  expect(land.heightAt(-11,-12)).toBeGreaterThan(land.heightAt(0,0)+2)
  for(let z=9;z<=23;z++){
    const x=streamX(z)
    expect(land.heightAt(x,z)).toBeLessThan(-.15)
    expect(land.heightAt(x+3,z)).toBeGreaterThan(.024)
  }
  const road=paths[0].getPoint(.25)
  expect(land.pathAt(road.x,road.y)).toBeLessThan(.29)
  const center=land.heightAt(road.x,road.y)
  const verge=(land.heightAt(road.x,road.y-1.7)+land.heightAt(road.x,road.y+1.7))/2
  expect(verge-center).toBeGreaterThan(.08)
  mesh.geometry.dispose()
  mesh.material.dispose()
  w.dispose()
})

test('sprint de subida y bajada sin saltos falsos sobre las colinas del valle',async()=>{
  const w=await PhysicsWorld.create(),land=new Terrain()
  land.attach(w)
  const body=w.createBody(R.RigidBodyDesc.dynamic().lockRotations().setCcdEnabled(true)
    .setTranslation(-10,land.heightAt(-10,0)+.87,0),R.ColliderDesc.capsule(.565,.295)
    .setMass(68).setFriction(0).setFrictionCombineRule(R.CoefficientCombineRule.Min))
  w.step()
  const controller=new Traversal(w,body)
  const input={direction:new T.Vector3(0,0,-1),sprint:true,jog:false,roll:false,vehicle:false}
  let peak=0
  for(let i=0;i<190;i++){
    controller.step(1/60,input)
    w.step()
    const p=body.translation()
    peak=Math.max(p.y,peak)
    expect(controller.mode).toBe('GROUND')
    expect(Math.abs(p.y-.86-land.heightAt(p.x,p.z))).toBeLessThan(.06)
  }
  expect(peak-body.translation().y).toBeGreaterThan(1.5)
  w.dispose()
})

test('el césped denso nace sobre el relieve y el corte se conserva al reconstruir una ladera',()=>{
  const land=new Terrain(),grass=new InstancedGrassSystem()
  const center=new T.Vector3(-11,0,-12)
  const config={center,size:6,density:7200,seed:921,biome:'CENTRAL_VALLEY' as const,
    terrain:0x87b758,dense:true,heightAt:land.heightAt}
  grass.addChunk('hill',config)
  const matrix=new T.Matrix4(),pos=new T.Vector3()
  let inside=0,roots=0,worst=0
  for(const node of grass.root.children){
    if(!(node instanceof T.InstancedMesh))continue
    for(let i=0;i<node.count;i++){
      node.getMatrixAt(i,matrix)
      pos.setFromMatrixPosition(matrix)
      worst=Math.max(worst,Math.abs(pos.y-land.heightAt(pos.x,pos.z)))
      if(Math.hypot(pos.x-center.x,pos.z-center.z)<=1.25)inside++
      roots++
    }
  }
  expect(roots).toBe(7200)
  expect(worst).toBeLessThan(.00001)
  expect(inside).toBeGreaterThan(100)
  expect(grass.cutGrassInRadius(center,1.25)).toBe(inside)
  expect(grass.cutGrassInRadius(center,1.25)).toBe(0)
  grass.addChunk('hill',config)
  expect(grass.cutGrassInRadius(center,1.25)).toBe(inside)
  grass.dispose()
})

test('IK de dos piernas adapta tobillos y pelvis en pendiente y libera la corrección en el aire',async()=>{
  const w=await PhysicsWorld.create(),land=new Terrain()
  land.attach(w)
  w.step()
  const h=createEelceModel(),motion=new Locomotion(h.root,w)
  h.root.position.set(-8,land.heightAt(-8,-5),-5)
  const tick=()=>motion.sample(1/60,0,false)
  tick()
  const start=h.joints.hips.position.y
  for(let i=0;i<70;i++){tick();motion.interpolate(.37)}
  motion.interpolate(1)
  expect(start-h.joints.hips.position.y).toBeGreaterThan(.03)
  for(const side of ['L','R'] as const){
    const foot=h.joints[`foot_${side}`].getWorldPosition(new T.Vector3())
    const knee=h.joints[`shin_${side}`].getWorldPosition(new T.Vector3())
    expect(foot.y-land.heightAt(foot.x,foot.z)).toBeWithin(.085,.115)
    expect(knee.distanceTo(foot)).toBeCloseTo(.37646,4)
  }
  motion.sample(1/60,0,false,'JUMP')
  expect(h.joints.hips.position.y).toBeGreaterThan(start)
  motion.dispose()
  h.dispose()
  w.dispose()
})

test('el torso se interpola en cada paso y las transiciones interrumpidas conservan el peso total',()=>{
  const hero=createEelceModel(),motion=new Locomotion(hero.root)
  const arm=hero.root.getObjectByName('LeftArm')!
  let changes=0
  for(let i=0;i<90;i++){
    const before=arm.quaternion.clone()
    motion.sample(1/60,i<30?1.55:i%7<4?7.5:0,i>49)
    const after=arm.quaternion.clone()
    if(i>10 && i<30 && before.angleTo(after)>.001)changes++
    if(i>0){
      motion.interpolate(.5)
      expect(arm.quaternion.angleTo(before.slerp(after,.5))).toBeLessThan(.001)
      motion.interpolate(1)
    }
    const weight=motion.actions.reduce((n,a)=>n+(a.isScheduled()?a.getEffectiveWeight():0),0)
    expect(weight).toBeCloseTo(1,5)
  }
  expect(changes).toBeGreaterThan(16)
  motion.dispose()
  hero.dispose()
})

test('la disolución sigue la cámara interpolada, respeta instancias y conserva el material de sombras',()=>{
  const eye=new DynamicTopDownCamera(),mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),2)
  const shared=mesh.material
  eye.dissolveObstacles(mesh)
  eye.dissolveObstacles(mesh)
  eye.update(new T.Vector3(0,.86,0),0,0)
  const compile=(material:T.Material)=>{
    const shader={...T.ShaderLib.standard,uniforms:{}}
    material.onBeforeCompile(shader as T.WebGLProgramParametersWithUniforms,{} as T.WebGLRenderer)
    return shader as T.WebGLProgramParametersWithUniforms
  }
  const shader=compile(shared)
  expect(shader.fragmentShader.split('uniform vec3 hpEye').length).toBe(2)
  expect(shader.vertexShader).toContain('hpView=vec3(mvPosition')
  expect(shared.transparent).toBeFalse()
  expect(mesh.customDepthMaterial).toBeUndefined()
  const feet=shader.uniforms.hpFeet.value as T.Vector3
  expect(feet.z).toBeGreaterThan(eye.distance)
  const before=feet.clone()
  eye.mode='AIMING'
  eye.pointer.set(.8,.42)
  eye.update(new T.Vector3(1,1,0),1,.1)
  expect(feet.distanceTo(before)).toBeGreaterThan(.1)
  const tile=soilDetail(),base=new T.Texture(),mat=groundMaterial(base,tile)
  expect(compile(mat).uniforms.uSoil.value).toBe(tile)
  expect(tile.wrapS).toBe(T.RepeatWrapping)
  tile.dispose()
  base.dispose()
  mat.dispose()
  shared.dispose()
  mesh.geometry.dispose()
  mesh.dispose()
})
