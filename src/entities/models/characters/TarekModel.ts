import { Color } from 'three'
import {
  V, buckle, bump, cloth, createHumanoid, ease, epidermis, face, leather, metal, mix, sculptFace, silk, skin, stud, tau,
  type Knot, type Outfit, type Part, type Point, type Vec,
} from '../CharacterCore.ts'
import {
  band, boot, breeches, drape, fitWaist, gauntlet, piping, plait, relief, shoulderPlate, sleeve,
} from '../CharacterDetails.ts'
import { place } from '../SalvageDetails.ts'

const silver = 0x9da7b5, pewter = 0x687388, white = 0xd6d6d1, ivory = 0xf5edd8
const red = 0x9f3325, wine = 0x591e22, iron = 0x344459, edge = 0x67798b, navy = 0x202839
const gold = 0xe6ae55, bronze = 0x94592b, hide = 0x4a2b23, saddle = 0x884429, linen = 0xdbc099
const armX = 100

function portrait(m: Part) {
  const skinAt = face(m, {
    cut: 'mature', ears: 'covered', brow: silver, browWidth: 2.6,
    iris: { base: 0xc35419, shadow: 0x6e2816, light: 0xffb146, rim: 0x3d1c1c },
  })
  // A broad, weather-reddened nose. Deform the animated face in the same
  // coordinates as the skin so that the smile and cheek folds still agree.
  const pigment = new Color(), flush = new Color(0xd95539)
  for (let i = 0; i < m.faceData.end; i++) {
    if (m.surface[i] !== epidermis) continue
    const x = m.pos[3*i], y = m.pos[3*i+1], z = m.pos[3*i+2]
    const heat = 0.76*bump(x, 11)*bump(y-29, 6) + 0.26*bump(Math.abs(x)-25, 9)*bump(y-32, 6)
    pigment.fromArray(m.rgb, 3*i).lerp(flush, heat*ease(z, 14, 31)).toArray(m.rgb, 3*i)
  }
  sculptFace(m, p => {
    const tip = bump(p.x, 11)*bump(p.y-29, 7)*ease(p.z, 24, 36)
    p.z += (2+2.8*bump(Math.abs(p.x)-5,3))*tip
    p.x *= 1 + 0.46*tip
    p.y -= 1.2*tip + 4*ease(p.y,88,106)
  })

  for (const [y, half] of [[67, 13], [73, 20]]) {
    m.sweep(Array.from({length:25}, (_, i): Knot => {
      const t = (i-12)/12, x = half*t, h = y - 2*t*t + 0.32*Math.sin(5*t)
      return [x, h, skinAt(x,h)+0.04, 0.48*(1-t*t)+0.02, 0.18]
    }), 0xb66348, epidermis)
  }
  // A healed cut crossing the left temple, with a pale lip on one edge.
  for (const rim of [false,true]) {
    const c = new Color(rim ? 0xffd59f : 0xb65138)
    m.grid(3, 30, (u,v) => {
      const h = 54+34*v, r = (1.05-0.45*v)*Math.sin(Math.PI*v)
      const x = 12 + 10*v + 0.45*Math.sin(7*v) + (rim ? 1+u*0.72 : 2*u-1)*r
      m.vertex(new V(x,h,skinAt(x,h)+0.16),c,1,u,v,epidermis)
    })
  }

  for (const s of [-1,1]) {
    // Attach the swept outer tufts to the same brow pivots as the base face.
    const brow = m.bones.findIndex(b=>b.name === (s>0 ? 'brow_L' : 'brow_R'))+1
    const first = m.count
    m.sweep([[s*4,53,43,0.4], [s*10,54,44,3.7,2.5], [s*19,56.8,40,4.9,3.3],
      [s*27,59,34,3.8,3], [s*35,64,26,0.15]], white, silk, [0,0,1], 12, 5)
    m.sweep([[s*9,55,45,0.18], [s*17,58,43,2.5,1.8], [s*24,61,38,2.3,2],
      [s*31,66,32,0.08]], ivory, silk, [0,0,1], 10, 4)
    m.sweep([[s*16,54,42,0.2], [s*24,55,37,2.1], [s*33,58,29,0.06]], silver, silk, [0,0,1], 10, 4)
    m.bindFrom(first,brow)
  }
  hair(m)
  beard(m)
}

function hair(m: Part) {
  // The horseshoe of hair dips at the nape, leaving the entire crown bare.
  const base = new Color(pewter)
  m.grid(56, 14, (u,v) => {
    const a = (u-0.5)*3, y = mix(74+2*Math.cos(5*a), 9+18*(1-Math.cos(a)), v)
    const r = Math.sqrt(1-((y-51)/58)**2)
    m.vertex(new V(45*r*Math.sin(a), y, -2-47*r*Math.cos(a)), base, 1-0.33*v, u,v,silk)
  })
  for (let i = -6; i <= 6; i++) {
    const a = i*0.225, wave = Math.sin(4*i+1)
    const curl = (angle:number,y:number,r:number,w:number,d:number):Knot =>
      [Math.sin(angle)*r,y,-3-Math.cos(angle)*r,w,d]
    const rise = 14*(1-Math.cos(a))+5*wave
    const axis: Point = [Math.sin(a),0,-Math.cos(a)]
    m.sweep([curl(a,80+3*wave,28,1,1), curl(a,70,39,9,6), curl(a*0.94,53,43,10,6+wave),
      curl(a*0.9,31+rise*0.4,43,11,8), curl(a*0.82,13+rise,36,10,7),
      curl(a*0.73+wave*0.17,-4+rise,40,0.22,0.2)], i%2 ? silver : 0xbcc3cc, silk, axis, 12, 4)
    if (i%2) m.sweep([curl(a,72,42,0.1,0.1),curl(a*0.93,60,47,4,3),
      curl(a*0.88,46,48,6,4),curl(a*0.8,32+wave*4,51,0.12,0.12)],white,silk,axis,10,5)
  }
  for (const s of [-1,1]) {
    m.sweep([[s*30,58,19,1],[s*36,65,10,9,10],[s*40,72,-6,10,11],
      [s*44,75,-18,7,8],[s*53,80,-25,0.1]],silver,silk,[1,0,0],14,5)
    m.sweep([[s*32,48,20,1],[s*38,57,12,7,7],[s*42,62,-3,9,9],
      [s*50,62,-18,6,8],[s*54,66,-32,0.1]],white,silk,[1,0,0],12,5)
    m.sweep([[s*35,50,6,2],[s*41,52,1,6,9],[s*46,49,-12,8,8],
      [s*49,41,-22,6,8],[s*51,38,-37,0.1]],silver,silk,[1,0,0],12,5)
    m.sweep([[s*30,66,17,1],[s*38,59,17,4,5],[s*40,46,14,5,6],
      [s*38,31,18,6,7],[s*42,14,25,0.12]],white,silk,[0,0,1],12,5)
    m.sweep([[s*36,55,21,0.12],[s*38,42,20,2],[s*37,33,21,2],[s*40,22,25,0.1]],ivory,silk,[0,0,1],10,4)
    // Visible lobes sit clear of the swept temple hair.
    m.oval([s*44,38,3],[7.7,11.8,6.5],skin,epidermis,20)
    m.oval([s*46,39,7.1],[4.6,7.7,2.7],0xc97956,epidermis,16)
    piping(m, Array.from({length:16}, (_,i):Point => {
      const a = tau*i/16
      return [s*(47+4*Math.cos(a)), 25+6*Math.sin(a), 6+3.6*Math.cos(a)]
    }), 1.45, gold, metal, 2, true)
  }
}

function beard(m: Part) {
  m.body([[15,24,12,26], [8,36,21,24], [-7,43,27,26], [-24,40,26,34],
    [-41,31,22,42], [-53,20,16,50], [-63,6,8,58]], pewter, silk, 36)
  for (const s of [-1,1]) {
    m.sweep([[s*36,41,17,1], [s*37,24,21,8,10], [s*39,4,21,11,14],
      [s*38,-13,25,11,14], [s*31,-34,38,8,11], [s*20,-53,46,0.3]], silver, silk, [0,0,1], 14, 5)
    m.sweep([[s*37,31,24,1], [s*40,16,27,6,7], [s*43,2,28,6,7],
      [s*48,-9,25,0.2]], white, silk, [0,0,1], 10, 5)
    m.sweep([[s*32,29,24,1], [s*31,15,35,10,9], [s*30,-1,41,11,10],
      [s*25,-24,52,10,8], [s*14,-46,61,0.2]], white, silk, [0,0,1], 14, 5)
    m.sweep([[s*17,20,35,2], [s*16,6,43,10,8], [s*16,-14,52,11,9],
      [s*14,-36,60,9,8], [s*7,-58,66,0.22]], silver, silk, [0,0,1], 12, 5)
    m.sweep([[s*7,13,40,0.5], [s*8,5,45,8,6], [s*11,-13,55,11,8],
      [s*12,-34,62,9,7], [s*16,-52,67,0.2]], white, silk, [0,0,1], 12, 5)
    m.sweep([[s*12,1,48,0.2], [s*15,-13,61,2.2,1.8], [s*17,-28,65,2.1],
      [s*15,-41,68,0.1]], ivory, silk, [0,0,1], 8, 4)

    // The first crossing is buried in the sideburn. Only the lower braid,
    // bead and loose ends get the full rotation of the spring.
    const first = m.count, joint = m.bone(s>0 ? 'hair_braid_L' : 'hair_braid_R',[s*33,0,42])
    plait(m, [[s*36,13,28],[s*34,1,43],[s*30,-20,56],[s*25,-41,61]], 10, 2, [pewter,white,silver])
    m.sweep([[s*25,-40,61,4], [s*24,-49,61,6.7,6], [s*20,-59,62,4],
      [s*15,-65,63,0.2]], silver, silk, [0,0,1], 12, 5)
    m.sweep([[s*26,-43,64,1], [s*25,-51,65,3], [s*23,-59,66,0.2]], white, silk, [0,0,1], 9, 4)
    place(m,[s*25,-41,61],1,0,0,-s*0.24,()=>{
      m.body([[6,8,8],[4,8.6,8.6],[2,7.8,7.8],[-2,7.8,7.8],[-4,8.6,8.6],[-6,8,8]], gold, metal)
      band(m,1.5,8.1,8.1,3,bronze)
      m.oval([0,0,8],[2.8,3.6,1.5],gold,metal,8,1.6)
    })
    for (let i=first;i<m.count;i++) m.weight(i,joint,1-ease(m.pos[3*i+1],-23,9))

    m.sweep([[0,25,44,2.2,3.5], [s*7,24,46,3.4,4.8], [s*18,19,47,5.4,6.8],
      [s*30,11,47,6.6,7.4], [s*39,10,43,5,6], [s*44,17,37,0.15]], 0xe6e4d9, silk, [0,0,1], 14, 6)
    m.sweep([[s*4,25,49,0.1], [s*14,22,52,1.7], [s*27,15,53,2.3],
      [s*36,12,50,1.6], [s*42,15,44,0.13]], ivory, silk, [0,0,1], 10, 4)
  }
  m.sweep([[0,13,41,0.6], [0,7,45,6.5,5], [-1,-6,53,8,7], [1,-25,62,11,8],
    [0,-46,66,9,7], [-1,-62,67,5,5], [2,-76,66,0.2]], white, silk, [0,0,1], 14, 5)
  m.sweep([[-3,3,51,0.1], [-4,-15,63,2.2], [-2,-38,72,3.5,2],
    [0,-58,72,2.2], [1,-68,70,0.13]], ivory, silk, [0,0,1], 10, 5)
}

// The split surcoat and its woven border share the same folds and leg weights.
function surcoat(m: Part) {
  const color = new Color()
  const across = 72, rows = 24
  for (const s of [-1,1]) {
    const first = m.count
    for (const lining of [false,true]) {
      m.grid(across,rows,(u,t) => {
        const a = Math.PI*u + (0.014+0.16*t*t)*(1-2*u)
        const v = Math.min(u,1-u)*2
        const y = 356-t*(121 - 43*v*v - 19*bump(v,0.21) + 17*ease(u,0.5,0.85))
        const fold = t*(3.5*Math.cos(13*a) + 1.3*Math.cos(23*a))
        const flare = ease(t,0.05,0.32)
        const w = 90 + 13*t + 10*flare + fold - (lining?2:0)
        const d = 62 + 8*t + 8*flare + fold - (lining?2:0)
        const trim = v<0.084 || t>0.87
        color.setHex(lining ? wine : trim ? wine : red)
        if (!lining && (Math.abs(v-0.083)<0.01 || Math.abs(t-0.875)<0.01)) color.setHex(gold)
        m.vertex(new V(s*w*Math.sin(a), y, d*Math.cos(a)), color, 0.88+fold*0.04, u,t,cloth)
      }, (s>0)!==lining)
    }
    // Follow the very same vertices around both openings and the hem.
    const border: Point[] = []
    const point = (i:number,j:number) => new V().fromArray(m.pos,3*(first+(across+1)*j+i)).toArray()
    for (let j=0;j<rows;j++) border.push(point(0,j))
    for (let i=0;i<=across;i++) border.push(point(i,rows))
    for (let j=rows-1;j>=0;j--) border.push(point(across,j))
    piping(m,border,1.15,0xc98041,cloth,1)
  }
}

function swordBelt(m: Part) {
  band(m,382,96,70,43,hide,leather)
  for (const y of [381,346]) band(m,y,97,71,6,saddle,leather)
  for (const s of [-1,1]) {
    for (const a of [0.48,0.98,1.72,2.38,2.94]) {
      const x = s*96*Math.sin(a), z = 70*Math.cos(a)
      const yaw = Math.atan2(x/96**2,z/70**2)
      place(m,[x,360,z],1,0,yaw,0,()=>{
        m.oval([0,0,0],[9,24,5],saddle,leather,12,0.29)
        for (const y of [-15,15]) m.oval([0,y,5],[2.7,2.7,1.6],gold,metal,10)
      })
    }
  }
  // The guard and blade form a T on the octagonal clasp.
  m.oval([0,360,70],[36,29,9],bronze,metal,8,0.67)
  m.oval([0,360,76],[33,26,6],gold,metal,8,0.67)
  m.oval([0,360,80],[28,21,5],iron,metal,8,0.67)
  relief(m,[[-20,370],[-4,370],[0,376],[4,370],[20,370],[15,363],[4,364],
    [4,351],[0,343],[-4,351],[-4,364],[-15,363]],84,2,gold,0.7)
}

function pauldron(m: Part) {
  const x = armX+10, bend = (p:Vec) => { p.y += 0.12*(p.x-x) - 0.15*Math.abs(p.z) }
  m.body([[570,18,24,0,x],[560,42,46,0,x],[543,54,58,0,x],[520,57,61,0,x],
    [514,55,59,0,x]],iron,metal,20,0.83,bend)
  m.body([[523,57,61,0,x],[521,59,63,0,x],[515,58,62,0,x],[512,54,58,0,x]],gold,metal,20,0.83,bend)
  for (const s of [-1,1]) {
    m.oval([x+s*28,524+s*3,55],[3.1,3.1,2.4],gold,metal)
  }
  m.oval([x,525,59],[18,24,6],gold,metal,8,1.56)
  m.oval([x,525,63],[13,18,5],navy,metal,8,1.56)
  m.oval([x,525,67],[7,11,4],red,metal,8,1.56)
}

const legLength = 116
const trainingKit: Outfit = {
  belt(m,joints) {
    m.body([[367,84,53],[339,86,55],[310,85,51],[294,81,45]],navy,cloth,32)
    const first = m.count
    surcoat(m)
    drape(m,first,joints)
    swordBelt(m)
  },
  shirt(m,chest,hips) {
    m.body([[550,36,32],[539,79,47],[523,102,58],[486,107,65],[462,100,66],
      [421,92,61],[386,90,60],[359,87,58]], red,cloth,40)
    for (let i=0;i<3;i++) {
      const y = 464-24*i, w = 101-4*i
      m.body([[y,w-2,65],[y-5,w+1,69],[y-26,w,67],[y-31,w-3,64]],iron,metal,24,0.91,
        (p,a)=>{p.y-=14*Math.sin(a)**4})
      m.body([[y-23,w+1,68],[y-26,w+1,68],[y-29,w,67]], i===2?gold:edge,metal,24,0.91,
        (p,a)=>{p.y-=14*Math.sin(a)**4})
      for (const s of [-1,1]) stud(m, s*47, y-21, 61, 2.6)
    }
    fitWaist(m,chest,hips)
  },
  torso(m,joints) {
    m.body([[572,35,33],[561,47,41],[550,53,46],[541,62,51],[529,66,50]],wine,cloth,32)
    band(m,565,45,41,6,red,cloth)
    shoulderPlate(m,joints,1,armX,()=>pauldron(m))
  },
  upper(m,s,elbow,shoulder) {
    sleeve(m,s,elbow,shoulder,36,red)
    if (s>0) {
      // The sliding plates below the cap travel with the upper arm.
      for (let i=1;i>=0;i--) {
        const y = 9-i*30, w = 48-i*5, d = 53-i*5
        const bend = (p:Vec) => { p.y -= p.x*0.16 }
        m.body([[y,w-7,d-6],[y-8,w,d],[y-35,w+1,d],[y-41,w,d-1]],iron,metal,20,0.9,bend)
        m.body([[y-32,w+1,d],[y-34,w+3,d+2],[y-40,w+2,d+1],[y-42,w-1,d-1]],
          i?gold:edge,metal,20,0.9,bend)
        for (const side of [-1,1]) m.oval([side*25,y-25-side*4,d-6],[3,3,2.4],gold,metal)
      }
    } else {
      m.body([[36,9,11],[29,28,30],[11,40,44],[-15,43,45],[-41,39,41],[-66,33,34]],red,cloth,28)
      band(m,-37,41,43,15,wine,cloth)
      band(m,-41,41.5,43.5,4,gold)
    }
    band(m,-59,37,39,17,hide,leather)
    band(m,-68,38,40,4,saddle,leather)
  },
  wrist(m) {
    m.body([[13,28,28],[-14,34,34],[-36,33,34],[-88,22,23],[-98,21,21]],linen,cloth,24)
    for (let i=0;i<4;i++) {
      const y = -3-7*i, r = 32+Math.min(i,2)*2
      m.body([[y,r-2,r-1],[y-2,r,r+1],[y-8,r,r+1],[y-10,r-2,r-1]], i%2?linen:0xc3a582,cloth,24,1,
        (p,a)=>{p.y+=Math.sin(a+i)*2.8})
    }
    m.body([[-25,36,37],[-32,39,40],[-58,34,36],[-86,26,27],[-98,23,24]],hide,leather,24)
    band(m,-26,40,41,7,gold)
    band(m,-80,29,31,12,saddle,leather)
    band(m,-89,28,30,5,gold)
    relief(m,[[-20,-34],[0,-27],[20,-34],[14,-73],[0,-84],[-14,-73]],
      (x,y)=>47+0.21*y-0.012*x*x,3,iron,1.25)
    for(const y of [-42,-54]) piping(m,[[-12,y,48+0.21*y],[0,y-8,49+0.21*y],[12,y,48+0.21*y]],1.8,gold,metal,1)
  },
  glove(m,s) { gauntlet(m,s,1.43,hide,bronze,leather) },
  thigh(m,s,knee,hips) {
    breeches(m,knee,hips,45,navy)
    for (let i=1;i<m.pos.length;i+=3) m.pos[i]*=legLength/145
  },
  shin(m) {
    m.body([[16,31,35],[1,36,38],[-34,38,40],[-78,30,32],[-legLength,28,29]],hide,leather,24)
    band(m,9,39,42,19,saddle,leather)
    band(m,-8,40,43,5,bronze)
    band(m,-79,32,34,14,saddle,leather)
    buckle(m,0,-86,34,10,7)
    m.oval([0,-13,36],[32,31,12],bronze,metal,10,0.85)
    m.oval([0,-13,41],[29,28,12],iron,metal,10,0.85)
    for (const s of [-1,1]) stud(m,s*21,-12,50,3.4)
    m.oval([0,-13,52],[8,15,3],gold,metal,8,1.5)
  },
  shoe(m) {
    boot(m,1.28,hide,bronze)
    band(m,13,32,35,16,hide,leather,3)
    band(m,3,33,36,5,bronze,metal,3)
  },
}

export function createTarekModel() {
  const { equip, ...actor } = createHumanoid('Tarek', trainingKit, portrait, {
    height: 1.43, armX, thighX: 47, idleSpread: 0.31, skinTone: 0xe89a62,
    springs: [['hair_braid_L',15,0.13],['hair_braid_R',16,0.13]],
    neck(m) { m.body([[47,22,20],[29,25,24],[-7,33,32]],skin,epidermis,32) },
    layout(j) {
      j.head.scale.set(1.43,1.25,1.31)
      j.head.position.set(0,32,11)
      for (const s of ['L','R'] as const) {
        j[`shin_${s}`].position.y = -legLength
        j[`foot_${s}`].position.y = -legLength
      }
    },
  })
  return actor
}
