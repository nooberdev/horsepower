import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import type { PhysicsWorld } from '../core/PhysicsWorld'
import { WorldStreamer } from '../core/WorldStreamer'
import { instances, disposeModel } from '../assets/Model'
import { simplifyForMap } from '../render/MapDetail'
import * as stone from '../assets/models/StylizedNatureMegakit/RockMedium1'
import * as crag from '../assets/models/StylizedNatureMegakit/RockMedium2'
import * as bluff from '../assets/models/StylizedNatureMegakit/RockMedium3'
import * as bush from '../assets/models/StylizedNatureMegakit/BushCommonFlowers'
import * as fern from '../assets/models/StylizedNatureMegakit/Fern1'
import * as caps from '../assets/models/StylizedNatureMegakit/MushroomCommon'
import * as flowers from '../assets/models/StylizedNatureMegakit/Flower3Group'
import * as bells from '../assets/models/StylizedNatureMegakit/Flower4Group'
import * as dead from '../assets/models/StylizedNatureMegakit/DeadTree2'
import * as twisted from '../assets/models/StylizedNatureMegakit/TwistedTree3'
import * as reeds from '../assets/models/StylizedNatureMegakit/GrassWispyTall'
import * as rush from '../assets/models/StylizedNatureMegakit/Plant1Big'
import * as lily from '../assets/models/StylizedNatureMegakit/Plant7'
import * as fence from '../assets/models/FarmBuildings/Fence2'
import * as well from '../assets/models/FarmBuildings/Well'
import * as arch from '../assets/models/MedievalVillageMegakit/WallArch'
import * as wall from '../assets/models/MedievalVillageMegakit/WallUnevenBrickStraight'
import * as plaster from '../assets/models/MedievalVillageMegakit/WallPlasterStraight'
import * as windows from '../assets/models/MedievalVillageMegakit/WallPlasterWindowWideFlat'
import * as sash from '../assets/models/MedievalVillageMegakit/WindowWideFlat1'
import * as gate from '../assets/models/MedievalVillageMegakit/WallPlasterDoorRound'
import * as door from '../assets/models/MedievalVillageMegakit/Door1Round'
import * as roof from '../assets/models/MedievalVillageMegakit/RoofRoundTiles4x6'
import * as gable from '../assets/models/MedievalVillageMegakit/RoofFrontBrick4'
import * as chimney from '../assets/models/MedievalVillageMegakit/PropChimney'
import * as wagon from '../assets/models/MedievalVillageMegakit/PropWagon'
import * as rail from '../assets/models/MedievalVillageMegakit/PropWoodenFenceSingle'
import * as deck from '../assets/models/MedievalVillageMegakit/FloorWoodDark'
import * as ivy from '../assets/models/MedievalVillageMegakit/PropVine4'
import * as barrel from '../assets/models/FantasyPropsMegakit/Barrel'
import * as apples from '../assets/models/FantasyPropsMegakit/BarrelApples'
import * as stall from '../assets/models/FantasyPropsMegakit/StallEmpty'
import * as cart from '../assets/models/FantasyPropsMegakit/StallCartEmpty'
import * as chest from '../assets/models/UltimateRPG/ChestClosed'
import * as skull from '../assets/models/UltimateRPG/Skull'
import * as log from '../assets/models/Survival/WoodLog'
import * as tent from '../assets/models/Survival/Tent'
import * as fire from '../assets/models/Survival/BonfireFire'
import * as pack from '../assets/models/Survival/Backpack'

import * as oak from '../assets/models/StylizedNatureMegakit/CommonTree1'
import * as elm from '../assets/models/StylizedNatureMegakit/CommonTree2'
import * as beech from '../assets/models/StylizedNatureMegakit/CommonTree5'
import * as shrub from '../assets/models/StylizedNatureMegakit/BushCommon'
import * as paver from '../assets/models/StylizedNatureMegakit/RockPathRoundSmall1'
import * as ash from '../assets/models/StylizedNatureMegakit/CommonTree4'
const models={oak,ash,elm,beech,shrub,paver,
  stone,crag,bluff,bush,fern,caps,flowers,bells,dead,twisted,reeds,rush,lily,
  fence,well,
  arch,wall,plaster,windows,sash,gate,door,roof,gable,chimney,wagon,rail,deck,ivy,
  barrel,apples,stall,cart,
  chest,skull,
  log,tent,fire,pack,
}
type Asset=keyof typeof models
export type MapFeature={
  kind:'tree'|'rock'|'roof'|'deck'|'wall'|'tent'|'fire'
  x:number;z:number;width:number;depth:number;yaw:number
}
type Batch={asset:Asset;poses:T.Matrix4[];hulls:{pose:T.Matrix4;climbable:boolean}[]}
type Cell={group:T.Group;batches:Map<string,Batch>;spawn:(()=>R.RigidBody)[]}
const cellSize=12

export class Scenery {
  readonly features:MapFeature[]=[]
  private readonly cells=new Map<string,Cell>()
  readonly root=new T.Group()
  readonly streamer=new WorldStreamer(cellSize,(x,z)=>{
    const cell=this.cells.get(x+','+z)
    if(!cell)return ()=>{}
    cell.group.visible=true
    const bodies=cell.spawn.map(make=>make())
    return ()=>{
      cell.group.visible=false
      for(const body of bodies)this.physics.remove(body)
    }
  })

  constructor(private physics:PhysicsWorld,private heightAt:(x:number,z:number)=>number=()=>0){}

  cell(x:number,z:number){
    const key=Math.floor(x/cellSize)+','+Math.floor(z/cellSize)
    let cell=this.cells.get(key)
    if(!cell){
      cell={group:new T.Group(),batches:new Map(),spawn:[]}
      cell.group.visible=false
      this.cells.set(key,cell)
      this.root.add(cell.group)
    }
    return cell
  }

  box(x:number,y:number,z:number,w:number,h:number,d:number,yaw=0,surface={climbable:false}){
    this.cell(x,z).spawn.push(()=>this.physics.box(x,y,z,w,h,d,yaw,surface))
  }

  place(asset:Asset,x:number,z:number,w:number,h:number,d:number,
    yaw=0,solid=true,base=0){
    const cell=this.cell(x,z),key=asset
    let batch=cell.batches.get(key)
    if(!batch){
      batch={asset,poses:[],hulls:[]}
      cell.batches.set(key,batch)
    }
    const {center:[a,b,c],halfExtents:[u,v,r]}=models[asset].colliderDesc
    const tree=asset==='oak'||asset==='ash'||asset==='elm'||asset==='beech'||asset==='dead'||asset==='twisted'
    // Record the authored footprint before instance transforms are baked away.
    if(tree)this.features.push({kind:'tree',x,z,width:h*.48,depth:h*.48,yaw})
    else if(asset==='roof'||asset==='deck'||asset==='wall'||asset==='tent'||asset==='fire')
      this.features.push({kind:asset,x,z,width:w,depth:d,yaw})
    else if((asset==='stone'||asset==='crag'||asset==='bluff') && w>1.5)
      this.features.push({kind:'rock',x,z,width:w,depth:d,yaw})
    // Fit the authored span along a single axis, preserving proportions.
    const scale=tree||asset==='bluff'||asset==='reeds'||asset==='rush'||asset==='fern'
      ? h/(2*v) : asset==='deck'? d/(2*r) : w/(2*u)
    w=2*u*scale
    h=2*v*scale
    d=2*r*scale
    if(asset==='deck')base=.126-h
    else if(asset!=='rail' && asset!=='lily')base+=this.heightAt(x,z)
    const pose=new T.Matrix4().makeRotationY(yaw).setPosition(x,base+h/2,z)
    pose.scale(new T.Vector3().setScalar(scale))
    batch.poses.push(pose.multiply(new T.Matrix4().makeTranslation(-a,-b,-c)))
    if(!solid)return
    if(asset==='stone'||asset==='crag'||asset==='bluff'||asset==='roof'){
      batch.hulls.push({pose,climbable:asset!=='roof' && h>=1.25})
      return
    }
    if(tree){
      // Align the solid with the authored trunk pivot, not the asymmetric crown.
      const pivot=new T.Vector3(0,b-v,0).applyMatrix4(pose)
      const radius=T.MathUtils.clamp(scale*.22,.14,.34)
      cell.spawn.push(()=>this.physics.createBody(R.RigidBodyDesc.fixed().setTranslation(
        pivot.x,base+h*.29,pivot.z),R.ColliderDesc.cylinder(h*.29,radius)))
    }else this.box(x,base+h/2,z,w,h,d,yaw,{climbable:asset==='wall'})
  }

  // One contact per placement, independent of the number of glTF primitives.
  bakeContacts(canvas:HTMLCanvasElement,extent:number){
    const ctx=canvas.getContext('2d')!
    for(const {group} of this.cells.values())group.traverse(node=>{
      const asset=node.userData.asset as Asset|undefined
      if(!asset)return
      const {center:[a,b,c],halfExtents:[u,v,r]}=models[asset].colliderDesc
      const center=new T.Vector3()
      const trunk=node.userData.tree || asset==='dead'||asset==='twisted'
      for(const pose of node.userData.placements as T.Matrix4[]){
        center.set(trunk?0:a,b-v,trunk?0:c).applyMatrix4(pose)
        if(center.y>this.heightAt(center.x,center.z)+.22)continue
        const factor=pose.getMaxScaleOnAxis()
        const flower=asset==='flowers'||asset==='bells'
        const fence=asset==='fence'||asset==='rail'
        ctx.save()
        ctx.globalAlpha=asset==='paver'?.32:flower?.47:.69
        const scale=canvas.width/extent
        ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
        ctx.translate(center.x,center.z)
        ctx.rotate(Math.atan2(pose.elements[2],pose.elements[0]))
        ctx.scale(trunk?.86:.09+u*factor*1.37,trunk?.86:(fence?.23:.09)+r*factor*1.37)
        const shade=ctx.createRadialGradient(0,0,0,0,0,1)
        shade.addColorStop(0,flower?'rgba(22,31,38,.58)':'rgba(22,31,38,.72)')
        shade.addColorStop(.48,flower?'rgba(22,31,38,.19)':'rgba(22,31,38,.34)')
        shade.addColorStop(1,'rgba(20,32,39,0)')
        ctx.fillStyle=shade
        ctx.fillRect(-1,-1,2,2)
        ctx.restore()
      }
      delete node.userData.placements
    })
  }

  async build(){
    const cache=new Map<string,Promise<T.Object3D>>()
    const load=(key:string,batch:Batch)=>{
      if(!cache.has(key))cache.set(key,Promise.resolve(models[batch.asset].create()))
      return cache.get(key)!
    }
    const pending:Promise<void>[]=[]
    for(const cell of this.cells.values()){
      for(const [key,batch] of cell.batches){
        pending.push(load(key,batch).then(source=>{
          const group=instances(source,batch.poses)
          const detail=['paver','flowers','bells','caps'].includes(key)
          if(detail)group.traverse(node=>{
            if(!(node instanceof T.InstancedMesh))return
            node.castShadow=false
            simplifyForMap(node.geometry,key==='paver'?.15:.35,.028)
          })
          group.userData.asset=batch.asset
          group.userData.placements=batch.poses
          group.userData.tree=['oak','ash','elm','beech'].includes(batch.asset)
          group.userData.occluder=group.userData.tree||['dead','twisted','stone','crag','bluff','roof','wall','gable','windows','plaster','gate','chimney'].includes(batch.asset)
          cell.group.add(group)
          if(batch.hulls.length){
            // Hulls follow the actual rock and roof facets. Box colliders
            // would turn all slopes into vertical walls with flat tops.
            for(const {pose,climbable} of batch.hulls){
              const points:number[]=[],p=new T.Vector3(),m=new T.Matrix4()
              source.traverse(node=>{
                if(!(node instanceof T.Mesh))return
                m.multiplyMatrices(pose,node.matrixWorld)
                const a=node.geometry.attributes.position
                for(let i=0;i<a.count;i++){
                  p.fromBufferAttribute(a,i).applyMatrix4(m)
                  points.push(p.x,p.y,p.z)
                }
              })
              const shape=R.ColliderDesc.convexHull(new Float32Array(points))
              if(!shape)throw new Error('Geometría sin volumen '+batch.asset)
              cell.spawn.push(()=>this.physics.createBody(R.RigidBodyDesc.fixed().setUserData({climbable}),shape))
            }
          }
        }))
      }
    }
    await Promise.all(pending)
    for(const cell of this.cells.values())cell.batches.clear()
    this.root.updateMatrixWorld(true)
    this.root.traverse(node=>{
      if(node instanceof T.InstancedMesh){
        node.computeBoundingBox()
        const box=node.boundingBox!.expandByScalar(.25)
        node.intersectsFrustum=(frustum:T.Frustum)=>frustum.intersectsBox(box)
      }
      node.matrixAutoUpdate=false
      node.matrixWorldAutoUpdate=false
    })
  }

  dispose(){
    this.streamer.dispose()
    this.root.removeFromParent()
    disposeModel(this.root)
    this.cells.clear()
  }
}
