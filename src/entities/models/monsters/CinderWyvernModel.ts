import { Color } from 'three'
import { createHumanoid, V, chitin, luminous, metal, dark, cloth, bone, rock, mix, ease,
  type Part, type Point, type Outfit, type HumanoidJoints, type Knot } from '../CharacterCore.ts'
import { fitWaist, piping } from '../CharacterDetails.ts'
import { creatureMotion, digits, orbit } from './CreatureDetails.ts'

const basalt=0x302837, obsidian=0x1b1a29, ash=0x554352, hot=0xff541c, fire=0xffb529
function skull(m:Part){
  m.oval([0,40,4],[67,55,82],basalt,chitin,36,0.86)
  m.sweep([[0,47,31,52,34],[0,30,69,47,29],[0,24,109,35,21],[0,22,144,29,19],
    [0,16,158,19,13]],ash,chitin,[0,1,0],24,5,0.8)
  m.oval([0,1,103],[39,11,52],0x40151c,cloth,24)
  for(const s of [-1,1]){
    m.sweep([[s*37,68,-21,25],[s*56,98,-45,20],[s*69,123,-101,13],
      [s*66,145,-162,5],[s*54,163,-185,0.4]],obsidian,rock,[0,1,0],14,5)
    m.sweep([[s*48,45,-23,21],[s*88,50,-64,12],[s*116,56,-105,0.3]],ash,chitin,[0,0,1],12,4)
    for(let i=0;i<3;i++){
      const x=s*(55+i*5)
      m.sweep([[x,31-i*16,-14,17],[x+s*12,21-i*14,-43,12],[x+s*27,16-i*14,-77,0.4]],
        i%2?ash:basalt,chitin,[0,0,1],10,4)
    }
    orbit(m,s,[s*43,52,64],14,9,fire,true)
    m.sweep([[s*21,54,74,4],[s*43,66,67,9],[s*64,77,34,14],[s*76,99,-31,0.5]],basalt,chitin,[0,0,1],12,5)
    piping(m,[[s*25,57,77],[s*43,68,73],[s*59,74,52],[s*67,85,26]],1.8,hot,luminous)
    m.oval([s*16,30,147],[6,4,12],obsidian,rock,16)
    for(let i=0;i<5;i++){
      const x=s*(39-i*3),z=77+i*16
      m.sweep([[x,11,z,5],[x,-3,z+1,4],[x-s*3,-11-(i===4?10:0),z-5,0.3]],bone,rock,[0,0,1],10,3)
    }
  }
  const jaw=m.bone('jaw',[0,8,25]),first=m.count
  m.sweep([[0,12,13,47,28],[0,-13,54,44,18],[0,-19,114,30,14],[0,-11,151,21,11]],basalt,chitin,[0,1,0],24,5)
  m.oval([0,-7,107],[26,6,45],0xce4120,luminous,20)
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=s*(34-i*3),z=85+i*16
    m.sweep([[x,-14,z,4],[x,3,z-1,0.2]],bone,rock)
  }
  m.bindFrom(first,jaw)
}

function tail(m:Part){
  const points:Point[]=[[0,335,-36],[-22,301,-135],[-59,228,-245],[-132,158,-333],
    [-241,130,-399],[-365,136,-410],[-445,142,-354],[-479,154,-272],[-492,165,-215]]
  let parent=0
  const ids=points.map((p,i)=>parent=m.bone('tail_'+i,p,parent))
  for(let i=0;i<points.length-1;i++){
    const p=new V(...points[i]),q=new V(...points[i+1]),r=60-6*i
    const first=m.count
    const mid=p.clone().lerp(q,0.55)
    m.sweep([[...p.toArray(),r],[...mid.toArray(),r-2],[...q.toArray(),r-6]],i%2?basalt:ash,chitin,[0,1,0],18,4)
    m.oval(p.toArray(),[r,r,r],basalt,chitin,18)
    m.sweep([[mid.x,mid.y+r*0.4,mid.z,r*0.5],[mid.x-3,mid.y+r,mid.z-5,r*0.32],
      [mid.x-8,mid.y+1.7*r,mid.z-20,0.25]],obsidian,rock,[0,0,1],10,4)
    piping(m,[[p.x,p.y+r*0.7,p.z+r*0.55],[mid.x,mid.y+r*0.66,mid.z+r*0.63],
      [q.x,q.y+(r-6)*0.73,q.z+(r-6)*0.62]],2.4,hot,luminous)
    m.bindFrom(first,ids[i])
  }
  const start=m.count
  m.sweep([[-487,162,-235,19],[-503,169,-203,30],[-543,190,-178,20],[-584,210,-157,9],
    [-610,245,-142,0.2]],0xbab9c5,metal,[0,0,1],8,4,0.75)
  for(const s of [-1,1])m.sweep([[-509,171,-201,14],[-487,166+s*38,-182,10],[-460,161+s*56,-181,0.3]],0x817c91,metal)
  m.bindFrom(start,ids.at(-1)!)
}

// The UAL arm is the leading edge. Four elongated digits tension the web.
// The fifth ray runs back via the elbow to the ribs, closing the armpit.
function wing(m:Part,j:HumanoidJoints,s:1|-1){
  const side=s>0?'L':'R'
  const a:Point=[s*72,498,0], e:Point=[s*213,436,0], w:Point=[s*367,587,0]
  const arm=m.bone('humerus',a,0,j[`upperArm_${side}`])
  const fore=m.bone('radius',e,0,j[`forearm_${side}`])
  const hand=m.bone('wrist',w,0,j[`hand_${side}`])
  const shoulder=m.bone('scapula',a,0,j[`shoulder_${side}`])
  const mount=m.count
  m.oval(a,[52,46,47],ash,chitin,24)
  m.bindFrom(mount,shoulder)
  for(const [p,q,r,id] of [[a,e,34,arm],[e,w,26,fore]] as const){
    const first=m.count
    const mid=new V(...p).lerp(new V(...q),0.5)
    m.sweep([[...p,r],[mid.x,mid.y+9,mid.z+2,r*0.78],[...q,r*0.64]],basalt,chitin,[0,0,1],20,6)
    m.oval(q,[r*0.8,r*0.8,r*0.8],ash,chitin,20)
    piping(m,[[p[0],p[1],r],[mid.x,mid.y+8,r*0.85],[q[0],q[1],r*0.68]],3.8,hot,luminous)
    m.bindFrom(first,id)
  }
  const ends:Point[]=[[414,687,49],[688,505,-48],[626,354,-136],[478,265,-173],[276,191,-181]]
  const rays=ends.map(([x,y,z],i)=>{
    let parent=hand
    const pts:Point[]=[w,[s*mix(367,x,0.36),mix(587,y,0.36)+(i===0?14:35),z*0.32+16],
      [s*(mix(367,x,0.72)+(i===0?10:28)),mix(587,y,0.72)+34,z*0.7],[s*x,y,z]]
    const ids:number[]=[]
    for(let k=0;k<3;k++){
      const id=m.bone(digits[i]+'_'+side+'_'+(k+1),pts[k],parent)
      ids.push(id);parent=id
      const first=m.count, r=(i?13:19)-k*3.3
      m.sweep([[...pts[k],r],[...pts[k+1],k===2?0.25:r-3]],i?basalt:bone,i?chitin:rock,[0,0,1],14,3)
      m.oval(pts[k],[r,r,r],ash,chitin,12)
      m.bindFrom(first,id)
    }
    return {pts,ids}
  })
  rays.push({pts:[w,e,a,[s*48,343,-75]],ids:[fore,arm,0]})
  const inside=new Color(0x973d35), outside=new Color(0x542134)
  for(let i=1;i<=4;i++){
    const left=rays[i],right=rays[i+1]
    for(const back of [false,true])m.grid(24,39,(u,v)=>{
      const t=0.006+v*0.994,k=Math.min(2,Math.floor(3*t)),q=3*t-k
      const at=(pts:Point[])=>new V(...pts[k]).lerp(new V(...pts[k+1]),q)
      const p=at(left.pts).lerp(at(right.pts),u)
      const tension=Math.sin(Math.PI*u)*t
      p.y+=tension*(i===4?51:68)*(t**3)
      p.z-=tension*(48+9*Math.cos(6*u+4*t))+(back?1:0)
      const shade=0.74+0.15*Math.cos(11*t+3*u)+0.15*Math.sin(u*19)*t
      m.vertex(p,(back?outside:inside).clone().lerp(new Color(0xee6d32),0.63*t**4),shade,u,t,cloth)
      const start=(m.count-1)*4
      for(const [n,ray] of [left,right].entries()){
        const amount=n?u:1-u
        const f=ease(q,0,0.26),prev=k?ray.ids[k-1]:hand
        m.bindings[start+n*2]=prev
        m.bindings[start+n*2+1]=ray.ids[k]
        m.weights[start+n*2]=amount*(1-f)
        m.weights[start+n*2+1]=amount*f
      }
    },back===(s>0))
  }
}

export function createCinderWyvernModel(){
  const outfit:Outfit={
    belt(m){
      m.oval([0,345,-21],[83,64,97],basalt,chitin,32)
      tail(m)
    },
    shirt(m,c,h){
      m.body([[529,38,44,30],[508,82,75,15],[472,99,93,1],[437,93,86],
        [403,74,72,-9],[371,68,69,-20],[332,76,80,-25]],basalt,chitin,44)
      for(let i=0;i<5;i++){
        const w=68-6*i,y=486-26*i,z=[83,85,77,63,49][i]
        m.oval([0,y,z],[w,25,17],ash,chitin,20,0.84)
        for(const s of [-1,1]) {
          const path:Point[]=[[0,y-9,z+17],[s*w*0.37,y+3,z+16],[s*w*0.56,y-1,z+14],
            [s*w*0.88,y+13,z+7]]
          piping(m,path,3.5,hot,luminous,1)
          piping(m,path.map(([x,y,z])=>[x,y+1,z+2.7]),1.15,fire,luminous,1)
          piping(m,[[s*w*0.37,y+3,z+16],[s*w*0.28,y+12,z+15],[s*w*0.44,y+21,z+12]],1.6,hot,luminous,1)
        }
        m.sweep([[0,y,-65,21],[0,y+8,-101,14],[0,y+25,-144,0.3]],obsidian,rock,[0,1,0],12,4)
      }
      fitWaist(m,c,h)
    },
    torso(m,j){
      wing(m,j,-1);wing(m,j,1)
      m.sweep([[0,479,29,68],[0,507,78,54],[0,521,125,44]],basalt,chitin,[0,1,0],30,5)
    },
    glove(){ /* Finger geometry and skin weights are shared with the wing webs. */ },
    thigh(m,s){
      m.sweep([[0,25,0,45],[s*16,-30,10,56],[s*13,-75,16,46],[0,-145,1,29]],basalt,chitin,[0,0,1],24,5)
      m.oval([0,-128,17],[34,38,28],ash,chitin,20)
    },
    shin(m,leg){
      const s=leg.name==='LeftUpLeg'?1:-1
      m.sweep([[0,11,0,28],[s*7,-45,-4,35],[s*4,-98,-4,22],[0,-151,0,17]],ash,chitin,[0,0,1],20,5)
      m.sweep([[0,-66,-11,16],[0,-74,-47,9],[0,-52,-86,0.4]],obsidian,rock,[0,1,0],12,4)
    },
    shoe(m){
      m.oval([0,-9,14],[34,29,52],basalt,chitin,24)
      for(let i=-1;i<=1;i++){
        m.sweep([[i*17,-4,24,16],[i*23,-15,51,14],[i*27,-19,69,10]],ash,chitin,[0,1,0],14,5)
        m.sweep([[i*25,-17,65,11],[i*29,-18,84,8],[i*31,-38,106-9*Math.abs(i),0.3]],bone,rock,[0,1,0],12,5)
      }
    },
  }
  const actor=createHumanoid('Guiverno de escoria',outfit,skull,{
    height:2.05,measureAll:true,neck(m){
      m.sweep([[0,-13,-19,48],[0,12,25,43],[0,31,67,35],[0,28,118,36]],ash,chitin,[0,1,0],28,6)
      for(let i=0;i<4;i++){
        const z=i*29
        m.sweep([[0,29,z,13],[0,67,z-7,12],[0,94,z-30,0.3]],obsidian,rock,[0,0,1],10,5)
      }
    },layout(j){
      j.neck.position.set(0,80,116)
      j.head.position.set(0,32,113)
      for(const side of ['L','R'] as const){
        const s=side==='L'?1:-1
        j[`shoulder_${side}`].position.set(32*s,52,0)
        const arm=j[`upperArm_${side}`],fore=j[`forearm_${side}`]
        arm.position.set(s*40,0,0)
        arm.rotation.z=s*Math.PI/2
        fore.position.set(-s*62,-141,0)
        fore.rotation.set(0,0,0)
        j[`hand_${side}`].position.set(s*151,-154,0)
        j[`thigh_${side}`].position.set(s*55,-1,-17)
        j[`thigh_${side}`].rotation.set(-0.59,0,s*0.13)
        j[`shin_${side}`].rotation.set(1.19,0,-s*0.13)
        j[`foot_${side}`].rotation.set(-0.6,s*0.18,0)
      }
    },
  })
  const jaw=actor.skeleton.getBoneByName('jaw')!
  const chain=Array.from({length:9},(_,i)=>actor.skeleton.getBoneByName('tail_'+i)!)
  const entity=creatureMotion(actor,(time,idle)=>{
    if(!idle)return
    const beat=time*2.7
    jaw.rotation.x=0.13+0.09*Math.sin(beat)+(actor.eyes.expression==='COMBAT'?0.25:0)
    chain.forEach((b,i)=>{b.rotation.y=0.089*Math.sin(time*2-i*0.51);b.rotation.x=0.045*Math.cos(time*1.7-i*0.43)})
    for(const side of ['L','R'] as const){
      const s=side==='L'?1:-1
      actor.joints[`upperArm_${side}`].rotation.set(0,0,s*(1.61+0.15*Math.sin(beat)))
      actor.joints[`forearm_${side}`].rotation.set(0,0,s*(-0.04+0.16*Math.sin(beat-0.7)))
      actor.joints[`hand_${side}`].rotation.z=s*0.15*Math.sin(beat-1.4)
    }
  })
  return {...entity,jaw,tail:chain,setPose(pose:Parameters<typeof actor.setPose>[0]){
    actor.setPose(pose)
    if(pose!=='A')for(const side of ['L','R'] as const){
      actor.joints[`upperArm_${side}`].rotation.set(0,0,(side==='L'?1:-1)*Math.PI/2)
      actor.joints[`forearm_${side}`].rotation.set(0,0,0)
      // Human resting curl would fold the membrane back through its spars.
      for(const digit of digits)for(let k=1;k<=3;k++)
        actor.skeleton.getBoneByName(`${digit}_${side}_${k}`)!.rotation.set(0,0,0)
    }
    jaw.rotation.set(0,0,0)
    for(const b of chain)b.rotation.set(0,0,0)
    actor.root.updateMatrixWorld(true)
  }}
}
