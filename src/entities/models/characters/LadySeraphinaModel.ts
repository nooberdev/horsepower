import { Color } from 'three'
import {
  V, createHumanoid, face, hand, tau, mix, ease, bump, cloth, leather, metal, silk, gem,
  type Part, type Outfit, type Point, type HumanoidJoints,
} from '../CharacterCore.ts'
import { band, boot, breeches, drape, fitWaist, hairline, piping, plait, relief, sleeve } from '../CharacterDetails.ts'

const ivory = 0xfff1d5, blue = 0x153b74, azure = 0x23599a, midnight = 0x102442
const gold = 0xf2bb5e, silver = 0xe4efff, emerald = 0x12c58c, saddle = 0x74402a
const flax = 0xffdc81, honey = 0xe9a644, straw = 0xffecaa

function jewel(m: Part, x: number, y: number, z: number, size: number, rim = gold) {
  m.oval([x, y, z], [size * 0.82, size * 1.16, 2.7], rim, metal, 8, 1.38)
  m.oval([x, y, z + 2], [size * 0.59, size * 0.9, 2.6], emerald, gem, 8, 1.4)
}

function circlet(m: Part) {
  for (const s of [-1, 1]) {
    const p = (x: number, y: number): Point => [s * x, y, 50.6 - x * x * 0.0078 - (y - 67) * 0.22]
    piping(m, [p(0, 66), p(12, 73), p(26, 75), p(39, 68), p(46, 65)], 1.58, silver)
    piping(m, [p(0, 70), p(12, 81), p(24, 83), p(33, 73), p(28, 66), p(21, 68), p(23, 73)], 0.95, silver)
    piping(m, [p(3, 66), p(11, 66), p(16, 71), p(12, 75), p(9, 71)], 0.82, silver)
    piping(m, [p(0, 89), p(6, 81), p(5, 74), p(0, 71)], 1.15, silver)
    jewel(m, s * 34, 71, 41, 3.8, silver)
    for (let i = 0; i < 4; i++) m.oval(p(7 + i * 4, 66 + i * 1.5), [1.18, 1.25, 1.3], ivory, gem)
    piping(m, [[s * 46, 32, 9], [s * 47, 28, 12], [s * 47, 22, 12]], 0.85, gold)
    jewel(m, s * 47, 20, 12, 4.1)
  }
  jewel(m, 0, 68.5, 50, 6.1, silver)
}

function portrait(m: Part) {
  face(m, {
    cut: 'soft',
    iris: { base: 0x0dc788, shadow: 0x034438, light: 0x9ff981, rim: 0x102c2b },
    brow: 0x895125, browWidth: 0.84,
  })
  hairline(m, honey, 73)
  const root = m.bone('hair_physics', [0, 84, -5])
  // Part the hair along the crown. Alternate overlapping, swept-back
  // sections so the part closes before it reaches the braid at the nape.
  for (const s of [-1,1]) {
    for(let i=0;i<7;i++) {
      const z=28-i*8, lift=0.019*z*z
      m.sweep([[-s*3,104-lift,z,2,2],[s*5,111-lift,z,7,5],
        [s*21,106-lift,z-3,10,7],[s*35,91-lift,z-9,10,6],
        [s*43,73-lift,z-15,7,5],[s*41,47-lift,z-16,0.12]],
        [flax,straw,0xf8c55e][i%3],silk,[0,1,0],16,6)
    }
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 10, a = i * 0.2
    const name = Math.abs(i) < 2 ? 'hair_back' : i > 0 ? 'hair_back_L' : 'hair_back_R'
    const bone = m.bone(name, [i < -1 ? -30 : i > 1 ? 30 : 0, 53, -29], root)
    const start = m.count, end = -191 + 44 * a * a + 12 * Math.sin(4 * i)
    m.sweep([[x * 0.21, 105, -8, 7], [x * 0.7, 94, -31 + 12 * a * a, 14, 9],
      [x, 57, -49 + 27 * a * a, 15, 10], [x * 1.14, 7, -47 + 24 * a * a, 15, 12],
      [x * 1.36, -50, -55 + 14 * a * a, 16, 11], [x * 1.27 + 6, -100, -61, 15, 10],
      [x * 1.6 - 4, end + 24, -65 + i, 11, 7], [x * 1.48 + 4, end, -62, 0.25]],
      [0xedb651, flax, 0xf4bd5c, 0xffd173][(i + 5) % 4], silk, [0, 0, -1], 14, 5)
    for (let j = start; j < m.count; j++) m.weight(j, bone, 1 - ease(m.pos[3 * j + 1], -10, 70))
  }
  for (const s of [-1, 1]) {
    const loose=m.count
    const back=m.bone(s>0?'hair_back_L':'hair_back_R',[s*29,56,-39],root)
    for (let i=0;i<4;i++) {
      const x=10+i*11, z=-57+x*x*.004, tip=-142+8*i+13*Math.sin(i*4+s)
      m.sweep([[s*x*.32,106,-18,2],[s*x*.8,86,z+9,7,4],[s*x,52,z-1,10,5],
        [s*(x-3),12,z-2,10,5],[s*(x+5),-48,z-9,9,5],
        [s*(x+1),-91,z-8,6,4],[s*(x-7),tip,z-14,.1]],i%2?flax:0xf9c567,silk,[0,0,-1],14,6)
    }
    for(let i=loose;i<m.count;i++) m.weight(i,back,1-ease(m.pos[3*i+1],-95,60))
    for (let i = 0; i < 3; i++) {
      m.sweep([[s * 1, 106 - i * 3, 12 + i * 6, 5, 4], [s * 15, 104 - i * 6, 25 + 6 * i, 12, 6],
        [s * 34, 87 - i * 6, 26 + i * 5, 11, 6], [s * 42, 63 - i * 6, 13 + i * 6, 8, 5],
        [s * 41, 45 - i * 8, 12 + 7 * i, 0.5]], [honey, flax, straw][i], silk, [0, 0, 1], 16, 6)
    }
    m.sweep([[s*6,103,19,1],[s*17,98,35,6,4],[s*31,85,38,6,3],
      [s*39,72,30,4,3],[s*36,57,30,.1]],straw,silk,[0,0,1],12,5)
    plait(m, [[s * 3, 109, 10], [s * 24, 100, 23], [s * 43, 80, 15],
      [s * 47, 65, 0], [s * 45, 56, -32], [s * 27, 48, -56], [0, 42, -62]], 6.4, 4, [honey, straw, flax])
    piping(m, [[0, 40, -63], [s * 16, 37, -62], [s * 31, 39, -56], [s * 43, 49, -37]], 1, silver)
    const start = m.count
    const anchor = m.bone(s > 0 ? 'hair_side_L' : 'hair_side_R', [s * 39, 53, 20], root)
    plait(m, [[s * 39, 64, 23], [s * 39, 35, 23], [s * 41, 4, 32], [s * 45, -24, 47],
      [s * 43, -65, 55], [s * 37, -100, 56]], 8.8, 5, [honey, straw, 0xf6bf56])
    m.sweep([[s * 37, -96, 56, 4], [s * 37, -105, 56, 6, 4], [s * 42, -118, 54, 4], [s * 41, -126, 53, 0.2]], flax, silk, [0, 0, 1], 12, 4)
    m.oval([s * 37.5, -98, 56], [6, 4.7, 5.9], silver, metal, 12, 0.6)
    m.sweep([[s * 33, 66, 34, 3], [s * 34, 48, 29, 4, 3], [s * 32, 25, 26, 3, 2],
      [s * 36, 6, 34, 2], [s * 34, -9, 36, 0.12]], straw, silk, [0, 0, 1], 12, 5)
    for(let i=start;i<m.count;i++)m.weight(i,anchor,1-ease(m.pos[3*i+1],-18,60))
  }
  m.oval([0, 41, -63], [7, 10, 4], silver, metal, 8, 1.5)
  m.oval([0, 41, -66], [5, 7, 3], emerald, gem, 8, 1.5)
  piping(m, [[0, 33, -64], [1, 23, -64], [0, 15, -63]], 0.85, silver)
  m.oval([0, 14, -63], [3, 5, 3], silver, metal)
  circlet(m)
}

function skirt(m: Part, joints: HumanoidJoints) {
  const first = m.count
  // One continuous skirt with an ivory gore. Shared boundary samples keep
  // the embroidered edges on the folds when the knees separate.
  const edge = (t: number) => 0.22 + 0.47 * ease(t, 0, 0.95)
  function point(a: number, t: number, out = 0): Point {
    const f = ease(t, 0, 0.21)
    const pleat = (3.6 * Math.cos(12 * a + t) + 1.4 * Math.cos(21 * a)) * f * (1 + t)
    const w = 55 + 19 * f + 68 * t ** 1.65 + pleat + out
    const d = 42 + 13 * f + 56 * t ** 1.65 + pleat + out
    return [Math.sin(a) * w, 373 - t * (330 - 12 * Math.cos(a) - 3 * Math.cos(8 * a)), Math.cos(a) * d - 19 * t * t]
  }
  for (const inset of [true, false]) {
    const color = new Color(inset ? ivory : blue)
    m.grid(inset ? 26 : 96, 40, (u, t) => {
      const e = edge(t), a = inset ? mix(-e, e, u) : mix(e, tau - e, u)
      const shade = 0.88 + 0.13 * Math.cos(12 * a + t) + 0.06 * Math.sin(t * 8)
      m.vertex(new V(...point(a, t)), color, shade, u, t, cloth)
    }, true)
  }
  for (const s of [-1, 1]) {
    for (const [extra, r] of [[0, 2.6], [0.068, 0.96]]) {
      piping(m, Array.from({length: 41}, (_, i) => point(s * (edge(i / 40) + extra), i / 40, 1.6)), r, gold, metal, 1)
    }
    for (let i = 0; i < 6; i++) {
      const t = 0.32 + i * 0.106
      const p = (a: number, v: number) => point(s * (edge(v) + a), v, 2)
      piping(m, [p(0.06, t), p(0.18, t + 0.024), p(0.22, t + 0.067), p(0.14, t + 0.056), p(0.06, t)], 1, gold)
    }
  }
  for (const t of [0.944, 0.982]) {
    piping(m, Array.from({ length: 128 }, (_, i) => point(tau * i / 128, t, 1.4)), t > 0.95 ? 2.8 : 1, gold, metal, 1, true)
  }
  for (const s of [-1, 1]) {
    const p = (a: number, t: number) => point(s * a, t, 2.2)
    piping(m, [p(0, 0.64), p(0.09, 0.755), p(0, 0.866), p(0.2, 0.83), p(0.31, 0.75), p(0.28, 0.86), p(0, 0.93)], 1.9, gold)
  }
  drape(m, first, joints)
}

function journal(m: Part) {
  const start = m.count
  for (const x of [-15, 15]) {
    m.sweep([[x * 0.8, 388, -15, 4, 2], [x, 354, 0, 4, 2], [x, 335, 4, 4, 2]], saddle, leather)
    m.oval([x, 350, 2], [6, 7, 3], gold, metal, 16, 0.5)
  }
  m.oval([0, 309, 7], [24, 34, 7], ivory, cloth, 20, 0.24)
  for (const z of [-1, 15]) m.oval([0, 309, z], [26, 36, 2], saddle, leather, 20, 0.28)
  m.oval([24, 309, 7], [4, 36, 10], 0x4c291f, leather, 16, 0.48)
  for (const y of [281, 337]) piping(m, [[-21, y, 17], [20, y, 17]], 0.95, gold)
  m.oval([0, 309, 18], [5.4, 36, 1.6], 0x482517, leather, 16, 0.3)
  jewel(m, 0, 313, 21, 6.6)
  for (let i = 3 * start; i < m.pos.length; i += 3) {
    const x = m.pos[i], y = m.pos[i+1] - 309, z = m.pos[i+2]
    m.pos[i] = 60 + 0.71 * x + 0.7 * z - y * 0.14
    m.pos[i+2] = 43 - 0.7 * x + 0.71 * z - y * 0.12
  }
}

const gown: Outfit = {
  belt(m, joints) {
    skirt(m, joints)
    band(m, 394, 55, 44, 29, saddle, leather)
    for (const y of [395, 369]) band(m, y, 56, 45, 3, gold)
    m.oval([0, 380, 45], [16, 16, 4], gold, metal, 8, 1.48)
    jewel(m, 0, 380, 49, 9)
    journal(m)
  },
  shirt(m, chest, hips) {
    m.body([[548, 21, 22], [542, 40, 30], [532, 64, 36], [515, 68, 41], [491, 65, 46, 3],
      [470, 62, 47, 4], [451, 57, 42, 2], [431, 51, 38], [406, 49, 36], [386, 51, 38], [371, 52, 38]], blue, cloth, 44)
    const bib = new Color(ivory)
    m.grid(32, 20, (u, v) => {
      const y = 391 + 131 * v, a = (u - 0.5) * (0.54 + v * 0.63)
      const z = 38 + 15 * bump(y - 478, 37) + 2 * bump(y - 512, 19) - 8*ease(y,498,518)
      m.vertex(new V(Math.sin(a) * (49 + 16 * v), y, z * Math.cos(a) + 1.4), bib, 1, u, v, cloth)
    })
    for (const s of [-1, 1]) {
      piping(m, [[s * 13, 394, 39],[s * 19, 438, 42],[s * 26, 473, 50],[s * 31, 503, 44],[s * 36, 536, 34]], 2.1, gold)
      piping(m, [[s * 44, 399, 20],[s * 42, 437, 25],[s * 49, 481, 36],[s * 60, 510, 24]], 1.3, gold)
      for (const y of [410, 428, 446, 464]) {
        const z = 41 + 15 * bump(y - 478, 37)
        piping(m, [[0, y - 8, z], [s * 9, y, z], [s * 13, y + 6, z + 0.3]], 1.15, gold)
      }
    }
    fitWaist(m, chest, hips)
  },
  torso(m) {
    m.body([[561, 21, 22], [548, 29, 33], [537, 62, 45], [526, 71, 47], [519, 70, 49]], azure, cloth, 48, 1,
      (p, a, i) => { p.y -= i * 3.6 * Math.max(0, Math.sin(a)) ** 5 })
    band(m, 561, 22.5, 23, 3.8, gold)
    for (const s of [-1, 1]) {
      piping(m, [[0, 504, 51], [s * 29, 510, 46], [s * 53, 518, 34], [s * 68, 520, 16]], 2.5, gold)
      piping(m, [[s * 5, 508, 50], [s * 22, 518, 46], [s * 26, 528, 42], [s * 14, 526, 45], [s * 11, 518, 48]], 1.25, gold)
    }
    jewel(m, 0, 507, 51, 12)
  },
  upper(m, s, elbow, shoulder) {
    sleeve(m, s, elbow, shoulder, 20, ivory)
    m.body([[26, 7, 8], [20, 21, 22], [7, 29, 30], [-12, 32, 33], [-29, 28, 30], [-42, 20, 21]],
      azure, cloth, 48, 1, (p, a) => { p.x *= 1 + 0.06 * Math.cos(8 * a); p.z *= 1 + 0.06 * Math.cos(8 * a) })
    for (let i = 0; i < 8; i++) {
      const x = Math.sin(i * tau / 8), z = Math.cos(i * tau / 8)
      piping(m, [[x * 14, 24, z * 15], [x * 23, 20, z * 25], [x * 32, 7, z * 33], [x * 35, -13, z * 36],
        [x * 31, -29, z * 33], [x * 22, -41, z * 24]], 1.2, gold)
    }
    band(m, -36, 24.8, 26.5, 7, gold)
  },
  wrist(m) {
    m.body([[4, 16, 17], [-17, 19, 21], [-38, 18, 19], [-78, 13, 14], [-95, 13, 13]], ivory, cloth, 28)
    m.body([[-43, 19, 20], [-67, 16, 17], [-89, 15, 16]], blue, cloth, 24)
    band(m, -42, 20, 21, 4, gold)
    band(m, -86, 16, 17, 4, gold)
    relief(m, [[0,-49],[5,-66],[0,-83],[-5,-66]], (_, y) => 16 + (y + 85) * 0.1, 1.3, gold)
  },
  glove(m, s) { hand(m, s, 'bare') },
  thigh(m, s, knee, hips) { breeches(m, knee, hips, 28, midnight) },
  shin(m) {
    m.body([[8, 22, 23], [-44, 23, 25], [-117, 15, 17], [-150, 17, 19]], saddle, leather, 24)
    band(m, -98, 19, 21, 6, gold)
  },
  shoe(m) { boot(m, 0.84, saddle, gold) },
}

export function createLadySeraphinaModel() {
  const { equip, ...actor } = createHumanoid('Lady Seraphina', gown, portrait, { height: 1.68, armX: 65, thighX: 32 })
  return actor
}
