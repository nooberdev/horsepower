import { Color } from 'three'
import {
  createHumanoid, V, tau, bump, ease, face, buckle, stud, pocket, cloth, leather, plain, silk, metal,
  coatedLens, epidermis, skin, dark, steel, type Part, type Outfit, type Point,
} from '../CharacterCore.ts'
import { band, boot, breeches, drape, fitWaist, gauntlet, hairline, piping, plait, relief, sleeve } from '../CharacterDetails.ts'

const brass = 0xe1a245, bronze = 0x986332, copper = 0xcd7441, ash = 0x827772
const coal = 0x241c1c, beard = 0x382922, brown = 0x50372d, burnt = 0x603521, rawhide = 0x995635
const linen = 0xc5ad86, bootHide = 0x46302a, denim = 0x293744

function goggles(m: Part) {
  const y = 80
  for (const s of [-1, 1]) {
    m.sweep([[s * 31, y, 37, 4, 8], [s * 43, y, 18, 3, 8], [s * 45, y, -4, 3, 8],
      [s * 35, y, -40, 3, 8], [s * 21, y, -51, 3, 8], [0, y, -54, 3, 8]], bootHide, leather, [0, 1, 0], 12, 5, 0.52)
    const x = s * 19, start = m.count
    m.oval([x, y, 39], [19, 18.5, 10], dark, leather, 32, 0.88)
    m.oval([x, y, 46], [17.7, 17.4, 9], bronze, metal, 32)
    m.oval([x, y, 52], [17, 16.7, 5], brass, metal, 32)
    m.oval([x, y, 54], [14.6, 14.6, 4], 0x291d16, plain, 32)
    m.oval([x, y, 55], [12.6, 12.6, 4.3], 0x184f59, coatedLens, 40)
    for (let i = 0; i < 10; i++) {
      const a = tau * i / 10
      m.oval([x + 15.3 * Math.sin(a), y + 15.3 * Math.cos(a), 54], [1.15, 1.15, 1.2], brass, metal, 8)
    }
    m.oval([s * 37, y, 43], [4.5, 8, 6], brass, metal, 14, 0.45)
    stud(m, s * 37, y, 49, 1.6)
    for (let i = start * 3; i < m.pos.length; i += 3) {
      m.pos[i+2] -= 0.38 * s * (m.pos[i] - x) + 0.22 * (m.pos[i+1] - y)
    }
  }
  piping(m, [[-5, y, 54], [0, y + 2, 56], [5, y, 54]], 3.4, brass)
  m.oval([0, y, -55], [10, 10, 3], bronze, metal, 12, 0.35)
}

function whiskers(m: Part) {
  // A single undercoat hugs the jaw and tapers into the gathered hair.
  m.body([[14, 19, 9, 29], [8, 30, 17, 28], [0, 36, 23, 28], [-15, 38, 25, 31],
    [-29, 34, 23, 37], [-43, 25, 18, 43], [-57, 12, 12, 49]], coal, silk, 36)
  for (const s of [-1, 1]) {
    // Comb from the sideburn towards the chin, leaving the lip seam clear.
    m.sweep([[s*37,38,11,3], [s*37,15,13,8,11], [s*35,-4,18,10,13],
      [s*29,-23,28,9,11], [s*16,-43,42,1]], coal, silk, [0,0,1], 16, 6)
    m.sweep([[s*36,31,20,2], [s*34,14,26,8,8], [s*34,-4,34,10,9],
      [s*28,-20,42,10,8], [s*19,-38,53,0.3]], beard, silk, [0,0,1], 16, 6)
    m.sweep([[s*32,24,26,1], [s*25,13,35,8,7], [s*23,-3,43,11,8],
      [s*19,-18,49,10,8], [s*10,-34,60,0.3]], 0x392b26, silk, [0,0,1], 16, 6)
    m.sweep([[s*14,17,38,2], [s*14,7,43,8,6], [s*16,-8,49,9,7],
      [s*12,-25,56,8,7], [s*4,-42,63,0.25]], coal, silk, [0,0,1], 16, 6)
    m.sweep([[s*3,12,40,1], [s*5,5,45,7,5], [s*7,-9,52,8,6],
      [s*5,-23,57,7,5], [s*1,-34,61,0.3]], beard, silk, [0,0,1], 16, 6)
    m.sweep([[s*20,7,42,0.4], [s*22,-5,49,3.5,2], [s*19,-17,54,4,2.6],
      [s*12,-27,59,3,2], [s*6,-36,63,0.1]], 0x45362f, silk, [0,0,1], 10, 5)
    for (const d of [0, 3]) {
      m.sweep([[s*(38-d),30,21+d,0.2], [s*(38-d),13,31+d,1.9],
        [s*(38-d),-3,41+d,1.65], [s*(31-d),-16,47+d,1.25],
        [s*(22-d),-27,52+d,0.13]], d ? 0x675950 : ash, silk, [0,0,1], 9, 5)
    }
    m.sweep([[s*13,5,48,0.1], [s*15,-8,55,1.3], [s*12,-21,61,1.1],
      [s*6,-31,63,0.1]], 0x75665c, silk, [0,0,1], 9, 5)
    m.sweep([[s * 0.1, 23, 44, 1.6, 2], [s * 6, 23, 45, 3.4, 4], [s * 15, 20, 44, 5, 5],
      [s * 23, 14, 43, 6.5, 6], [s * 30, 10, 39, 5, 5], [s * 38, 15, 34, 0.25]],
      beard, silk, [0, 0, 1], 14, 5)
    m.sweep([[s * 7, 24, 48, 0.2], [s * 16, 21, 49, 1.3], [s * 26, 14, 48, 1.6],
      [s * 35, 13, 41, 0.25]], ash, silk, [0, 0, 1], 8, 4)
  }
  m.sweep([[0,13,40,1], [-0.4,7,45,4.7,3.5], [1,-7,53,5,4.2], [0,-19,59,3,2.8],
    [-3,-28,63,0.1]], 0x30231e, silk, [0,0,1], 12, 5)
  for (const i of [-1, 0, 1]) {
    // Bury each braid's first crossing in the loose beard, below the chin.
    const x = 22 * i, y = i ? -62 : -90, z = i ? 59 : 71
    const path: Point[] = i
      ? [[i*28,-8,34], [i*26,-25,50], [i*21,-46,56], [x*0.86,y,z]]
      : [[0,-18,46], [0,-39,63], [0,-66,69], [0,y,z]]
    plait(m, path, i ? 9.3 : 13.4, 2, [coal, i ? 0x564943 : brown, beard])
    m.sweep([[x * 0.86, y, z, 5], [x * 0.85, y - 9, z, i ? 7 : 10], [x * 0.79, y - 23, z + 4, 0.4]],
      beard, silk, [0, 0, 1], 12, 4)
    m.oval([x * 0.86, y, z], [i ? 7.5 : 10, 6, i ? 7 : 10], brass, metal, 16, 0.55)
    m.oval([x * 0.86, y, z], [i ? 8 : 10.5, 2, i ? 7.5 : 10.5], bronze, metal, 16)
  }
}

function portrait(m: Part) {
  face(m, {
    cut: 'mature', ears: 'round', brow: 0x382721, browWidth: 2.27,
    iris: { base: 0xca742e, shadow: 0x552710, light: 0xffd873, rim: 0x2b1917 },
  })
  // Smears follow the cheek planes and the bridge rather than floating decals.
  const c = new Color(), soot = new Color(0x2e2725)
  for (let i = 0; i < m.count; i++) {
    if (m.surface[i] !== epidermis) continue
    const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2]
    const stain = bump(x + 23, 12) * bump(y - 34 + (x + 23) * 0.24, 4.6)
      + 0.84 * bump(x - 26, 7) * bump(y - 35, 7) + 0.36 * bump(x - 2, 9) * bump(y - 30, 3)
    c.fromArray(m.rgb, 3 * i).multiplyScalar(0.79).lerp(soot, Math.min(0.91, stain * (0.81 + 0.32 * Math.cos(2 * x))) * ease(z, 0, 16)).toArray(m.rgb, 3 * i)
  }
  hairline(m, coal, 81)
  const spring=m.bone('hair_physics',[0,85,-9])
  for (let i = -3; i <= 3; i++) {
    const x = i * 11, wave=Math.sin(2*i+1), first=m.count
    m.sweep([[x,81,40-i*i*2,4], [x*.85-4,104-i*i*2,25,11,9],
      [x*.81+2,111-i*i*1.9,-6,12,8], [x+6,93-i*i*2,-36,10,8],
      [x*1.06,40,-45+i*i*1.8,10,8], [x-5,9+wave*6,-32,0.2]],
      Math.abs(i)===3?ash:i%2?beard:coal,silk,[0,0,1],16,6)
    m.sweep([[x*.87-4,99-i*i*2,30,1],[x*.75,115-i*i*2,12,5,4],
      [x*.81+9,117-i*i*2+wave*2,-10,7,5],[x+13,108-i*i*2,-28,4,3],
      [x+16,99-i*i*2,-39,0.08]],Math.abs(i)===3?0x988478:brown,silk,[0,1,0],12,5)
    m.sweep([[x,78,-40+i*i,1],[x*1.08,61,-48+i*i*2,8,5],
      [x-4,37,-48+i*i*2,9,6],[x+4,21,-43+i*i*1.6,6,5],
      [x+9,11+wave*8,-43+i*i*1.9,.1]],i%2?brown:beard,silk,[0,0,-1],14,5)
    for(let j=first;j<m.count;j++)m.weight(j,spring,1-ease(m.pos[3*j+1],15,74))
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      m.sweep([[s * 35, 73, 25, 2], [s * 43, 61 - i * 4, 9, 4], [s * 42, 44 - 3*i, -16, 5],
        [s * 33, 27, -33, 0.2]], [0x645953,0xa69888,0x786d66][i], silk, [1, 0, 0], 10, 4)
      m.sweep([[s*37,67,22,1],[s*(40-i),53,15+i*3,3.6],[s*(41-i),36,14+i*4,3.7],
        [s*(39-i),20,21+i*3,2.5],[s*36,10,27+i*3,0.24]], [ash,0x5e534d,0xab9b89][i],silk,[1,0,0],10,4)
    }
  }
  whiskers(m)
  goggles(m)
}

function wrench(m: Part, x: number, z: number, tilt: number) {
  const start = m.count
  relief(m, [[-5, -58], [-5, 18], [-13, 26], [-13, 39], [-7, 46], [-7, 32], [2, 28], [8, 32],
    [8, 45], [14, 39], [14, 26], [5, 17], [5, -58]], z, 4, steel, 0.9)
  m.oval([0, -23, z + 4.3], [2.2, 25, 1], 0x555661, metal, 12, 0.48)
  m.oval([0, -59, z + 2], [10, 10, 4], steel, metal, 12)
  m.oval([0, -59, z + 5], [5.7, 5.7, 2], coal, plain, 6)
  m.oval([-1, 22, z + 5], [6, 4, 2.5], dark, metal, 12, 0.5)
  for (let i = -2; i <= 2; i++) m.oval([i * 2, 22, z + 7], [0.8, 3.2, 1], steel, metal)
  for (let i = start * 3; i < m.pos.length; i += 3) {
    const dx = m.pos[i], dy = m.pos[i+1]
    m.pos[i] = x + dx * Math.cos(tilt) + dy * Math.sin(tilt)
    m.pos[i+1] = 349 + dy * Math.cos(tilt) - dx * Math.sin(tilt)
    m.pos[i+2] += -dx * 0.5 * Math.sign(x) + 0.063 * Math.abs(dy)
  }
  m.oval([x, 349, z + 6], [12, 9, 8], rawhide, leather, 14, 0.42)
  stud(m, x, 349, z + 14)
}

function plug(m: Part, x: number, z: number) {
  m.body([[376, 2, 2, z, x], [370, 2, 2, z, x], [369, 4, 4, z, x], [348, 4, 4, z, x]], 0xfff1d3, plain)
  for (const y of [365, 361, 357]) m.oval([x,y,z], [4.9, 1.7, 4.9], 0xd8c9ad, plain)
  m.body([[353, 7, 7, z, x], [344, 7, 7, z, x]], steel, metal, 6)
  m.body([[344, 4, 4, z, x], [325, 4, 4, z, x]], bronze, metal)
  for (let i = 0; i < 5; i++) m.oval([x, 339 - 3*i, z], [5, 1.2, 5], steel, metal)
}

function gear(m: Part, x: number, y: number, z: number) {
  const teeth: [number, number][] = []
  for (let i = 0; i < 40; i++) {
    const a = tau * i / 40, r = i % 4 < 2 ? 16 : 12.5
    teeth.push([x + Math.cos(a) * r, y + Math.sin(a) * r])
  }
  relief(m, teeth, z, 3, copper, 0.3)
  m.oval([x,y,z+3], [7,7,2], dark, plain)
  stud(m, x, y, z+5, 3.5)
}

const workwear: Outfit = {
  belt(m, joints) {
    m.body([[370, 76, 55],[342, 84, 59],[315, 85, 58],[296, 77, 53]], denim, cloth, 32)
    const burntEdge = new Color(0x241b1a), c = new Color()
    for (const back of [false, true]) {
      m.grid(40, 36, (u, t) => {
        const a = (u - 0.5) * 2.75, x = Math.sin(a) * (85 + t * 13)
        const y = 369 - t * (165 - 13 * a*a) + Math.sin(a * 12) * t
        const z = (63 + 10 * t + 2 * Math.cos(a * 9)) * Math.cos(a) - (back ? 3 : 0)
        c.setHex(burnt).lerp(burntEdge, 0.8 * ease(t + 0.053 * Math.sin(a * 14), 0.69, 1) + 0.45 * bump(x + 22, 28) * bump(y - 268, 22))
        m.vertex(new V(x, y, z), c, back ? 0.54 : 1, u, t, leather)
      }, !back)
    }
    piping(m, Array.from({ length: 35 }, (_, i) => {
      const a = (i/34 - 0.5) * 2.7
      return [Math.sin(a)*97, 211 + 13*a*a, (74 + 2 * Math.cos(9*a)) * Math.cos(a)]
    }), 1.8, rawhide, leather)
    pocket(m, 0, 288, 70, 32, 22, 5, burnt)
    drape(m, 0, joints)
    band(m, 369, 89, 69, 36, bootHide, leather)
    for (const y of [370, 337]) band(m, y, 90, 70, 4, rawhide, leather)
    buckle(m, 0, 351, 71, 18, 14)
    wrench(m, -47, 65, -0.08)
    wrench(m, -78, 51, -0.16)
    for (let i = 0; i < 3; i++) plug(m, 28 + i*15, 73 - 6 * i)
    m.oval([43, 346, 73], [23, 6, 3.2], rawhide, leather, 18, 0.35)
    pocket(m, 82, 331, 34, 23, 29, 12, 0x4c2d1e, 0.74)
    gear(m, 85, 344, 55)
    for (const s of [-1,1]) {
      pocket(m, s*56, 338, -53, 20, 25, 12, burnt, s * 2.6)
      for (let i = 0; i < 3; i++) m.oval([s * (24 + i * 9), 352, -68 + i * 2], [3, 19, 3], i === 1 ? steel : brass, metal, 8)
    }
    gear(m, -29, 329, 74)
  },
  shirt(m, chest, hips) {
    m.body([[549, 27, 26],[537, 74, 44],[514, 97, 55],[477, 94, 59],[444, 87, 57],
      [393, 81, 56],[374, 85, 56],[354, 81,54]], linen, cloth, 40)
    const c = new Color(burnt)
    m.grid(36, 28, (u, v) => {
      const a = (u - 0.5) * (2.9 - 1.65 * ease(v, 0.53, 1)), y = 352 + 145 * v
      m.vertex(new V(Math.sin(a) * (86 + 14 * v), y, (61 + 5 * v) * Math.cos(a)), c, 0.82 + v * 0.24, u, v, leather)
    })
    piping(m, [[-58,495,54],[0,495,67],[58,495,54]], 3, rawhide, leather)
    // A stamped anvil with a spark above the horn.
    relief(m, [[-26,428],[24,428],[18,421],[6,418],[6,411],[16,404],[-16,404],
      [-8,412],[-10,419],[-20,421]], (x) => 64 - x*x*0.003, 1.2, bronze, 0.5)
    for (const s of [-1,1]) {
      piping(m, [[s*29,431,63],[s*34,420,62],[s*19,398,64],[0,391,65]], 1.3, bronze)
      m.oval([s*20,438,65], [2.1,5,1.3], brass,metal,8,1.5)
    }
    for (const s of [-1,1]) {
      m.sweep([[s * 48, 480, 59, 9, 3], [s * 50, 520, 44, 9, 4], [s * 49, 544, 19, 10, 4],
        [s * 45, 547, -21, 10, 4], [s * 42, 512, -55, 9, 4], [-s * 20, 433, -61, 9, 3],
        [-s * 70, 366, -36, 9, 4]], bootHide, leather, [0, 0.4, 1], 12, 5, 0.43)
      buckle(m, s * 50, 487, 61, 9, 10)
      stud(m, s * 48, 465, 58, 3.1)
      piping(m, [[s*57, 449, 56], [s*72, 421, 42], [s*78, 375, 31]], 1.35, rawhide, leather)
    }
    m.oval([0, 456, -64], [14, 16, 4], bronze, metal, 10)
    fitWaist(m, chest, hips)
  },
  torso(m) {
    m.body([[553, 26, 28], [547, 38, 38], [532, 51, 45], [526, 47, 43]], 0x75322a, cloth, 28)
    for (const s of [-1,1]) m.sweep([[0,550,23,7], [s*25,549,28,12],[s*41,536,35,13],[s*33,513,52,1]], linen, cloth)
  },
  upper(m, s, elbow, shoulder) {
    sleeve(m, s, elbow, shoulder, 33, skin, epidermis)
    m.body([[34,6,8],[29,23,26],[17,35,38],[-10,40,42],[-33,39,40],[-52,34,37]], linen, cloth, 32, 1,
      (p,a) => {p.y += 2.3 * Math.sin(3*a); p.z += 1.5 * Math.cos(6*a)})
    for (let i = 0; i < 3; i++) {
      const y = -36 - i * 7
      m.body([[y,37,39],[y-2,39,41],[y-8,38,40],[y-11,35,37]], i === 1 ? 0xab906c : linen, cloth, 32, 1,
        (p,a) => { p.y += 2 * Math.sin(a + i) })
    }
  },
  wrist(m) {
    m.body([[10,24,25],[0,26,27],[-14,32,34],[-32,31,32],[-71,21,23],[-94,18,18]], skin, epidermis, 28)
    m.body([[-34,35,37],[-42,36,37],[-65,28,31],[-88,22,24],[-99,21,22]], burnt, leather, 28)
    band(m,-32,37,38,10,bootHide,leather)
    band(m,-40,37,38,4,brass)
    band(m,-78,26,28,11,bootHide,leather)
    buckle(m, 0,-84,29,8,6)
    for (const s of [-1,1]) stud(m, s*12,-52,32,2.6)
  },
  glove(m,s) { gauntlet(m,s,1.36,rawhide,bronze,leather) },
  thigh(m,s,knee,hips) { breeches(m,knee,hips,42,denim) },
  shin(m) {
    m.body([[14,31,34],[-27,36,38],[-51,31,32],[-105,25,28],[-151,25,26]],bootHide,leather,28)
    band(m,8,36,39,21,burnt,leather)
    for (const [y, r] of [[-31,37],[-102,28],[-125,29]]) {
      band(m,y,r,r+2,12,rawhide,leather)
      buckle(m,0,y-6,r+3,9,6)
    }
  },
  shoe(m) { boot(m,1.16,bootHide,bronze) },
}

export function createBorinModel() {
  const { equip, ...actor } = createHumanoid('Borin', workwear, portrait, {
    height: 1.64, armX: 95, thighX: 43, idleSpread: 0.266,
  })
  return actor
}
