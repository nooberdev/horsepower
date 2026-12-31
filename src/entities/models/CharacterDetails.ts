import * as THREE from 'three'
import {
  V, tau, mix, ease, cloth, leather, silk, metal, dark, hand, stud, rib,
  type Part, type Point, type Knot, type HumanoidJoints, type Outfit,
} from './CharacterCore.ts'

// A raised, bevelled cutout. Evaluate depth at each corner so inlays and
// the rims of plates follow the same curved surface as their backing.
export function relief(
  m: Part, outline: [number, number][], z: number | ((x: number, y: number) => number),
  depth: number, color: number, bevel = 0.6, tile = metal,
) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1,
  })
  const pos = g.attributes.position, c = new THREE.Color(color), p = new V()
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i)
    const shade = p.z < 0 ? 0.54 : p.z > depth ? 1.18 : 0.89
    p.z += typeof z === 'number' ? z : z(p.x, p.y)
    m.idx.push(m.count)
    m.vertex(p, c, shade, 0.5 + p.x / 410, p.y / 680, tile)
  }
  g.dispose()
}

export function piping(m: Part, path: Point[], r: number, color: number, tile = metal, steps = 3, loop = false) {
  m.sweep(path.map(p => [...p, r]), color, tile, [0, 0, 1], 8, steps, 1, loop)
}

export function band(m: Part, y: number, w: number, d: number, h: number, color: number, tile = metal, z = 0) {
  m.body([[y, w - 0.9, d - 0.9, z], [y - 0.8, w, d, z], [y - h + 0.8, w, d, z],
    [y - h, w - 0.8, d - 0.8, z]], color, tile, 32)
}

export function hairline(m: Part, color: number, forehead: number) {
  const rows = 22
  m.body(Array.from({length: rows + 1}, (_, i) => [110 - i, 1, 1]), color, silk, 56, 1, (p, a, i) => {
    const front = ease(Math.sin(a), -0.55, 0.7)
    const angle = (0.013 + i / rows) * mix(2.65, Math.acos((forehead - 57) / 54), front)
    const r = Math.sin(angle) * (1 + 0.012 * Math.cos(14 * a))
    p.set(45 * Math.cos(a) * r, 57 + 54 * Math.cos(angle), -3 + 50 * Math.sin(a) * r)
  })
}

// The three strands cross in alternating depth order, not on a flat ribbon.
export function plait(m: Part, path: Point[], radius: number, turns: number, colors: number[]) {
  const spine = new THREE.CatmullRomCurve3(path.map(p => new V(...p)))
  const steps = turns * 14
  for (let i = 0; i < 3; i++) {
    const knots: Knot[] = []
    for (let j = 0; j <= steps; j++) {
      const t = j / steps, a = tau * (turns * t + i / 3), p = spine.getPointAt(t)
      const tangent = spine.getTangentAt(t)
      const across = new V(0, 0, 1).cross(tangent).normalize()
      const width = radius * (1 - 0.33 * t) * (1 - 0.46 * ease(t, 0.9, 1))
      p.addScaledVector(across, width * 0.69 * Math.sin(a))
      p.addScaledVector(tangent.cross(across), width * 0.37 * Math.sin(2 * a))
      knots.push([p.x, p.y, p.z, width * 0.48, width * 0.5])
    }
    m.sweep(knots, colors[i], silk, [0, 0, 1], 9, 1)
  }
}

export function fitWaist(m: Part, chest: THREE.Bone, hips: THREE.Bone) {
  const top = m.bone('chest', [0, 446, 0], 0, chest)
  const base = m.bone('hips', [0, 330, 0], 0, hips)
  for (let i = 0; i < m.count; i++) {
    const y = m.pos[3 * i + 1]
    if (y > 393) m.weight(i, top, ease(y, 393, 439))
    else m.weight(i, base, 1 - ease(y, 356, 393))
  }
}

// Garments are cut in pelvis space. Interpolate between the two animated
// legs at the centre fold, then transfer the hem onto the shins.
export function drape(m: Part, first: number, joints: HumanoidJoints) {
  m.fabric(first, 356, 12, 'skirt')
  const ids = [joints.thigh_R, joints.thigh_L, joints.shin_R, joints.shin_L].map(
    b => m.bone(b.name, [0, 0, 0], 0, b),
  )
  for (let i = first; i < m.count; i++) {
    const x = m.pos[3 * i], y = m.pos[3 * i + 1]
    const side = ease(x, -52, 52), leg = 1 - ease(y, 200, 335), shin = 1 - ease(y, 100, 185)
    const k = 4 * i
    m.bindings[k] = ids[0]
    m.bindings[k + 1] = ids[1]
    m.weights[k] = (1 - side) * leg * (1 - shin)
    m.weights[k + 1] = side * leg * (1 - shin)
    if (shin > 0) {
      m.bindings[k + 2] = ids[2]
      m.bindings[k + 3] = ids[3]
      m.weights[k + 2] = (1 - side) * shin
      m.weights[k + 3] = side * shin
    } else m.weights[k + 2] = 1 - leg
  }
}

export function sleeve(m: Part, s: number, elbow: THREE.Bone, shoulder: THREE.Bone, r: number, color: number, tile = cloth) {
  const start = m.count
  m.body([[r, 2, 2], [r * 0.78, r * 0.68, r * 0.7], [r * 0.4, r * 0.95, r],
    [0, r, r + 1], [-32, r * 0.96, r], [-55, r * 0.92, r * 0.94], [-77, r * 0.8, r * 0.83],
    [-92, r * 0.78, r * 0.81], [-104, r * 0.74, r * 0.79], [-117, r * 0.66, r * 0.7]],
    color, tile, 24)
  const end = m.bone('elbow', [0, -94, 0], 0, elbow), top = m.bone('clavicle', [0, 0, 0], 0, shoulder)
  for (let i = start; i < m.count; i++) {
    const y = m.pos[3 * i + 1]
    if (y < -60) m.weight(i, end, ease(-y, 72, 113))
    else m.weight(i, top, ease(y - s * m.pos[3 * i] * 0.5, -20, 44) * 0.7)
  }
}

export function breeches(m: Part, knee: THREE.Bone, hips: THREE.Bone, radius: number, color: number) {
  const r = radius
  m.body([[29, r * 0.67, r], [9, r, r * 1.17], [-21, r, r * 1.12], [-64, r * 0.89, r * 0.94],
    [-108, r * 0.75, r * 0.84], [-129, r * 0.7, r * 0.74], [-143, r * 0.64, r * 0.69],
    [-163, r * 0.57, r * 0.6]], color, cloth, 24)
  const k = m.bone('knee', [0, -145, 0], 0, knee), h = m.bone('hip', [0, 0, 0], 0, hips)
  for (let i = 0; i < m.count; i++) {
    const y = m.pos[3 * i + 1]
    if (y < -100) m.weight(i, k, ease(-y, 112, 164))
    else m.weight(i, h, ease(y, -37, 24))
  }
}

export function gauntlet(m: Part, s: number, scale: number, color: number, rim: number, tile = metal) {
  hand(m, s, 'reinforced', {color,tile})
  m.body([[8, 15, 16], [4, 16, 16], [-2, 15, 15], [-12, 17.5, 13], [-20, 17.6, 10.8], [-24, 16.5, 8.7]],
    color, tile, 28, 0.77, p => { p.y += p.x*s*0.085 })
  band(m, 3, 16.75, 16.85, 3.8, rim)
  const embossed = (x:number,y:number)=>15.9+0.22*y-0.016*x*x
  relief(m,[[-12,-4],[12,-4],[14,-13],[8,-18],[-9,-18],[-14,-14]],embossed,1.5,color,0.75,tile)
  for (const x of [-11.6,-3.9,3.9,11.6]) {
    const y=-22+s*x*0.09, z=10.2-x*x*0.012
    m.oval([x,y,z],[3.65,5,2.5],rim,metal,14,0.58)
    piping(m,[[x*0.83,-6,embossed(x*0.83,-6)+1.2],[x,-15,embossed(x,-15)+1.8]],0.64,rim)
  }
  for (const x of [-11,11]) stud(m,x,-6.5,embossed(x,-6.5)+1.7,0.95)
  for (let i = 0; i < m.pos.length; i++) m.pos[i] *= scale
  for (const b of m.bones) b.center.multiplyScalar(scale)
}

export function boot(m: Part, size: number, color: number, trim: number, tile = leather) {
  m.body([[14, 19, 21, 1], [3, 22, 25, 4], [-7, 24, 35, 12], [-15, 25, 44, 20],
    [-20, 26, 48, 23], [-29, 26, 49, 23], [-32, 25, 47, 23]], color, tile, 28, 0.72)
  m.body([[-28, 26, 49, 23], [-30, 28, 50, 23], [-36, 28, 51, 23], [-38, 26, 49, 23]], dark, leather, 28, 0.72)
  if (tile === metal) {
    for (let i = 0; i < 3; i++) {
      const z = 23 + 14 * i, y = -4 - 5 * i
      m.oval([0, y - 9, z], [25.3, 12, 13], color, metal, 16, 0.63)
      piping(m, [[-24, -23, z + 8], [-22, y - 3, z + 8], [0, y + 2.8, z + 8],
        [22, y - 3, z + 8], [24, -23, z + 8]], 1.5, trim)
    }
  } else {
    band(m, 7, 23, 26, 6, trim, leather, 4)
    piping(m, [[-23, -26, 42], [-20, -14, 42], [0, -11, 41], [20, -14, 42], [23, -26, 42]], 1.4, trim, leather)
  }
  for (let i = 0; i < m.pos.length; i++) m.pos[i] *= size
}

// The cap rides on the clavicle. The outside lames rise with the arm,
// leaving the inside rim clear of the gorget as the pose changes.
export function shoulderPlate(m: Part, joints: HumanoidJoints, s: number, center: number, draw: () => void) {
  const start = m.count
  draw()
  const arm = s > 0 ? joints.upperArm_L : joints.upperArm_R
  const socket = m.bone(arm.name, [s * center, 518, 0], 0, arm)
  for (let i = start; i < m.count; i++) {
    const x = m.pos[3 * i] * s - center, y = m.pos[3 * i + 1]
    m.weight(i, socket, 0.08 + 0.44 * ease(x, -20, 56) + 0.27 * ease(520 - y, 0, 50))
  }
}

// Flexible underlayers span the pivots. Each plate remains rigid on the
// limb it protects, with a separate articulated knee or elbow cop.
export function plateLimbs(iron: number, trim: number, accent: number, gothic: boolean, underlay = rib):
  Pick<Outfit, 'upper' | 'wrist' | 'glove' | 'thigh' | 'shin' | 'shoe'> {
  const mail = 0x292730, r = gothic ? 30 : 36, n = gothic ? 10 : 20
  return {
    upper(m, s, elbow, shoulder) {
      sleeve(m, s, elbow, shoulder, r, mail, underlay)
      for (let i = 0; i < 2; i++) {
        const y = -26 - i * 24, w = r + 6 - 3*i
        m.body([[y, w-4, w-2], [y-5, w, w+1], [y-27, w-2, w], [y-31,w-5,w-4]],
          iron, metal, n, 0.87, (p, a) => {p.y -= s*5*Math.cos(a)})
        band(m, y-21, w+0.6, w+2, 4, i ? trim : accent)
      }
    },
    wrist(m, s) {
      const w = r + 3
      m.body([[14,r-5,r-4],[3,r+1,r],[-29,w,w+1],[-78,22,23],[-101,20,20]], mail, underlay, 20)
      m.oval([s * 6,-4,0],[w+2,w-3,w+3],iron,metal,n,0.86)
      m.oval([s * 13,0,w-1],[20,22,7],trim,metal,10,1.24)
      m.oval([s * 13,0,w+3],[15,17,6],iron,metal,10,1.24)
      stud(m,s*13,0,w+9,3)
      m.body([[-13,w-4,w-3],[-17,w+3,w+5],[-23,w+4,w+5],[-56,w-2,w],
        [-79,24,26],[-95,22,22],[-98,19,19]],iron,metal,n,0.78)
      band(m,-18,w+5,w+6,6,trim)
      band(m,-80,26,28,9,accent)
      band(m,-91,24,25,5,trim)
      for (const side of [-1,1]) {
        piping(m, [[side*19,-22,w+3],[side*14,-51,w+1],[side*7,-81,26]], 1.8, trim)
      }
    },
    glove(m,s) { gauntlet(m,s,gothic ? 1.21 : 1.37,iron,trim) },
    thigh(m,s,knee,hips) {
      const w = gothic ? 39 : 44
      breeches(m,knee,hips,w,mail)
      m.body([[-31,w-2,w],[-38,w+2,w+5],[-69,w,w+2],[-108,w-5,w-2],
        [-128,w-7,w-5],[-133,w-10,w-8]],iron,metal,n,0.82)
      band(m,-99,w+0.8,w+4,7,accent)
      band(m,-116,w-1,w+2,5,trim)
      for (let i = 0; i < 3; i++) {
        const y = 18 - i*27, width = w + 4 - i
        m.body([[y,width-3,width+3,0,s*3],[y-5,width+2,width+10,0,s*3],
          [y-31,width+3,width+9,0,s*3],[y-35,width,width+6,0,s*3]],iron,metal,n,0.82,
          (p,a) => { p.y -= (gothic ? 12 : 6) * Math.abs(Math.sin(a)) })
        const dy = gothic ? 12 : 6
        piping(m, [[-width,y-30,24],[-width*0.6,y-30-dy*0.85,width+4],[0,y-30-dy,width+10],
          [width*0.6,y-30-dy*0.85,width+4],[width,y-30,24]], 2.1, i === 1 ? accent : trim)
        stud(m, s*(width-9),y-18,width*0.83,2.6)
      }
    },
    shin(m) {
      const w = gothic ? 32 : 37
      m.body([[10,w-4,w-3],[-24,w,w+1],[-48,w+1,w+5,-4],[-76,w-2,w,-4],
        [-120,24,27],[-151,24,25]],iron,metal,n,0.79)
      for (const y of [-103,-129]) band(m,y,y===-103?30:26,y===-103?32:28,7,accent)
      m.oval([0,-4,12],[w+1,32,w],iron,metal,n,0.78)
      m.oval([0,-4,w+9],[w-1,31,10],trim,metal,8,gothic ? 1.46 : 0.8)
      m.oval([0,-4,w+14],[w-5,26,10],iron,metal,8,gothic ? 1.46 : 0.8)
      for (const s of [-1,1]) {
        stud(m, s*(w-10),-4,w+20,2.6)
        piping(m, [[s*(w-4),-31,19],[s*16,-69,w-1],[s*8,-117,29],[s*6,-141,27]], 2.1,trim)
      }
      if (gothic) relief(m, [[0,17],[8,-4],[0,-29],[-8,-4]],w+18,7,accent)
      band(m,-138,27,29,6,trim)
    },
    shoe(m) { boot(m,gothic ? 1.12 : 1.24,iron,trim,metal) },
  }
}
