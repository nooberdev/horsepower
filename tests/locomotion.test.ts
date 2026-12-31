import { test, expect } from 'bun:test'
import { AnimationMixer, Vector3 } from 'three'
import { drive, gaitSpeed, Locomotion, referenceSpeed } from '../src/core/Locomotion'
import { createEelceModel } from '../src/entities/models/EelceModel'

test('el ajuste vertical del suelo no inicia pasos y RollRM libera su escala al terminar',()=>{
  const hero=createEelceModel(),motion=new Locomotion(hero.root)
  const v=new Vector3(.03,1.2,.05)
  for(let i=0;i<14;i++)motion.sample(1/60,1,false,'GROUND',false,v)
  expect(motion.actions[0].getEffectiveWeight()).toBe(1)
  expect(motion.actions[1].isScheduled()).toBeFalse()
  expect(motion.actions[10].getClip().name).toBe('RollRM')
  motion.sample(1/60,8,false,'ROLL',false,undefined,1,.22)
  expect(motion.actions[10].getEffectiveWeight()).toBeCloseTo(1)
  expect(hero.root.scale.y).not.toBe(1)
  motion.sample(1/60,0,false)
  expect(hero.root.scale.y).toBe(1)
  motion.dispose()
  hero.dispose()
})

test('arranque, carrera y frenado conservan la velocidad vertical',()=>{
  const v=new Vector3(0,-2,0), goal=new Vector3()
  for(let i=0;i<60;i++){
    const next=drive(goal.set(0,0,gaitSpeed.sprint),v,1/60)
    expect(next.z).toBeGreaterThan(v.z)
    expect(next.y).toBe(-2)
    v.copy(next)
  }
  expect(v.z).toBeCloseTo(7.5,3)
  for(let i=0;i<30;i++) v.copy(drive(goal.setScalar(0),v,1/60))
  expect(v.z).toBe(0)
})

test('ritmo al caminar, mezcla normalizada y cadencia de las tres marchas',()=>{
  const hero=createEelceModel(), motion=new Locomotion(hero.root)
  const dt=1/15
  for(const [index,speed] of [0,gaitSpeed.walk,gaitSpeed.jog,gaitSpeed.sprint,0].entries()){
    const action=motion.actions[index%4]
    for(let i=0;i<8;i++){
      motion.sample(dt,speed,false)
      const weight=motion.actions.reduce((sum,a)=>sum+(a.isScheduled() && a.enabled?a.getEffectiveWeight():0),0)
      expect(weight).toBeCloseTo(1,4)
    }
    expect(action.getEffectiveWeight()).toBeCloseTo(1)
    if(!speed) continue
    expect(action.timeScale).toBeCloseTo(speed/Object.values(referenceSpeed)[index-1])
    if(index===1){
      expect(gaitSpeed.walk).toBe(1.55)
      expect(action.timeScale).toBeCloseTo(1.55/.94)
      const start=action.time
      motion.sample(dt,speed,false)
      expect(action.time-start).toBeCloseTo(1.55/.94*dt)
    }
  }
  motion.orient(dt,new Vector3(1,0,0),gaitSpeed.sprint)
  expect(hero.root.rotation.y).toBeGreaterThan(0)
  expect(hero.root.rotation.y).toBeLessThan(Math.PI/2)
  expect(hero.root.rotation.z).toBeLessThan(0)
  motion.dispose()
  hero.dispose()
})

test('referencia UAL medida durante apoyo sobre el rig real y cadencia al apuntar',()=>{
  const hero=createEelceModel(),motion=new Locomotion(hero.root)
  const mixer=new AnimationMixer(hero.root)
  for(const [index,start,end] of [[1,1,6],[2,1,4],[3,2,4]]){
    const clip=motion.actions[index].getClip()
    mixer.clipAction(clip).play()
    const foot=(frame:number)=>{
      mixer.setTime(frame*clip.duration/24)
      return hero.joints.foot_L.getWorldPosition(new Vector3()).z
    }
    const speed=(foot(start)-foot(end))*24/((end-start)*clip.duration)
    const reference=Object.values(referenceSpeed)[index-1]
    expect(Math.abs(speed-reference)/reference).toBeLessThan(.06)
    mixer.stopAllAction()
  }
  for(let i=0;i<30;i++)motion.sample(1/60,1.7,true)
  expect(motion.actions[1].getEffectiveWeight()).toBeCloseTo(1)
  expect(motion.actions[1].timeScale).toBeCloseTo(1.7/referenceSpeed.WALK,6)
  motion.dispose()
  hero.dispose()
})

test('contacto de ambos tobillos en línea recta a 60 Hz',()=>{
  const hero=createEelceModel(),motion=new Locomotion(hero.root)
  for(const [index,speed] of Object.values(gaitSpeed).entries()){
    const velocity=new Vector3(0,0,speed)
    const feet=[hero.joints.foot_L,hero.joints.foot_R]
    const previous:(Vector3|undefined)[]=[]
    const samples:number[][]=[[],[]]
    motion.reset(0)
    for(let i=0;i<300;i++){
      hero.root.position.z+=speed/60
      motion.sample(1/60,speed,false,'GROUND',false,velocity)
      if(i<60)continue
      const time=motion.actions[index+1].time
      for(const [side,foot] of feet.entries()){
        const p=foot.getWorldPosition(new Vector3())
        const start=side?12/30:1/30
        const planted=index===2 ? time>=start-.0001 && time<=start+.087 : p.y<(index===0?.119:.145)
        const prev=previous[side]
        if(planted && prev)samples[side].push(Math.hypot(p.x-prev.x,p.z-prev.z))
        previous[side]=planted?p:undefined
      }
    }
    for(const [side,steps] of samples.entries()){
      steps.sort((a,b)=>a-b)
      const p95=steps[Math.floor(.95*steps.length)]
      console.log(speed,side,steps.length,'p95 en mm por paso físico',Math.round(p95*1000*100)/100)
      expect(steps.length).toBeGreaterThan(10)
      expect(p95).toBeLessThan(.012)
    }
  }
  motion.dispose()
  hero.dispose()
})

test('el desplazamiento resuelto prima sobre la velocidad solicitada y se interpola sin desplazar el reloj',()=>{
  const hero=createEelceModel(), motion=new Locomotion(hero.root)
  const v=new Vector3(0,0,1.55)
  const foot=hero.joints.foot_L
  for(let i=0;i<30;i++)motion.sample(1/60,7.5,false,'GROUND',false,v)
  const before=foot.quaternion.clone()
  motion.sample(1/60,7.5,false,'GROUND',false,v)
  const after=foot.quaternion.clone(),phase=motion.actions[1].time
  expect(motion.actions[1].timeScale).toBeCloseTo(1.55/referenceSpeed.WALK)
  motion.interpolate(.5)
  expect(foot.quaternion.angleTo(before.slerp(after,.5))).toBeLessThan(.001)
  expect(motion.actions[1].time).toBe(phase)
  motion.sample(1/60,7.5,false,'GROUND',false,v.setScalar(0))
  expect(motion.actions[1].timeScale).toBe(0)
  motion.dispose()
  hero.dispose()
})
