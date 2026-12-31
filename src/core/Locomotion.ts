import { AnimationClip, AnimationMixer, LoopOnce, MathUtils, Quaternion, Vector3, type Object3D } from 'three'
import idle from '../assets/animations/IdleLoop'
import walk from '../assets/animations/Walk'
import jog from '../assets/animations/Run'
import sprint from '../assets/animations/SprintLoop'


import aim from '../assets/animations/PistolAim'
import jump from '../assets/animations/JumpStart'
import fall from '../assets/animations/JumpLoop'
import climb from '../assets/animations/ClimbUp1M'
import slideStart from '../assets/animations/SlideStart'
import slide from '../assets/animations/SlideLoop'
import rollSource from '../assets/animations/RollRM'
import land from '../assets/animations/JumpLand'
import slideExit from '../assets/animations/SlideExit'
import crouch from '../assets/animations/CrouchIdleLoop'
import type { Move } from './Traversal'
import { compose } from './GeneratedClips'
import { ClimbIK } from './ClimbIK'
import { FootIK } from './FootIK'
import type { PhysicsWorld } from './PhysicsWorld'

const up = new Vector3(0,1,0)
const right = new Vector3(1,0,0)
const fade = .14
export const gaitSpeed={walk:1.55,jog:4.82,sprint:7.5}
// Metres/second of rearward ankle travel during the planted part of
// each retargeted UAL cycle at timeScale 1 (see locomotion.test.ts).
export const referenceSpeed={WALK:.94,JOG_FWD:4.82,SPRINT:7.5}

export function drive(target:Vector3,v:{x:number;y:number;z:number},dt:number){
  const braking=target.lengthSq()<v.x*v.x+v.z*v.z
  const blend=1-Math.exp(-(braking?24:12)*dt)
  target.set(MathUtils.lerp(v.x,target.x,blend),v.y,MathUtils.lerp(v.z,target.z,blend))
  if(braking && target.x**2+target.z**2<.14**2) target.x=target.z=0
  return target
}

const backwards=new AnimationClip('Backpedal',walk.duration,walk.tracks.map(source=>{
  const track=source.clone(), stride=source.getValueSize()
  for(let i=0,n=source.times.length;i<n;i++){
    track.times[i]=walk.duration-source.times[n-1-i]
    track.values.set(source.values.subarray((n-1-i)*stride,(n-i)*stride),i*stride)
  }
  return track
}))

export const rollDuration=38/60
// UAL1 Roll_RM translates linearly by 4.9914 m in frames 0..26, then
// holds through frame 44. Rapier owns that displacement, never the hips.
const push=32/60
export function rollSpeed(age:number,exit:number){
  const pace=4.9914/push
  return MathUtils.lerp(pace,exit,MathUtils.smoothstep(age,push,rollDuration))
}
// Retarget the low point of the shoulder roll to Eelce's head and hip radius.
const roll=rollSource.clone()
const pelvis=roll.tracks.find(track=>track.name==='Hips.position')!
pelvis.times.forEach((t,i)=>{
  pelvis.values[3*i+1]+=.115*MathUtils.smoothstep(t,.34,.49)*(1-MathUtils.smoothstep(t,.73,.83))
})
// Shorten the stationary get-up and blend its last frames into the next gait.
for(const track of roll.tracks){
  track.times=track.times.map(t=>t<=26/30 ? t*push/(26/30)
    : push+(t-26/30)*(rollDuration-push)/(18/30))
}
roll.resetDuration()
// UAL has no backflip, sidestep or wall idle. Build them from its own poses.
const tuck={clip:rollSource,time:.47}
const backflip=compose('Backflip',[
  {at:0,clip:crouch,time:0},{at:.09,clip:jump,time:.42},{at:.24,clip:jump,time:.62},
  {at:.36,...tuck},{at:.54,...tuck},{at:.72,clip:fall,time:.3},{at:.85,clip:land,time:.05},
],{clip:fall,time:0})
const hop=compose('SideHop',[
  {at:0,clip:crouch,time:0},{at:.07,clip:jump,time:.45},{at:.2,clip:fall,time:.1},
  {at:.34,clip:fall,time:.35},{at:.42,clip:land,time:.06},
])
const hold=compose('ClimbHold',[{at:0,clip:idle,time:0},{at:1.25,clip:idle,time:1.25},{at:2.5,clip:idle,time:2.5}])
const clips=[idle,walk,jog,sprint,backwards,jump,fall,climb,slideStart,slide,roll,backflip,hop,hold,slideExit]
const BACKFLIP=11,HOP=12,HOLD=13,SLIDE_EXIT=14
const special:Partial<Record<Move,number>>={JUMP:5,FALL:6,BACKFLIP,HOP,CLIMB:HOLD,LEAP:HOLD,MANTLE:7,SLIDE_START:8,SLIDE_LOOP:9,ROLL:10}

export class Locomotion {
  private readonly mixer: AnimationMixer
  readonly actions
  private current = 0
  private transition = fade
  private readonly weights=new Float32Array(clips.length)
  private readonly target = new Quaternion()
  private readonly turn = new Quaternion()
  private lean = 0
  private aimWeight=0
  private twist=0
  private readonly upper
  private readonly hips
  private readonly spine
  private readonly pose
  private readonly ik?:FootIK
  readonly climbIK?:ClimbIK
  private readonly head
  // Vertical spring excited by landings. Positive values bend the knees.
  private dip=0
  private dipSpeed=0
  private pitch=0
  private forward=0
  private exit=0
  private breath=0
  private lastMove:Move='GROUND'
  private readonly currentTurn=new Quaternion()
  private readonly previousTurn=new Quaternion()
  private validPose=false
  private readonly legs

  constructor(private readonly model:Object3D,physics?:Pick<PhysicsWorld,'floorAt'>&Partial<Pick<PhysicsWorld,'wallAt'>>) {
    if(physics)this.ik=new FootIK(model,physics)
    if(physics?.wallAt)this.climbIK=new ClimbIK(model,physics as PhysicsWorld)
    this.mixer = new AnimationMixer(model)
    this.actions = clips.map(clip=>this.mixer.clipAction(clip))
    this.actions[0].play()
    for(const index of [5,7,8,10,BACKFLIP,HOP,SLIDE_EXIT]){
      this.actions[index].setLoop(LoopOnce,1).clampWhenFinished=true
    }
    this.actions[5].timeScale=jump.duration/.44
    this.actions[8].timeScale=slideStart.duration/.36
    this.actions[10].timeScale=roll.duration/rollDuration
    this.actions[7].timeScale=climb.duration/.44
    this.actions[SLIDE_EXIT].timeScale=1.5
    model.rotation.order='YXZ'
    this.hips=model.getObjectByName('Hips')!
    this.spine=model.getObjectByName('Spine')!
    this.head=model.getObjectByName('Neck')!
    this.upper=aim.tracks.filter(t=>!/^Hips|Leg|Foot/.test(t.name)).map(t=>({
      bone:model.getObjectByName(t.name.split('.')[0])!,
      aim:new Quaternion().fromArray(t.values),
    }))
    const names=new Set(clips.flatMap(clip=>clip.tracks.map(track=>track.name.split('.')[0])))
    this.pose=[...names].map(name=>({
      bone:model.getObjectByName(name)!, previous:new Quaternion(),current:new Quaternion(),
      start:new Vector3(),end:new Vector3(),raw:new Quaternion(),rawPosition:new Vector3(),
    }))
    this.legs=['Left','Right'].map(side=>({
      contactStart:side==='Left'?1/30:12/30,
      thigh:model.getObjectByName(side+'UpLeg')!,foot:model.getObjectByName(side+'Foot')!,
      anchor:new Vector3(),planted:false,
      from:new Vector3(),to:new Vector3(),pivot:new Vector3(),inverse:new Quaternion(),
    }))
  }

  // Root facing always follows the render clock. In stepped playback
  // both ends of each bone track contain the same published pose.
  interpolate(alpha:number){
    if(!this.validPose)return
    this.model.quaternion.slerpQuaternions(this.previousTurn,this.currentTurn,alpha)
    for(const j of this.pose){
      j.bone.quaternion.slerpQuaternions(j.previous,j.current,alpha)
      j.bone.position.lerpVectors(j.start,j.end,alpha)
    }
  }

  // Speed of the impact in m/s.
  land(speed:number){this.dipSpeed+=MathUtils.clamp(speed*.34,.35,2.5)}

  private undo(){
    if(!this.validPose)return
    // The mixer may skip an unchanged track. Restore its unmodified input
    // so IK, aiming and render interpolation cannot accumulate across ticks.
    for(const j of this.pose){
      j.bone.quaternion.copy(j.raw)
      j.bone.position.copy(j.rawPosition)
    }
  }

  reset(yaw:number) {
    this.undo()
    this.validPose=false
    this.ik?.reset()
    for(const leg of this.legs)leg.planted=false
    this.lean=this.aimWeight=this.twist=this.dip=this.dipSpeed=this.pitch=this.forward=this.exit=0
    this.lastMove='GROUND'
    this.climbIK?.reset()
    this.model.rotation.set(0,yaw,0)
    this.model.scale.setScalar(1)
    this.mixer.stopAllAction()
    this.actions[0].reset().setEffectiveWeight(1).play()
    this.current=0
    this.transition=fade
  }

  orient(dt:number, facing:Vector3, speed:number) {
    if(this.validPose)this.model.quaternion.copy(this.currentTurn)
    const yaw=this.model.rotation.y
    const goal=facing.lengthSq()>.0001 ? Math.atan2(facing.x,facing.z) : yaw
    const bank=-.16*Math.sin(goal-yaw)*MathUtils.smoothstep(speed,1.7,5)
    this.lean=MathUtils.damp(this.lean,bank,10,dt)
    this.turn.setFromAxisAngle(up,yaw).slerp(this.target.setFromAxisAngle(up,goal),1-Math.exp(-16*dt))
    this.model.quaternion.copy(this.turn)
    this.model.rotation.z=this.lean
  }

  sample(dt:number,speed:number,aiming:boolean,move:Move='GROUND',tired=false,
    velocity?:{x:number;z:number;y?:number},climbRate=1,age?:number,rollExitSpeed?:number,
    publishPose?:boolean) {
    this.undo()
    if(velocity)speed=Math.hypot(velocity.x,velocity.z)
    if(move==='GROUND' && speed<(this.current===0?.32:.21))speed=0
    const phase=move==='ROLL' ? Math.min(1,((age??0)+dt)/rollDuration) : 0
    const stretch=.037*Math.sin(phase*4*Math.PI)*Math.sin(phase*Math.PI)
    if(publishPose!==false || !this.validPose)this.model.scale.set(1-stretch*.5,1+stretch,1-stretch*.5)
    this.previousTurn.copy(this.validPose?this.currentTurn:this.model.quaternion)
    this.currentTurn.copy(this.model.quaternion)
    // Start the next stride as the RM clip rises. Waiting for the whole
    // recovery to finish would glide forward in a stationary pose.
    const rising=move==='ROLL' && age!==undefined && age+1e-6>=push && rollExitSpeed!==undefined
    const cadence=rising?Math.min(speed,rollExitSpeed):speed
    if((this.lastMove==='SLIDE_LOOP'||this.lastMove==='SLIDE_START') && move==='GROUND')this.exit=.26
    this.exit=move==='GROUND'?Math.max(0,this.exit-dt):0
    this.lastMove=move
    // Critically damped knees, integrated twice per tick to stay stable.
    for(let i=0;i<2;i++){
      this.dipSpeed+=(-210*this.dip-25*this.dipSpeed)*dt/2
      this.dip+=this.dipSpeed*dt/2
    }
    // Lean into an acceleration and sit back on a hard stop.
    const ahead=velocity?velocity.x*Math.sin(this.model.rotation.y)+velocity.z*Math.cos(this.model.rotation.y):0
    const surge=dt>0?MathUtils.clamp((ahead-this.forward)/dt*.012,-.17,.15):0
    this.forward=ahead
    this.pitch=MathUtils.damp(this.pitch,move==='GROUND'?surge:0,8,dt)
    this.advance(dt,cadence,aiming && move!=='ROLL',rising?'GROUND':move,tired,velocity,climbRate,age)
    this.ik?.apply(dt,move==='GROUND',MathUtils.clamp(this.dip,-.03,.24))
    this.climbIK?.apply(dt,move==='CLIMB'||move==='LEAP',move==='LEAP',velocity)
    // Keep the mixer, transitions, foot contacts and IK at physics rate.
    // Only the snapshot consumed by interpolate() is quantized.
    if(publishPose===false && this.validPose)return
    const smooth=this.validPose && publishPose===undefined
    for(const j of this.pose){
      j.previous.copy(smooth?j.current:j.bone.quaternion)
      j.start.copy(smooth?j.end:j.bone.position)
      j.current.copy(j.bone.quaternion)
      j.end.copy(j.bone.position)
    }
    this.validPose=true
  }

  private advance(dt:number,speed:number,aiming:boolean,move:Move,tired:boolean,
    velocity:{x:number;z:number}|undefined,climbRate:number,age?:number){
    const a=this.actions
    // Fading clips must not spin at the incoming sprint's cadence.
    a[1].timeScale=a[4].timeScale=Math.min(2.1,speed/referenceSpeed.WALK)
    a[2].timeScale=Math.min(1.24,speed/referenceSpeed.JOG_FWD)
    a[3].timeScale=Math.min(1.18,speed/referenceSpeed.SPRINT)
    a[HOLD].timeScale=.7+.3*climbRate
    let angle=0
    if(velocity && aiming && speed>.06){
      const delta=Math.atan2(velocity.x,velocity.z)-this.model.rotation.y
      angle=Math.atan2(Math.sin(delta),Math.cos(delta))
    }
    const reverse=Math.abs(angle)>Math.PI*.52
    if(reverse)angle-=Math.sign(angle)*Math.PI
    const next=special[move]??(this.exit>0 && speed<3?SLIDE_EXIT:speed>(this.current===3?5.2:5.7)?3:speed>(this.current===2?2.85:3.25)?2:speed>0?reverse?4:1:0)
    if(next!==this.current){
      for(const [i,action] of a.entries())this.weights[i]=action.isScheduled()?action.getEffectiveWeight():0
      const previous=a[this.current], incoming=a[next].reset()
      if(next>0 && next<=4 && this.current>0 && this.current<=4)
        incoming.time=previous.time/previous.getClip().duration*incoming.getClip().duration
      incoming.play()
      this.current=next
      this.transition=next===10 && age && age>.1 ? fade-dt : 0
    }
    if(this.transition<fade){
      this.transition=Math.min(fade,this.transition+dt)
      const f=MathUtils.smoothstep(this.transition,0,fade)
      for(const [i,action] of a.entries()){
        if(!action.isScheduled())continue
        action.setEffectiveWeight(MathUtils.lerp(this.weights[i],i===next?1:0,f))
        if(f===1 && i!==next)action.stop()
      }
    }
    if(next===10 && age!==undefined)a[10].time=age*a[10].timeScale
    if((next===BACKFLIP||next===HOP) && age!==undefined)a[next].time=Math.min(age,a[next].getClip().duration)
    this.mixer.update(dt)
    for(const j of this.pose){
      j.raw.copy(j.bone.quaternion)
      j.rawPosition.copy(j.bone.position)
    }
    this.aimWeight=MathUtils.damp(this.aimWeight,aiming&&move==='GROUND'?1:0,22,dt)
    this.twist=MathUtils.damp(this.twist,angle,18,dt)
    this.hips.quaternion.premultiply(this.target.setFromAxisAngle(up,this.twist))
    for(const joint of this.upper){
      joint.bone.quaternion.slerp(joint.aim,this.aimWeight)
    }
    this.spine.quaternion.premultiply(this.target.setFromAxisAngle(up,-this.twist))
    this.hips.quaternion.premultiply(this.target.setFromAxisAngle(right,this.pitch))
    // Exhaustion folds the torso and heaves it. It fades in and out with the state.
    this.breath=MathUtils.damp(this.breath,tired && move==='GROUND'?1:0,tired?5:3,dt)
    if(this.breath>.01){
      const heave=Math.sin(8.4*this.mixer.time),still=1-MathUtils.smoothstep(speed,.2,1.4)
      this.spine.rotateX(this.breath*(.2+.22*still+.075*heave))
      this.head.rotateX(-this.breath*(.1+.12*still+.05*heave))
    }
    if(!velocity || move!=='GROUND'||speed<.1){
      for(const leg of this.legs)leg.planted=false
      return
    }
    // Lock the supporting ankle in world XZ over the short contact window.
    // Bound the correction so a wall hit or sharp turn can release a foot.
    for(const leg of this.legs){
      leg.foot.getWorldPosition(leg.from)
      const floor=this.model.getWorldPosition(leg.pivot).y
      // SprintLoop holds the leading leg just above the floor before it
      // sweeps backwards. Its two support windows are asymmetric on Eelce.
      const sprintPhase=a[3].time-leg.contactStart
      const contact=this.current===3
        ? sprintPhase>=-.0001 && sprintPhase<=.087 && leg.from.y-floor<.19
        : leg.from.y-floor<(speed<3.2?.119:.145)
      if(!contact){leg.planted=false;continue}
      if(!leg.planted){leg.planted=true;leg.anchor.copy(leg.from);continue}
      leg.to.copy(leg.anchor).setY(leg.from.y)
      if(leg.from.distanceToSquared(leg.to)>.12**2){leg.planted=false;continue}
      leg.thigh.getWorldPosition(leg.pivot)
      this.hips.getWorldQuaternion(leg.inverse).invert()
      leg.from.sub(leg.pivot).applyQuaternion(leg.inverse).normalize()
      leg.to.sub(leg.pivot).applyQuaternion(leg.inverse).normalize()
      leg.thigh.quaternion.premultiply(this.target.setFromUnitVectors(leg.from,leg.to))
    }
  }

  dispose(){
    this.undo()
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.model)
  }
}
