import {test,expect} from 'bun:test'
import * as T from 'three'
import {NodeIO} from '@gltf-transform/core'
import {models,animations} from '../src/assets/AssetRegistry'
import {disposeModel} from '../src/assets/Model'
import {createEelceModel} from '../src/entities/models/EelceModel'
import {presets,createProceduralTree} from '../src/assets/nature/ProceduralTreeGenerator'
import {InstancedGrassSystem} from '../src/assets/nature/InstancedGrassSystem'
import {PhysicsWorld} from '../src/core/PhysicsWorld'
import {boneName} from '../scripts/animations'

test('UAL 1 y 2, todos los clips enlazan a CharacterCore sin movimiento horizontal de raíz',async()=>{
  const actor=createEelceModel()
  const mixer=new T.AnimationMixer(actor.root)
  expect(boneName('DEF-f_pinky.02.L')).toBe('pinky_02_l')
  expect(boneName('DEF-upper_arm.R')).toBe('upperarm_r')
  for(const name of ['Walk','Run','SwordRegularA','PistolAim','ClimbUp1M','SlideLoop']) expect(animations[name]).toBeFunction()
  for(const [id,load] of Object.entries(animations)){
    const clip=(await load()).default
    expect(clip.name).toBe(id)
    expect(clip.validate()).toBeTrue()
    expect(clip.tracks.length).toBe(50)
    for(const track of clip.tracks) {
      expect(actor.skeleton.getBoneByName(track.name.split('.')[0])).toBeDefined()
      if(track.name.endsWith('.position')){
        expect(track.name).toBe('Hips.position')
        for(let i=0;i<track.values.length;i+=3) {
          expect(track.values[i]).toBe(0)
          expect(track.values[i+2]).toBe(0)
        }
      } else expect(track.name.endsWith('.quaternion')).toBeTrue()
    }
    mixer.clipAction(clip).play()
    mixer.setTime(.4*clip.duration)
    actor.update(.04)
    expect(actor.joints.head.matrixWorld.elements.every(Number.isFinite)).toBeTrue()
    mixer.stopAllAction()
  }
  actor.dispose()
})

test('catálogo completo, umbral, geometría y cajas de colisión en coordenadas de modelo',async()=>{
  const io=new NodeIO()
  const physics=await PhysicsWorld.create()
  let inline=0,external=0
  for(const [id,load] of Object.entries(models)){
    const model=await load()
    const {center,halfExtents}=model.colliderDesc
    const collider=model.colliderDesc.create()
    expect(collider).toBeDefined()
    const box=new T.Box3()
    if(model.url){
      expect(model.triangles).toBeGreaterThan(0)
      const doc=await io.read('public'+model.url)
      const v=new T.Vector3(),xyz=[]
      doc.getRoot().listScenes()[0].traverse(node=>{
        const m=new T.Matrix4().fromArray(node.getWorldMatrix())
        for(const p of node.getMesh()?.listPrimitives()??[]){
          const a=p.getAttribute('POSITION')
          for(let i=0;i<a.getCount();i++) box.expandByPoint(v.fromArray(a.getElement(i,xyz)).applyMatrix4(m))
        }
      })
      external++
    } else {
      expect(model.triangles).toBeLessThan(1500)
      const obj=model.create()
      box.setFromObject(obj,true)
      let n=0
      obj.traverse(node=>{
        if(!node.isMesh) return
        const g=node.geometry
        for(const key of ['position','normal','uv']) expect(g.attributes[key].array.every(Number.isFinite)).toBeTrue()
        n+=g.index.count/3
      })
      expect(n).toBe(model.triangles)
      disposeModel(obj)
      inline++
    }
    if(box.getCenter(new T.Vector3()).distanceTo(new T.Vector3(...center))>1e-4 ||
        box.getSize(new T.Vector3()).multiplyScalar(.5).distanceTo(new T.Vector3(...halfExtents))>1e-4)
      throw new Error('AABB distinta '+id)
  }
  const instanced=(await models['Survival/GasCan']()).createInstances([new T.Matrix4(),new T.Matrix4().makeTranslation(2,0,0)])
  expect(instanced.children.every(o=>o.isInstancedMesh&&o.count===2)).toBeTrue()
  disposeModel(instanced)
  console.log({inline,external})
  expect(inline*external).toBeGreaterThan(0)
  physics.dispose()
},120000)

test('árboles reproducibles, materiales, instancias y cilindros Rapier',async()=>{
  const physics=await PhysicsWorld.create()
  for(const biome of Object.keys(presets)){
    const a=createProceduralTree(101,biome),b=createProceduralTree(101,biome)
    const g=a.root.children[0].geometry
    expect(g.attributes.position.array).toEqual(b.root.children[0].geometry.attributes.position.array)
    expect(a.root.children[0].material.normalMap.isDataTexture).toBeTrue()
    const desc=a.colliderDesc
    const body=physics.createBody((await import('@dimforge/rapier3d-compat')).RigidBodyDesc.fixed(),desc.create())
    expect(body.collider(0).radius()).toBeCloseTo(desc.radius,5)
    const group=a.createInstances([new T.Matrix4(),new T.Matrix4().makeTranslation(4,0,0)])
    expect(group.children.length).toBe(biome==='ARID_PLAINS'?1:2)
    expect(group.children.every(m=>m.isInstancedMesh&&m.count===2)).toBeTrue()
    group.children.forEach(m=>m.dispose())
    a.dispose();b.dispose()
  }
  physics.dispose()
})

test('pradera con 40.000 briznas, normales verticales, raíz/punta, LOD, corte persistente y descarga',async()=>{
  const grass=new InstancedGrassSystem()
  await grass.prepareLOD()
  const center=new T.Vector3()
  grass.addChunk('a',{center,size:12,density:40000,biome:'CENTRAL_VALLEY',terrain:0x88aa55,seed:22})
  const camera=new T.PerspectiveCamera(60,1,.1,180)
  camera.position.set(0,12,8);camera.lookAt(center);camera.updateMatrixWorld()
  grass.update(0,camera,center)
  expect(grass.visibleCount).toBe(40000)
  for(const mesh of grass.root.children){
    const {normal,uv,position}=mesh.geometry.attributes
    const h=[]
    for(let i=0;i<normal.count;i++){
      expect([normal.getX(i),normal.getY(i),normal.getZ(i)]).toEqual([0,1,0])
      expect(uv.getY(i)).toBe(position.getY(i))
      h.push(uv.getY(i))
    }
    expect(Math.min(...h)).toBe(0);expect(Math.max(...h)).toBe(1)
  }
  expect(grass.root.children.length).toBeGreaterThan(1)
  grass.update(.5,camera,new T.Vector3(25,0,0),center)
  expect(grass.visibleCount).toBe(40000)
  camera.position.set(0,32,8);camera.lookAt(center);camera.updateMatrixWorld()
  grass.update(1,camera,center)
  expect(grass.visibleCount).toBeGreaterThan(0)
  camera.position.set(0,12,8);camera.lookAt(center);camera.updateMatrixWorld()
  expect(grass.visibleCount).toBeLessThan(40000)
  const n=grass.cutGrassInRadius(center,2)
  expect(n).toBeGreaterThan(0)
  grass.update(2,camera,center)
  expect(grass.cutGrassInRadius(center,2)).toBe(0)
  const matrix=new T.Matrix4()
  let cut=0
  for(const m of grass.root.children) for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    if(matrix.elements[5]===0)cut++
  }
  expect(cut).toBe(n)
  camera.lookAt(0,20,25);camera.updateMatrixWorld()
  grass.update(3,camera,center)
  expect(grass.visibleCount).toBe(0)
  grass.removeChunk('a')
  expect(grass.root.children.length).toBe(0)
  grass.dispose()
})

test('claros entre matas, límites de altura y respeto del sendero',()=>{
  const grass=new InstancedGrassSystem()
  grass.addChunk('pradera',{center:new T.Vector3(),size:25,seed:608,terrain:0x87b758,
    biome:'CENTRAL_VALLEY',density:10500,clear:(x,z)=>Math.abs(x)<.94||Math.abs(z)<.94})
  const occupied=new Set(),matrix=new T.Matrix4(),v=new T.Vector3()
  let min=1,max=0,inside=0
  for(const mesh of grass.root.children)for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    const {x,z}=v.setFromMatrixPosition(matrix)
    if(Math.abs(x)<.94||Math.abs(z)<.94)inside++
    occupied.add(Math.floor(x)+','+Math.floor(z))
    min=Math.min(min,matrix.elements[5])
    max=Math.max(max,matrix.elements[5])
  }
  expect(inside).toBe(0)
  expect(min).toBeGreaterThanOrEqual(.55)
  expect(max).toBeLessThanOrEqual(.95)
  expect(max-min).toBeGreaterThan(.28)
  expect(occupied.size).toBeLessThan(540)
  expect(occupied.size).toBeGreaterThan(140)
  grass.dispose()
})

test('árbol, edificio y prop mantienen datos de geometría y mapas del glTF de origen',async()=>{
  const io=new NodeIO()
  for(const [id,file] of [
    ['StylizedNatureMegakit/CommonTree1','CommonTree_1.gltf'],
    ['MedievalVillageMegakit/WallPlasterStraight','Wall_Plaster_Straight.gltf'],
    ['FantasyPropsMegakit/Barrel','Barrel.gltf'],
  ]){
    const [source]=new Bun.Glob('assets_raw/'+id.split('/')[0]+'/**/'+file).scanSync()
    const {url}=await models[id]()
    const describe=async path=>{
      const root=(await io.read(path)).getRoot()
      return {
        maps:root.listTextures().map(t=>Bun.hash(t.getImage())),
        geometry:root.listMeshes().flatMap(m=>m.listPrimitives().map(p=>[
          p.getIndices()&&Bun.hash(p.getIndices().getArray()),
          ...p.listAttributes().map(a=>Bun.hash(a.getArray())),
        ])),
        materials:root.listMaterials().map(m=>[m.getBaseColorFactor(),m.getRoughnessFactor(),
          m.getMetallicFactor(),m.getAlphaMode(),m.getAlphaCutoff(),m.getDoubleSided()]),
        transforms:root.listNodes().map(n=>n.getMatrix()),
      }
    }
    expect(await describe('public'+url)).toEqual(await describe(source))
  }
})
