import * as THREE from 'three'
import {
  V, mix, ease, bump, measure, skin, epidermis, cloth, rib, hand, type Part, type Ring,
  type HumanoidJoints, type Outfit, type Vec,
} from './CharacterCore.ts'

// Shared vertex indices across each shoulder, elbow and knee let the normals
// follow the surface through a bend. Only seams that change material split.
function strip(m: Part, top: number[], bottom: number[], reverse: boolean, loop = false) {
  for (let i = 0; i < top.length - (loop ? 0 : 1); i++) {
    const j = (i + 1) % top.length, a = top[i], b = top[j], c = bottom[i], d = bottom[j]
    if (a < 0 || b < 0 || c < 0 || d < 0) continue
    if (reverse) m.idx.push(a,c,b,b,c,d)
    else m.idx.push(a,b,c,b,d,c)
  }
}

const complexion = new THREE.Color(skin)
const warmth = new THREE.Color(0xd47551)
function skinVertex(m: Part, p: Vec, value: number, warm: number, u: number, v: number) {
  const i = m.count
  m.vertex(p, complexion.clone().lerp(warmth, warm), value, u, v, epidermis)
  return i
}

const trunk: Ring[] = [
  [364,53.7,34], [382,50,33.5], [398,47,32.5], [415,47.6,32.8],
  [438,52,34], [455,57,36], [475,63,39], [490,67,41], [508,70,41],
  [522,71,38], [532,66,34], [540,56,28], [546,36,22,-1], [552,21,18,-2], [554,16,17,-2],
]

// Anatomical landmarks are continuous offsets from the same rib cage.
// The sternum, costal arch and obliques each get a shallow shadow on the
// side facing away from the studio light, without any painted outlines.
function torsoVertex(m: Part, s: number, a: number, y: number) {
  const x = Math.sin(a)*measure(trunk,y,1), side = Math.cos(a)
  const p = new V(s*x,y,measure(trunk,y,3)+side*measure(trunk,y,2))
  let value = 1 - 0.095*bump(y-550,11)
  if (side > 0) {
    const pecEdge = 479 + 0.01*(x-21)**2
    const chest = bump(x-29,25)*bump(y-501,21)*ease(y-pecEdge,-5,7)
    const clavicle = 524+0.24*x-0.002*x*x
    const collar = bump(y-clavicle,3.6)*bump(x-25,26)
    const hollow = bump(y-clavicle-4.5,4.3)*bump(x-26,22)
    const mid = bump(x,3.6)*bump(y-474,53)
    const ribs = bump(y-470+0.52*x,7.4)*bump(x-31,14)
    const oblique = bump(x-33-(y-422)*0.18,10)*bump(y-421,35)
    const flank = bump(x-23-(y-422)*0.11,4)*bump(y-424,35)
    const navel = bump(x,2.5)*bump(y-395,3.5)
    const vLine = bump(y-354-0.83*x,3.7)*bump(x-35,14)
    const arch = bump(y-472+0.49*x,4.6)*bump(x-19,17)
    const hipRidge = bump(y-365-0.52*x,5)*bump(x-38,11)
    let serratus = 0
    for(let i=0;i<3;i++) serratus+=bump(y-450+i*9-0.37*x,3.2)*bump(x-43+i*2,10)
    p.z+=side*(1.35*arch+1.6*hipRidge+0.92*serratus)
    value+=side*(0.035*arch+0.045*hipRidge+0.04*serratus)
    let abs = 0, folds = 0
    for (let j=0; j<3; j++) {
      const d = y-(458-j*21)-(x-10)*(0.14-0.08*j)
      abs += bump(x-12,11.4)*bump(d,11)
      folds += bump(x-13,10)*bump(d+10,2.8)
    }
    p.z += side*(5.2*chest+1.95*collar-1.1*hollow-1.7*mid+1.3*ribs+2.2*abs-0.76*folds+
      2.2*oblique-0.98*flank-2.5*navel-0.9*vLine+1.2*bump(x,23)*bump(y-388,15))
    const pecShadow = bump(y-pecEdge+1,4.3)*bump(x-30,25)
    value += side*(0.046*chest + 0.052*collar-0.115*hollow -0.19*pecShadow-0.103*mid+
      0.048*abs-0.1*folds-0.13*flank-0.49*navel-0.105*vLine-0.078*ribs)
  } else {
    const spine = bump(x,4.7)*bump(y-467,76)
    const blade = bump(x-35,19)*bump(y-503,22)
    const border = bump(x-18-(y-480)*0.29,6)*bump(y-495,19)
    const lat = bump(x-39,18)*bump(y-466,33)
    const erector = bump(x-12,9)*bump(y-431,48)
    const dimple = bump(x-18,6)*bump(y-374,5)
    const trapezius=bump(x-10-0.39*(543-y),12)*bump(y-516,28)
    const lumbar=bump(x-9-(y-389)*0.24,7)*bump(y-401,21)
    p.z+=side*(2.1*trapezius+1.45*lumbar)
    value+=0.046*(trapezius+lumbar)
    p.z += side*(3.6*blade-2.1*border+2.7*lat+2.3*erector-3.0*spine-1.4*dimple)
    value -= -side*(0.22*spine+0.11*border+0.15*dimple+0.085*bump(y-470+0.42*x,6)*bump(x-33,22))
  }
  return skinVertex(m,p,value,0.048*bump(y-485,24),a/Math.PI,(y-364)/190)
}

const armProfile: Ring[] = [
  [20,22,24], [33,19.8,22], [50,19.5,22.5,1], [68,17,19,1], [84,15.3,15.8],
  [93,15.7,16.6,-1.4], [102,17,17.5,-0.3], [117,17.5,17.9,0.5],
  [135,15,15.4,0.6], [159,11.9,12.9], [176,11.3,11.9], [185,12,12.3], [190,11.9,11.8],
]

function arm(m: Part, s: number, joints: HumanoidJoints, chest: number, rim: {id:number; angle:number}[]) {
  const shoulder = m.bone('clavicle', [0,0,0], 0, joints[s>0?'shoulder_L':'shoulder_R'])
  const upper = m.bone('upper', [0,0,0], 0, joints[s>0?'upperArm_L':'upperArm_R'])
  const lower = m.bone('elbow', [0,0,0], 0, joints[s>0?'forearm_L':'forearm_R'])
  const c = Math.cos(0.8), h = Math.sin(0.8)
  // Reconstruct the bind-space centreline even when changing the outfit
  // during a clip. Wrist roll is inherited from the forearm after skinning.
  const tilt = new THREE.Euler(-0.07,s*0.58,s*0.018,'ZXY')
  const axis = new V(0,-1,0).applyEuler(tilt)
  function section(t:number, a:number) {
    const r = Math.cos(a), f = Math.sin(a)
    const biceps = bump(t-50,19)*bump(f-0.9,0.55)
    const triceps = bump(t-42,24)*bump(f+0.93,0.52)
    const brachial = bump(t-61,22)*bump(r-0.87,0.48)
    const tendon = bump(t-130,29)*bump(r-0.62+(t-113)*0.014,0.39)
    const crease = bump(t-91+2*r,3.8)*Math.max(0,f)
    const elbow = bump(t-94,6)*Math.max(0,-f)
    const length = Math.max(0,t-94)
    const x = (measure(armProfile,t,1)+brachial+1.45*tendon)*r + s*axis.x*length
    const z = measure(armProfile,t,3)+axis.z*length+f*(measure(armProfile,t,2)+2.5*biceps+
      2.2*triceps+1.8*elbow-1.8*crease+0.7*tendon)
    return new V(s*(69+c*x+h*t),518+h*x-c*t,z)
  }
  // Sweep from the actual socket boundary, via the deltoid, into the
  // upper arm. Top and underside take different paths around the joint.
  const bridges = rim.map(({id,angle})=>{
    const edge = new V().fromArray(m.pos,3*id), x = Math.cos(angle), z = Math.sin(angle)
    return new THREE.CatmullRomCurve3([edge, new V(s*(72+7*x),514+27*x,26*z),
      section(20,angle),section(29,angle)],false,'catmullrom',0.48)
  })
  let previous = rim.map(p=>p.id)
  for (let row=1;row<=93;row++) {
    const t = row*2
    const loop = rim.map(({angle},j)=>{
      const p = t<20 ? bridges[j].getPoint(t/30) : section(t,angle)
      // The last ring coincides with the first palm ring in hand space.
      // Both sides are weighted to the forearm at this seam.
      if (t>156) {
        const a=(j+1)*Math.PI/40-Math.PI
        const wrist=new V(11.6*s*Math.cos(a),188-t,11.6*Math.sin(a)).applyEuler(tilt)
        wrist.addScaledVector(axis,94)
        wrist.y-=94
        wrist.applyAxisAngle(new V(0,0,1),s*0.8).add(new V(s*69,518,0))
        p.lerp(wrist,ease(t,156,186))
      }
      const r = Math.cos(angle), f = Math.sin(angle)
      const shade = 1-0.18*bump(t-8,18)*bump(r+1,0.52) -0.108*bump(t-32,6)*bump(f-0.68,0.5)
        -0.14*bump(t-91+2*r,3.5)*Math.max(0,f)-0.074*bump(t-127,25)*bump(r-0.4,0.2)
      const i = skinVertex(m,p,shade,0.144*bump(t-95,12),j/rim.length,t/190)
      if (t<6) m.weight(i,shoulder,ease(t,0,6),chest)
      else if (t<32) m.weight(i,upper,ease(t,6,29),shoulder)
      else m.weight(i,lower,ease(t,76,111),upper)
      return i
    })
    strip(m,previous,loop,s<0,true)
    previous=loop
  }
}

function torso(m:Part, chestBone:THREE.Bone, hips:THREE.Bone, joints:HumanoidJoints) {
  const chest = m.bone('chest',[0,446,0],0,chestBone), hip=m.bone('pelvis',[0,330,0],0,hips)
  const seam:number[]=[]
  for (const s of [-1,1]) {
    const rim:{id:number;angle:number}[]=[]
    let previous:number[]=[]
    for (let row=0;row<=85;row++) {
      const y = row<8 ? 554-row*2 : row<=23 ? 540-(row-7)*3.25 : 488-(row-23)*2
      const ids:number[]=[]
      for (let col=0;col<=48;col++) {
        const u=(24-col)/12,v=(15-row)/8, d=Math.max(Math.abs(u),Math.abs(v))
        if(d<1){ids.push(-1);continue}
        const k = mix(d/Math.hypot(u,v),1,ease(d,1,1.5))
        const a = (24-12*u*k)*Math.PI/48
        const h = 514+(y-514)*k
        const i=torsoVertex(m,s,a,h)
        ids.push(i)
        if (col===0 || col===48) {
          const j=2*row+Number(col===48)
          if(s<0) seam[j]=i
          else m.seams.push([seam[j],i])
        }
        if (d===1) rim.push({id:i,angle:Math.atan2(u,v)})
        if(h>390) m.weight(i,chest,ease(h,390,430))
        else m.weight(i,hip,1-ease(h,364,390))
      }
      if(row) strip(m,previous,ids,s>0)
      previous=ids
    }
    arm(m,s,joints,chest,rim.sort((a,b)=>a.angle-b.angle))
  }
}

const legs: Ring[] = [
  [34,11.8,13.8,-3], [43,12.4,14,-3], [53,12,13.5,-3.2], [72,12.6,14.9,-3.5],
  [94,15.5,18.4,-4.5], [122,20,23,-5], [142,21.5,23.5,-4], [162,18.3,20,-2],
  [176,18.2,19.2], [186,19.3,20], [200,19,21,0.5], [220,22,24,1],
  [248,27,28.5,1.6], [272,29.9,31,0.7], [290,31.4,33], [296,33,34],
]
const panel = new THREE.Color(0x23344b), ink = new THREE.Color(0x111e30), tape = new THREE.Color(0x75c3c3)
const pelvis: Ring[] = [[296,66,34],[312,65.5,38],[328,63,39],[350,57.4,35.4],[364,53.7,34]]

function legPoint(y:number, a:number, s:number, front:number, shorts:boolean) {
  const side=Math.sin(a), f=Math.sin(2*a), inner=Math.cos(2*a)
  const split=ease(332-y,0,36)
  const quads=bump(y-252,39)*bump(inner-0.23,0.46)
  const vastus=bump(y-216,21)*bump(inner-0.72,0.38)
  const knee=bump(y-186,10)*bump(inner,0.58)
  const calf=bump(y-140-7*inner,25)*bump(inner-0.26,0.55)
  const heel=bump(y-49-3*inner,5)
  const upper = y>=296
  const w = upper ? measure(pelvis,y,1)*0.5 : measure(legs,y,1)
  const d = upper ? measure(pelvis,y,2) : measure(legs,y,2)
  const center = upper ? w : 35+0.09*(329-Math.max(184,y))+0.045*Math.max(0,184-y)-4.97*ease(y,257,296)
  const outer = upper ? 0 : 2.1*vastus+1.5*heel+0.9*bump(y-146,25)*inner
  let x = mix(2*w*side,center-(w+outer)*inner,split)
  let z = (upper ? 0 : measure(legs,y,3)) + front*d*mix(Math.cos(a),f,split**1.75)
  const muscle = front>0 ? 3.1*quads+2.6*vastus+3*knee+1.5*bump(y-120,43)*bump(inner+0.26,0.24)
    : 3.4*calf+1.8*bump(y-250,35)-1.9*bump(y-182,6)+3.6*bump(y-323,21)*bump(x-29,22)
  z += front*f*muscle
  if(!shorts){
    const tendon=bump(inner+0.07,0.24)*bump(y-169,12)
    const shinRidge=bump(inner+0.21,0.17)*bump(y-119,43)
    const lateral=bump(inner+0.63,0.32)*bump(y-247,38)
    const hamstrings=bump(y-242,37)*(bump(inner-0.38,0.34)+bump(inner+0.35,0.29))
    const achilles=bump(inner,0.26)*bump(y-79,25)
    z+=front*f*(front>0 ? 1.5*tendon+1.35*shinRidge+2.2*lateral : 2.25*hamstrings+1.45*achilles)
    // Carry the iliac crest into the thigh and soften the transition at the hip.
    const crest=bump(y-349+0.18*x,9)*bump(x-44,13)
    const hip=bump(y-315,19)*bump(x-51,14)
    x+=side*(1.7*crest+1.4*hip)*ease(364-y,0,12)
    if(front<0){
      const volume=bump(x-28,21)*bump(y-323,22)
      const fold=bump(y-296-0.18*x,4.5)*bump(x-30,19)
      z-=f*(4.1*volume-1.55*fold+1.2*crest)
    }else{
      z+=f*(1.45*crest+1.2*bump(y-344+0.68*x,6)*bump(x-36,14))
    }
  }
  if (shorts) {
    const welt=1.75*bump(y-362,5)+1.05*bump(y-287,4)
    const fold = 0.54*Math.sin(y*0.41+side*4)*bump(y-302,12)*bump(side-0.77,0.32)
    const hem = ease(y,282,284)*(2.0+welt+fold)
    x += hem*mix(side,-inner,split)*ease(y,296,334) + hem*Math.max(0,-inner)*split
    z += front*hem*mix(Math.cos(a),f,split)
  }
  return new V(s*x,y,z)
}

function lowerBody(m:Part,joints:HumanoidJoints,shorts:boolean) {
  // One Y-shaped surface splits below the hips. The two medial edges and
  // the outer silhouette share positions and normals on both sides.
  const seam = new Map<string,number>()
  const join = (id:number,key:string)=>{
    const other=seam.get(key)
    if(other===undefined) seam.set(key,id)
    else m.seams.push([other,id])
  }
  for (const s of [-1,1]) {
    const thigh=m.bone('thigh',[0,0,0],0,joints[s>0?'thigh_L':'thigh_R'])
    const shin=m.bone('shin',[0,0,0],0,joints[s>0?'shin_L':'shin_R'])
    for (const front of [-1,1]) {
      const surfaces=shorts ? [[369,282],[284,34]] : [[364,34]]
      for (const [top,bottom] of surfaces) {
        const covered=bottom===282
        let previous:number[]=[]
        for(let y=top; y>=bottom;y-=y>282 && covered ? 1 : 2) {
          const ids:number[]=[]
          for(let col=0;col<=32;col++) {
            const u=col/32, a=u*Math.PI/2, p=legPoint(y,a,s,front,covered)
            const id=m.count
            if(covered){
              const waist=y>=354, edge=y<=289
              const stripe=(y===363 || y===364) || (col===27 && !waist && !edge)
              const c=stripe?tape:waist||edge?ink:panel
              const seamShade=0.15*bump(y-352,2)+0.12*bump(y-291,2)+0.1*bump(u-0.38,0.035)
              m.vertex(p,c,1.05-seamShade-0.12*bump(u,0.28),u,(y-282)/87,waist||edge?rib:cloth)
            }else{
              const x=Math.cos(2*a)
              const patella=bump(y-186,13)*bump(x,0.64)
              const muscle=bump(y-241,38)*bump(x-0.59,0.24)
              const groove=bump(y-148,36)*bump(x+0.46,0.18)
              const shadow=0.14*bump(y-179,4)*bump(x,0.58)+0.086*muscle+0.074*groove
              const shade=1-(front>0?shadow:0.12*bump(y-185,5)*bump(x,0.77))
                -0.12*bump(u,0.28)*bump(y-273,34)-(shorts?0.16*bump(y-282,8):0)
              const hipShade=front<0 ? bump(y-296-0.18*Math.abs(p.x),5)*bump(Math.abs(p.x)-30,19) : 0
              skinVertex(m,p,shade-0.09*hipShade,0.115*patella+0.11*bump(y-50,8)+0.045*hipShade,u,(y-34)/330)
            }
            if (col===0) join(id,top+'-inner-'+y+'-'+(y>296?front:s))
            if (col===32) join(id,top+'-outer-'+y+'-'+s)
            if (y>210) m.weight(id,thigh,1-ease(y,260,341))
            else m.weight(id,shin,1-ease(y,160,206),thigh)
            ids.push(id)
          }
          if(previous.length) strip(m,previous,ids,s*front>0)
          previous=ids
        }
      }
    }
  }
}

function foot(m:Part,s:number) {
  const cuts:Ring[] = [[-40,13,31,14],[-39,16.8,34,14],[-34,18.6,36.5,14],[-27,18,35,13],
    [-19,15.5,25,5],[-10,13,17,-2],[-2,12.6,14.2,-3],[4,12.2,13.8,-3]]
  const rings:Ring[]=Array.from({length:34},(_,i)=>{
    const y=4-i*44/33
    return [y,measure(cuts,y,1),measure(cuts,y,2),measure(cuts,y,3)]
  })
  m.body(rings,skin,epidermis,40,1,p=>{
    p.y+=3.6*bump(p.z-10,15)*ease(-s*p.x,0,15)*ease(-p.y,32,40)
    p.x-=s*1.3*bump(p.z-2,9)*ease(-s*p.x,0,15)
  })
  for (let j=0;j<5;j++) {
    const x=s*[-12.9,-4,3.5,10,15.8][j],z=48-j*2
    m.oval([x,-34.5,z],[5.15-0.59*j,5.5-0.37*j,12-1.25*j],skin,epidermis,20,0.83)
    m.oval([x,-29.7-0.36*j,z+5-j*0.4],[3.2-0.4*j,0.55,3.4-j*0.42],0xffdbc0,epidermis,12,0.72)
  }
}

export const boxer:Outfit = {
  shirt:torso,
  belt:(m,joints)=>lowerBody(m,joints,true),
  glove:(m,s,forearm)=>hand(m,s,'bare',undefined,forearm),
  shoe:foot,
}
export const bodyBase:Outfit = { ...boxer, belt:(m,joints)=>lowerBody(m,joints,false) }
