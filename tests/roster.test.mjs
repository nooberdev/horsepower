import assert from 'node:assert/strict'
import {test} from 'bun:test'
import {Box3,Bone,Skeleton} from 'three'
import {characters} from '../src/entities/models/CharacterRegistry.ts'
import {describeVillager,createVillager} from '../src/entities/models/VillagerGenerator.ts'
import {createEelceModel} from '../src/entities/models/EelceModel.ts'
import {createUALRetargeter,ualNames} from '../src/entities/models/UALRetarget.ts'

test('Semillas reproducibles, rasgos y variación independiente del oficio',()=>{
  const population=Array.from({length:256},(_,seed)=>describeVillager(seed))
  for(const [key,count] of [['hairstyle',6],['build',3],['faceShape',6],['beard',2],['relic',3]]) {
    assert.equal(new Set(population.map(v=>v[key])).size,count)
  }
  for(const v of population){
    assert.ok(v.height>=1.55&&v.height<=1.85)
    assert.deepEqual(v,describeVillager(v.seed))
    assert.deepEqual(v.features,describeVillager(v.seed,'MERCHANT').features)
  }
  const a=createVillager(1322),b=createVillager(1322),c=createVillager(1322,{role:'PEASANT',faceShape:'SQUARE'})
  const face=v=>v.root.getObjectByName('Head_surface').geometry.attributes.position.array
  for(const v of [a,b,c]){v.setPose('IDLE');v.update(0.06)}
  assert.deepEqual(face(a),face(b))
  assert.notDeepEqual(face(a).slice(0,4800),face(c).slice(0,4800))
  for(const v of [a,b,c])v.dispose()
})

test('Eelce mezcla prendas sobre el mismo rig y restablece el conjunto',()=>{
  const a=createEelceModel(),head=a.root.getObjectByName('Head_surface'),rig=a.skeleton
  const kit=a.getEquipment()
  a.setPose('T')
  for(const slot of Object.keys(kit))if(kit[slot])a.unequipPiece(slot)
  assert.ok(Object.values(a.getEquipment()).every(x=>x===null))
  a.equipPiece('headwear','TACTICAL_SCAVENGER')
  a.equipPiece('shirt','CRIMSON_DUELIST')
  a.equipPiece('pants','FOREST_RANGER')
  assert.ok(a.root.getObjectByName('Headwear'))
  assert.equal(a.getEquipment().shirt,'CRIMSON_DUELIST')
  assert.equal(a.skeleton,rig)
  assert.equal(a.root.getObjectByName('Head_surface'),head)
  assert.equal(a.getPose(),'T')
  a.setOutfit('DEFAULT_SURVIVOR')
  assert.deepEqual(a.getEquipment(),kit)
  a.dispose()
})

for (const c of characters.filter(c=>c.category==='Aldeanos [Seed]'||c.category==='Monstruos'||c.options.length===2))
  test(c.label+' · variantes, pesos, altura, poses y UAL',()=>{
    for(const {id} of c.options){
      const a=c.spawn(undefined,id)
      const box=new Box3().setFromObject(a.root,true)
      assert.ok(Math.abs(box.min.y)<1e-6&&Math.abs(box.max.y-a.height)<1e-6)
      const used=new Set()
      a.root.traverse(m=>{
        if(!m.isMesh||!m.isSkinnedMesh)return
        assert.equal(m.skeleton,a.skeleton)
        const {skinIndex:k,skinWeight:w,position:p}=m.geometry.attributes
        assert.ok(p.array.every(Number.isFinite))
        assert.ok(m.geometry.index.array.every(i=>i<p.count))
        assert.equal(m.material.normalMap.image.width,1024)
        assert.equal(m.material.normalMap.image.height,1024)
        for(let i=0;i<w.count;i++){
          let sum=0
          for(let j=0;j<4;j++){
            const weight=w.getComponent(i,j)
            sum+=weight
            if(weight>0)used.add(a.skeleton.bones[k.getComponent(i,j)].name)
          }
          assert.ok(Math.abs(sum-1)<1e-6)
        }
      })
      for(const s of ['L','R'])for(const d of ['index','thumb','middle','ring','little'])
        for(let i=1;i<=3;i++)assert.ok(used.has(d+'_'+s+'_'+i))
      a.setPose('IDLE')
      a.eyes.blink()
      a.update(0.09)
      assert.equal(a.eyes.blinkAmount,1)
      if(a.setVisor){a.setVisor(1);assert.ok(a.visor.rotation.x<-1)}
      if(a.gel)assert.ok(a.gel.isMeshPhysicalMaterial&&a.gel.transmission>0)
      if(a.tail)assert.notEqual(a.tail[2].rotation.y,0)
      const pairs=new Map()
      for(const [key,name] of Object.entries(ualNames)){
        const b=new Bone()
        b.name=name
        const parent=pairs.get(a.joints[key].parent)
        if(parent)parent.add(b)
        else b.position.y=1
        pairs.set(a.joints[key],b)
      }
      pairs.get(a.joints.hips).updateMatrixWorld(true)
      const source=new Skeleton([...pairs.values()])
      const apply=createUALRetargeter(source,a)
      source.getBoneByName('calf_l').rotation.x=0.41
      apply()
      a.update(0.05)
      assert.ok(Math.abs(a.joints.shin_L.rotation.x-0.41)<1e-6)
      source.dispose()
      a.dispose()
    }
  })
