import { Color, Mesh, MeshPhysicalMaterial, SphereGeometry } from 'three'
import {
  createHumanoid, crown, face, sculptFace, hand, V, tau, bump, ease, mix, cloth, leather, plain, silk, rib, metal,
  skin, bone, dark, hide, edge, coatedLens, pocket, stud, type FaceCut, type Outfit, type Part, type Point,
} from './CharacterCore.ts'
import { band, boot, breeches, drape, fitWaist, hairline, piping, plait, relief, sleeve } from './CharacterDetails.ts'
import { brass, ring, rope } from './SalvageDetails.ts'

export const VillagerRole = {
  PEASANT: 'PEASANT', MERCHANT: 'MERCHANT', SCHOLAR_ALCHEMIST: 'SCHOLAR_ALCHEMIST', CARGO_CULTIST: 'CARGO_CULTIST',
} as const
export type VillagerRole = keyof typeof VillagerRole
export const villagerLabels = {
  PEASANT: 'Campesino', MERCHANT: 'Mercader', SCHOLAR_ALCHEMIST: 'Alquimista', CARGO_CULTIST: 'Fanático de la chatarra',
} as const
const styles = ['CROP','WAVES','PONYTAIL','BOB','BRAIDS','BUN'] as const
const builds = ['SLIM','MEDIUM','STOUT'] as const
const relics = ['KEYBOARD','MIRROR','CABLES'] as const
// Jaw breadth, cheek volume, chin length, bridge projection, orbital slope.
const landmarks = {
  SQUARE: [0.36, 0.04, 3, 2, -0.05],
  ROUND: [0.17, 0.19, -4, -1, 0.05],
  LONG: [-0.04,-0.03, 8, 5, -0.10],
  HEART: [-0.19, 0.13, 1, -1, 0.14],
  DIAMOND: [-0.09, 0.17, 5, 3, 0.08],
  HEAVY: [0.28, 0.12, 6, 6, -0.16],
}
export type VillagerPreset = {
  role: VillagerRole
  build?: typeof builds[number]
  height?: number
  hairstyle?: typeof styles[number]
  skinTone?: number
  beard?: boolean
  relic?: typeof relics[number]
  headwear?: 'HAT' | 'KERCHIEF'
  faceShape?: keyof typeof landmarks
}
const palettes = {
  PEASANT: [[0xe2c799,0x766143,0x544130],[0xc9b782,0x536447,0x4b4133],[0xc59a58,0x764634,0x41473a],[0xc2b99f,0x99652b,0x534032]],
  MERCHANT: [[0xe6cd9d,0x266261,0x213e43],[0xe4b46b,0x8f3540,0x432135],[0xf6d6ac,0x673364,0x302339]],
  SCHOLAR_ALCHEMIST: [[0xd2e3d8,0x3c566f,0x232844],[0xefe4c7,0x5b4a84,0x312755],[0xe3ddba,0x31595a,0x1e363a]],
  CARGO_CULTIST: [[0xddba8d,0x9e5639,0x4d2a35],[0xc5b598,0x485264,0x2c2d39],[0xd4c8a5,0x7f3a30,0x472127]],
}
const tones = [0xffd1ac,0xefae81,0xcd845b,0x9f5c42,0x774736,0xe3a680,0xb57852]
const hairColors = [0x2c2020,0x64402b,0x351e16,0xbb7841,0x914321,0xd6ad6a,0x635551,0xd7cbc1]
function generator(seed: number) {
  let state = seed >>> 0
  return () => {
    let n = state = (state + 0x6d2b79f5) >>> 0
    n = Math.imul(n ^ n >>> 15, n | 1)
    n ^= n + Math.imul(n ^ n >>> 7, n | 61)
    return ((n ^ n >>> 14) >>> 0) / 4294967296
  }
}

export function describeVillager(seed: number, preset: VillagerRole | VillagerPreset = 'PEASANT') {
  if (!Number.isSafeInteger(seed)) throw new RangeError('La semilla debe ser un entero')
  const p = typeof preset === 'string' ? { role: preset } : preset
  if (!Object.hasOwn(VillagerRole,p.role)) throw new RangeError('Oficio desconocido')
  const random = generator(seed)
  const pick = <T,>(choices: readonly T[]) => choices[Math.floor(random()*choices.length)]
  // Consume the same sequence even for overridden fields. Changing profession
  // or pinning one feature keeps the rest of the citizen's identity intact.
  const build = pick(builds), height = (155+Math.floor(random()*31))/100
  const hairstyle = pick(styles), skinTone = pick(tones), hair = pick(hairColors)
  const cut: FaceCut = pick(['soft','broad','angular','classic','mature'] as const)
  const beard = random() < 0.54 && styles.indexOf(p.hairstyle ?? hairstyle) < 3
  const iris = pick([0x6b4221,0x52774c,0x36828d,0x947032,0x363342])
  const brow = 0.78+random()*0.67
  const relic = pick(relics), headwear = pick(['HAT','KERCHIEF'] as const)
  const palette = pick(palettes[p.role])
  const faceShape = p.faceShape ?? pick(Object.keys(landmarks) as (keyof typeof landmarks)[])
  const features = { spacing: random()*4.6-2.3, eyeHeight: random()*0.39+0.73,
    noseWidth: random()*0.55+0.86, mouthWidth: random()*0.53+0.85,
    noseLength: random()*4-2, browHeight: random()*3.2-1.4, chinDepth: random()*5-1, freckles: random()<0.27 }
  if (p.height !== undefined && !(p.height >= 1.55 && p.height <= 1.85)) throw new RangeError('Altura fuera de rango')
  return { seed, role:p.role, faceShape, features, build:p.build ?? build, height:p.height ?? height, hairstyle:p.hairstyle ?? hairstyle,
    hair, skinTone:p.skinTone ?? skinTone, beard:p.beard ?? beard, cut, iris, brow, headwear:p.headwear ?? headwear,
    relic:p.relic ?? relic, palette:[...palette] }
}
type Citizen = ReturnType<typeof describeVillager>

function portrait(m: Part,a: Citizen) {
  face(m,{cut:a.cut,ears:'round',brow:a.hair,browWidth:a.brow,
    iris:{base:a.iris,shadow:0x2d1c21,light:0xffcc93,rim:0x211b1d}})
  const f=a.features, [jaw,cheek,chin,nose,tilt]=landmarks[a.faceShape]
  const sculpt=(p:InstanceType<typeof V>)=>{
    const {x,y,z}=p, w=Math.abs(x), s=Math.sign(x), front=ease(z,0,23)
    const lower=1-ease(y,8,43)
    const cheekbone=bump(y-34,12)*ease(w,10,32)
    const socket=ease(w,0,9)*(1-ease(w,25,40))*ease(y,32,41)*(1-ease(y,53,65))*front
    const tip=bump(x,9)*bump(y-29,6)*front
    const lips=bump(y-17,6)*(1-ease(w,10,24))*front
    p.x+=x*(lower*jaw+cheek*cheekbone)+s*f.spacing*socket+x*((f.noseWidth-1)*tip+(f.mouthWidth-1)*lips)
    p.y+=-chin*lower-f.noseLength*tip+socket*((y-46)*(f.eyeHeight-1)*bump(y-46,8)+tilt*(w-17)+f.browHeight*ease(y,51,56))
    p.z+=front*(f.chinDepth*lower+cheek*18*cheekbone+atBridge(x,y,nose)+1.4*lips)
  }
  sculptFace(m,sculpt)
  const spot = (x:number,y:number,r:number,c:number)=>{
    const p = new V(x,y,m.faceData.sample!(x,y)+0.14)
    sculpt(p)
    m.oval(p.toArray(),[r,0.66*r,0.32],c,plain,10)
  }
  for(const s of [-1,1]){
    spot(s*4.4,26.7,1.25,0x713c31)
    if(f.freckles) for(let j=0;j<12;j++)
      spot(s*(12+(j*7%15)),33+Math.sin(j*7+s)*2.9,0.34+(j%3)*0.22,0xa7654a)
  }
  coiffure(m,a)
}
function atBridge(x:number,y:number,nose:number){
  return nose*bump(x,6.5)*(0.73*bump(y-30,6)+0.52*bump(y-36,12))
}

function coiffure(m: Part, a: Citizen) {
  const h = a.hair, tint = new Color(h).lerp(new Color(0xf0c599),0.105).getHex()
  const style = a.hairstyle, cap = a.role === 'MERCHANT'
  hairline(m,h,style === 'CROP' ? 76 : 67)
  const spring=m.bone('hair_physics',[0,82,-10])
  const back=m.bone('hair_back',[0,71,-45],spring)
  // Overlap the neck and ear layers. Gather the tips towards the tie
  // for bound styles and let the loose styles fan out at the nape.
  const tied=style==='PONYTAIL'||style==='BUN'
  for(let i=-6;i<=6;i++){
    const angle=i*.235, sx=Math.sin(angle), cz=-Math.cos(angle)
    const wave=Math.sin(3.7*i+1), left=style==='BOB'?0:style==='WAVES'?9:19
    const y=left+wave*5+6*Math.abs(sx), first=m.count
    const dock = style==='BUN'?97:68
    const point=(r:number,h:number,x:number,w:number,d:number):[number,number,number,number,number]=>
      [r*sx-cz*x,h,r*cz+sx*x-4,w,d]
    if(tied && !cap){
      m.sweep([point(27,21,0,3,3),point(40,40,1,9,6),point(45,57,0,9,6),
        [sx*32,dock-6,-42,9,6],[sx*7,dock,-53,.1]],i%3?h:tint,silk,[sx,0,cz],14,5)
    }else{
      const bob=style==='BOB', long=style==='WAVES'
      m.sweep([point(24,cap?68:96,2,3,2),point(cap?40:43,cap?61:76,0,9,6),
        point(46,53,3*wave,10,7),point(bob?49:43,34,-3*wave,10,6),
        point(bob?48:39,y+9,3*wave,7,5),point(long?46:bob?42:35,y,7*wave,.1,.1)],
        i%4?h:tint,silk,[sx,0,cz],14,5)
      if(i%2) m.sweep([point(39,cap?64:76,-5,1,1),point(49,55,2,6,4),
        point(bob?52:47,40,4,6,4),point(bob?51:46,y+13,-5,.1,.1)],h,silk,[sx,0,cz],12,4)
    }
    for(let j=first;j<m.count;j++)m.weight(j,back,(tied?.12:.7)*(1-ease(m.pos[3*j+1],10,62)))
  }
  if (!cap) {
    crown(m,h,new Color(h).multiplyScalar(.53),spring,-5)
    for (let j=-3;j<=3;j++) {
      const x = j*9, edge = Math.abs(j), d = 1 - edge/5
      const end = style === 'CROP' ? 75+Math.cos(j*2)*3 : 58+edge*2+4*Math.sin(j*1.2)
      const side = style === 'WAVES' || style === 'BOB' ? 1 : Math.sign(j+0.5)
      m.sweep([[x*0.55,104-edge*2,-16,4],[x*0.84-5*side,108-edge*3,14,10,6],
        [x-9*side,93-edge*3,37*d+7,10,7],[x+3*side,78-edge*3,47-0.017*x*x,8,5],
        [x+10*side,end,45-0.015*(x+10*side)**2,0.3]],j%3?h:tint,silk,[0,0,1],12,5)
    }
    if (style === 'BUN') {
      m.oval([0,100,-38],[28,29,28],h,silk,32)
      for(let i=0;i<6;i++){
        const x=(i-2.5)*8
        m.sweep([[x,92,-18,5],[x,117-x*x*0.02,-22,7],[x-3,124-x*x*0.015,-42,7],
          [x-6,108,-60+x*x*0.02,6],[x-7,88,-55,2]],i%3?h:tint,silk,[1,0,0],10,4)
      }
      piping(m,[[-37,102,-35],[0,99,-40],[36,96,-43]],1.6,brass)
    }
  }
  for (const s of [-1,1]) {
    const start = m.count
    const id = m.bone('hair_side_'+(s>0?'L':'R'),[s*36,69,18],spring)
    const bob = style === 'BOB', wavy = style === 'WAVES'
    for(let i=0;i<(bob?6:3);i++){
      const z = 18-i*9, y = bob?7+4*Math.sin(i*2):wavy?24+i*3:34+i*3
      m.sweep([[s*31,cap?66:82,z,4],[s*40,cap?59:67,z+6,8,7],[s*(bob?47:42),50,z+7,7,6],
        [s*(bob?48:40),(y+46)/2,z+9,5,5],[s*(bob?41:36),y,z+12,0.08]],i===1?tint:h,silk,[s,0,.3],12,5)
    }
    if (style === 'BRAIDS') {
      plait(m,[[s*32,50,-26],[s*46,16,-14],[s*50,-3,10],[s*46,-22,48],[s*42,-62,59]],11,5,[h,tint,h])
      m.oval([s*42,-60,59],[7,5,7],brass,metal,16)
      m.sweep([[s*42,-63,59,6],[s*40,-71,59,7],[s*44,-81,56,0.5]],h,silk,[0,0,1],12,4)
    }
    for(let i=start;i<m.count;i++)m.weight(i,id,1-ease(m.pos[3*i+1],10,65))
    if (a.beard) {
      m.sweep([[s*36,38,13,3],[s*33,18,23,7],[s*24,6,32,9],[s*10,-3,41,10],[0,-12,44,0.5]],h,silk,[0,0,1],14,6)
      for(let i=0;i<4;i++) m.sweep([[s*(4+i*6),10,40-i*2,5],[s*(4+i*6),1,44-i*2,6],
        [s*(1+i*4),-17+2*i,47-i*2,5],[s*(2+i*2),-27+i*4,48-i,0.3]],i===2?tint:h,silk,[0,0,1],10,4)
      m.sweep([[0,23,44,1],[s*8,22,45,3.5],[s*18,18,42,4],[s*25,11,37,0.5]],h,silk,[0,0,1],12,4)
    }
  }
  if(style === 'PONYTAIL'){
    const start=m.count
    m.oval([0,68,-51],[16,14,14],a.palette[1],cloth,16)
    for(let i=-2;i<=2;i++) m.sweep([[i*4,68,-53,6],[i*6,56,-67,10],[i*7,13,-66,9],
      [i*6,-28,-74,7],[i*5+8,-54+i*6,-70,0.3]],i===1?tint:h,silk,[0,0,1],12,6)
    for(let i=start;i<m.count;i++)m.weight(i,back,1-ease(m.pos[3*i+1],19,67))
  }
  if(cap) {
    if(a.headwear==='HAT'){
      m.body([[127,17,16,-4,-13],[122,40,38,-4,-10],[105,58,53,-2,-7],[85,49,53],[74,48,51]],a.palette[1],cloth,44)
      m.body([[81,45,49],[78,63,61],[76,78,74],[72,76,73],[71,47,52]],a.palette[2],leather,48,1,(p)=>{p.y+=0.0018*p.x*p.x})
      band(m,89,53,55,7,brass)
      m.sweep([[-43,84,29,1],[-59,110,25,8,2],[-60,130,14,7,2],[-50,151,4,0.3]],bone,cloth,[0,0,1],12,5)
    } else {
      m.body([[119,12,12,-5],[115,30,33,-4],[98,45,50,-4],[81,50,54,-4],[68,48,53,-4]],a.palette[1],cloth,40)
      for(const i of [0,1,2]) band(m,83-6*i,51,56,5,i===1?brass:a.palette[2],cloth,-4)
      for(const i of [0,1]) {
        const first = m.count
        m.sweep([[-39,72,-31,7],[-56,49,-31,11,4],[-60,24,-29,10,4],
          [-58-i*14,4-i*24,-17,0.7]],a.palette[1],cloth,[0,0,1],12,4)
        m.bindFrom(first,m.bone(i ? 'kerchief_L' : 'kerchief_R',[-39,72,-31]))
      }
    }
  }
  if(a.role==='SCHOLAR_ALCHEMIST'){
    for(const s of [-1,1]){
      ring(m,[s*17,46,46],14,1.25,brass)
      piping(m,[[s*31,46,46],[s*39,46,29],[s*41,44,7],[s*39,38,1]],1,brass)
    }
    piping(m,[[-4,49,46],[0,51,48],[4,49,46]],1.1,brass)
  }
}

function relic(m: Part, type: Citizen['relic'], depth: number) {
  const z = depth+13
  for (const s of [-1,1]) piping(m,[[s*28,549,29],[s*34,522,depth+2],[s*29,485,depth+8],[s*27,463,z]],2.2,brass)
  if(type==='KEYBOARD'){
    m.oval([0,457,z],[63,22,5],0x675f54,plain,24,0.2)
    m.oval([0,458,z+3],[62,21,4],0xc4b799,plain,24,0.19)
    for(let j=0;j<5;j++) for(let i=0;i<16;i++){
      if(j===4 && i>2 && i<10) continue
      const space=j===4 && i===2
      m.oval([(i-7.5)*7.25+(space?25:0),473-j*7.5,z+8],[space?28.2:3.22,3.25,2.3],
        i===0 && j===0?0xc0452a:(i+j)%5===2?0xb7ad90:0xe2d9b9,plain,8,0.29)
    }
    piping(m,[[-49,479,z],[-63,497,z-5],[-45,514,z-6],[-35,493,z],[-14,488,z]],1.8,dark,plain)
    m.oval([-12,488,z],[5,2.7,2.9],dark,plain,8,0.29)
  } else if(type==='MIRROR'){
    m.oval([0,456,z],[56,27,10],dark,plain,32,0.48)
    m.oval([0,457,z+6],[51,23,6],0x88bbca,coatedLens,32,0.53)
    for(const x of [-26,-18,20]) piping(m,[[x-6,446,z+12],[x+4,468,z+12]],1,0xd7f6fa,plain)
    piping(m,[[0,440,z],[4,418,z],[-7,413,z-5]],4,gun)
  } else {
    for(let i=0;i<6;i++){
      const x = 4*i-10
      piping(m,[[-32,520,depth+8],[-52+x,460,z],[-31+x,422-i*4,z+6],[12+x,433-i*4,z+9],
        [41+x,476,z+7],[32,519,depth+9]],2.45,[dark,0xbe4d31,0x388595][i%3],plain)
      m.oval([x*2,424-i*3,z+10],[5,8,5],brass,metal,10,0.42)
    }
  }
}

const gun=0x655746
function clothes(a: Citizen): Outfit {
  const [linen,coat,hem] = a.palette
  const merchant=a.role==='MERCHANT', scholar=a.role==='SCHOLAR_ALCHEMIST', peasant=a.role==='PEASANT'
  const size = [0.88,1,1.18][builds.indexOf(a.build)]
  const waist = 61*size, depth = 44*size, chestWidth = 78*size
  const bottom = peasant ? 293 : merchant ? 178 : scholar ? 86 : 142
  const front = (x:number,y:number)=> (depth+5+5*bump(y-484,52)-0.43*Math.max(0,y-514))*Math.sqrt(Math.max(0.05,1-(x/(waist+14*size))**2))
  return {
    shirt(m,chest,hips) {
      m.body([[552,25,23],[541,53*size,34*size],[519,chestWidth,depth],[487,chestWidth,depth+5],
        [466,74*size,depth+3],[425,waist+6,depth],[395,waist+4,depth+1],[379,waist,depth],[354,waist+4,depth+1]],
        coat,peasant?rib:cloth,48,1,(p,t)=>{p.z+=1.35*Math.sin(12*t+0.02*p.y)})
      const inset = new Color(linen)
      m.grid(24,24,(u,v)=>{
        const y=mix(374,531,v), x=(2*u-1)*(peasant ? 13+14*v : 8+13*v)
        m.vertex(new V(x,y,front(x,y)),inset,0.95+0.08*Math.sin(16*u),u,v,cloth)
      })
      for(const s of [-1,1]){
        const trim = Array.from({length:16},(_,i):Point=>{
          const y=375+i*10.4,x=s*(peasant?14+14*i/15:9+13*i/15)
          return [x,y,front(x,y)+1]
        })
        piping(m,trim,peasant?2.2:3,peasant?hide:brass,cloth)
        if(merchant || scholar) for(let j=0;j<7;j++){
          const y=391+j*18,x=s*(20+j*1.7)
          piping(m,[[x,y-6,front(x,y)],[x+s*5,y,front(x+s*5,y)],[x,y+6,front(x,y)]],1.05,brass,cloth,2)
        }
      }
      if(peasant) for(let i=0;i<4;i++) for(const s of [-1,1]){
        const y=501-i*18
        piping(m,[[s*22,y,front(22,y)+3],[0,y-8,front(0,y)+1],[-s*20,y-14,front(20,y-14)+3]],1.4,hide,leather)
      }
      if(scholar) for(const [x,y,r] of [[-36,460,8],[-41,453,4],[-31,471,2],[-44,467,1.8],[37,405,6],[40,411,2]]){
        m.oval([x,y,front(x,y)-3],[r,r*1.18,3.3],x<0?0x201d31:0x68b791,cloth,12,0.81)
      }
      if(a.role==='CARGO_CULTIST') relic(m,a.relic,depth+5)
      fitWaist(m,chest,hips)
    },
    torso(m) {
      for(let i=0;i<(peasant?1:3);i++) {
        const w=28+7*i
        m.body([[562-i*8,w,w],[554-i*8,w+7,w+5],[549-i*8,w+9,w+8]],i===1?hem:linen,cloth,36,1,
          (p,t)=>{p.y-=7*Math.sin(t)+p.x*0.12})
      }
    },
    belt(m,joints) {
      const hemWidth = (peasant?81:scholar?122:103)*size
      const at = (u:number,t:number):Point=>{
        const a=u*tau-Math.PI, fold=Math.cos(a*13+t*1.5)*t*3.6
        return [Math.sin(a)*(mix(waist+1,hemWidth,t)+fold+7*Math.sin(Math.PI*t)),
          mix(374,bottom,t)+t*(3*Math.cos(5*a)+2*Math.sin(3*a)),
          Math.cos(a)*(mix(depth+2,(scholar?77:67)*size,t)+fold+10*Math.sin(t*Math.PI))]
      }
      for (const inner of [true,false]) m.grid(80,36,(u,v)=>{
        const p=new V(...at(u,v))
        if(inner){p.x*=0.98;p.z*=0.98}
        const border = v>0.915 || (!peasant && Math.abs(u-0.5)<0.038)
        m.vertex(p,new Color(inner||border?hem:peasant?linen:coat),inner?0.52:0.94+0.1*Math.cos(u*tau*13),u,v,cloth)
      },!inner)
      for(const v of [0.92,0.99]) m.sweep(Array.from({length:60},(_,i)=>[...at(i/60,v),1.85]),peasant?hide:brass,cloth,[0,1,0],8,2,1,true)
      if(merchant) for(const s of [-1,1]){
        pocket(m,s*47*size,291,56*size,24,29,10,hem,s*0.52)
        stud(m,s*49*size,298,56*size+11,3)
      }
      drape(m,0,joints)
      band(m,388,waist+8,depth+6,25,edge,leather)
      if(peasant || a.role==='CARGO_CULTIST') {
        rope(m,379,waist+10,depth+8,7)
        rope(m,371,waist+9,depth+7,-6)
      } else {
        for(const y of [388,367]) band(m,y,waist+9,depth+7,3,brass)
        relief(m,[[0,391],[16,376],[0,360],[-16,376]],depth+6,3,brass)
        m.oval([0,376,depth+11],[7,8,3],hem,metal,8)
      }
      if(merchant){
        const x=waist+3
        const first=m.count
        m.body([[372,17,16,26,x],[360,11,11,28,x],[337,26,23,31,x],[318,24,21,32,x],[309,10,9,33,x]],
          0x935132,leather,24,1,(p,t)=>{p.y+=Math.sin(7*t)*1.8})
        ring(m,[x,338,54],10,2,brass)
        m.bindFrom(first,m.bone('satchel',[x,372,26]))
        for(let i=0;i<4;i++) m.oval([x-10+i*6,372+3*Math.sin(i),29],[5,5,4],brass,metal)
      }
      if(scholar) for(let i=0;i<3;i++){
        const x=-waist+5+i*11,z=depth-9+i*7
        m.body([[405-i*6,8,8,z,x],[314+i*6,8,8,z,x]],bone,cloth,16)
        m.body([[407-i*6,5,5,z,x],[403-i*6,6,6,z,x]],hide,leather,16)
        m.body([[366,9,9,z,x],[355,9,9,z,x]],0x952e33,cloth)
      }
      if(scholar){
        const first=m.count
        piping(m,[[waist-7,380,34],[waist+7,347,35]],3,hide,leather)
        m.oval([waist+7,329,35],[15,18,16],0x3ea997,coatedLens,24)
        m.oval([waist+7,349,35],[8,8,8],brass,metal,12,0.58)
        m.bindFrom(first,m.bone('phial',[waist-7,380,34]))
      }
    },
    upper(m,s,e,h) {
      sleeve(m,s,e,h,28*size,peasant?linen:coat)
      band(m,-75,26*size,27*size,11,peasant?hem:linen,cloth)
    },
    wrist(m) {
      m.body([[11,22*size,23*size],[-28,23*size,24*size],[-58,18*size,19*size],[-95,12,13]],peasant?skin:coat,peasant?plain:cloth,24)
      if(peasant) for(let i=0;i<3;i++) band(m,5-9*i,26*size,27*size,10,linen,cloth)
      else {
        band(m,-62,22*size,23*size,27,hem,leather)
        for(const y of [-63,-84]) band(m,y,23*size,24*size,4,brass)
      }
    },
    glove(m,s,f) { hand(m,s,'bare',undefined,f) },
    thigh(m,s,k,h) { breeches(m,k,h,34*size,hem) },
    shin(m) {
      m.body([[9,23*size,24*size],[-34,25*size,27*size],[-57,22*size,23*size],[-141,15,17]],hem,cloth,24)
      for(const y of [-32,-42]) band(m,y,27*size,28*size,10,peasant?linen:hem,cloth)
      m.body([[-54,25,27],[-73,24,25],[-118,19,21],[-150,20,21]],edge,leather,24)
      for(const y of [-54,-118]) band(m,y,y===-54?26:21,y===-54?28:23,10,hide,leather)
    },
    shoe(m) { boot(m,1,edge,hide) },
  }
}

export function createVillager(seed: number, preset: VillagerRole | VillagerPreset = 'PEASANT') {
  const a = describeVillager(seed,preset)
  const size = [0.88,1,1.18][builds.indexOf(a.build)]
  const {equip,...actor} = createHumanoid(villagerLabels[a.role],clothes(a),m=>portrait(m,a),
    {height:a.height,skinTone:a.skinTone,armX:74*size,thighX:34*size,idleSpread:0.23+0.25*(size-0.88),
    random:generator(a.seed ^ 0x5ec394a1)})
  if (a.role !== 'SCHOLAR_ALCHEMIST') return {...actor,appearance:a}

  // A shallow spherical cap seated inside each brass rim. The head pivot
  // sits 14 sculpt units above the origin used by portrait().
  const glass = new MeshPhysicalMaterial({
    name: 'Cristal óptico', transmission: 1, ior: 1.51, roughness: 0.01,
    thickness: 1.4, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false,
  })
  const curvature = 56
  const cap = new SphereGeometry(curvature, 48, 10, 0, tau, 0, Math.asin(13.5 / curvature))
  cap.rotateX(Math.PI / 2)
  cap.translate(0, 0, 47.7 - curvature)
  for (const side of [-1, 1]) {
    const lens = new Mesh(cap, glass)
    lens.name = side < 0 ? 'Lente derecha' : 'Lente izquierda'
    lens.scale.setScalar(actor.scale)
    lens.position.set(side * 17, 46 - 14, 0).multiplyScalar(actor.scale)
    actor.joints.head.add(lens)
  }
  return {...actor,appearance:a,dispose() {
    glass.dispose()
    actor.dispose()
  }}
}
