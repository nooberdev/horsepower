import { MathUtils, Matrix4, Quaternion, Vector3, type Object3D } from 'three'
import type { PhysicsWorld } from './PhysicsWorld'

const up=new Vector3(0,1,0)
type Wall=Pick<PhysicsWorld,'wallAt'>

function limb(model:Object3D,side:1|-1,hand:boolean){
  const name=side>0?'Left':'Right'
  const get=(part:string)=>model.getObjectByName(name+part)!
  const [root,mid,end]=hand?[get('Arm'),get('ForeArm'),get('Hand')]:[get('UpLeg'),get('Leg'),get('Foot')]
  return {side,hand,root,mid,end,upper:mid.position.length(),lower:end.position.length(),
    anchor:new Vector3(),from:new Vector3(),goal:new Vector3(),step:1,ready:false}
}

// Four holds, each fixed to the wall in world space while the body passes.
// A hold is released only when its opposite pair is planted, which yields the
// left hand + right foot, right hand + left foot rhythm of a real climb.
export class ClimbIK {
  private readonly limbs
  private weight=0
  private readonly hips:Object3D
  private readonly spine:Object3D
  private readonly head:Object3D
  private readonly side=new Vector3()
  private readonly home=new Vector3()
  private readonly a=new Vector3()
  private readonly b=new Vector3()
  private readonly c=new Vector3()
  private readonly axis=new Vector3()
  private readonly pole=new Vector3()
  private readonly from=new Vector3()
  private readonly to=new Vector3()
  private readonly q=new Quaternion()
  private readonly parent=new Quaternion()
  private readonly turn=new Quaternion()
  private readonly basis=new Matrix4()
  private phase=0
  // Called with the point where a hand or foot takes a new hold.
  onHold=(_point:Vector3,_hand:boolean)=>{}

  constructor(private readonly model:Object3D,private readonly physics:Wall){
    // Diagonal pairs sit next to each other: 0 with 1, 2 with 3.
    this.limbs=[limb(model,1,true),limb(model,-1,false),limb(model,-1,true),limb(model,1,false)]
    this.hips=model.getObjectByName('Hips')!
    this.spine=model.getObjectByName('Spine')!
    this.head=model.getObjectByName('Neck')!
  }

  reset(){
    this.weight=0
    for(const l of this.limbs)l.ready=false
  }

  apply(dt:number,climbing:boolean,leaping:boolean,velocity?:{x:number;y?:number;z:number}){
    this.weight=MathUtils.damp(this.weight,climbing?1:0,climbing?20:16,dt)
    if(this.weight<.02){
      for(const l of this.limbs)l.ready=false
      return
    }
    if(!climbing || !velocity){
      // Let go gradually so that the next clip never snaps out of the hold.
      this.model.getWorldQuaternion(this.turn)
      const into=this.axis.set(0,0,1).applyQuaternion(this.turn).setY(0).normalize().clone()
      this.side.crossVectors(up,into).normalize()
      for(const l of this.limbs)if(l.ready)this.solve(l,into)
      return
    }
    const v=velocity,vy=v.y??0,speed=Math.hypot(v.x,vy,v.z)
    this.model.getWorldQuaternion(this.turn)
    const into=this.axis.set(0,0,1).applyQuaternion(this.turn).setY(0).normalize().clone()
    this.side.crossVectors(up,into).normalize()
    this.phase+=dt*speed*4.6
    // Shift the hips over the foot that carries the weight and look at the next hold.
    const sway=Math.sin(this.phase)*Math.min(1,speed)*.045
    this.hips.position.x+=sway*this.weight
    this.hips.position.y-=.035*this.weight
    this.spine.rotateX((-.07+.02*Math.sin(this.phase*2))*this.weight)
    this.spine.rotateZ(-sway*2.2*this.weight)
    this.head.rotateX(-.34*MathUtils.clamp(.35+vy*.35,0,1)*this.weight)
    this.model.updateWorldMatrix(true,true)
    const root=this.model.getWorldPosition(this.c).clone()
    const stride=leaping?.16:.24
    for(const [i,l] of this.limbs.entries()){
      const height=l.hand?1.56:.27
      this.home.copy(root).addScaledVector(this.side,l.side*(l.hand?.25:.17))
      this.home.y+=height
      const lead=l.step>=1?1:0
      const target=this.a.copy(this.home)
      target.x+=v.x*.2*lead
      target.y+=vy*(l.hand?.2:.16)*lead
      target.z+=v.z*.2*lead
      const start=this.b.copy(target).addScaledVector(into,-.35)
      const d=this.physics.wallAt(start.x,start.y,start.z,into,1.15)
      if(d!==null)target.copy(start).addScaledVector(into,d-(l.hand?.035:.1))
      else if(l.ready){
        // Past the lip or beside the edge: stay in the plane of the last hold.
        target.addScaledVector(into,this.b.subVectors(l.anchor,target).dot(into))
        if(l.hand)target.y=Math.min(target.y,Math.max(l.anchor.y,l.goal.y))
      }else target.addScaledVector(into,.3)
      if(!l.ready){
        l.ready=true
        l.step=1
        l.anchor.copy(target)
        l.goal.copy(target)
      }
      const pair=this.limbs[(i+2)%4],pair2=this.limbs[((i^1)+2)%4]
      const busy=pair.step<1 || pair2.step<1
      if(l.step>=1 && l.anchor.distanceTo(this.home)>stride+(l.hand?.02:0) && (!busy || leaping)
        || l.anchor.distanceTo(this.home)>.62 && l.step>=1){
        l.step=0
        l.from.copy(l.anchor)
        l.goal.copy(target)
      }
      if(l.step<1){
        const t=l.step=Math.min(1,l.step+dt/MathUtils.clamp(.3-.075*speed,.09,.26))
        const e=MathUtils.smoothstep(t,0,1)
        // Keep aiming ahead while the body moves, then freeze on contact.
        if(t<.7)l.goal.lerp(target,1-Math.exp(-14*dt))
        l.anchor.lerpVectors(l.from,l.goal,e).addScaledVector(into,-(l.hand?.13:.1)*Math.sin(Math.PI*e))
        if(t===1){
          l.anchor.copy(l.goal)
          this.onHold(l.anchor,l.hand)
        }
      }
      this.solve(l,into)
    }
  }

  private solve(l:ReturnType<typeof limb>,into:Vector3){
    const hip=l.root.getWorldPosition(this.b),end=l.end.getWorldPosition(this.home)
    const target=this.from.lerpVectors(end,l.anchor,this.weight).clone()
    const axis=this.to.subVectors(target,hip)
    const reach=MathUtils.clamp(axis.length(),.08,(l.upper+l.lower)*.995)
    axis.normalize()
    const along=(l.upper**2-l.lower**2+reach*reach)/(2*reach)
    const bend=Math.sqrt(Math.max(0,l.upper**2-along**2))
    // Elbows drop outwards. Knees open to the side, as close to the wall as they can.
    this.pole.copy(this.side).multiplyScalar(l.side*(l.hand?.8:1.05)).addScaledVector(up,l.hand?-.75:.35).addScaledVector(into,l.hand?-.35:-.3)
    this.pole.addScaledVector(axis,-this.pole.dot(axis)).normalize()
    const knee=this.pole.multiplyScalar(bend).addScaledVector(axis,along).add(hip).clone()
    this.rotate(l.root,hip.clone(),l.mid.getWorldPosition(new Vector3()),knee)
    this.rotate(l.mid,l.mid.getWorldPosition(new Vector3()),l.end.getWorldPosition(new Vector3()),target)
    l.end.getWorldQuaternion(this.q)
    if(l.hand){
      // Fingers up (-Y), palm against the wall (-Z).
      this.basis.makeBasis(this.a.crossVectors(up,into),this.pole.copy(up).negate(),this.from.copy(into).negate())
      this.turn.setFromRotationMatrix(this.basis)
      this.q.slerp(this.turn,this.weight*.85)
    }else{
      this.model.getWorldQuaternion(this.turn)
      this.turn.multiply(new Quaternion().setFromAxisAngle(this.a.set(1,0,0),-.55))
      this.q.slerp(this.turn,this.weight)
    }
    l.end.quaternion.copy(l.end.parent!.getWorldQuaternion(this.parent).invert()).multiply(this.q)
    l.end.updateMatrixWorld(true)
  }

  private rotate(bone:Object3D,pivot:Vector3,child:Vector3,target:Vector3){
    bone.parent!.getWorldQuaternion(this.parent).invert()
    const a=child.sub(pivot).normalize().applyQuaternion(this.parent)
    const b=target.clone().sub(pivot).normalize().applyQuaternion(this.parent)
    bone.quaternion.premultiply(this.q.setFromUnitVectors(a,b))
    bone.updateMatrixWorld(true)
  }
}
