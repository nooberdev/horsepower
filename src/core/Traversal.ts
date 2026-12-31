import { Vector3 } from 'three'
import type { RigidBody } from '@dimforge/rapier3d-compat'
import { z } from 'zod'
import { drive, gaitSpeed, rollDuration, rollSpeed } from './Locomotion'
import { attackGroups, type PhysicsWorld } from './PhysicsWorld'

const modes=['GROUND','ROLL','JUMP','FALL','BACKFLIP','CLIMB','MANTLE','SLIDE_START','SLIDE_LOOP'] as const
export type Move = typeof modes[number]
const duration=z.number().min(0).max(1e5)
export const traversalSchema=z.strictObject({
  mode:z.enum(modes), age:duration, stamina:z.number().min(0).max(100), tired:z.boolean(),
  recovery:duration, grace:duration, detach:duration,
  axis:z.tuple([z.number().min(-1).max(1),z.number().min(-1).max(1)]),
})
type State=z.infer<typeof traversalSchema>
type Controls={direction:Vector3; aim?:Vector3; sprint:boolean; jog:boolean; vehicle:boolean; roll:boolean}
const initial=():State=>({mode:'GROUND',age:0,stamina:100,tired:false,recovery:0,grace:0,detach:0,axis:[0,1]})
export const flipDuration=.85
export const slideIntro=.36
const lift=2.25

export class Traversal {
  private state=initial()
  private readonly groups:number
  private readonly velocity=new Vector3()
  private readonly normal=new Vector3()
  rollExitSpeed=0
  readonly facing=new Vector3(0,0,1)
  get mode(){return this.state.mode}
  get stamina(){return this.state.stamina}
  get tired(){return this.state.tired}
  get age(){return this.state.age}
  get sliding(){return this.mode==='SLIDE_LOOP'||this.mode==='SLIDE_START'}
  get climbing(){return this.mode==='CLIMB'||this.mode==='MANTLE'}

  get invulnerable(){return this.mode==='ROLL' && this.age>=.08 && this.age<.35}

  constructor(private readonly physics:PhysicsWorld,private readonly body:RigidBody){
    this.groups=body.collider(0).collisionGroups()
  }

  private protection(){
    const mask=this.invulnerable? (this.groups & ~(attackGroups>>>16))>>>0:this.groups
    const collider=this.body.collider(0)
    if(collider.collisionGroups()!==mask)collider.setCollisionGroups(mask)
  }

  save():State{return {...this.state,axis:[...this.state.axis]}}
  restore(state=initial()){
    this.state=traversalSchema.parse(state)
    this.protection()
    this.facing.set(this.state.axis[0],0,this.state.axis[1])
  }

  private enter(mode:Move){
    if(mode!==this.mode){this.state.mode=mode;this.state.age=0}
  }

  private spend(cost:number){
    const s=this.state
    s.stamina=Math.max(0,s.stamina-cost)
    s.recovery=.65
    if(!s.stamina)s.tired=true
  }

  step(dt:number,input:Controls){
    const s=this.state,v=this.body.linvel(),out=this.velocity,dir=input.direction
    const moving=dir.lengthSq()>.01
    const support=this.physics.support(this.body)
    // Uphill sprinting can exceed the vertical jump threshold while the
    // capsule remains on the ground. Only count separation along the normal.
    const ground=!!support && support.y>=.71 && v.x*support.x+v.y*support.y+v.z*support.z<1.5
    const steep=!!support && support.y>.23 && support.y<.71 && v.y<1
    s.age+=dt
    s.detach=Math.max(0,s.detach-dt)
    s.grace=ground?.10:Math.max(0,s.grace-dt)
    s.recovery=Math.max(0,s.recovery-dt)
    const into=this.normal.set(s.axis[0],0,s.axis[1])
    const probe=this.mode==='CLIMB'?into:dir
    const canGrip=this.mode!=='ROLL' && !input.vehicle && !input.aim && !s.tired && !s.detach && !steep &&
      (this.mode==='CLIMB'||(moving && v.y<1 && this.mode!=='MANTLE' && this.mode!=='BACKFLIP'))
    const wall=canGrip && (this.physics.probe(this.body,probe,.12,.51)??this.physics.probe(this.body,probe,-.43,.49))
    const grip=wall && this.physics.climbable(wall.collider) && Math.abs(wall.normal.y)<.49 && probe.dot(wall.normal)<-.55

    const run=moving && (input.sprint||input.jog) && !input.vehicle && !input.aim && !s.tired
    const launchSpeed=Math.min(5.25,dir.dot(v))
    if(this.mode==='GROUND' && ground && input.roll && !input.vehicle && !s.tired && s.stamina>=15){
      into.copy(moving?dir:input.aim??this.facing)
      if(into.lengthSq()<.01)into.set(0,0,1)
      into.normalize()
      s.axis=[into.x,into.z]
      this.enter('ROLL')
      this.spend(15)
      s.detach=rollDuration
    }
    if(this.mode==='ROLL' && s.age<rollDuration && (ground || (!steep && s.grace>.05))){
      this.facing.copy(into)
      this.rollExitSpeed=!moving?0:input.aim?1.7:input.sprint&&!s.tired?gaitSpeed.sprint:
        input.jog&&!s.tired?gaitSpeed.jog:gaitSpeed.walk
      const pace=rollSpeed(s.age+dt,this.rollExitSpeed)
      out.copy(into).multiplyScalar(pace)
      // Stop driving into the wall after impact, retaining tangential travel.
      const obstacle=this.physics.probe(this.body,into,0,.295+pace*dt)
      if(obstacle && Math.abs(obstacle.normal.y)<.5){
        const face=obstacle.normal
        const closing=-out.dot(face)
        const allowed=Math.max(0,obstacle.timeOfImpact-.295)*closing/Math.max(.001,pace)/dt
        if(closing>allowed)out.addScaledVector(face,closing-allowed)
      }
      out.y=ground?-(out.x*support.x+out.z*support.z)/support.y:v.y
    }else if(this.mode==='BACKFLIP' && s.age<flipDuration && !(ground && s.age>.22)){
      out.copy(into).multiplyScalar(-5.5).setY(v.y)
    }else if(this.mode==='CLIMB' && (input.roll || s.tired || input.aim || input.vehicle)){
      out.copy(into).multiplyScalar(-2.8).setY(0)
      this.enter('FALL')
      s.grace=0
      s.detach=.4
    }else if(this.mode==='GROUND' && ground && !s.detach && run && launchSpeed>3.65 &&
        this.physics.shortDrop(this.body,dir,launchSpeed,lift)){
      this.enter('JUMP')
      this.facing.copy(dir)
      out.copy(dir).multiplyScalar(launchSpeed).setY(lift)
      s.grace=0
      s.detach=.85
    }else if(steep){
      if(!this.sliding)this.enter('SLIDE_START')
      if(this.mode==='SLIDE_START' && s.age>=slideIntro)this.enter('SLIDE_LOOP')
      out.set(support.x,0,support.z).normalize()
      this.facing.copy(out)
      const sin=Math.sqrt(1-support.y**2)
      // Accelerate along the slope, not in XZ. Dividing by the cosine
      // launches the capsule downward at near-vertical facet boundaries.
      const speed=Math.min(6,Math.max(1.3,out.dot(v)*support.y-v.y*sin)+dt*5)
      out.multiplyScalar(speed*support.y).setY(-speed*sin)
      s.grace=0
    }else if(grip){
      this.enter('CLIMB')
      into.set(-wall.normal.x,0,-wall.normal.z).normalize()
      s.axis=[into.x,into.z]
      const along=dir.dot(into)
      const lateral=out.copy(dir).addScaledVector(into,-along).multiplyScalar(1.55)
      lateral.addScaledVector(into,.6).setY(1.92*along+9.81*dt)
      this.facing.copy(into)
      this.spend(dt*(moving?18:6))
      if(ground && along<-.3){this.enter('GROUND');s.detach=.22}
    }else if(this.mode==='CLIMB' && !this.physics.canMantle(this.body,into)){
      this.enter('FALL')
      s.detach=.32
      s.grace=0
      out.copy(v).setY(Math.min(0,v.y))
    }else if(this.mode==='CLIMB'||(this.mode==='MANTLE' && s.age<.44)){
      // Move the capsule up past the lip before pushing over it. Rapier
      // still resolves the ceiling, railings and the landing surface.
      this.enter('MANTLE')
      out.copy(into).multiplyScalar(s.age<.14?.45:1.85).setY(s.age<.23?2.7:.19)
      this.facing.copy(into)
    }else{
      this.enter(ground?'GROUND':v.y>.12?'JUMP':'FALL')
      const sprint=input.sprint && !input.aim && !s.tired && !input.vehicle && moving
      const speed=input.vehicle?8:input.aim?1.7:sprint?gaitSpeed.sprint:input.jog&&!s.tired?gaitSpeed.jog:gaitSpeed.walk
      if(!ground && s.detach>0 && (this.mode==='JUMP'||this.mode==='FALL'))out.copy(v)
      else drive(out.copy(dir).multiplyScalar(speed),v,dt*(ground?1:.23))
      // Follow the tangent downhill instead of launching off each change of grade.
      if(ground){
        // Cancel the component of gravity that the frictionless contact
        // solver projects downhill, without cancelling normal gravity.
        if(moving){
          out.x-=9.81*dt*support.y*support.x
          out.z-=9.81*dt*support.y*support.z
        }
        out.y=-(out.x*support.x+out.z*support.z)/support.y
      }
      if(sprint && ground && Math.hypot(v.x,v.z)>.5)this.spend(14*dt)
      else if(ground && !s.recovery){
        s.stamina=Math.min(100,s.stamina+dt*23)
        if(s.stamina>=35)s.tired=false
      }
      if(input.aim && input.aim.lengthSq()>.01)this.facing.copy(input.aim)
      else if(moving||Math.hypot(v.x,v.z)>.12)this.facing.set(out.x,0,out.z).normalize()
      if(this.mode==='GROUND')s.axis=[this.facing.x,this.facing.z]
    }
    if(this.mode==='BACKFLIP')this.facing.copy(into)
    // A frictionless sole accumulates downhill velocity on every tick.
    // Sleep only in contact, never during the longer support probe's grace.
    const parked=this.mode==='GROUND' && !moving && Math.hypot(out.x,out.z)<.24
    this.protection()
    if(parked && this.physics.touching(this.body)){
      this.body.sleep()
      return
    }
    this.body.setLinvel(out,true)
  }
}
