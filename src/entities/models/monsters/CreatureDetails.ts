import { V, luminous, plain, dark, type Part, type Point, type createHumanoid } from '../CharacterCore.ts'

export function orbit(m:Part,s:number,p:Point,width:number,height:number,color:number,slit=false){
  const [x,y,z]=p, side=s>0?'L':'R'
  m.oval(p,[width+3,height+3,5],dark,plain,24)
  const eye=m.bone('eye_'+side,p), start=m.count
  m.oval([x,y,z+2],[width,height,6],color,luminous,28)
  m.bindFrom(start,eye)
  const iris=m.bone('iris_'+side,[x,y,z+7],eye), first=m.count
  m.oval([x,y,z+7],[width*(slit?0.15:0.4),height*0.87,2.7],dark,plain,16)
  m.oval([x-width*0.21,y+height*0.37,z+9],[1.5,1.5,1],0xf6ffff,luminous)
  m.bindFrom(first,iris)
}

export function creatureMotion(actor:ReturnType<typeof createHumanoid>,animate:(time:number,idle:boolean)=>void){
  const {equip,...base}=actor
  const eyes=['L','R'].map(side=>({
    lid:actor.skeleton.getBoneByName('eye_'+side)!,
    pupil:actor.skeleton.getBoneByName('iris_'+side)!,
  }))
  let time=0
  return {...base,animated:true,update(dt:number){
    if(!(dt>0 && Number.isFinite(dt)))return
    time+=dt
    actor.update(dt)
    const {expression,blinkAmount,direction,pupilScale}=actor.eyes
    for(const [i,{lid,pupil}] of eyes.entries()){
      const squint = expression==='COMBAT'?0.63:expression==='ANNOYED'?0.48:expression==='NERVOUS'?1.27:
        expression==='SMUG'&&i?0.67:1
      lid.scale.y=Math.max(0.022,1-blinkAmount)*squint
      lid.rotation.z=(i?-1:1)*(expression==='COMBAT'?0.32:expression==='NERVOUS'?-0.18:0.06)
      pupil.position.x=direction.x*actor.scale
      pupil.position.y=direction.y*actor.scale
      pupil.scale.x=pupilScale
    }
    animate(time,actor.getPose()==='IDLE')
    actor.root.updateMatrixWorld(true)
  }}
}

// Name and parent every segment like the corresponding UAL digit. Each
// successive joint only affects the distal part of its own ray.
export const digits=['thumb','index','middle','ring','little']
export function digit(m:Part,s:number,index:number,points:Point[],r:number,color:number,tile:number){
  let parent=0
  for(let j=0;j<3;j++){
    parent=m.bone(digits[index]+'_'+(s>0?'L':'R')+'_'+(j+1),points[j],parent)
    const p=new V(...points[j]), q=new V(...points[j+1])
    const w=r*(1-0.18*j),first=m.count
    m.sweep([[...p.toArray(),w],[...p.clone().lerp(q,0.4).toArray(),w*1.03],[...q.toArray(),j===2?w*0.09:w*0.84]],
      color,tile,[0,0,1],10,3,0.84)
    m.oval(points[j],[w,w,w],color,tile,10)
    m.bindFrom(first,parent)
  }
}
