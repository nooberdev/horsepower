import { MathUtils, Quaternion, Vector3, type Object3D } from 'three'
import type { PhysicsWorld } from './PhysicsWorld'

const up=new Vector3(0,1,0)
type Floor=Pick<PhysicsWorld,'floorAt'>

function chain(model:Object3D,side:string){
  const thigh=model.getObjectByName(side+'UpLeg')!
  const shin=model.getObjectByName(side+'Leg')!
  const foot=model.getObjectByName(side+'Foot')!
  return {thigh,shin,foot,upper:shin.position.length(),lower:foot.position.length(),
    target:new Vector3(),rotation:new Quaternion(),normal:up.clone(),lift:0}
}

// Work in metres after the clip and the stride lock, before interpolation.
// A two-link solve preserves bone lengths and the authored direction of knee bend.
export class FootIK {
  private readonly legs
  private pelvis=0
  private readonly hip=new Vector3()
  private readonly knee=new Vector3()
  private readonly ankle=new Vector3()
  private readonly direction=new Vector3()
  private readonly pole=new Vector3()
  private readonly from=new Vector3()
  private readonly to=new Vector3()
  private readonly q=new Quaternion()
  private readonly parent=new Quaternion()
  private readonly hips

  constructor(private model:Object3D,private physics:Floor){
    this.legs=[chain(model,'Left'),chain(model,'Right')]
    this.hips=model.getObjectByName('Hips')!
  }

  reset(){
    this.pelvis=0
    for(const leg of this.legs){
      leg.lift=0
      leg.normal.copy(up)
    }
  }

  apply(dt:number,grounded:boolean,crouch=0){
    if(!grounded){this.reset();return}
    const base=this.model.getWorldPosition(this.hip).y
    const blend=1-Math.exp(-32*dt)
    let offset=0
    for(const leg of this.legs){
      leg.foot.getWorldPosition(leg.target)
      leg.foot.getWorldQuaternion(leg.rotation)
      const p=leg.target, clearance=p.y-base
      const hit=this.physics.floorAt(p.x,base+.4,p.z,.81)
      const weight=hit && hit.normal.y>.7 ? 1-MathUtils.smoothstep(clearance,.15,.32) : 0
      const diff=hit ? MathUtils.clamp(hit.height-base,-.18,.22) : 0
      leg.lift=MathUtils.lerp(leg.lift,diff*weight,blend)
      leg.normal.lerp(this.to.copy(up).lerp(hit?.normal??up,weight),blend).normalize()
      p.y+=leg.lift
      offset=Math.min(offset,leg.lift)
    }
    // Lower the pelvis towards the downhill foot. Recover gradually as it swings.
    this.pelvis=MathUtils.lerp(this.pelvis,Math.max(-.14,offset),offset<this.pelvis?blend:blend*.52)
    // A landing or a low stance bends the knees over the same footprints.
    this.hips.position.y+=this.pelvis-crouch
    for(const leg of this.legs){
      if(!crouch && Math.abs(leg.lift)+Math.abs(this.pelvis)<.0002 && leg.normal.y>.99999)continue
      leg.thigh.getWorldPosition(this.hip)
      leg.shin.getWorldPosition(this.knee)
      leg.foot.getWorldPosition(this.ankle)
      const axis=this.direction.subVectors(leg.target,this.hip)
      const d=MathUtils.clamp(axis.length(),.05,leg.upper+leg.lower-.00001)
      axis.normalize()
      const along=(leg.upper**2-leg.lower**2+d*d)/(2*d)
      const bend=Math.sqrt(Math.max(0,leg.upper**2-along**2))
      this.pole.subVectors(this.knee,this.hip)
      this.pole.addScaledVector(axis,-this.pole.dot(axis))
      if(this.pole.lengthSq()<.0004){
        this.pole.set(0,0,1).applyQuaternion(this.model.getWorldQuaternion(this.q))
        this.pole.addScaledVector(axis,-this.pole.dot(axis))
      }
      const goal=this.pole.normalize().multiplyScalar(bend).addScaledVector(axis,along).add(this.hip)
      this.rotate(leg.thigh,this.hip,this.knee,goal)
      leg.shin.getWorldPosition(this.knee)
      leg.foot.getWorldPosition(this.ankle)
      this.rotate(leg.shin,this.knee,this.ankle,leg.target)
      this.q.setFromUnitVectors(up,leg.normal).multiply(leg.rotation)
      leg.foot.quaternion.copy(leg.shin.getWorldQuaternion(this.parent).invert()).multiply(this.q)
    }
  }

  private rotate(bone:Object3D,pivot:Vector3,child:Vector3,target:Vector3){
    bone.parent!.getWorldQuaternion(this.parent).invert()
    this.from.subVectors(child,pivot).normalize().applyQuaternion(this.parent)
    this.to.subVectors(target,pivot).normalize().applyQuaternion(this.parent)
    bone.quaternion.premultiply(this.q.setFromUnitVectors(this.from,this.to))
  }
}
