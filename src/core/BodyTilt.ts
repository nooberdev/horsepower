import { MathUtils, Quaternion, Vector3 } from 'three'
import { flipDuration, hopDuration, type Traversal } from './Traversal'

const up=new Vector3(0,1,0)

// Whole-body rotation around the centre of the capsule, on top of the clip.
export class BodyTilt {
  private readonly axis=new Vector3()
  private readonly goal=new Quaternion()
  private readonly turn=new Quaternion()
  private readonly normal=new Vector3()
  private hop=0

  // Offset along the slope that keeps the clip's floor on the actual surface.
  readonly shift=new Vector3()
  private rest=0

  reset(out:Quaternion){out.identity();this.shift.setScalar(0);this.rest=0}

  update(dt:number,actor:Traversal,velocity:Vector3,out:Quaternion){
    const f=actor.facing
    // On an incline the round sole touches higher than a flat foot would.
    const n=actor.slope,gap=actor.sliding?.86-(.295+.565*n.y)+.03:0
    this.rest=MathUtils.damp(this.rest,gap,16,dt)
    this.shift.copy(n).multiplyScalar(this.rest)
    if(actor.mode==='BACKFLIP'){
      // Coil on take-off, spin fastest when tucked and open before landing.
      const t=MathUtils.clamp(actor.age/(flipDuration*.94),0,1)
      const angle=2*Math.PI*MathUtils.smootherstep(t,.03,.97)
      out.setFromAxisAngle(this.axis.set(f.z,0,-f.x).normalize(),-angle)
      return
    }
    this.goal.identity()
    let rate=13
    if(actor.sliding){
      // Lean back against the slope instead of lying flat along it.
      this.normal.copy(actor.slope).lerp(up,.06).normalize()
      this.goal.setFromUnitVectors(up,this.normal)
      rate=11
    }else if(actor.mode==='HOP'){
      const lateral=velocity.x*f.z-velocity.z*f.x
      this.hop=Math.sign(lateral)*.34*Math.sin(Math.PI*MathUtils.clamp(actor.age/hopDuration,0,1))
      this.goal.setFromAxisAngle(this.axis.copy(f).setY(0).normalize(),-this.hop)
      rate=30
    }
    // The flip ends at a full turn, which is the identity again.
    if(out.w<0)out.set(-out.x,-out.y,-out.z,-out.w)
    out.slerp(this.turn.copy(this.goal),1-Math.exp(-rate*dt))
  }
}
