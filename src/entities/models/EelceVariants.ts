import * as THREE from 'three'
import { boxer, bodyBase } from './EelceAnatomy.ts'
import { band, piping, relief } from './CharacterDetails.ts'
import {
  Part,
  V,
  tau,
  pow,
  mix,
  ease,
  bump,
  measure,
  cloth,
  leather,
  plain,
  rib,
  metal,
  gem,
  luminous,
  epidermis,
  chitin,
  coatedLens,
  hoodie,
  pants,
  hide,
  trim,
  dark,
  edge,
  steel,
  skin,
  bone,
  hand,
  stud,
  buckle,
  pocket,
  type Outfit,
  type Point,
  type Ring,
  type Knot,
  type Deform,
} from './CharacterCore.ts'

function seat(m: Part) {
  m.body(
    [
      [371, 54, 33],
      [347, 64, 39],
      [322, 68, 41],
      [305, 63, 38],
      [295, 47, 31],
      [290, 24, 20],
    ],
    pants,
    cloth,
    24,
    0.85,
  )
}
function utilityBelt(m:Part) {
  const tilt: Deform = (p) => {
    p.y += p.x * 0.17
  }
  m.body(
    [
      [363, 67, 43],
      [361, 70, 46],
      [344, 70, 46],
      [341, 67, 43],
    ],
    edge,
    plain,
    48,
    0.83,
    tilt,
  )
  m.body(
    [
      [360, 71, 47.2],
      [344, 71, 47.2],
    ],
    hide,
    leather,
    48,
    0.83,
    tilt,
  )
  buckle(m, -6, 351, 49.25, 13, 9, 0.17)
  for (const x of [14, 22, 30]) m.oval([x, 352 + x * 0.17, 47.6 - x * 0.058], [1.4, 1.5, 1.2], dark, plain, 8)
  m.sweep(
    [
      [32, 359, 44, 8, 3],
      [39, 336, 41, 8, 3],
      [43, 304, 39, 7, 3],
      [44, 299, 39, 0.6],
    ],
    hide,
    leather,
    [0, 0, 1],
    10,
    2,
    0.45,
  )
  m.sweep(
    [
      [42, 310, 39, 7.8, 4],
      [43, 304, 39, 7.5, 4],
      [44, 298, 39, 0.6],
    ],
    steel,
    plain,
    [0, 0, 1],
    8,
  )
  pocket(m, -70, 335, 7, 16, 24, 13, hide, -0.96)
  pocket(m, 69, 340, -8, 17, 22, 13, hide, 2)
  pocket(m, 25, 337, -45, 17, 19, 10, hide, Math.PI)
  for (const x of [-32, 20])
    m.sweep(
      [
        [x - 2, 365 + x * 0.17, 44, 4, 3],
        [x + 2, 340 + x * 0.17, 46, 4, 3],
      ],
      0x503427,
      leather,
      [0, 0, 1],
      8,
      1,
      0.45,
    )
  const charm = m.bone('amulet', [-52, 347, 37])
  const start = m.count
  m.line(
    [
      [-54, 349, 35],
      [-56, 333, 39],
      [-51, 323, 41],
      [-47, 334, 42],
      [-49, 344, 39],
    ],
    1.4,
    steel,
    true,
  )
  m.oval([-51, 317, 41], [6, 9, 2.5], 0xffcc79, metal, 16)
  m.oval([-51, 317, 44], [3.5, 5, 1.3], 0x15d6e1, gem, 16)
  m.bindFrom(start, charm)
}

// Stations in reference coordinates. Interpolating the same tailoring curve for
// the lathe, zipper and harness keeps their separation independent of azimuth.
const cut: Ring[] = [
  [348, 60, 40],
  [353, 65, 43],
  [372, 65, 43],
  [381, 69, 46],
  [392, 69, 46],
  [416, 62, 42],
  [438, 64, 43],
  [465, 68, 46],
  [493, 73, 48],
  [516, 77, 47],
  [530, 74, 43],
  [540, 65, 37],
  [548, 49, 30],
  [554, 28, 24],
]
function garment(a: number, y: number) {
  const u = Math.sin(a),
    v = Math.cos(a)
  const hem = 1.9 * Math.sin(6 * a + 0.1 * y) * bump(y - 388, 20)
  const fold =
    hem +
    3.2 * bump(y - 380 - 8 * Math.sin(3 * a), 4) -
    2.3 * bump(y - 388 - 8 * Math.sin(3 * a), 4) +
    2.4 * bump(y - 403 - 8 * Math.cos(a * 3), 5) * Math.abs(u)
  const open = 12 * bump(a, 0.45) * ease(y, 510, 545)
  return new V((measure(cut, y, 1) + fold) * pow(u, 0.91), y, (measure(cut, y, 2) + fold) * pow(v, 0.91) - open)
}
function shirt(m: Part, chest: THREE.Bone, hips: THREE.Bone) {
  const fabricStart = m.count
  const anchor = m.bone('hoodie_chest', [0, 446, 0], 0, chest)
  const waist = m.bone('hem', [0, 330, 0], 0, hips)
  const col = new THREE.Color(hoodie)
  const rows = 64,
    sides = 80
  const lathe = new THREE.LatheGeometry(
    Array.from({ length: rows + 1 }, (_, i) => {
      const y = mix(348, 554, i / rows)
      return new THREE.Vector2(measure(cut, y, 1), y)
    }),
    sides,
    -Math.PI,
  )
  const base = m.fromGeometry(lathe, (p, u, v) => {
    const a = (u - 0.5) * tau
    const point = garment(a, p.y)
    point.y -= 12 * ease(p.y, 539, 554) * ease(Math.cos(a), 0.24, 0.79)
    const light = 0.77 + 0.23 * ease(point.y, 374, 399) + 0.08 * Math.sin(a * 3)
    m.vertex(point, col, light, u, v, cloth)
    m.weight(m.count - 1, anchor, ease(p.y, 390, 430))
  })
  for (let i = 0; i <= rows; i++) m.seams.push([base + i, base + i + sides * (rows + 1)])
  m.body(
    [
      [374, 66, 44],
      [370, 67, 45],
      [352, 66, 44],
      [349, 63, 42],
    ],
    0x303444,
    rib,
    48,
    0.91,
  )
  for (let i = 0; i < m.count; i++) {
    const y = m.pos[i * 3 + 1]
    if (y < 391) m.weight(i, waist, 1 - ease(y, 353, 391))
  }
  // Follow the drape instead of using a flat pouch.
  function kangaroo(u: number, v: number) {
    const a = (2 * u - 1) * mix(0.81, 0.47, ease(v, 0.14, 0.97))
    const p = garment(a, 378 + 42 * v)
    p.z += 1.2 + 3.4 * Math.sin(v * Math.PI)
    return p
  }
  m.grid(36, 14, (u, v) => {
    const p = kangaroo(u, v)
    m.vertex(p, new THREE.Color(0x424954), 0.88 + 0.16 * v, u, v, cloth)
    m.weight(m.count - 1, anchor, ease(p.y, 390, 430))
  })
  for (const u of [0, 1]) {
    const first = m.count
    const path = Array.from({ length: 11 }, (_, i) => kangaroo(u, i / 10).toArray())
    m.line(path, 1.7, 0x232936)
    m.line(
      path.map(([x, y, z]) => [x, y + 0.45, z + 1.25]),
      0.65,
      0x69727c,
    )
    for (let i = first; i < m.count; i++) m.weight(i, anchor, ease(m.pos[3 * i + 1], 390, 430))
  }
  const zip = m.count
  const center = Array.from({ length: 38 }, (_, i): Point => {
    const y = 369 + i * 3.8
    return [0, y, garment(0, y).z + 1.6 + 4.1 * bump(y - 399, 18)]
  })
  m.line(center, 2.05, 0x1d222c)
  m.line(
    center.map(([x, y, z]) => [x, y, z + 2.08]),
    0.79,
    steel,
  )
  for (let i = 0; i < 77; i++) {
    const y = 371 + i * 1.78,
      z = garment(0, y).z + 4.05 + 4.1 * bump(y - 399, 18)
    m.oval([i % 2 ? 0.43 : -0.43, y, z], [1.11, 0.61, 0.54], steel, metal, 8, 0.65)
  }
  for (let i = zip; i < m.count; i++) m.weight(i, anchor, ease(m.pos[i * 3 + 1], 390, 430))
  m.fabric(fabricStart, 421, 2.4, 'shirt')
}

function harness(m: Part, s: number) {
  // Path in (signed surface arc, height). The return run lies on the back.
  const path = new THREE.CatmullRomCurve3(
    [
      [0.735, 538],
      [0.54, 520],
      [0.29, 495],
      [0, 476],
      [-0.57, 451],
      [-1.1, 440],
      [-Math.PI / 2, 438],
      [-2.04, 440],
      [-Math.PI + 0.57, 451],
      [-Math.PI, 476],
      [-Math.PI - 0.29, 495],
      [-Math.PI - 0.54, 520],
      [-Math.PI - 0.735, 538],
    ].map(([a, y]) => new V(67 * a, y, 0)),
  )
  const sides = 16,
    steps = 96
  function point(t: number, w: number, h: number) {
    const p = path.getPoint(t),
      d = path.getTangent(t)
    const a = (s * (p.x - w * d.y)) / 67,
      y = p.y + w * d.x
    const pos = garment(a, y)
    const u = garment(a + 0.001, y).sub(garment(a - 0.001, y))
    const v = garment(a, y + 0.01).sub(garment(a, y - 0.01))
    const normal = u.cross(v).normalize()
    const lift = s > 0 ? 4.6 * (1 - ease(Math.abs(Math.sin(a)), 0.19, 0.42)) : 0
    return pos.addScaledVector(normal, 0.56 + lift + h)
  }
  const c = new THREE.Color(hide)
  const start = m.grid(
    sides,
    steps,
    (u, t) => {
      const a = u * tau
      const w = 8 * pow(Math.cos(a), 0.37),
        h = 1.9 + 1.9 * pow(Math.sin(a), 0.45)
      const color = c.clone().lerp(new THREE.Color(trim), 0.55 * ease(Math.abs(w), 7.1, 8))
      m.vertex(point(t, w, h), color, 0.73 + 0.27 * ease(h, 1, 3.5), u, t, leather)
    },
    s < 0,
  )
  for (let i = 0; i <= steps; i++) m.seams.push([start + i * (sides + 1), start + i * (sides + 1) + sides])
  for (const sign of [-1, 1]) {
    const thread = Array.from({ length: steps + 1 }, (_, i) => point(i / steps, sign * 6.6, 3.77).toArray())
    m.line(thread, 0.43, 0xb28a62, false, [0, 1, 0], 1)
  }
}

function straps(m: Part) {
  for (const s of [-1, 1]) harness(m, s)
  buckle(m, 0, 476, 58.1, 10, 9, 0.62)
  buckle(m, -31, 509, 50.5, 8, 6, 0.75)
  pocket(m, -25, 463, 53, 10, 13, 6, hide, -0.22)
  pocket(m, -45, 452, 43.2, 9, 12, 6, hide, -0.45)
}
function hood(m: Part) {
  m.body(
    [
      [555, 28, 11, 23],
      [549, 29, 11, 29],
      [536, 22, 10, 34],
      [519, 10, 6, 40],
      [508, 0.5, 1.5, 47],
    ],
    bone,
    cloth,
    32,
    1,
    (p) => {
      p.y -= 6 * bump(p.x, 20) * ease(p.y, 534, 555)
    },
  )
  m.line(
    [
      [-25, 552, 30],
      [-17, 550, 35],
      [0, 547, 38],
      [17, 550, 35],
      [25, 552, 30],
    ],
    1.55,
    0xc6ae91,
  )
  // Asymmetric loose hood with folds radiating down from the rolled opening.
  const rows: Ring[] = [
    [486, 5, 4, -46],
    [493, 24, 13, -47],
    [512, 43, 20, -43],
    [539, 55, 28, -34],
    [554, 49, 23, -27],
    [560, 30, 14, -24],
  ]
  const rings: Ring[] = []
  for (let i = 0; i <= 30; i++) {
    const y = 560 - (i * 74) / 30
    rings.push([y, measure(rows, y, 1), measure(rows, y, 2), measure(rows, y, 3)])
  }
  m.body(rings, 0x343c4f, cloth, 48, 0.87, (p, a) => {
    const line = p.y - 0.36 * Math.abs(p.x) - 3 * Math.sin(a * 2)
    p.z += Math.sin(a) * (4 * bump(line - 504, 4) - 3 * bump(line - 511, 4) + 5 * bump(line - 519, 5))
    p.y += 3 * Math.sin(a * 2)
  })
  const rim: Point[] = [
    [0, 510, 47],
    [24, 533, 37],
    [44, 551, 11],
    [43, 557, -28],
    [26, 545, -54],
    [0, 538, -62],
    [-30, 547, -53],
    [-44, 557, -25],
    [-43, 550, 10],
    [-23, 532, 37],
    [0, 510, 47],
  ]
  const curve = new THREE.CatmullRomCurve3(rim.map((p) => new V(...p)))
  const tube = new THREE.TubeGeometry(curve, 92, 1, 20, false)
  const first = m.fromGeometry(tube, (p, u, v) => {
    const center = curve.getPointAt(u)
    const width = 2 + 10 * ease(Math.min(u, 1 - u), 0, 0.17)
    p.sub(center)
      .multiplyScalar(width * (1 + 0.08 * Math.sin(3 * v * tau + 18 * u)))
      .add(center)
    m.vertex(p, new THREE.Color(0x30394c), 0.84 + 0.18 * Math.cos(v * tau), u, v, cloth)
  })
  for (let i = 0; i <= 92; i++) m.seams.push([first + i * 21, first + i * 21 + 20])
  for (const s of [-1, 1]) {
    m.sweep(
      [
        [0, 511, 49, 0.7],
        [s * 26, 537, 40, 3],
        [s * 44, 558, 14, 4],
        [s * 40, 567, -19, 4],
        [s * 24, 555, -48, 4],
        [0, 547, -59, 2],
      ],
      0x50596a,
      cloth,
      [1, 0, 0],
      12,
      5,
    )
    stud(m, s * 20, 533, 48, 2.7)
    const cord = m.bone(s === 1 ? 'cord_L' : 'cord_R', [s * 20, 533, 50])
    const start = m.count
    m.line(
      [
        [s * 20, 533, 50],
        [s * 21, 523, 55],
        [s * 20, 506, 59],
        [s * 18, 491 + s * 2, 61],
      ],
      1.3,
      bone,
      false,
      [0, 0, 1],
      5,
    )
    m.oval([s * 18, 490 + s * 2, 61], [1.72, 3, 1.7], steel, metal, 12, 0.65)
    m.bindFrom(start, cord)
  }
  m.oval([0, 507, 50], [2.5, 5.1, 1.8], steel, metal, 12, 0.5)
}

function pauldron(m: Part) {
  m.body(
    [
      [-44, 28, 31],
      [-56, 27, 30],
    ],
    edge,
    leather,
    32,
  )
  for (let i = 2; i >= 0; i--) {
    const w = 37 - i * 3,
      top = 35 - 22 * i
    // Outer dome, rounded lip, underside. Each plate rolls back over the deltoid.
    const rows: Ring[] = []
    for (let j = 0; j <= 12; j++) {
      const t = ((j + 0.1) / 12.1) * Math.PI * 0.5
      const r = w * Math.sin(t)
      rows.push([top - 30 * (1 - Math.cos(t)), r, r * 1.03, 0, 3])
    }
    for (const [h, r] of [
      [32, 0],
      [33.5, 1],
      [35, 1.3],
      [36.5, 0.9],
      [37.5, -0.5],
      [37.6, -2.5],
      [36, -4],
    ])
      rows.push([top - h, w + r, (w + r) * 1.03, 0, 3])
    const shape: Deform = (p, a) => {
      const t = ease(top - p.y, 3, 37)
      p.y += t * (18 * Math.max(0, -Math.cos(a)) - 5 * bump(Math.cos(a) - 0.36, 0.32))
      p.x += t * 2
    }
    const first = m.count
    m.body(rows, hide, leather, 48, 1, shape)
    for (let j = first; j < first + rows.length * 49; j++) {
      const row = Math.floor((j - first) / 49)
      if (row >= 14) new THREE.Color(row < 17 ? 0xa17a57 : 0x412a21).toArray(m.rgb, j * 3)
    }
    for (const f of [-1, 1]) {
      const normal = new V(0.34, 0.14, f * 0.93).normalize()
      stud(m, 5 + w * 0.34, top - 30, f * w * 0.943, 2.45, normal)
    }
  }
}

function upper(m: Part, s: number, elbow: THREE.Bone, shoulder: THREE.Bone, color = hoodie, worn = true) {
  const anchor = m.bone('sleeve_' + (s === 1 ? 'L' : 'R'), [0, -94, 0], 0, elbow)
  const shape: Ring[] = [
    [-150, 20, 21],
    [-141, 22, 23],
    [-127, 23, 24],
    [-108, 25, 26],
    [-93, 23, 24],
    [-71, 24, 26],
    [-52, 25, 27],
    [-24, 28, 31],
    [0, 31, 33],
    [12, 29, 31],
    [22, 22, 24],
    [27, 12, 13],
    [29, 1, 1],
  ]
  const rows: Ring[] = []
  for (let i = 0; i <= 60; i++) {
    const y = 29 - (i * 179) / 60
    rows.push([
      y,
      measure(shape, y, 1),
      measure(shape, y, 2),
      Math.max(0, -94 - y) * 0.085,
      s * Math.max(0, -94 - y) * 0.03,
    ])
  }
  m.body(rows, color, cloth, 32, 1, (p, a) => {
    const c = Math.cos(a),
      v = Math.sin(a)
    const k = p.y + 7 * c + 3 * Math.sin(2 * a)
    const f =
      2.9 * bump(k + 70, 5) -
      2 * bump(k + 76, 4) +
      2.2 * bump(p.y + 86 - 6 * c, 4) -
      2.4 * bump(p.y + 93 - 9 * c, 4) +
      2.6 * bump(k + 111, 5) -
      1.7 * bump(k + 119, 4) +
      2.4 * bump(k + 134, 5)
    p.x += c * f
    p.z += v * f
  })
  const collar = m.bone('deltoid', [0, 0, 0], 0, shoulder)
  for (let i = 0; i < m.count; i++) {
    const y = m.pos[3 * i + 1]
    if (y > -27) m.weight(i, collar, 0.74 * ease(y, -27, 29))
    else m.weight(i, anchor, ease(-y, 69, 119))
  }
  if (worn && s < 0) {
    m.sweep(
      [
        [-25, -37, 12, 0.1],
        [-18, -38, 24, 3, 1],
        [-7, -44, 29, 0.1],
      ],
      dark,
    )
    m.sweep(
      [
        [-25, -37, 13, 0.1],
        [-18, -38, 25, 1.5, 0.7],
        [-9, -43, 29, 0.1],
      ],
      0xc5997a,
    )
  }
}
function wrist(m: Part, s: number) {
  m.body(
    [
      [-45, 22, 23],
      [-48, 24, 25],
      [-58, 23, 24],
      [-61, 20, 21],
    ],
    0x292e38,
    rib,
    24,
  )
  m.body(
    [
      [-49, 18, 18],
      [-74, 15, 16],
      [-97, 12, 13],
    ],
    skin,
  )
  if (s < 0) {
    for (let i = 0; i < 5; i++) {
      const y = -58 - i * 6,
        w = 19.8 - i * 0.92
      m.body(
        [
          [y, w - 0.6, w],
          [y - 2, w, w + 1],
          [y - 8, w, w + 1],
          [y - 10, w - 1, w],
        ],
        i % 2 ? 0xcfbea6 : bone,
        cloth,
        28,
        1,
        (p) => {
          p.y += p.x * (i % 2 ? 0.14 : -0.16)
        },
      )
    }
  } else {
    m.body(
      [
        [-59, 21, 22],
        [-88, 16.6, 17.6],
        [-92, 15, 16],
      ],
      hide,
      leather,
      32,
    )
    for (const i of [0, 1]) {
      const y = -58 - i * 23,
        w = 22 - i * 3
      m.body(
        [
          [y, w, w],
          [y - 7, w - 0.5, w - 0.5],
        ],
        0x402a23,
        leather,
        32,
      )
      m.oval([10, y - 3, w - 2.8], [10, 10, 4], steel, plain, 12, 0.77)
      m.oval([10, y - 3, w + 0.4], [7, 7, 2.4], 0x285262)
      m.oval([10, y - 3, w + 2.2], [5.3, 5.3, 1.8], 0x5bc5cd, luminous, 16)
    }
  }
}

function trouser(m: Part, profile: Ring[]) {
  const cut = profile.reverse()
  const rows: Ring[] = []
  for (let i = 0; i <= 44; i++) {
    const y = mix(cut[cut.length - 1][0], cut[0][0], i / 44)
    rows.push([y, measure(cut, y, 1), measure(cut, y, 2), measure(cut, y, 3)])
  }
  m.body(rows, pants, cloth, 32, 0.93, (p, a) => {
    const crease = p.y + 7 * Math.sin(a * 2 + 0.04 * p.y)
    const f =
      2.2 * bump(crease + 94, 5) -
      1.6 * bump(crease + 102, 4) +
      2.2 * bump(crease + 114, 5) -
      1.2 * bump(crease + 123, 5)
    p.x += Math.cos(a) * f
    p.z += Math.sin(a) * f
  })
}
function thigh(m: Part, s: number, knee: THREE.Bone, hips: THREE.Bone) {
  trouser(m, [
    [22, 26, 31],
    [5, 35, 39],
    [-26, 35, 37],
    [-67, 33, 34],
    [-94, 32, 34],
    [-104, 29, 30, 0, 0, 0.77],
    [-114, 33, 32],
    [-128, 29, 29],
    [-144, 24, 26],
    [-154, 24, 25],
    [-169, 23, 24],
  ])
  const patella = m.bone('knee', [0, -145, 0], 0, knee),
    pelvis = m.bone('pelvis', [0, 0, 0], 0, hips)
  for (let i = 0; i < m.count; i++) {
    const y = m.pos[i * 3 + 1]
    if (y < -100) m.weight(i, patella, ease(-y, 116, 169))
    else m.weight(i, pelvis, ease(y, -32, 21))
  }
  pocket(m, s * 34, -69, 7, 19, 31, 11, pants, s * 1.32)
  m.sweep(
    [
      [-s * 24, -14, 30, 0.15],
      [-s * 10, -24, 37, 3, 1],
      [s * 17, -28, 34, 0.1],
    ],
    0x38393e,
    cloth,
  )
  if (s < 0) {
    m.sweep(
      [
        [-20, -71, 27, 0.1],
        [-9, -78, 33, 4, 1],
        [5, -86, 33, 0.1],
      ],
      dark,
    )
    m.sweep(
      [
        [-18, -72, 28, 0.1],
        [-9, -78, 34, 2, 1],
        [4, -85, 34, 0.1],
      ],
      0xb68a6d,
    )
  }
}

function shin(m: Part, leg: THREE.Bone) {
  trouser(m, [
    [18, 21, 22],
    [1, 25, 27],
    [-25, 25, 26],
    [-44, 29, 32, -4],
    [-65, 27, 30, -4],
    [-80, 23, 25, -3],
    [-94, 26, 27],
    [-105, 21, 24, 0, 0, 0.67],
    [-116, 25, 27],
    [-127, 22, 25, 0, 0, 0.83],
    [-139, 23, 24],
  ])
  const above = m.bone('aboveKnee', [0, 145, 0], 0, leg)
  for (let i = 0; i < m.count; i++) m.weight(i, above, ease(m.pos[3 * i + 1], -24, 29))
  // Roll the thickness around a hollow strap so the end caps cannot cut
  // across the back of a bent knee. Match the fabric weights around the sides.
  for (const y of [12, -13]) {
    const first = m.count
    const band: Ring[] = [
      [y + 5.4, 28, 30],
      [y + 4.5, 29, 31],
      [y + 3, 29.6, 31.6],
      [y - 3, 29.6, 31.6],
      [y - 4.5, 29, 31],
      [y - 5.4, 28, 30],
      [y - 4.6, 27.3, 29.3],
      [y + 4.6, 27.3, 29.3],
      [y + 5.4, 28, 30],
    ]
    m.loft(
      band.map(([h, w, d]) => ({ p: new V(0, h, 0), u: new V(w, 0, 0), v: new V(0, 0, d) })),
      hide,
      leather,
      32,
      1,
      undefined,
      true,
    )
    for (let i = first; i < m.count; i++) {
      const h = m.pos[3 * i + 1],
        z = m.pos[3 * i + 2]
      m.weight(i, above, mix(ease(h, -24, 29), 0.5, ease(z, 12, 29)))
    }
  }
  const hardware = m.count
  m.oval([0, 0, 23], [25, 30, 11], edge, leather, 24, 0.79)
  m.oval([0, 1, 25], [24, 28, 11], trim, leather, 24, 0.77)
  m.oval([0, 1, 28], [21.5, 25, 10], hide, leather, 24, 0.8)
  for (const x of [-16, 16]) for (const y of [-13, 13]) stud(m, x, y, 34, 1.6)
  m.sweep(
    [
      [-12, -9, 36, 0.1],
      [-8, -6, 38, 1, 0.45],
      [-2, 0, 38, 0.12],
    ],
    0x96725e,
  )
  for (let i = hardware; i < m.count; i++) m.weight(i, above, 0.5)
}

function sneaker(m: Part, s: number) {
  const shape: Deform = (p, a) => {
    p.y += 4 * ease(p.z, 43, 68) + 1.6 * ease(-p.z, 18, 30)
    p.x *= 1 - 0.105 * bump(p.z - 9, 16)
    p.x += s * 1.4 * bump(p.z - 43, 16)
  }
  m.body(
    [
      [-23, 22, 48, 19],
      [-24, 24, 49, 19],
      [-26, 24.6, 49.6, 19],
      [-36, 24.4, 49, 19],
      [-39, 23, 47.8, 19],
      [-40, 21, 46, 19],
    ],
    0xbbad99,
    cloth,
    48,
    0.74,
    shape,
  )
  m.body(
    [
      [-28, 24.8, 49.8, 19],
      [-30, 24.8, 49.8, 19],
    ],
    0x504844,
    plain,
    48,
    0.74,
    shape,
  )
  m.body(
    [
      [10, 18, 21, -4],
      [8, 21, 23, -4],
      [2, 22, 25, -3],
      [-4, 22, 29, 1],
      [-10, 22, 38, 10],
      [-15, 23, 44, 16],
      [-19, 23.5, 47, 18],
      [-24, 23.7, 48, 19],
    ],
    0x323844,
    cloth,
    40,
    0.78,
    shape,
  )
  m.body(
    [
      [-10, 10, 8, 46],
      [-12, 16, 13, 48],
      [-15, 20, 16, 49],
      [-20, 22.9, 18, 50],
      [-25, 23.6, 18.4, 50],
    ],
    0xccbeab,
    cloth,
    36,
    0.83,
    shape,
  )
  m.body(
    [
      [11, 10, 5, 20],
      [8, 14, 7, 22],
      [-3, 15, 8, 27],
      [-12, 16, 9, 36],
      [-18, 15, 8, 40],
    ],
    0x202432,
    cloth,
    24,
    0.73,
  )
  for (let i = 0; i < 4; i++) {
    const y = 8 - i * 5.2,
      z = 29 + i * 4.8
    for (const a of [-1, 1]) {
      const mid = z + 4.1 + a * 1.5
      m.line(
        [
          [a * 12, y, z - 3],
          [a * 7, y - 1.6, mid - 1.3],
          [0, y - 2.6, mid],
          [-a * 7, y - 4, mid + 0.88],
          [-a * 12, y - 5.2, z + 2],
        ],
        1.05,
        bone,
        false,
        [0, 0, 1],
        4,
      )
      stud(m, a * 12, y, z - 3, 1.95)
    }
  }
  m.line(
    [
      [-12, 8, 26],
      [-19, 13, 30],
      [-14, 15, 30],
      [0, 7, 32],
      [14, 14, 30],
      [20, 10, 28],
      [12, 8, 26],
    ],
    1.05,
    bone,
    false,
    [0, 0, 1],
    4,
  )
  for (const a of [-1, 1]) {
    m.line(
      [
        [a * 20, 2, -14],
        [a * 22, -13, -8],
        [a * 22, -18, 14],
        [a * 22, -16, 35],
      ],
      1.25,
      0x968876,
      false,
      [1, 0, 0],
      4,
    )
    for (let i = 0; i < 5; i++) m.oval([a * 21.6, -20, 3 + i * 5], [0.45, 0.5, 1.6], 0xbaafa1, plain, 8)
  }
}

// All sections use the same bind-space units as the survivor sculpt.
// Rows run from the proximal to the distal end, with cubic interpolation.
function contour(m: Part, cuts: Ring[], color = skin, tile = epidermis, deform?: Deform, power = 1) {
  const keys = cuts.slice().reverse()
  const rows: Ring[] = []
  const count = Math.max(20, cuts.length * 4)
  for (let i = 0; i <= count; i++) {
    const y = mix(keys[keys.length - 1][0], keys[0][0], i / count)
    rows.push([y, measure(keys, y, 1), measure(keys, y, 2), measure(keys, y, 3), measure(keys, y, 4)])
  }
  m.body(rows, color, tile, 48, power, deform)
}

function fitTorso(m: Part, chest: THREE.Bone, hips: THREE.Bone) {
  const top = m.bone('chest', [0, 446, 0], 0, chest)
  const bottom = m.bone('hips', [0, 330, 0], 0, hips)
  for (let i = 0; i < m.count; i++) {
    const y = m.pos[3 * i + 1]
    if (y > 390) m.weight(i, top, ease(y, 390, 430))
    else m.weight(i, bottom, 1 - ease(y, 353, 390))
  }
}


const navy = 0x18365b,
  blue = 0x285484,
  gold = 0xe3b356,
  brass = 0xb78240,
  boot = 0x472e28
const cyan = 0x41cedc,
  ivory = 0xfaf7ea,
  teal = 0x14788a

function goggles(m: Part, combat = false) {
  const y = combat ? 77 : 73,
    z = combat ? 55 : 51
  const rim = combat ? 0x202329 : gold
  for (const s of [-1, 1]) {
    // Warped leather headband runs behind the two convex lenses.
    const r = combat ? 56 : 51
    m.sweep(
      [
        [s * 30, y, z - 6, 3, 5],
        [s * (r - 4), y, 27, 3, 5],
        [s * r, y, -5, 3, 5],
        [s * (r - 11), y, -38, 3, 5],
        [0, y, -r - 4, 3, 5],
      ],
      combat ? 0x373c39 : boot,
      leather,
      [0, 1, 0],
      12,
      6,
      0.52,
    )
    const start = m.count
    const x = s * 19
    const w = combat ? 19 : 15
    const power = combat ? 0.53 : 1
    m.oval([x, y, z - 1], [w + 2, 16, 8], dark, leather, 32, power)
    m.oval([x, y, z + 2], [w, 14.5, 7], rim, combat ? plain : metal, 32, power)
    m.oval([x, y, z + 6], [w - 2.3, 12.1, 5], 0x17222a, plain, 32, power)
    m.oval([x, y, z + 8], [w - 3.5, 10.8, 5.2], combat ? 0xe98229 : 0x228fa4, coatedLens, 48, combat ? 0.72 : 1)
    m.oval([x + s * w, y, z], [3.2, 7, 4], rim, metal, 16, 0.52)
    for (let i = start * 3; i < m.pos.length; i += 3) {
      m.pos[i + 2] -= s * 0.36 * (m.pos[i] - x)
    }
  }
  m.sweep(
    [
      [-7, y, z + 6, 3],
      [0, y + 2, z + 7, 3.5],
      [7, y, z + 6, 3],
    ],
    rim,
    combat ? plain : metal,
    [0, 0, 1],
    12,
    4,
    0.6,
  )
}

function royalCoat(m: Part, chest: THREE.Bone, hips: THREE.Bone) {
  const shape: Ring[] = [
    [277, 89, 53],
    [320, 81, 49],
    [357, 70, 45],
    [373, 69, 46],
    [397, 70, 48],
    [422, 66, 46],
    [458, 71, 49],
    [502, 78, 52],
    [524, 79, 48],
    [539, 70, 39],
    [550, 44, 28],
    [553, 27, 23],
  ]
  // Flared, split skirt, slightly longer in back.
  const surface = (u: number, v: number) => {
    const a = (u - 0.5) * tau
    const bottom = 286 + 16 * Math.cos(a) + 36 * bump(a, 0.17) - 9 * Math.sin(3 * a)
    const y = mix(bottom, 553, v)
    const fold = 3.4 * Math.cos(9 * a + 0.015 * y) * (1 - ease(y, 286, 365))
    return new V(
      (measure(shape, y, 1) + fold) * pow(Math.sin(a), 0.89),
      y,
      (measure(shape, y, 2) + fold) * pow(Math.cos(a), 0.89),
    )
  }
  const base = m.grid(88, 54, (u, v) => {
    const p = surface(u, v)
    m.vertex(
      p,
      new THREE.Color(Math.abs(u - 0.5) < 0.037 ? blue : navy),
      0.89 + 0.13 * Math.cos(u * tau * 8),
      u,
      v,
      cloth,
    )
  })
  for (let i = 0; i <= 54; i++) m.seams.push([base + i * 89, base + i * 89 + 88])
  for (const v of [0, 0.031, 0.048]) {
    const path = Array.from({ length: 88 }, (_, i): Point =>
      surface(i / 88, v)
        .multiply(new V(1.009, 1, 1.015))
        .toArray(),
    )
    m.line(path, v === 0 ? 2.4 : 0.95, gold, true, [0, 1, 0])
  }
  for (const s of [-1, 1]) {
    for (const u of [0.036, 0.043]) {
      m.line(
        Array.from({ length: 31 }, (_, i): Point =>
          surface(0.5 + s * u, i / 32)
            .add(new V(0, 0, 1))
            .toArray(),
        ),
        u === 0.036 ? 1.5 : 0.7,
        gold,
      )
    }
    for (let i = 0; i < 4; i++) {
      const y = 410 + i * 22
      const z = measure(shape, y, 2) + 2
      m.sweep(
        [
          [s * 2, y, z, 1.8],
          [s * 20, y + 2, z - 1, 1.9],
          [s * 41, y + 9, z - 6, 1.5],
          [s * 34, y + 12, z - 3, 1.1],
          [s * 21, y + 5, z - 0.4, 0.9],
        ],
        gold,
        metal,
        [0, 0, 1],
        10,
        4,
      )
      m.oval([s * 35, y + 7, z - 2], [3.5, 3.5, 2.4], gold, metal, 16)
    }
    m.sweep(
      [
        [0, 480, 55, 2],
        [s * 25, 502, 53, 8, 3],
        [s * 50, 529, 38, 9, 4],
        [s * 47, 547, 9, 7, 4],
      ],
      blue,
      cloth,
      [0, 0, 1],
      14,
      5,
    )
    m.line(
      [
        [0, 477, 58],
        [s * 26, 499, 57],
        [s * 54, 528, 40],
        [s * 50, 547, 10],
      ],
      2,
      gold,
    )
  }
  m.oval([0, 507, 54], [3.5, 6, 2.3], brass, metal, 16, 0.6)
  m.oval([0, 481, 58], [10, 13, 4], gold, metal, 16)
  m.oval([0, 481, 61], [6, 9, 3], cyan, gem, 16)
  fitTorso(m, chest, hips)
}

function fittedSeat(m: Part) {
  m.body(
    [
      [368, 65, 42],
      [330, 70, 42],
      [308, 60, 38],
      [291, 29, 24],
    ],
    pants,
    cloth,
    40,
    0.85,
  )
}
function waistband(m: Part, color: number, hardware: number) {
  m.body(
    [
      [385, 70, 48],
      [382, 74, 51],
      [360, 74, 51],
      [357, 71, 48],
    ],
    color,
    leather,
    56,
    0.83,
  )
  for (const h of [362, 380])
    m.body(
      [
        [h + 1, 75, 52],
        [h - 1, 75, 52],
      ],
      hardware,
      metal,
      56,
      0.83,
    )
  m.oval([0, 371, 52], [16, 13, 4], hardware, metal, 20, 0.4)
  m.oval([0, 371, 56], [12, 9, 2], dark, plain, 16, 0.4)
  buckle(m, 0, 371, 58, 12, 9)
}

const royal: Outfit = {
  headwear: (m) => goggles(m),
  belt(m) {
    waistband(m, boot, brass)
    pocket(m, -65, 357, 26, 16, 20, 10, hide, -0.73)
    for (let i = 0; i < 3; i++) m.oval([44 + i * 6, 370, 44 - i * 2], [2.8, 12, 3], gold, metal, 12, 0.45)
  },
  shirt: royalCoat,
  torso: hood,
  upper(m, s, elbow, shoulder) {
    upper(m, s, elbow, shoulder, hoodie, false)
    contour(
      m,
      [
        [31, 3, 4],
        [26, 20, 23],
        [10, 33, 35],
        [-7, 34, 36],
        [-38, 30, 32],
        [-48, 30, 32],
      ],
      navy,
      cloth,
    )
    for (const y of [-32, -41])
      m.body(
        [
          [y, 31.8, 34],
          [y - 4, 31.6, 34],
        ],
        gold,
        metal,
        40,
      )
    m.oval([0, -9, 36], [10, 15, 2], gold, metal, 8)
    m.oval([0, -9, 38], [6, 10, 1.4], blue, gem, 8)
  },
  wrist(m) {
    contour(
      m,
      [
        [-42, 24, 25],
        [-47, 26, 27],
        [-53, 25, 26],
        [-60, 20, 22],
        [-84, 16, 18],
        [-94, 14, 15],
      ],
      boot,
      leather,
    )
    for (const [y, r] of [
      [-45, 27],
      [-54, 25],
      [-84, 17],
    ])
      m.body(
        [
          [y, r, r + 1],
          [y - 3, r, r + 1],
        ],
        brass,
        metal,
        32,
      )
  },
  glove: (m, s) => hand(m, s, 'reinforced'),
  thigh(m, s, knee, hips) {
    trouser(m, [
      [23, 26, 33],
      [0, 34, 38],
      [-48, 32, 34],
      [-92, 29, 30],
      [-120, 25, 27],
      [-148, 23, 24],
      [-165, 22, 23],
    ])
    const k = m.bone('knee', [0, -145, 0], 0, knee),
      h = m.bone('hip', [0, 0, 0], 0, hips)
    for (let i = 0; i < m.count; i++) {
      const y = m.pos[3 * i + 1]
      if (y < -100) m.weight(i, k, ease(-y, 115, 165))
      else m.weight(i, h, ease(y, -37, 20))
    }
  },
  shin(m) {
    contour(
      m,
      [
        [4, 28, 30],
        [-17, 27, 29],
        [-52, 28, 32, -4],
        [-84, 24, 27, -3],
        [-126, 20, 22],
        [-145, 22, 24],
      ],
      boot,
      leather,
    )
    m.body(
      [
        [9, 30, 32],
        [6, 31, 33],
        [-13, 30, 32],
        [-16, 28, 30],
      ],
      hide,
      leather,
      40,
      1,
      (p) => {
        p.y += p.z * 0.19
      },
    )
    m.body(
      [
        [8, 31, 33],
        [4, 32, 34],
      ],
      gold,
      metal,
      40,
      1,
      (p) => {
        p.y += p.z * 0.19
      },
    )
    for (const s of [-1, 1])
      m.line(
        [
          [s * 15, -12, 28],
          [s * 12, -48, 26],
          [s * 10, -91, 22],
          [s * 9, -129, 21],
        ],
        1.15,
        trim,
      )
    m.body(
      [
        [-116, 22, 24],
        [-128, 22, 24],
      ],
      edge,
      leather,
      32,
    )
    buckle(m, 0, -122, 24, 8, 6)
  },
  shoe(m) {
    contour(
      m,
      [
        [6, 21, 23],
        [-5, 22, 27, 3],
        [-12, 22, 38, 12],
        [-20, 23, 45, 17],
        [-29, 24, 47, 18],
      ],
      boot,
      leather,
      undefined,
      0.76,
    )
    m.body(
      [
        [-27, 25, 48, 18],
        [-30, 26, 49, 18],
        [-36, 25, 48, 18],
        [-40, 24, 47, 18],
      ],
      dark,
      plain,
      48,
      0.74,
      (p) => {
        p.y += 4 * ease(p.z, 39, 66)
      },
    )
    m.body(
      [
        [-28, 26, 49, 18],
        [-31, 26, 49, 18],
      ],
      trim,
      leather,
      48,
      0.74,
      (p) => {
        p.y += 4 * ease(p.z, 39, 66)
      },
    )
  },
}

const olive = 0x565c46,
  webbing = 0x393e34,
  kevlar = 0x292f2d,
  hazard = 0xf8b42d

function helmet(m: Part, crown: number) {
  contour(
    m,
    [
      [crown, 1, 1, -3],
      [crown - 2, 18, 20, -3],
      [108, 33, 35, -3],
      [99, 44, 46, -3],
      [87, 52, 55, -3],
      [72, 56, 59, -3],
      [62, 56, 60, -3],
      [57, 55, 59, -3],
    ],
    olive,
    cloth,
    (p) => {
      p.y += 7 * ease(p.z, 0, 45) * (1 - ease(p.y, 57, 80))
    },
  )
  m.body(
    [
      [61, 57, 61, -3],
      [58, 58, 62, -3],
      [54, 57, 61, -3],
    ],
    kevlar,
    plain,
    56,
    1,
    (p) => {
      p.y += 7 * ease(p.z, 0, 45)
    },
  )
  for (const s of [-1, 1]) {
    m.oval([s * 16, 98, 42], [3.5, 4.5, 2.5], webbing, leather, 20)
    stud(m, s * 16, 98, 44, 2)
    m.oval([s * 54, 68, -3], [6, 10, 25], dark, plain, 20, 0.5)
    for (let j = 0; j < 5; j++) m.oval([s * 59, 69, -19 + j * 8], [3, 7, 2], olive, metal, 12, 0.5)
    m.oval([s * 47, 56, 27], [6, 9, 6], webbing, leather, 16)
    stud(m, s * 47, 56, 33, 2)
  }
  goggles(m, true)
}

function sign(m: Part) {
  // A bent chevron road sign. The rolled outer lip wraps the upper arm.
  const project = (u: number, v: number, d: number): Point => {
    const a = u * 1.34
    const r = 38 + d - 3 * v
    return [r * Math.cos(a), 17 - 66 * v + 8 * Math.abs(u) ** 6 * (v * 2 - 1) + 4 * u, r * Math.sin(a)]
  }
  const paint = (u: number, v: number) => {
    if (Math.max(Math.abs(u), Math.abs(v * 2 - 1)) > 0.95) return 0xc0a581
    if (Math.max(Math.abs(u), Math.abs(v * 2 - 1)) > 0.86) return dark
    const arrow = Math.abs(v - 0.5) - u * 0.52
    return arrow > -0.04 && arrow < 0.19 && Math.abs(v - 0.5) < 0.31 ? 0x181817 : hazard
  }
  for (const outside of [true, false])
    m.grid(
      64,
      40,
      (u, v) => {
        const a = u * 2 - 1
        m.vertex(
          new V(...project(a, v, outside ? 0 : -3)),
          new THREE.Color(outside ? paint(a, v) : dark),
          1,
          u,
          v,
          metal,
        )
      },
      !outside,
    )
  for (const side of [-1, 1]) {
    m.line([project(side, 0, -1), project(side, 0.5, -1), project(side, 1, -1)], 2, steel)
    for (const v of [0.13, 0.87]) stud(m, ...project(side * 0.73, v, 0), 2.7, new V(0.55, 0, side * 0.84))
  }
  for (const v of [0, 1])
    m.line(
      Array.from({ length: 25 }, (_, i) => project(i / 12 - 1, v, -1)),
      1.9,
      steel,
      false,
      [0, 1, 0],
    )
  for (let i = 0; i < 9; i++)
    m.sweep(
      [
        [...project(0.5 + i * 0.035, 0.65 + i * 0.013, 0.4), 0.06],
        [...project(0.54 + i * 0.035, 0.61 + i * 0.013, 0.5), 0.48],
        [...project(0.58 + i * 0.035, 0.59 + i * 0.013, 0.4), 0.05],
      ],
      steel,
    )
  m.body(
    [
      [-44, 31, 32],
      [-56, 30, 31],
    ],
    kevlar,
    leather,
    32,
  )
}

function vest(m: Part) {
  for (const s of [-1, 1]) {
    m.sweep(
      [
        [s * 41, 477, 51, 5, 12],
        [s * 44, 524, 40, 5, 13],
        [s * 50, 544, 18, 6, 14],
        [s * 52, 546, -15, 6, 13],
        [s * 45, 516, -43, 5, 13],
        [s * 41, 482, -51, 5, 12],
      ],
      webbing,
      cloth,
      [1, 0, 0],
      16,
      6,
      0.52,
    )
    m.oval([s * 43, 518, 45], [13, 12, 6], dark, plain, 16, 0.43)
    buckle(m, s * 43, 518, 51, 10, 6)
  }
  for (const s of [-1, 1]) {
    m.oval([0, 458, s * 43], [62, 56, 14], kevlar, cloth, 36, 0.38)
    m.oval([0, 459, s * 49], [57, 52, 11], olive, cloth, 32, 0.34)
    for (let j = 0; j < 5; j++) {
      const y = 420 + j * 15
      m.oval([0, y, s * 59], [53, 5.3, 3], webbing, rib, 24, 0.35)
      for (let k = -3; k <= 3; k++) m.oval([k * 14, y, s * 62], [1.25, 5.4, 1.1], olive, cloth, 8, 0.5)
    }
  }
  for (const x of [-32, 0, 32]) pocket(m, x, 428, 64, 14, 22, 9, webbing)
  m.oval([-26, 487, 63], [22, 10, 2.7], kevlar, leather, 16, 0.38)
  for (let i = 0; i < 3; i++)
    m.sweep(
      [
        [-40 + 10 * i, 481, 66, 2],
        [-34 + 10 * i, 493, 66, 2],
      ],
      hazard,
      cloth,
    )
  m.oval([29, 486, 63], [14, 14, 3], dark, plain, 20)
  m.oval([29, 486, 66], [10, 10, 2], teal, gem, 20)
  m.line(
    [
      [22, 485, 68],
      [29, 492, 68],
      [36, 485, 68],
    ],
    1.8,
    ivory,
  )
}

const survivor: Outfit = { belt:utilityBelt, shirt, torso:hood, upper, wrist, glove: (m,s)=>hand(m,s), thigh, shin, shoe: sneaker }
const tactical: Outfit = {
  ...survivor,
  headwear: helmet,
  coversCrown: true,
  belt(m) {
    waistband(m, kevlar, 0x767566)
    for (const s of [-1, 1]) pocket(m, s * 62, 353, 31, 15, 19, 11, olive, s * 0.83)
  },
  shirt(m, chest, hips) {
    contour(
      m,
      [
        [554, 22, 22],
        [548, 40, 27],
        [537, 68, 37],
        [519, 75, 43],
        [497, 73, 44],
        [470, 68, 43],
        [434, 64, 42],
        [396, 62, 42],
        [381, 67, 45],
        [360, 65, 42],
      ],
      0x353934,
      rib,
      (p, a) => {
        p.z += 2 * bump(p.y - 395, 18) * Math.sin(a) * Math.cos(0.45 * p.y + 4 * a)
      },
    )
    m.body(
      [
        [481, 73, 49],
        [405, 72, 48],
        [399, 70, 46],
      ],
      kevlar,
      cloth,
      48,
      0.86,
    )
    for (const y of [419, 443, 466])
      m.body(
        [
          [y, 74, 50],
          [y - 12, 74, 50],
        ],
        olive,
        cloth,
        48,
        0.87,
      )
    fitTorso(m, chest, hips)
  },
  torso: vest,
  upper(m, s, e, h) {
    upper(m, s, e, h, 0x43473d, false)
    if (s < 0) {
      m.body(
        [
          [-22, 30, 33],
          [-51, 28, 30],
        ],
        webbing,
        cloth,
        32,
      )
      m.oval([0, -36, 32], [13, 11, 3], kevlar, leather, 16, 0.4)
      m.line(
        [
          [-8, -38, 35],
          [0, -32, 35],
          [8, -38, 35],
        ],
        2,
        hazard,
      )
    }
  },
  wrist(m) {
    contour(
      m,
      [
        [-43, 23, 24],
        [-49, 25, 26],
        [-59, 22, 23],
        [-88, 16, 17],
        [-96, 14, 15],
      ],
      webbing,
      leather,
    )
    for (let i = 0; i < 4; i++) m.oval([0, -54 - i * 10, 24 - i * 2], [15 - i, 4.2, 4], kevlar, chitin, 20, 0.55)
  },
  glove: (m, s) => hand(m, s, 'reinforced'),
  thigh(m, s, k, h) {
    thigh(m, s, k, h)
    for (const y of [-39, -92])
      m.body(
        [
          [y, 36, 38],
          [y - 8, 36, 38],
        ],
        webbing,
        leather,
        36,
      )
    pocket(m, 0, -66, 35, 20, 20, 7, olive)
  },
  shin(m, leg) {
    shin(m, leg)
    const start = m.count
    m.oval([0, 0, 32], [26, 31, 10], kevlar, plain, 24, 0.65)
    for (let j = -1; j <= 1; j++) m.oval([0, j * 15, 41 - Math.abs(j) * 2], [22, 6.8, 4], olive, chitin, 20, 0.55)
    const pad = m.bone('kneePad', [0, 145, 0], 0, leg)
    for (let i = start; i < m.count; i++) m.weight(i, pad, 0.5)
  },
}

function mantle(m: Part) {
  const fabricStart = m.count
  // The mantle runs from one shoulder to the other across the back.
  // Both layers, the hem and embroidery sample the same drape.
  const drape = (u: number, v: number, d = 0): Point => {
    const a = (2 * u - 1) * 1.39
    const folds = (4 + 6 * v) * Math.sin(13 * a + 2 * v) + 2.5 * Math.cos(7 * a - 5 * v)
    const x = (71 + 37 * v + folds * 0.52) * Math.sin(a) + v * 9
    const hem = 142 + 62 * a * a + 13 * Math.sin(4 * a) - 26 * a
    const y = mix(542 - 9 * a, hem, v)
    const z = -Math.cos(a) * (65 + 35 * v + folds + d) - 15 - v * (28 + 18 * Math.sin(3 * a))
    return [x, y, z]
  }
  for (const outer of [true, false]) {
    m.grid(
      92,
      48,
      (u, v) => {
        const p = new V(...drape(u, v, outer ? 0 : -2.4))
        const hem = Math.min(u, 1 - u) < 0.024 || v > 0.962
        const color = outer ? (hem ? teal : ivory) : 0x83babf
        m.vertex(p, new THREE.Color(color), 0.82 + 0.12 * Math.cos(u * 36 + v * 2) + 0.08 * v, u, v, cloth)
      },
      !outer,
    )
  }
  const thread = (path: Point[], r = 1.65, c = cyan) =>
    m.sweep(
      path.map((p) => [...p, r]),
      c,
      cloth,
      [0, 0, 1],
      8,
      2,
    )
  const trace = (a: number, b: number, fn: (t: number) => Point) =>
    Array.from({ length: 49 }, (_, i) => fn(mix(a, b, i / 48)))
  m.line(
    trace(0, 1, (u) => drape(u, 0, 0)),
    4.5,
    ivory,
    false,
    [0, 1, 0],
  )
  thread(
    trace(0, 1, (u) => drape(u, 0.018, 2)),
    1.5,
    teal,
  )
  for (const u of [0, 1, 0.042, 0.958])
    thread(
      trace(0, 1, (v) => drape(u, v, 2)),
      2,
    )
  for (const v of [1, 0.955, 0.93])
    thread(
      trace(0, 1, (u) => drape(u, v, 2)),
      v === 1 ? 2.2 : 1.25,
    )
  for (let i = 0; i < 16; i++) {
    const u = (i + 0.5) / 16
    thread(
      trace(0, 1, (t) => drape(u + 0.021 * Math.sin(t * tau), 0.89 + 0.034 * Math.cos(t * tau), 2)),
      1.15,
    )
  }
  // Interwoven lozenges and an uninterrupted central thread.
  for (const s of [-1, 1]) {
    thread(
      trace(0.15, 0.74, (v) => drape(0.5 + s * 0.21 * Math.sin(((v - 0.15) * tau) / 0.59), v, 3)),
      2.4,
      teal,
    )
    thread(
      trace(0.15, 0.59, (v) => drape(0.5 + s * 0.12 * Math.sin(((v - 0.15) * Math.PI) / 0.44), v, 3)),
      1.8,
    )
    thread(
      trace(0.24, 0.45, (v) => drape(0.5 + s * 0.055 * Math.sin(((v - 0.24) * Math.PI) / 0.21), v, 3)),
      2.2,
    )
  }
  thread(
    trace(0, 0.87, (v) => drape(0.5, v, 3)),
    1.15,
    teal,
  )
  m.oval(drape(0.5, 0.74, 4), [6, 10, 3], gold, metal, 12)
  m.fabric(fabricStart, 508, 48)

  for (const s of [-1, 1]) {
    const points: Knot[] = [
      [s * 57, 518, -45, 25, 10],
      [s * 65, 543, -17, 25, 12],
      [s * 62, 546, 26, 23, 14],
      [s * 45, 520, 48, 22, 9],
      [s * 24, 504 + s * 4, 58, 19, 7],
      [9, 498, 62, 15, 6],
    ]
    m.sweep(points, ivory, cloth, [0, 0, 1], 20, 6, 0.86)
    m.sweep(
      [
        [s * 69, 518, -36, 1.6],
        [s * 83, 549, -11, 2.5],
        [s * 82, 539, 29, 2.6],
        [s * 57, 509, 51, 2.5],
        [s * 30, 490, 61, 2.3],
        [9, 489, 67, 1],
      ],
      cyan,
      cloth,
      [0, 0, 1],
      12,
      6,
    )
    m.line(
      [
        [s * 65, 540, 29],
        [s * 51, 520, 57],
        [s * 32, 505, 65],
        [9, 498, 69],
      ],
      1.2,
      teal,
    )
  }
  m.oval([9, 498, 69], [14, 15, 5], gold, metal, 20)
  m.oval([9, 498, 72], [11, 12, 5], teal, plain, 20)
  m.oval([9, 498, 76], [6, 10, 3], cyan, gem, 8)
  for (const s of [-1, 1]) {
    const tail: Knot[] = [
      [9, 488, 67, 5, 1.6],
      [9 + s * 9, 459, 62, 7, 2.3],
      [s * 7, 409, 59, 6, 2],
      [s * 12, 380 + 12 * s, 57, 0.1],
    ]
    m.sweep(tail, ivory, cloth, [0, 0, 1], 12, 7, 0.48)
    m.line(
      tail.map(([x, y, z]) => [x, y, z + 2.3]),
      1.1,
      cyan,
      false,
      [0, 0, 1],
      7,
    )
  }
}

const ceremonial: Outfit = {
  ...survivor,
  torso(m) {
    hood(m)
    mantle(m)
  },
  upper(m, s, e, h) {
    upper(m, s, e, h, hoodie, false)
  },
}

function travelCoat(style:'ranger'|'duelist'|'courier'):Outfit {
  const ranger=style==='ranger',duelist=style==='duelist'
  const main=ranger?0x315348:duelist?0x74253b:0xe2c89b
  const contrast=ranger?0x97a066:duelist?0xf1ca7c:0x2b5267
  const accent=ranger?0x5a3525:duelist?0x251c31:0x976035
  return {
    ...royal,
    headwear:undefined,
    shirt(m,c,h){
      m.body([[554,23,24],[541,58,36],[524,76,46],[492,75,49],[467,71,47],[436,62,42],
        [406,58,39],[381,61,41],[354,63,43]],main,duelist?leather:cloth,48,0.92,
        (p,t)=>{p.z+=Math.sin(9*t+p.y*0.07)*1.3*bump(p.y-403,23)})
      for(const s of [-1,1]){
        piping(m,[[s*22,544,35],[s*15,520,48],[s*5,490,51],[s*5,441,46],[s*5,379,44]],2.2,contrast,cloth)
        if(duelist)for(let i=0;i<5;i++){
          const y=506-i*21,z=51-i*1.2
          piping(m,[[s*5,y,z],[s*26,y-6,z-1],[s*43,y+3,z-8]],1.7,gold)
          stud(m,s*43,y+3,z-7,2.7)
        }
      }
      if(!duelist)for(let i=0;i<5;i++)stud(m,0,481-i*21,50-i*1.5,2.2)
      fitTorso(m,c,h)
    },
    torso(m){
      if(ranger) {
        m.body([[560,34,33],[546,58,48],[533,76,56],[510,91,60],[493,94,61]],0x223e39,cloth,44,1,
          (p,t,i)=>{p.y-=i*(4+4*Math.sin(t*4)+5*Math.sin(t))})
        relief(m,[[0,530],[12,513],[0,489],[-12,513]],62,2,brass)
        m.oval([0,512,66],[6,10,3],0x6cd39c,gem,12)
      }else if(duelist){
        m.body([[563,28,28],[543,34,36],[528,48,44]],accent,leather,36)
        for(let i=0;i<3;i++) m.oval([0,533-i*13,47+i*4],[17-i*3,12,7],bone,cloth,18)
      }else{
        m.body([[562,32,33],[555,39,39],[545,46,45],[534,56,48],[522,61,51],[516,63,51]],contrast,cloth,40,0.91)
        const scarf = m.count
        m.sweep([[-24,544,32,10,5],[-36,506,48,14,5],[-30,457,49,12,4],[-48,428,41,3]],contrast,cloth,[0,0,1],12,5)
        m.fabric(scarf, 510, 13)
      }
    },
    upper(m,s,e,h){
      upper(m,s,e,h,main,false)
      for(let i=0;i<(duelist?3:1);i++) band(m,-30-i*8,30-i,32-i,5,contrast,duelist?metal:cloth)
    },
    wrist(m){
      m.body([[-41,25,26],[-51,26,27],[-70,19,20],[-96,14,14]],accent,leather,32)
      band(m,-52,26,27,7,contrast,cloth)
      band(m,-84,18,19,6,contrast,cloth)
    },
    glove:ranger?survivor.glove:duelist?royal.glove:boxer.glove,
    belt(m){
      waistband(m,accent,duelist?gold:brass)
      if(!duelist)pocket(m,62,347,27,ranger?15:23,ranger?22:31,13,accent,0.78)
    },
    thigh:ranger?tactical.thigh:royal.thigh,
    shin:ranger?tactical.shin:royal.shin,
    shoe:ranger?sneaker:royal.shoe,
  }
}

export const outfitLabels = {
  DEFAULT_SURVIVOR: 'Superviviente',
  DEFAULT_NOCLOTHES: 'Solo bóxer',
  ROYAL_ENGINEER: 'Ingeniero real',
  TACTICAL_SCAVENGER: 'Chatarrero táctico',
  CEREMONIAL_PROPHET: 'Profeta ceremonial',
  BODY_BASE: 'Sin bóxer · Base',
  FOREST_RANGER: 'Explorador del bosque',
  CRIMSON_DUELIST: 'Duelista carmesí',
  SKY_COURIER: 'Correo de Aethelgard',
} as const
export type EelceOutfitId = keyof typeof outfitLabels
const garments: Record<EelceOutfitId, Outfit> = {
  DEFAULT_SURVIVOR: survivor,
  DEFAULT_NOCLOTHES: boxer,
  ROYAL_ENGINEER: royal,
  TACTICAL_SCAVENGER: tactical,
  CEREMONIAL_PROPHET: ceremonial,
  BODY_BASE: bodyBase,
  FOREST_RANGER: travelCoat('ranger'),
  CRIMSON_DUELIST: travelCoat('duelist'),
  SKY_COURIER: travelCoat('courier'),
}

export const slotLabels = {
  headwear:'Cabeza', shirt:'Camisa y mangas', collar:'Cuello y capa', harness:'Arnés', shoulder:'Hombrera',
  gloves:'Guantes', belt:'Cinturón', pants:'Pantalones', shoes:'Calzado',
} as const
export type EelceSlot=keyof typeof slotLabels
export type Equipment=Record<EelceSlot,EelceOutfitId|null>
export const slots=Object.keys(slotLabels) as EelceSlot[]
export function loadout(id:EelceOutfitId):Equipment {
  const dressed=id!=='BODY_BASE'&&id!=='DEFAULT_NOCLOTHES'
  const armor=id==='DEFAULT_SURVIVOR'||id==='TACTICAL_SCAVENGER'
  return {
    headwear:garments[id].headwear?id:null, shirt:dressed?id:null,
    collar:dressed&&id!=='TACTICAL_SCAVENGER'?id:null, harness:armor?id:null, shoulder:armor?id:null,
    gloves:dressed&&id!=='SKY_COURIER'?id:null,belt:dressed?id:null,pants:dressed?id:null,shoes:dressed?id:null,
  }
}
export function assemble(kit:Equipment,base:EelceOutfitId):Outfit {
  const fit=(slot:EelceSlot)=>garments[kit[slot]??'DEFAULT_NOCLOTHES']
  const top=fit('shirt'),legs=fit('pants'),hat=fit('headwear')
  return {
    headwear:hat.headwear,coversCrown:hat.coversCrown,
    shirt:top.shirt,wrist:top.wrist,
    torso(m,j){
      const start=m.count
      if(kit.harness==='DEFAULT_SURVIVOR')straps(m)
      if(kit.harness==='TACTICAL_SCAVENGER')vest(m)
      m.fabric(start, 520, .8, 'harness')
      if(kit.collar)fit('collar').torso?.(m,j)
    },
    upper(m,s,e,h){
      top.upper?.(m,s,e,h)
      if(s>0 && kit.shoulder==='DEFAULT_SURVIVOR')pauldron(m)
      if(s>0 && kit.shoulder==='TACTICAL_SCAVENGER')sign(m)
    },
    glove:fit('gloves').glove,
    belt(m,j){
      if(!kit.pants)(base==='BODY_BASE'?bodyBase:boxer).belt(m,j)
      else if(legs===survivor||legs===ceremonial)seat(m)
      else fittedSeat(m)
      if(kit.belt)fit('belt').belt(m,j)
    },
    thigh:legs.thigh,shin:legs.shin,shoe:fit('shoes').shoe,
  }
}
export const outfits = Object.fromEntries((Object.keys(garments) as EelceOutfitId[])
  .map(id=>[id,assemble(loadout(id),id)])) as Record<EelceOutfitId,Outfit>
