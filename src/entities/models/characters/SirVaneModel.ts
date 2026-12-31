import { Color } from 'three'
import {
  V, createHumanoid, face, bump, mix, ease, cloth, metal, leather, plain, stud,
  type Part, type Point, type Outfit, type HumanoidJoints,
} from '../CharacterCore.ts'
import { band, drape, fitWaist, piping, plateLimbs, relief, shoulderPlate } from '../CharacterDetails.ts'

const iron = 0x444750, steel = 0x89909b, brass = 0xc89b50, gold = 0xfac75d
const black = 0x171920, oxblood = 0x581424, crimson = 0xb31e38
const armX = 102

function greatHelm(m: Part) {
  face(m, {
    cut: 'broad',
    mask: 0x100d11, ears: 'covered', browWidth: 1.5,
    iris: { base: 0xd58e31, shadow: 0x873619, light: 0xffda7d, rim: 0x32191c },
  })
  // The upper and lower shells end at opposite edges of the eye slit.
  // The tapered flat top, centre keel and brass band catch separate highlights.
  m.body([[114,42,45,-2],[112,46,49,-2],[106,46,49,-2],[65,52,54,0],
    [60,54,56],[53,54,56],[51,52,54]],iron,metal,24,0.83)
  m.body([[42,53,57],[39,55,58],[31,55,58],[3,51,55],[-4,49,54],[-7,46,51]],
    iron,metal,24,0.83,(p,a,i)=>{p.y -= 10 * Math.max(0,Math.sin(a))**3 * i/5})
  m.body([[57,52,42,-12],[37,53,42,-12]],black,plain,24)
  m.body([[115,42,46,-2],[113,47,50,-2],[107,47,50,-2],[105,46,49,-2]],steel,metal,24,0.83)
  m.body([[62,54,56],[60,56,58],[55,56,58],[52,54,56]],steel,metal,24,0.83)
  m.body([[42,54,58],[40,56,59],[38,56,59],[36,54,58]],steel,metal,24,0.83)
  m.body([[-1,52,56],[-6,51,55],[-9,48,52]],steel,metal,24,0.83,
    (p,a)=>{p.y -= 10 * Math.max(0,Math.sin(a))**3})
  // The ridge descends below the chin and continues over the visor.
  const front = (x:number, y:number) => 58.5 - 0.0073*x*x - Math.max(0, y-60)*0.215 - Math.max(0,20-y)*0.13
  relief(m,[[-4,110],[4,110],[5,64],[11,57],[5,52],[5,42],[8,36],[5,-8],[0,-16],[-5,-8],
    [-8,36],[-5,42],[-5,52],[-11,57],[-5,64]],front,2,brass,0.8)
  for (const s of [-1,1]) {
    m.oval([s*40,47,32],[10,9,14],black,metal,12,0.72)
    relief(m,[[s*32,57],[s*44,60],[s*45,35],[s*34,36]],front,1.7,iron)
    for (const x of [12,21,30]) {
      const low = 1 + (x-12)*0.4
      relief(m,[[s*(x-1.6),low],[s*(x+1.6),low+1.5],[s*(x+2),28],[s*x,31],[s*(x-2),28]],
        front,0.9,0x09090c,0.3,plain)
    }
    for (const [x,y] of [[14,57],[30,57],[40,42],[15,110],[30,110],[13,-5],[34,1]]) {
      m.oval([s*x,y,front(x,y)+0.6],[2.1,2.1,2.5],brass,metal,12)
    }
    m.oval([s*53,47,0],[4,13,13],brass,metal,14)
    m.oval([s*56,47,0],[4,8,8],black,metal,12)
    for (let j = 0; j < 3; j++) {
      const x = 20 + j*3
      piping(m,[[s*x,101-j,front(x,101)], [s*(x-10),80-j*4,front(x-10,80)]],0.54,black,metal,1)
    }
  }
  stud(m,0,58,62,3.4)
  stud(m,0,8,60,2.8)
}

function pauldrons(m: Part, joints: HumanoidJoints) {
  for (const s of [-1,1]) shoulderPlate(m,joints,s,armX,()=>{
    const x = s * 120
    for (let i = 0; i < 3; i++) {
      const y = 533 - i*22, w = 57 - i*3, d = 67 - i*4, center = x + s*i*9
      m.body([[y,w-5,d-7,0,center],[y-7,w,d,0,center],[y-27,w+1,d+1,0,center],
        [y-32,w-2,d-3,0,center]],iron,metal,24,0.83)
      m.body([[y-24,w+1,d+1,0,center],[y-26,w+3,d+3,0,center],[y-30,w+3,d+3,0,center],
        [y-32,w,d,0,center]],i === 2 ? brass : steel,metal,24,0.83)
      for (const f of [-1,1]) stud(m, center+s*23, y-17, f*(d-3), 3.4, new V(0,0,f))
    }
    m.body([[578,15,21,0,x],[574,34,43,0,x],[565,49,57,0,x],[548,62,69,0,x],
      [534,66,73,0,x],[522,67,74,0,x],[516,64,70,0,x]],iron,metal,28,0.82)
    m.body([[537,66,74,0,x],[534,69,76,0,x],[522,69,76,0,x],[518,66,73,0,x]],brass,metal,28,0.82)
    m.body([[532,69.4,76.5,0,x],[526,69.4,76.5,0,x]],black,metal,28,0.82)
    for (let i = -2; i <= 2; i++) {
      const a = i*0.49
      for (const f of [-1,1]) stud(m,x+68*Math.sin(a),529,f*76*Math.cos(a),3.4,new V(Math.sin(a),0,f*Math.cos(a)))
    }
    for (const off of [-1,1]) {
      piping(m, [[x+off*19,541,71],[x+off*16,563,58],[x+off*10,576,39],
        [x+off*7,580,3],[x+off*10,576,-39],[x+off*16,563,-58],[x+off*19,541,-71]], 2.7,steel)
    }
  })
}

// Embroidered crowned falcon with a divided tail and five primary feathers.
function heraldry(m: Part) {
  const z = (x:number,y:number) => tabardDepth(x,y)+1.7
  const motif = (pts:[number,number][])=>relief(m,pts,z,1.1,gold,0.35,cloth)
  motif([[-13,497],[-16,511],[-7,505],[0,517],[7,505],[16,511],[13,497]])
  motif([[-12,495],[12,495],[11,492],[-11,492]])
  motif([[-13,480],[-10,486],[4,489],[9,486],[7,475],[14,468],[0,437],[-12,466],
    [-3,475],[-4,481]])
  for (const s of [-1,1]) {
    const wing = (pts:[number,number][]) => motif(pts.map(([x,y])=>[s*x,y]))
    wing([[6,472],[19,483],[42,492],[36,479],[17,466],[11,459]])
    for (let i=0;i<4;i++) {
      const y = 476 - i*9
      wing([[15-i,y-9],[39-3*i,y],[32-3*i,y-10],[13-i,y-17]])
    }
    wing([[0,446],[12,438],[21,419],[5,425],[0,417]])
  }
}
function tabardDepth(x: number, y: number) {
  return 65 + 12 * bump(y - 476, 52) - x*x*0.0036 - 0.81*Math.max(0,y-516)
}

const executioner: Outfit = {
  ...plateLimbs(iron,steel,brass,false),
  belt(m,joints) {
    const p = (a:number,t:number):Point=>[a*(43+10*t),369-t*(204-30*Math.abs(a)),70+14*t-6*a*a+2*Math.cos(3*Math.PI*a)*t]
    for (const back of [false,true]) {
      const color = new Color(back ? oxblood : crimson)
      m.grid(36,26,(u,t)=>{
        const a = 2*u-1, q = new V(...p(a,t))
        if(back) q.z -= 2
        m.vertex(q,color,0.94+0.09*Math.cos(3*Math.PI*a),u,t,cloth)
      },!back)
    }
    for (const s of [-1,1]) {
      for (const d of [0.96,0.84]) {
        piping(m,Array.from({length:16},(_,i)=>p(s*d,i/15)),d>0.9?2.6:0.9,gold,cloth)
      }
      for (const t of [0.94,0.985]) piping(m,Array.from({length:13},(_,i)=>p(s*i/12,t)),1.8,gold,cloth)
      piping(m,[[0,201,85],[s*12,231,85],[0,261,82]],2,gold,cloth,1)
    }
    drape(m,0,joints)
    band(m,396,89,73,32,0x362424,leather)
    for (const y of [397,368]) band(m,y,90,74,4,brass)
    m.oval([0,381,74],[24,22,7],brass,metal,12,0.66)
    m.oval([0,381,79],[19,17,5],black,metal,12,0.72)
    relief(m,[[0,395],[5,385],[14,381],[5,377],[0,367],[-5,377],[-14,381],[-5,385]],83,2,gold)
    for (const s of [-1,1]) for (const a of [0.43,0.75,1.1]) stud(m,s*89*Math.sin(a),381,73*Math.cos(a),3.6)
  },
  shirt(m,chest,hips) {
    m.body([[551,43,36],[542,80,47],[524,103,59],[502,107,67],[477,106,71],[440,98,65],
      [422,91,62],[388,83,57],[340,86,58]],iron,metal,24,0.83)
    for (let i=0;i<3;i++) {
      const y = 450-i*20
      m.body([[y,96-i*4,64-i*2],[y-16,97-i*4,65-i*2],[y-20,96-i*4,64-i*2]],steel,metal,24,0.85)
      m.body([[y,97-i*4,66-i*2],[y-13,98-i*4,66-i*2]],iron,metal,24,0.86)
    }
    for (const s of [-1,1]) {
      const c = new Color(crimson)
      m.grid(34,32,(u,v)=>{
        const y = mix(373,541,v), x = (u*2-1)*(44+11*ease(y,410,510))
        m.vertex(new V(x,y,s*tabardDepth(x,y)),c,0.87+0.08*Math.cos(u*12),u,v,cloth)
      },s<0)
      for (const a of [-1,1]) {
        piping(m,Array.from({length:19},(_,i)=>{
          const y = 380+i*9, x = a*(41+11*ease(y,410,510))
          return [x,y,s*(tabardDepth(x,y)+1.3)]
        }),2.4,gold,cloth)
      }
    }
    heraldry(m)
    fitWaist(m,chest,hips)
  },
  torso(m,joints) {
    m.body([[559,42,43],[555,51,49],[538,66,62],[526,73,65]],black,metal,24)
    m.body([[554,51,49],[550,59,55],[539,67,63],[536,68,64]],steel,metal,24)
    band(m,536,70,66,7,brass)
    pauldrons(m,joints)
  },
}

export function createSirVaneModel() {
  const { equip, ...actor } = createHumanoid('Sir Vane', executioner, greatHelm, {
    height: 2, armX, thighX: 47, idleSpread: 0.31, neckColor: black,
  })
  return actor
}
