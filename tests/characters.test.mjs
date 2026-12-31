import assert from 'node:assert/strict'
import { test } from 'bun:test'
import { Bone, Box3, Skeleton, Vector3, Scene } from 'three'
import { characters } from '../src/entities/models/CharacterRegistry.ts'
import { createUALRetargeter, ualNames } from '../src/entities/models/UALRetarget.ts'
import { inspect } from '../src/inspection.ts'

const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a+' ≠ '+b)
const point = (mesh,i) => mesh.localToWorld(mesh.getVertexPosition(i,new Vector3()))
const names = ['Lady Seraphina','Borin','Lord Malakor','Sir Vane']
const heights = [1.68,1.64,2.10,2.00]

// A minimal source in the Quaternius naming convention with a T bind pose.
// A real clip is not needed to check pelvis travel, limb and finger deltas.
function mannequin(actor) {
  const source = new Map()
  for (const [key,name] of Object.entries(ualNames)) {
    const bone = new Bone()
    bone.name = name
    const joint = actor.joints[key]
    const parent = source.get(joint.parent)
    if (parent) parent.add(bone)
    else bone.position.y=1
    source.set(joint,bone)
  }
  const digit = new Bone()
  digit.name='index_01_l'
  source.get(actor.joints.hand_L).add(digit)
  const root = source.get(actor.joints.hips)
  root.updateMatrixWorld(true)
  return new Skeleton([...source.values(),digit])
}

for (const [i,label] of names.entries()) test(label+' · dimensiones, piel, rostro y retarget UAL',()=>{
  const actor=characters.find(c=>c.label===label).spawn()
  const {root,joints,skeleton,eyes}=actor
  const box = new Box3().setFromObject(root,true)
  near(box.min.y,0)
  near(box.max.y,heights[i])
  assert.equal(Object.keys(joints).length,19)
  const used=new Set()
  root.traverse(mesh=>{
    if (!mesh.isMesh) return
    assert.equal(mesh.skeleton,skeleton)
    const g=mesh.geometry
    for(const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite),mesh.name)
    const {skinWeight:w,skinIndex:k,position:p}=g.attributes
    assert.ok(g.index.array.every(n=>n<p.count))
    assert.ok(k.array.every(n=>n<skeleton.bones.length))
    for(let j=0;j<p.count;j++) {
      near(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j),1)
      for (let c=0;c<4;c++) if (w.getComponent(j,c)>0) used.add(skeleton.bones[k.getComponent(j,c)].name)
    }
  })
  for(const side of ['L','R']) for(const finger of ['thumb','index','middle','ring','little'])
    for(let n=1;n<=3;n++) assert.ok(used.has(finger+'_'+side+'_'+n))
  const brows=new Set()
  eyes.autoBlink=false
  for(const state of ['SMUG','ANNOYED','NERVOUS','COMBAT','NEUTRAL_SERIOUS']) {
    actor.setExpression(state)
    for(let j=0;j<6;j++) actor.update(0.09)
    brows.add(skeleton.getBoneByName('brow_L').position.y.toFixed(5))
  }
  assert.equal(brows.size,5)
  eyes.blink()
  actor.update(0.09)
  near(eyes.blinkAmount,1)
  const source=mannequin(actor), apply=createUALRetargeter(source,actor)
  const y=joints.hips.position.y
  source.getBoneByName('pelvis').position.x=0.15
  source.getBoneByName('calf_l').rotation.x=0.7
  source.getBoneByName('index_01_l').rotation.z=0.43
  apply()
  near(joints.hips.position.x,0.15*y)
  near(joints.shin_L.rotation.x,0.7)
  near(joints.shin_R.rotation.x,0)
  near(skeleton.getBoneByName('index_L_1').quaternion.w,Math.cos(0.43/2))
  actor.setPose('IDLE')
  actor.update(0.05)
  near(joints.hips.position.x,0)
  if (label==='Lord Malakor') {
    const g=root.getObjectByName('Spine_surface').geometry
    assert.ok(g.attributes.surface.array.includes(13))
    const hem=skeleton.getBoneByName('cape_hem_0'), tip=skeleton.bones.indexOf(hem)
    const mesh=root.getObjectByName('Chest_surface')
    const {skinIndex:k,skinWeight:w}=mesh.geometry.attributes
    const v=Array.from({length:k.count},(_,n)=>n).find(n=>k.getZ(n)===tip && w.getZ(n)>0.9)
    assert.ok(v!==undefined)
    actor.setPose('A')
    actor.update(0.5)
    const rest=point(mesh,v)
    actor.wind.set(1,0,-0.3)
    for(let j=0;j<30;j++) actor.update(1/60)
    assert.ok(point(mesh,v).distanceTo(rest)>0.01)
    assert.ok(Math.abs(hem.rotation.z)>0.001)
    actor.wind.setScalar(0)
    actor.update(0.5)
    near(point(mesh,v).distanceTo(rest),0)
  }
  source.dispose()
  actor.dispose()
})

test('los dos contornos de la muñeca coinciden al cambiar de pose y de atuendo',()=>{
  const actor=characters[0].spawn()
  for(const outfit of ['DEFAULT_NOCLOTHES','BODY_BASE']){
    actor.select(outfit)
    for(const pose of ['A','IDLE','T']){
      actor.setPose(pose)
      actor.update(0.05)
      for(const side of ['Left','Right']){
        const arm=actor.root.getObjectByName('Spine_surface')
        const hand=actor.root.getObjectByName(side+'Hand_surface')
        const id=actor.skeleton.bones.findIndex(b=>b.name===side+'ForeArm')
        const {skinIndex:k,skinWeight:w}=arm.geometry.attributes
        const ring=[]
        for(let i=k.count-1;i>=0 && ring.length<80;i--) if(k.getX(i)===id && w.getX(i)===1) ring.push(point(arm,i))
        assert.equal(ring.length,80)
        for(let i=0;i<80;i++){
          const p=point(hand,i)
          assert.ok(ring.some(q=>p.distanceTo(q)<1e-6),side+' '+pose+' '+outfit+' '+i)
        }
      }
    }
  }
  const scene=new Scene()
  scene.add(actor.root)
  const mesh=actor.root.getObjectByName('Head_surface'), mat=mesh.material
  for(const mode of ['vertices','wire','color','unlit','normal','bones','clay']){
    const restore=inspect(scene,actor.root,mode,{value:2})
    assert.notEqual(mesh.material,mat)
    restore()
    assert.equal(mesh.material,mat)
    assert.equal(scene.children.length,1)
    assert.equal(mesh.children.length,0)
  }
  actor.dispose()
})
