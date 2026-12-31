import * as THREE from 'three'
import { clothMotion, type ClothPanel } from './ClothMotion.ts'
import { garmentContacts } from './GarmentContacts.ts'

type Side = 'L' | 'R'
type Limb = 'shoulder' | 'upperArm' | 'forearm' | 'hand' | 'thigh' | 'shin' | 'foot'
type Joint = 'hips' | 'spine' | 'chest' | 'neck' | 'head' | `${Limb}_${Side}`
export type HumanoidJoints = Record<Joint, THREE.Bone>
export const humanoidNames: Record<Joint, string> = {
  hips: 'Hips',
  spine: 'Spine',
  chest: 'Chest',
  neck: 'Neck',
  head: 'Head',
  shoulder_L: 'LeftShoulder',
  upperArm_L: 'LeftArm',
  forearm_L: 'LeftForeArm',
  hand_L: 'LeftHand',
  shoulder_R: 'RightShoulder',
  upperArm_R: 'RightArm',
  forearm_R: 'RightForeArm',
  hand_R: 'RightHand',
  thigh_L: 'LeftUpLeg',
  shin_L: 'LeftLeg',
  foot_L: 'LeftFoot',
  thigh_R: 'RightUpLeg',
  shin_R: 'RightLeg',
  foot_R: 'RightFoot',
}

const V = THREE.Vector3
type Vec = THREE.Vector3
type Point = [number, number, number]
type Ring = [y: number, width: number, depth: number, z?: number, x?: number, shade?: number]
type Knot = [...Point, width: number, depth?: number]
const cloth = 0,
  leather = 1,
  plain = 2,
  rib = 3
const hoodie = 0x3a3f47,
  pants = 0x2c3036,
  hide = 0x6d4c3d,
  trim = 0xa17554
const dark = 0x201d21,
  edge = 0x34241f,
  steel = 0xbab8ae,
  skin = 0xffcba0
const hair = 0xdce3ec,
  bone = 0xe6d7bb
const tau = Math.PI * 2
const pow = (n: number, p: number) => Math.sign(n) * Math.abs(n) ** p
const mix = THREE.MathUtils.lerp

const metal = 4,
  silk = 5,
  gem = 6
const ease = THREE.MathUtils.smoothstep
const bump = (x: number, w: number) => Math.exp(-(x * x) / (w * w))
const cornea = 9,
  chitin = 11,
  coatedLens = 12,
  luminous = 13,
  mail = 14,
  oxide = 15,
  rock = 16
const skinColor = new THREE.Color(skin)
const epidermis = 7,
  lipLine = 8
// A linear packed map uses R for height, G for roughness and B for metalness.
// The bottom-left tile reserves separate areas for pores, plain paint and metal.
function fabricMaps() {
  const size = 1024
  const relief = new Uint8Array(size * size * 4),
    finish = new Uint8Array(relief.length),
    albedo = new Uint8ClampedArray(relief.length)
  const height = new Float32Array(size * size)
  let seed = 313
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296 - 0.5
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = y * size + x,
        tile = (x >> 9) + 2 * (y >> 9)
      const weave = Math.cos((x * Math.PI) / 3) * Math.sin((y * Math.PI) / 3)
      const grain = rand() + 0.5 * rand()
      const patina = Math.sin(0.11 * x + 0.8 * Math.sin(0.17 * y)) * Math.cos(0.131 * y) + grain
      let value = 255,
        rough = 0.65,
        spec = 0
      if (tile === cloth) {
        height[k] = 0.15 * weave + 0.065 * grain
        rough = 0.88 + 0.06 * weave + 0.04 * grain
        value = 247 + 9 * grain + 4 * weave + 4 * patina
      } else if (tile === leather) {
        height[k] = 0.14 * grain + 0.09 * patina
        const crack =
          bump(Math.sin(0.074 * x + 0.047 * y + 0.35 * Math.sin(0.13 * y) + 0.18 * grain), 0.07) *
          ease(patina, 0.1, 0.76)
        height[k] -= 0.31 * crack
        rough = 0.55 + 0.115 * patina + 0.12 * crack
        value = 243 + 14 * grain + 7 * patina - 38 * crack
      } else if (tile === rib && y >= 768) {
        // Overlapping scales. Stagger the crescent ridge on alternate rows.
        const sx = ((x + 16 * (Math.floor(y / 24) % 2)) % 32) / 16 - 1
        const sy = (y % 24) / 24
        const rim = sy - 0.85 + sx * sx * 0.53
        const groove = bump(rim, 0.075)
        height[k] = 0.75 * bump(rim + 0.16, 0.17) - 0.42 * groove + 0.04 * grain
        rough = 0.35 + 0.22 * groove + 0.05 * grain
        value = 228 + 22 * height[k] - 50 * groove
      } else if (tile === rib) {
        height[k] = 1.1 * Math.cos((x * Math.PI) / 8) + 0.14 * weave + 0.07 * grain
        rough = 0.86 + 0.05 * weave
        value = 227 + 17 * Math.cos((x * Math.PI) / 8) + grain * 13
      } else if (x > 256 && y >= 768) {
        // Interlocked rings, with alternating link tilt and over/under shadows.
        let link = 0
        for (const shift of [0, 1]) {
          const dx = ((x + shift * 9) % 18) - 9
          const dy = ((y + shift * 10) % 20) - 10
          const radius = Math.hypot(dx / 7, (dy + dx * (shift ? 0.39 : -0.39)) / 6)
          link = Math.max(link, bump(radius - 1, 0.26) * (0.85 + 0.15 * Math.sign(dy)))
        }
        height[k] = 1.6 * link - 0.45 + 0.06 * grain
        rough = 0.52 - 0.22 * link
        spec = 0.88
        value = 91 + 162 * Math.sqrt(link)
      } else if (x > 256) {
        height[k] = 0.017 * grain + 0.03 * Math.cos(0.6 * y)
        rough = 0.25 + 0.09 * grain + 0.035 * Math.sin(y * 1.9)
        spec = 0.84
        value = 249 + 5 * Math.cos(y * 1.9) + grain * 6
      } else if (y > 768) {
        const pore = ease(-grain, 0.18, 0.7)
        height[k] = 0.022 * grain - 0.042 * pore
        rough = 0.58 + 0.11 * pore + 0.045 * grain
        value = 254 - 3 * pore
      }
      if (tile === cloth || tile === leather) {
        const edge = Math.abs(Math.min(x % 512, 511 - (x % 512)) - 18)
        const stitch = bump(edge, 1.7) * (1 - ease(Math.abs((y % 17) - 8), 4, 7))
        height[k] += 0.64 * stitch - 0.24 * bump(edge, 4)
        value += 30 * stitch - 25 * bump(edge, 3)
      }
      albedo[4 * k] = albedo[4 * k + 1] = albedo[4 * k + 2] = value
      albedo[4 * k + 3] = 255
      finish[4 * k] = THREE.MathUtils.clamp(Math.round(128 + height[k] * 92), 0, 255)
      finish[4 * k + 1] = Math.round(255 * rough)
      finish[4 * k + 2] = Math.round(255 * spec)
      finish[4 * k + 3] = 255
    }
  const n = new V()
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = y * size + x
      n.set(
        height[k - (x ? 1 : 0)] - height[k + (x < size - 1 ? 1 : 0)],
        height[k - (y ? size : 0)] - height[k + (y < size - 1 ? size : 0)],
        1,
      ).normalize()
      relief[4 * k] = Math.round((n.x + 1) * 127.5)
      relief[4 * k + 1] = Math.round((n.y + 1) * 127.5)
      relief[4 * k + 2] = Math.round((n.z + 1) * 127.5)
      relief[4 * k + 3] = 255
    }
  function texture(data: Uint8Array) {
    const map = new THREE.DataTexture(data, size, size)
    map.generateMipmaps = true
    map.magFilter = THREE.LinearFilter
    map.minFilter = THREE.LinearMipMapLinearFilter
    map.needsUpdate = true
    return map
  }
  let color: THREE.Texture
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    ctx.putImageData(new ImageData(albedo, size, size), 0, 0)
    color = new THREE.CanvasTexture(canvas)
    color.flipY = false
  } else color = texture(new Uint8Array(albedo.buffer))
  color.colorSpace = THREE.SRGBColorSpace
  return { normal: texture(relief), finish: texture(finish), color }
}


export const lipCoverage = /* glsl */ `
  float lipCoverage(vec2 atlasUV) {
    vec2 uv=(atlasUV-vec2(.01,.51))/vec2(.23,.48);
    float x=abs(2.*uv.x-1.);
    float d=abs(uv.y-.5)*6.;
    float pixel=clamp(fwidth(uv.y)*6.,.01,3.);
    float endFade=1.-smoothstep(.69,1.,x);
    float centre=smoothstep(.0,.18,x);
    float radius=max(.32+.16*centre,.65*pixel)*endFade;
    return 1.-smoothstep(max(0.,radius-.45*pixel),radius+.45*pixel,d);
  }
`

// The atlas sources are immutable. Each actor owns its texture handles so
// disposing one character cannot release another actor's GPU resources.
let atlas: ReturnType<typeof fabricMaps> | undefined
function skinMaterial(pulse = { value: 1 }) {
  atlas ??= fabricMaps()
  const normal = atlas.normal.clone(), finish = atlas.finish.clone(), color = atlas.color.clone()
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: color,
    bumpMap: finish,
    bumpScale: 0.06,
    normalMap: normal,
    roughnessMap: finish,
    metalnessMap: finish,
    metalness: 1,
    roughness: 1,
    normalScale: new THREE.Vector2(0.5, 0.5),
  })
  mat.name = 'Character / Anime PBR'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.hpPulse=pulse
    const varyings = 'varying vec3 hpMask, hpFibre;\n'
    shader.vertexShader='attribute float surface; attribute vec3 fibre;\n'+varyings+shader.vertexShader.replace(
      '#include <skinnormal_vertex>', `
        #include <skinnormal_vertex>
        hpMask=vec3(uv,surface);
        hpFibre=fibre;
        #ifdef USE_SKINNING
          hpFibre=mat3(skinMatrix)*hpFibre;
        #endif
        hpFibre=mat3(modelViewMatrix)*hpFibre;
      `)
    shader.fragmentShader='uniform float hpPulse;\n'+varyings+lipCoverage+shader.fragmentShader
      .replace('#include <normal_fragment_maps>', `
        vec3 hpSmooth=normal;
        #include <normal_fragment_maps>
      `)
      .replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float hpGlow=float(abs(hpMask.z-13.)<.1);
        totalEmissiveRadiance+=hpPulse*hpGlow*vColor.rgb*7.;
      `)
      .replace('#include <opaque_fragment>', `
        // Use the skinned normal for broad planes and retain the material
        // maps, occlusion and shadowed irradiance inside each tone.
        vec3 key=vec3(-.5,.6,.625);
        #if NUM_DIR_LIGHTS > 0
          key=directionalLights[0].direction;
        #endif
        float nl=dot(hpSmooth,key);
        float aa=clamp(fwidth(nl)*.65,.018,.12);
        float lightBand=smoothstep(.12-aa,.12+aa,nl);
        float highBand=smoothstep(.72-aa,.72+aa,nl);
        vec3 ramp=mix(vec3(.51,.48,.64),vec3(.82,.84,.94),lightBand)+.12*highBand;
        float rim=smoothstep(.64,.92,1.-saturate(dot(hpSmooth,geometryViewDir)));
        float lip=lipCoverage(hpMask.xy);
        vec2 strandUV=(hpMask.xy-vec2(.01,.51))/.23;
        float strand=6.283185*strandUV.x;
        float frequency=fwidth(strand);
        if(abs(hpMask.z-5.)<.1){
          // Narrow glints run across bundles. Filter the strand detail
          // before it becomes subpixel at gameplay distances.
          float grain=sin(13.*strand+1.6*sin(6.*strandUV.y))*(1.-smoothstep(.05,.22,frequency));
          grain+=.56*sin(31.*strand-3.*strandUV.y)*(1.-smoothstep(.025,.09,frequency));
          vec3 axis=hpFibre/max(length(hpFibre),.001);
          float along=dot(axis,normalize(key+geometryViewDir+vec3(.0001)));
          float shine=1.-smoothstep(.08,.18,abs(along+.12+.035*grain));
          shine*=lightBand*smoothstep(.1,.45,length(hpFibre));
          outgoingLight=totalDiffuse*ramp*(.93+.075*grain)+totalSpecular*.27
            +(.13*shine+.09*rim)*(.18+sqrt(max(totalDiffuse,vec3(0.))));
        }else if(abs(hpMask.z-7.)<.1 || abs(hpMask.z-8.)<.1){
          // Retain a distinct cool half-tone across the cheeks and limbs.
          // Add sky bounce only at grazing angles, away from the terminator.
          float lit=smoothstep(.27-aa,.27+aa,nl);
          vec3 tone=mix(vec3(.645,.685,.81),vec3(.975,.97,.975),lit)+.055*highBand;
          outgoingLight=totalDiffuse*tone+totalSpecular*.26+rim*reflectedLight.indirectDiffuse*.23;
          if(abs(hpMask.z-8.)<.1){
            if(lip<.01) discard;
            outgoingLight=mix(outgoingLight,vec3(.075,.018,.021),lip);
          }
        }else if(hpMask.z<1.5 || abs(hpMask.z-3.)<.1){
          outgoingLight=totalDiffuse*ramp+totalSpecular+rim*totalDiffuse*.14;
        }else if(abs(hpMask.z-4.)<.1 || abs(hpMask.z-14.)<.1){
          outgoingLight=totalDiffuse*ramp+totalSpecular*(.74+.26*lightBand+.14*highBand);
        }
        #include <opaque_fragment>
        gl_FragColor.a=1.-hpGlow;
      `)
  }
  return mat
}

type Frame = { p: Vec; u: Vec; v: Vec; light?: number }
type Deform = (p: Vec, angle: number, row: number) => void

// Cross sections use half axes u,v with u x v pointing along the sweep.
// The duplicate UV seam shares normals. Caps have their own normals.
const clothUpdates = new WeakMap<THREE.BufferGeometry, ReturnType<typeof clothMotion>>()
const clothPanels = new WeakMap<THREE.BufferGeometry, ClothPanel[]>()
class Part {
  panels: ClothPanel[] = []
  fabric(first: number, top: number, travel: number, layer: ClothPanel['layer']='outer') {
    if (this.count > first) this.panels.push({first, end:this.count, top, travel, layer})
  }
  faceData: FaceLayout = { eyes: [], mouth: 0, end: 0, glass: [] }
  pos: number[] = []
  rgb: number[] = []
  uv: number[] = []
  idx: number[] = []
  seams: [number, number][] = []
  surface: number[] = []
  fibres: number[] = []
  bones: { name: string; center: Vec; parent: number; anchor?: THREE.Bone }[] = []
  bindings: number[] = []
  weights: number[] = []
  get count() {
    return this.pos.length / 3
  }
  bone(name: string, center: Point, parent = 0, anchor?: THREE.Bone) {
    return this.bones.push({ name, center: new V(...center), parent, anchor })
  }
  weight(i: number, child: number, w = 1, parent = 0) {
    this.bindings[4 * i] = child
    this.bindings[4 * i + 1] = parent
    this.weights[4 * i] = w
    this.weights[4 * i + 1] = 1 - w
  }
  bindFrom(first: number, bone: number) {
    for (let i = first; i < this.count; i++) this.weight(i, bone)
  }
  // Sample a parametric patch with consistent winding on mirrored surfaces.
  grid(nx: number, ny: number, vertex: (u: number, v: number) => void, flip = false) {
    const first = this.count
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        vertex(i / nx, j / ny)
        if (!i || !j) continue
        const d = this.count - 1,
          c = d - 1,
          b = d - nx - 1,
          a = b - 1
        if (flip) this.idx.push(a, c, b, b, c, d)
        else this.idx.push(a, b, c, b, d, c)
      }
    return first
  }
  fromGeometry(g: THREE.BufferGeometry, point: (p: Vec, u: number, v: number, index: number) => void) {
    const base = this.count,
      { position, uv } = g.attributes
    for (let i = 0; i < position.count; i++) point(new V().fromBufferAttribute(position, i), uv.getX(i), uv.getY(i), i)
    const idx = g.getIndex()!
    for (let i = 0; i < idx.count; i++) this.idx.push(base + idx.getX(i))
    g.dispose()
    return base
  }
  vertex(p: Vec, c: THREE.Color, l: number, u: number, v: number, t: number) {
    this.pos.push(p.x, p.y, p.z)
    this.rgb.push(c.r * l, c.g * l, c.b * l)
    this.fibres.push(0, 0, 0)
    if (t === plain && c.equals(skinColor)) t = epidermis
    this.surface.push(t)
    this.bindings.push(0, 0, 0, 0)
    this.weights.push(1, 0, 0, 0)
    if (t === metal || t === mail) this.uv.push(0.26 + u * 0.23, (t === mail ? 0.76 : 0.51) + v * 0.23)
    else if (t === oxide || t === rock) this.uv.push(0.51 + u * 0.48, 0.01 + v * 0.48)
    else if (t === epidermis) this.uv.push(0.01 + 0.23 * u, 0.76 + 0.23 * v)
    else if (t === chitin || t === rib) this.uv.push(0.51 + u * 0.48, (t === chitin ? 0.76 : 0.51) + v * 0.23)
    else if (t === lipLine) this.uv.push(0.01 + 0.23 * u, 0.51 + 0.48 * v)
    else if (t === plain || t === silk || t === gem || t >= cornea) this.uv.push(0.01 + u * 0.23, 0.51 + v * 0.23)
    else this.uv.push((t % 2) * 0.5 + 0.008 + 0.484 * u, (t >> 1) * 0.5 + 0.008 + 0.484 * v)
  }
  loft(frames: Frame[], color: number, tile = plain, n = 12, power = 1, deform?: Deform, closed = false) {
    if (color === steel) tile = metal
    const base = this.pos.length / 3,
      c = new THREE.Color(color),
      last = frames.length - 1
    frames.forEach(({ p, u, v, light = 1 }, i) => {
      const a = base + i * (n + 1)
      this.seams.push([a, a + n])
      for (let j = 0; j <= n; j++) {
        const angle = tau * (j / n - 0.25)
        const pt = p
          .clone()
          .addScaledVector(u, pow(Math.cos(angle), power))
          .addScaledVector(v, pow(Math.sin(angle), power))
        deform?.(pt, angle, i)
        const fabric = tile === cloth || tile === leather
        const edgeShade = fabric && (i === 0 || i === last) ? 0.78 : 1
        const fade = tile === cloth ? 1.08 + 0.07 * Math.sin(3 * angle + i) : 1
        this.vertex(pt, c, light * edgeShade * fade, j / n, i / last, tile)
        const k = a + j
        if (j < n && i < last) this.idx.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1)
        if (closed && i === last) this.seams.push([base + j, k])
      }
    })
    if (closed) return
    for (const end of [0, last]) {
      const b = this.pos.length / 3
      for (let j = 0; j < n; j++) {
        const p = new V().fromArray(this.pos, 3 * (base + end * (n + 1) + j))
        this.vertex(p, c, frames[end].light ?? 1, 0.5, 0.5, tile)
        if (j >= 2) this.idx.push(b, b + j - (end ? 1 : 0), b + j - (end ? 0 : 1))
      }
    }
  }
  body(rows: Ring[], color: number, tile = plain, n = 16, power = 1, deform?: Deform) {
    this.loft(
      rows.map(([y, w, d, z = 0, x = 0, light]) => ({
        p: new V(x, y, z),
        u: new V(w, 0, 0),
        v: new V(0, 0, d),
        light,
      })),
      color,
      tile,
      n,
      power,
      deform,
    )
  }
  oval([x, y, z]: Point, [w, h, d]: Point, color: number, tile = plain, n = 12, power = 1) {
    const m = Math.max(4, Math.ceil(n / 2))
    this.body(
      Array.from({ length: m + 1 }, (_, i): Ring => {
        const a = (i / m - 0.5) * 3.12,
          r = pow(Math.cos(a), power)
        return [y - h * pow(Math.sin(a), power), w * r, d * r, z, x, 1 - (0.22 * i) / m]
      }),
      color,
      tile,
      n,
      power,
    )
  }
  sweep(
    knots: Knot[],
    color: number,
    tile = plain,
    axis: Point = [0, 0, 1],
    n = 8,
    steps = 1,
    power = 1,
    loop = false,
  ) {
    if (tile === silk && !loop) {
      const base = new THREE.Color(color)
      const shade = base.clone().multiply(new THREE.Color(.54,.59,.72))
      // The braid path already contains one knot per crossing sample.
      const braided = steps === 1 && knots.length > 12
      hairLock(this,knots,axis,base,shade,braided ? 12 : Math.max(n,16),braided ? 2 : Math.max(steps,5))
      return
    }
    const curve = new THREE.CatmullRomCurve3(
      knots.map(([x, y, z]) => new V(x, y, z)),
      loop,
    )
    const count = loop ? knots.length : knots.length - 1
    const frames: Frame[] = []
    for (let i = 0; i <= steps * count; i++) {
      const k = Math.floor(i / steps) % knots.length,
        a = knots[k],
        b = knots[(k + 1) % knots.length],
        f = (i % steps) / steps
      const t = i / (count * steps),
        p = curve.getPoint(t)
      const tangent = curve.getTangent(t)
      const u = new V(...axis).cross(tangent).normalize()
      const v = tangent.clone().cross(u)
      frames.push({
        p,
        u: u.multiplyScalar(mix(a[3], b[3], f)),
        v: v.multiplyScalar(mix(a[4] ?? a[3], b[4] ?? b[3], f)),
      })
    }
    this.loft(frames, color, tile, n, power, undefined, loop)
  }
  line(path: Point[], r: number, color: number, loop = false, axis: Point = [0, 0, 1], steps = 2) {
    this.sweep(
      path.map((p) => [...p, r]),
      color,
      plain,
      axis,
      10,
      steps,
      1,
      loop,
    )
  }
  finish(group: THREE.Bone, mat: THREE.Material, scale: number, offset: Vec, bones: THREE.Bone[]) {
    if (!this.pos.length) return
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    geo.setIndex(this.idx.concat(this.faceData.glass))
    geo.translate(-offset.x, -offset.y, -offset.z)
    geo.scale(scale, scale, scale)
    geo.computeVertexNormals()
    const normals = geo.getAttribute('normal')
    for (const [a, b] of this.seams) {
      const n = new V().fromBufferAttribute(normals, a).add(new V().fromBufferAttribute(normals, b)).normalize()
      normals.setXYZ(a, n.x, n.y, n.z)
      normals.setXYZ(b, n.x, n.y, n.z)
    }
    geo.setAttribute('surface', new THREE.Float32BufferAttribute(this.surface, 1))
    geo.setAttribute(
      'fibre',
      new THREE.Int16BufferAttribute(
        this.fibres.map((x) => Math.round(x * 32767)),
        3,
        true,
      ),
    )
    // Each builder uses local indices. Resolve aliases to the actual humanoid
    // bones before binding every surface to the same inverse bind matrices.
    const local = [group]
    for (const { name, center, parent, anchor } of this.bones) {
      if (anchor) {
        local.push(anchor)
        continue
      }
      const existing = local[parent].children.find((child) => child.name === name && child instanceof THREE.Bone)
      if (existing instanceof THREE.Bone) {
        local.push(existing)
        continue
      }
      const b = new THREE.Bone()
      b.name = name
      b.position
        .copy(center)
        .sub(parent ? this.bones[parent - 1].center : offset)
        .multiplyScalar(scale)
      local[parent].add(b)
      local.push(b)
      bones.push(b)
    }
    const remap = local.map((b) => bones.indexOf(b))
    geo.setAttribute(
      'skinIndex',
      new THREE.Uint16BufferAttribute(
        this.bindings.map((i) => remap[i]),
        4,
      ),
    )
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.weights, 4))
    geo.setIndex(this.idx)
    if (this.panels.length) {
      clothPanels.set(geo,this.panels)
      clothUpdates.set(geo,clothMotion(geo,group,this.panels,scale,offset.y))
    }
    const mesh = new THREE.SkinnedMesh(geo, mat)
    mesh.name = group.name + '_surface'
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
}

function measure(rows: Ring[], y: number, k: number) {
  let i = 0
  while (i + 2 < rows.length && y > rows[i + 1][0]) i++
  const a = rows[Math.max(i - 1, 0)],
    b = rows[i],
    c = rows[i + 1],
    d = rows[Math.min(i + 2, rows.length - 1)]
  const t = THREE.MathUtils.clamp((y - b[0]) / (c[0] - b[0]), 0, 1)
  const start = b[k] ?? 0,
    end = c[k] ?? 0
  const s = (end - (a[k] ?? 0)) / (c[0] - a[0]),
    e = ((d[k] ?? 0) - start) / (d[0] - b[0])
  return mix(start, end, t * t * (3 - 2 * t)) + t * (1 - t) * (c[0] - b[0]) * ((1 - t) * s - t * e)
}
// Sagittal landmarks: height above chin, centreline depth, supporting cheek plane.
// These two curves keep the brow, nasal bridge, lips and chin in profile even
// when the width of the face and the volume around the eyes change.
const profile: Ring[] = [
  [0, 35.5, 35.5],
  [0.6, 38.6, 38.6],
  [2, 40.05, 40.05],
  [5, 40.65, 40.65],
  [8, 40.95, 40.8],
  [11, 41.15, 40.9],
  [13, 41.6, 41],
  [15, 42.68, 41.1],
  [17, 42.82, 41.2],
  [19, 43.42, 41.35],
  [21, 43.34, 41.5],
  [23, 43.6, 41.65],
  [25, 44.5, 41.8],
  [26.5, 48.25, 41.85],
  [28, 50, 41.85],
  [29.5, 49.45, 41.8],
  [31, 48.45, 41.7],
  [33, 47, 41.55],
  [36, 45, 41.15],
  [39, 43.8, 40.9],
  [42, 43.3, 40.8],
  [46, 43.1, 41],
  [51, 43.75, 42],
  [55, 44, 43],
  [61, 43, 42.7],
  [72, 40, 40],
  [84, 34, 34],
  [96, 23, 23],
  [104, 9, 9],
  [106, -3, -3],
]
type FaceCut = 'classic' | 'soft' | 'mature' | 'angular' | 'broad'
function skull(y: number, cut: FaceCut = 'classic') {
  const circle = Math.sqrt(Math.max(0, 1 - ((y - 53) / 53) ** 2))
  const jaw = 0.93 + 0.07 * ease(y, 4, 33) + 0.025 * bump(y - 19, 9)
  const z = 35.5 * Math.exp(-y / 11.8) - 3 * ease(y, 55, 99)
  const width = cut === 'mature' ? 1 + 0.23*bump(y-18,24) + 0.055*bump(y-48,22)
    : cut === 'soft' ? 1 - 0.074*bump(y-15,14) + 0.026*bump(y-36,11)
    : cut === 'broad' ? 1 + 0.16*bump(y-23,25)
    : cut === 'angular' ? 1 - 0.08*bump(y-24,14) : 1
  return { w: 39.4 * circle * jaw * width, d: 41 * circle, z }
}
function faceZ(x: number, y: number, cut: FaceCut = 'classic') {
  const { w, z } = skull(y,cut)
  const side = Math.min(1, Math.abs(x) / Math.max(0.001, w))
  const plane = Math.pow(1 - side ** 2.17, 0.51)
  const depth = measure(profile, y, 2)
  const width = 4.85 + 5 * (1 - ease(y, 21, 27)) + 3 * ease(y, 35, 51)
  const ridge = (measure(profile, y, 1) - depth) * bump(x, width)
  const orbit = 3.95 * bump(Math.abs(x) - 16, 11.6) * bump(y - 46, 8.2)
  const cheek = bump(Math.abs(x)-23,12)*bump(y-35,9)
  let offset = 0
  if (cut === 'mature') {
    const brow = bump(Math.abs(x)-15,14)*bump(y-54,5.2)
    const bridge = bump(x,6.9)*bump(y-35,11)
    const tip = bump(x,7.9)*bump(y-29.5,5.4)
    const nostril = bump(Math.abs(x)-6.1,3.9)*bump(y-27.4,3)
    const bag = bump(Math.abs(x)-18,9)*bump(y-39,2.9)
    offset = 2.5*brow + 3.35*bridge + 2.6*tip + 3.55*nostril - 0.34*ridge*bump(y-28,5)
      + 0.97*bag + 1.6*cheek - 0.13*orbit
  } else if (cut === 'soft') offset=1.38*cheek - 0.21*ridge + 0.1*orbit
  else if (cut === 'angular') offset=1.7*cheek-0.12*orbit
  else if (cut === 'broad') offset=0.7*cheek+0.15*ridge
  return z + plane * (depth - z + ridge - orbit + offset)
}
type Iris = { base: number; shadow: number; light: number; rim: number }
const sky: Iris = { base: 0x18b8f8, shadow: 0x133762, light: 0x75e9ee, rim: 0x0c223b }
type Features = {
  cut?: FaceCut
  iris?: Iris
  brow?: number
  browWidth?: number
  ears?: 'pointed' | 'round' | 'covered'
  mask?: number
  glow?: boolean | number
}
function face(m: Part, features: Features = {}) {
  m.faceData.iris = features.iris ?? sky
  const mature = features.cut === 'mature'
  m.faceData.irisScale = mature ? 0.79 : features.cut === 'soft' ? 1.06 : 1
  m.faceData.lids = mature ? matureLids : features.cut === 'soft' ? softLids : lidShape
  const rows = [
    106, 105.6, 104, 101, 97, 92, 86, 79, 72, 66, 61, 57, 54, 51, 48, 45, 42, 39, 36, 33, 31, 29.5, 28, 26.5, 25, 23,
    21, 19, 17, 15, 13, 11, 8, 5, 2, 0.6, 0,
  ]
  const sphere = new THREE.SphereGeometry(1, 48, 36)
  const shade = new THREE.Color(skin)
  const first = m.fromGeometry(sphere, (p, u, v, i) => {
    const y = rows[Math.floor(i / 49)]
    const a = (u - 0.5) * tau
    // Concentrate the longitude samples around the nasal bridge.
    const lon = a - 0.62 * Math.sin(a) * bump(a, 0.63)
    const { w, d, z } = skull(y,features.cut)
    const x = w * Math.sin(lon)
    p.set(x, y, Math.cos(lon) > 0 ? faceZ(x, y, features.cut) : z + d * Math.cos(lon))
    // Sweep the mandibular edge gently back to the ear, keeping the
    // underside between the chin and the throat nearly level.
    p.y += (4.4 + 7.6 * (1 - ease(p.z, -7, 34))) * (1 - ease(y, 0, 32))
    const blush = bump(Math.abs(x) - 22, 11) * bump(y - 34, 6)
    const c = shade.clone().lerp(new THREE.Color(0xff9276), blush * 0.24)
    if (mature && p.z>10) {
      const bag = bump(Math.abs(x)-18,11)*bump(y-39,4.5)
      const nose = bump(x,10)*bump(y-29,5)
      const brow = bump(Math.abs(x)-14,15)*bump(y-50,3.8)
      c.lerp(new THREE.Color(0xa5553c), 0.48*bag+0.34*nose+0.55*brow)
    }
    m.vertex(p, c, (0.74 + 0.26 * ease(y, 1, 18)) * (1 - 0.23 * ease(y, 54, 69)), u, v, epidermis)
  })
  for (let i = 1; i < 36; i++) m.seams.push([first + i * 49, first + i * 49 + 48])
  // SphereGeometry duplicates a pole for each meridian, including unused UV corners.
  m.seams.push([first + 48, first + 47], [first + 36 * 49, first + 36 * 49 + 1])
  const surface = skinSampler(m, first,features.cut)
  // A compact depth lookup keeps the moving lids on the sculpt without
  // re-intersecting the head triangles for every vertex each frame.
  const depth = new Float32Array(129 * 209)
  for (let y = 0; y < 209; y++) for (let x = 0; x < 129; x++) depth[y * 129 + x] = surface(x / 4, 10 + y / 4)
  m.faceData.sample = (x, y) => {
    const u = Math.min(127.99, Math.abs(x) * 4),
      v = THREE.MathUtils.clamp((y - 10) * 4, 0, 207.99)
    const i = Math.floor(u) + 129 * Math.floor(v),
      f = u % 1
    return mix(mix(depth[i], depth[i + 1], f), mix(depth[i + 129], depth[i + 130], f), v % 1)
  }
  for (const s of [-1, 1]) {
    eye(m, s, surface, features)
    if (mature) {
      // Creases are sampled against the same triangles as the eyelids.
      const crease = (ax:number,ay:number,bx:number,by:number,dip:number,w:number,tint:number) => {
        const c = new THREE.Color(tint)
        m.grid(20,2,(u,v)=>{
          const x=s*mix(ax,bx,u)
          const y=mix(ay,by,u)+(dip+w*(v-0.5))*Math.sin(Math.PI*u)
          m.vertex(new V(x,y,surface(x,y)+0.16),c,1,u,v,plain)
        },s<0)
      }
      crease(10,40.9,27.3,41.8,-2.55,0.59,0xb3704d)
      crease(16,37.4,26.3,40,-0.6,0.41,0xd08b69)
      crease(27.6,44.5,34,41,-0.22,0.65,0xb87655)
      crease(28.4,45.5,34,45.6,0.15,0.57,0xa86746)
      crease(1.35,53,4.6,62,-0.85,0.88,0xc07a54)
      crease(3.1,26.9,8.2,27.5,-0.71,1.05,0x985237)
    }
    if (features.ears === 'round') {
      m.oval([s * 38.5, 39, 2], [6.8, 12, 6], skin, epidermis, 20)
      m.oval([s * 41.5, 40, 5.6], [3.4, 8, 2.4], 0xc17c5e, epidermis, 16)
    } else if (features.ears !== 'covered') ear(m, s)
  }
  m.faceData.mouth = m.count
  mouth(m, surface)
  m.faceData.end = m.count
  if (features.mask !== undefined) {
    const tint = new THREE.Color(features.mask)
    for (let i = first; i < m.count; i++) {
      if (m.surface[i] === 10 || m.surface[i] === cornea || m.surface[i] === luminous) continue
      tint.toArray(m.rgb, 3 * i)
      m.surface[i] = plain
    }
  }
  return surface
}

// Sample the actual tessellated face instead of assuming a planar decal.
// Keep the forehead available for scars and age lines above the animated lids.
type SkinDepth = (x: number, y: number) => number
function skinSampler(m: Part, first: number, cut: FaceCut = 'classic'): SkinDepth {
  const bins = new Map<number, number[][]>()
  for (let k = 0; k < m.idx.length; k += 3) {
    const [a, b, c] = m.idx.slice(k, k + 3).map((i) => 3 * i)
    if (a < 3 * first || m.pos[a + 2] < 12) continue
    const low = Math.floor(Math.min(m.pos[a + 1], m.pos[b + 1], m.pos[c + 1]))
    const high = Math.floor(Math.max(m.pos[a + 1], m.pos[b + 1], m.pos[c + 1]))
    if (high < 10) continue
    for (let j = low; j <= high; j++) {
      if (!bins.has(j)) bins.set(j, [])
      bins.get(j)!.push([a, b, c])
    }
  }
  const p = m.pos
  return (x, y) => {
    for (const [a, b, c] of bins.get(Math.floor(y)) ?? []) {
      const abx = p[b] - p[a],
        aby = p[b + 1] - p[a + 1],
        acx = p[c] - p[a],
        acy = p[c + 1] - p[a + 1]
      const det = abx * acy - aby * acx
      if (det < 1e-8) continue
      const u = ((x - p[a]) * acy - (y - p[a + 1]) * acx) / det
      const v = ((y - p[a + 1]) * abx - (x - p[a]) * aby) / det
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001) return p[a + 2] * (1 - u - v) + p[b + 2] * u + p[c + 2] * v
    }
    return faceZ(x, y, cut)
  }
}

function mouth(m: Part, skinAt: SkinDepth) {
  // Increasing x and y already winds the seam toward the camera (+Z).
  const tint = new THREE.Color(skin)
  m.grid(40, 12, (u, v) => {
    const t = 2 * u - 1,
      x = t * 10.45
    const seam = 18.38 + 0.09 * bump(t, 0.24) - 0.32 * t * t
    const y = seam + (v - 0.5) * 6
    m.vertex(new V(x, y, skinAt(x, y) + 0.42), tint, 1, u, v, lipLine)
  })
}

// Independent lid contours. Columns are distance from the bridge, lower
// margin and upper margin. The highest point sits outside the pupil.
const lidShape: Ring[] = [
  [6.7, 44.2, 44.2],
  [8, 43.38, 46.12],
  [11.4, 41.64, 49.13],
  [16.2, 40.68, 50.77],
  [21, 40.96, 51.28],
  [25, 42.33, 50.41],
  [27.7, 44.85, 48.1],
  [28.55, 46.8, 46.8],
]
const matureLids: Ring[] = [
  [6.7,44.9,44.9], [9,43.65,46.7], [13,42.1,48.25], [18,41.9,49.1],
  [22,42.1,49.05], [26.4,43.6,47.3], [28.55,45.05,45.05],
]
const softLids: Ring[] = [
  [6.7,44.1,44.1], [9,42.3,48.3], [13,40.4,50.9], [18,39.9,52],
  [23,40.7,51.5], [26.7,43.1,49.6], [28.55,46.7,46.7],
]
type EyeLayout = {
  s: number
  white: number
  glass: number
  iris: number
  pupil: number
  lash: number
  lower: number
  crease: number
  wing: number
  end: number
  lidEnd: number
}
type FaceLayout = {
  eyes: EyeLayout[]; mouth: number; end: number; glass: number[]; sample?: SkinDepth
  iris?: Iris; lids?: Ring[]; irisScale?: number
  sculpt?: (point: Vec) => void
  original?: Float32Array
}

// Animate in the original facial coordinates, then apply the same anatomical
// deformation to the skin, lids, corneas, lip seam and brow pivots.
export function sculptFace(m: Part, sculpt: (point: Vec) => void) {
  const layout=m.faceData
  layout.sculpt=sculpt
  layout.original=new Float32Array(m.pos.slice(0,3*layout.end))
  const p=new V()
  for(let i=0;i<layout.end;i++){
    p.fromArray(m.pos,3*i)
    sculpt(p)
    p.toArray(m.pos,3*i)
  }
  for(const b of m.bones) if(b.name.startsWith('brow_')) sculpt(b.center)
}
function irisPigment(palette: Iris) {
  const base = new THREE.Color(palette.base)
  const shadow = new THREE.Color(palette.shadow), light = new THREE.Color(palette.light), rim = new THREE.Color(palette.rim)
  return (color: THREE.Color, x: number, y: number, h: number) => {
    const r = Math.hypot(x, y)
    color.copy(base).lerp(shadow, ease(y, -0.6, 0.55) * 0.94)
    color.lerp(light, bump(r - 0.73, 0.18) * ease(-y, 0.12, 0.81) * 0.85)
    color.multiplyScalar(0.91 + 0.06 * Math.sin(29 * Math.atan2(y, x)) * bump(r - 0.69, 0.14))
    return color.lerp(rim, Math.max(ease(r, 0.815, 0.96), 1 - ease(h, 0.15, 1.75)))
  }
}
function eye(m: Part, s: number, skinAt: SkinDepth, features: Features) {
  const layout: EyeLayout = {
    s,
    white: m.count,
    glass: 0,
    iris: 0,
    pupil: 0,
    lash: 0,
    lower: 0,
    crease: 0,
    wing: 0,
    end: 0,
    lidEnd: 0,
  }
  m.faceData.eyes.push(layout)
  const side = s === 1 ? 'L' : 'R'
  const lids = m.faceData.lids!, irisScale = m.faceData.irisScale!
  const lower = (x: number) => measure(lids, x, 1)
  const upper = (x: number) => measure(lids, x, 2)
  const lens = (x: number, y: number) => {
    const t = THREE.MathUtils.clamp((x - 6.7) / 21.85, 0, 1)
    const edge = Math.max(0, Math.min(upper(x) - y, y - lower(x)))
    return skinAt(s * x, y) + 0.17 + 0.94 * Math.sin(t * Math.PI) * ease(edge, 0, 4.4)
  }
  m.grid(
    44,
    14,
    (u, v) => {
      const x = 6.735 + 21.78 * u,
        y = mix(lower(x), upper(x), v)
      const c = features.glow
        ? new THREE.Color(typeof features.glow === 'number' ? features.glow : 0x9e41fa)
        : new THREE.Color(0xfff9ea).lerp(new THREE.Color(0xafa8ba), ease(v, 0.65, 0.94) * 0.82)
      m.vertex(new V(s * x, y, lens(x, y)), c, 1, u, v, features.glow ? luminous : features.mask !== undefined ? cornea : plain)
    },
    s < 0,
  )
  layout.glass = m.count
  const startIndex = m.idx.length
  m.grid(
    44,
    14,
    (u, v) => {
      const x = 6.735 + 21.78 * u,
        y = mix(lower(x), upper(x), v)
      m.vertex(new V(s * x, y, lens(x, y) + 0.48), new THREE.Color(0xffffff), 1, u, v, 10)
      new V(s * (x - 16.97) * 0.128, (y - 46) * 0.15, 1).normalize().toArray(m.fibres, (m.count - 1) * 3)
    },
    s < 0,
  )
  m.faceData.glass.push(...m.idx.splice(startIndex))
  layout.iris = m.count
  // Slice the iris and pupil against both eyelids rather than squashing a
  // circle into the eye opening. Independent depth offsets prevent z fighting.
  const cx = 16.97,
    cy = 46.45
  function disc(
    x0: number,
    y0: number,
    rx: number,
    ry: number,
    z: number,
    n: number,
    pigment: (dx: number, dy: number, h: number) => THREE.Color,
  ) {
    m.grid(
      n,
      n / 2,
      (u, v) => {
        const dx = Math.sin((u - 0.5) * 3.134)
        const x = x0 + rx * dx
        const span = ry * Math.sqrt(1 - dx * dx)
        const bottom = Math.max(lower(x) + 0.04, y0 - span)
        const top = Math.min(upper(x) - 0.04, y0 + span)
        const y = mix(bottom, top, v),
          dy = (y - y0) / ry
        m.vertex(new V(s * x, y, lens(x, y) + z), pigment(dx, dy, upper(x) - y), 1, u, v, features.glow ? luminous : cornea)
        new V(s * (x - cx) * 0.128, (y - cy + 0.46) * 0.15, 1).normalize().toArray(m.fibres, (m.count - 1) * 3)
      },
      s < 0,
    )
  }
  const palette = m.faceData.iris!
  const paint = irisPigment(palette), navy = new THREE.Color(palette.shadow)
  disc(cx, cy, 5.66*irisScale, 6.24*irisScale, 0.24, 48, (x, y, h) => paint(new THREE.Color(), x, y, h))
  layout.pupil = m.count
  disc(cx, cy + 0.1, 2.47*irisScale, 3.51*irisScale, 0.37, 28, (_, y) => new THREE.Color(0x07192c).lerp(navy, ease(-y, 0.28, 1)))

  // Draw the top contour as one tapered mass. Lower edge and lid crease
  // have their own arcs, taper and colour.
  for (const band of ['lash', 'lower', 'crease'] as const) {
    layout[band] = m.count
    const lash = band === 'lash',
      crease = band === 'crease'
    m.grid(
      48,
      5,
      (u, v) => {
        const t = crease ? 0.12 + u * 0.81 : lash ? u : 0.035 + u * 0.945
        const x = 6.7 + t * 21.85
        const weight = Math.sin(Math.PI * u) ** 0.63
        const width = 0.03 + weight * (lash ? features.cut === 'mature' ? 1.16 : 1.45 + 1.4 * t : crease ? 0.5 : 0.62)
        const margin = lash ? upper(x) : crease ? upper(x) + 2.95 + 0.55 * t : lower(x)
        const y = margin + width * (v - (lash ? 0.27 : 0.55))
        const z = crease
          ? skinAt(x * s, y) + 0.13
          : lens(x, y) + (lash ? 0.57 : 0.37) + 0.19 * weight * Math.sin(Math.PI * v)
        const color = lash ? 0x251e29 : crease ? 0xd1916b : 0x89513d
        m.vertex(new V(x * s, y, z), new THREE.Color(color), 1, u, v, plain)
      },
      s < 0,
    )
  }
  layout.wing = m.count
  if (features.cut !== 'mature') m.sweep(
    [
      [s * 24, 51.02, skinAt(s * 24, 51.02) + 0.62, 0.46],
      [s * 26.8, 50.06, skinAt(s * 26.8, 50.06) + 0.65, 1.02],
      [s * 29.42, 50.5, skinAt(s * 29.42, 50.5) + 0.36, 0.045],
    ],
    0x251e29,
    plain,
    [0, 0, 1],
    10,
    5,
  )
  layout.end = m.count
  m.grid(
    40,
    8,
    (u, v) => {
      const x = 6.74 + u * 21.77,
        y = upper(x) + 3.6 * v
      m.vertex(
        new V(x * s, y, skinAt(x * s, y) + 0.12 + 0.24 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI)),
        new THREE.Color(skin),
        0.9 + 0.1 * v,
        u,
        v,
        epidermis,
      )
    },
    s < 0,
  )
  layout.lidEnd = m.count
  const brow = m.bone('brow_' + side, [s * 17, 57, skinAt(s * 17, 57)])
  const first = m.count
  const shape: Ring[] = [
    [6.65, 55.15, 0.16],
    [10, 55.68, 1.05],
    [17, 57.96, 1.29],
    [22, 59.12, 1.17],
    [25, 59.04, 0.81],
    [29.65, 57.56, 0.058],
  ]
  const points: Knot[] = []
  for (let i = 0; i <= 24; i++) {
    const x = 6.65 + (23 * i) / 24,
      y = features.cut === 'mature' ? 53.8 + 2.1*bump(x-22,8) - 1.4*ease(x,23,30)
        : measure(shape,x,1) + (features.cut === 'soft' ? 2.1*bump(x-9,8) : 0),
      w = measure(shape, x, 2) * (features.browWidth ?? 1)
    points.push([s * x, y, skinAt(s * x, y) + 0.76, w, 0.52])
  }
  m.sweep(points, features.brow ?? 0x15121a, plain, [0, 0, 1], 12)
  if (features.cut==='mature') {
    for(let i=0;i<3;i++){
      const x=13+i*4,y=53.4+i*0.79
      m.sweep([[s*x,y,skinAt(s*x,y)+1.55,0.05],
        [s*(x+3),y+1.4,skinAt(s*(x+3),y+1.4)+1.6,0.44],
        [s*(x+7),y+1.6,skinAt(s*(x+7),y+1.6)+1.45,0.035]],
        i===2?0x998878:0x735c4e,plain,[0,0,1],7,4)
    }
  }
  m.bindFrom(first, brow)
}

export type Expression = 'NEUTRAL_SERIOUS' | 'SMUG' | 'ANNOYED' | 'NERVOUS' | 'COMBAT'
type Affect = {
  brow: number
  tilt: number
  asym: number
  opening: number
  squint: number
  smile: number
  crook: number
  pupil: number
}
const expressions: Record<Expression, Affect> = {
  NEUTRAL_SERIOUS: { brow: 0, tilt: 0, asym: 0, opening: 0, squint: 0, smile: 0, crook: 0, pupil: 1 },
  SMUG: { brow: 0.75, tilt: -0.06, asym: 2.3, opening: -1.25, squint: 0.58, smile: 1.75, crook: 2.65, pupil: 1.01 },
  ANNOYED: {
    brow: -1.28,
    tilt: 0.13,
    asym: 0.52,
    opening: -3.28,
    squint: 0.48,
    smile: -1.42,
    crook: -0.65,
    pupil: 0.93,
  },
  NERVOUS: { brow: 2.1, tilt: -0.34, asym: 0.55, opening: 1.83, squint: -0.58, smile: -1.96, crook: 0.46, pupil: 0.77 },
  COMBAT: { brow: -1.68, tilt: 0.195, asym: 0, opening: -1.34, squint: 1.13, smile: -0.7, crook: 0, pupil: 0.86 },
}
const affectKeys = Object.keys(expressions.NEUTRAL_SERIOUS) as (keyof Affect)[]

/** All targets use world coordinates. Animation is driven exclusively by elapsed seconds. */
export class EyeController {
  autoBlink = true
  idleGaze = false
  private fixation = new THREE.Vector2()
  private dwell = 1.4
  ambientLight = 1
  expression: Expression = 'NEUTRAL_SERIOUS'
  private affect = { ...expressions.NEUTRAL_SERIOUS }
  private target: Vec | null = null
  private gaze = new THREE.Vector2()
  private aim = new V()
  private time = 0
  private nextBlink: number
  private random: () => number
  private blinkAge = Infinity
  private closure = 0
  private dilation = 1
  private layout: FaceLayout
  private paintIris: ReturnType<typeof irisPigment>
  private scale: number
  private joints: HumanoidJoints
  private geo: THREE.BufferGeometry
  private rest: Float32Array
  private sculpted = new V()
  private brows: { node: THREE.Bone; rest: Vec }[]
  constructor(joints: HumanoidJoints, geo: THREE.BufferGeometry, layout: FaceLayout, scale: number, random = Math.random) {
    this.random = random
    this.nextBlink = 2 + random() * 3.5
    this.joints = joints
    this.geo = geo
    this.layout = layout
    this.paintIris = irisPigment(layout.iris ?? sky)
    this.scale = scale
    this.rest = new Float32Array(geo.attributes.position.array.slice(0, layout.end * 3))
    if(layout.original) {
      for(let i=0;i<this.rest.length;i++) this.rest[i]=(layout.original[i]-(i%3===1?14:0))*scale
      layout.original=undefined
    }
    this.brows = layout.eyes.map(({ s }) => {
      const node = joints.head.getObjectByName(s > 0 ? 'brow_L' : 'brow_R') as THREE.Bone
      return { node, rest: node.position.clone() }
    })
    for (const k of ['position', 'color', 'normal', 'fibre'])
      (geo.attributes[k] as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage)
  }
  setExpression(state: Expression) {
    this.expression = state
  }
  lookAt(world: Vec | null) {
    this.target = world
  }
  blink() {
    this.blinkAge = 0
    this.nextBlink = 2.45 + this.random() * 4.25
  }
  get blinkAmount() {
    return this.closure
  }
  get pupilScale() {
    return this.dilation
  }
  get direction() {
    return this.gaze.clone()
  }
  update(seconds: number) {
    if (!(seconds > 0)) return
    const lastBlink=this.closure, lastX=this.gaze.x, lastY=this.gaze.y
    const first=this.time===0
    const dt = Math.min(0.1, seconds)
    this.time += dt
    this.nextBlink -= dt
    if (this.autoBlink && this.nextBlink <= 0) this.blink()
    this.blinkAge += dt
    this.closure = ease(this.blinkAge, 0, 0.078) * (1 - ease(this.blinkAge, 0.107, 0.237))
    const a = this.affect,
      goal = expressions[this.expression]
    let changed=first
    for (const key of affectKeys) {
      const next=mix(a[key],goal[key],1-Math.exp(-12*dt))
      if(next!==a[key])changed=true
      a[key]=next
    }
    const desired =
      a.pupil * (1 + 0.015 * Math.sin(2.25 * this.time) - 0.045 * THREE.MathUtils.clamp(this.ambientLight - 1, -1, 1))
    this.dilation = mix(this.dilation, desired, 1 - Math.exp(-5 * dt))
    let x = 0,
      y = 0
    if (this.target) {
      this.joints.head.worldToLocal(this.aim.copy(this.target))
      this.aim.y -= 32 * this.scale
      this.aim.z -= 37 * this.scale
      const depth = Math.max(0.18, this.aim.z)
      x = 3.65 * Math.tanh((this.aim.x * 1.9) / depth)
      y = 2.33 * Math.tanh((2 * this.aim.y) / depth)
    }
    // Short fixations between saccades. A world target takes priority.
    if (this.idleGaze && !this.target) {
      this.dwell -= dt
      if (this.dwell <= 0) {
        this.dwell = 0.68 + this.random() * 2.1
        const amplitude = this.expression === 'NERVOUS' ? 1.45 : 0.47
        this.fixation.set((this.random() * 2 - 1) * amplitude, (this.random() - 0.5) * amplitude)
      }
      x = this.fixation.x
      y = this.fixation.y
    }
    const follow = 1 - Math.exp(-19 * dt)
    this.gaze.x = mix(this.gaze.x, x, follow)
    this.gaze.y = mix(this.gaze.y, y, follow)
    // Creatures drive separate orbital bones from the same gaze and blink state.
    if (!this.layout.eyes.length) return
    // Pupil dilation continues at 60 Hz even while the rest of the aperture
    // is stationary. Keep pending full uploads from earlier ticks in the frame.
    const pupilOnly=!changed && lastBlink===this.closure && lastX===this.gaze.x && lastY===this.gaze.y
    for (let i = 0; i < 2; i++) this.poseEye(this.layout.eyes[i], i, pupilOnly)
    if(pupilOnly){
      const position=this.geo.attributes.position as THREE.BufferAttribute
      if(!position.updateRanges.length){
        for(const e of this.layout.eyes)position.addUpdateRange(3*e.pupil,3*(e.lash-e.pupil))
      }
      position.needsUpdate=true
      return
    }
    this.poseMouth()
    for (const k of ['position', 'normal', 'color', 'fibre']) {
      const attr = this.geo.attributes[k] as THREE.BufferAttribute
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, 3 * this.layout.end)
      attr.needsUpdate = true
    }
  }
  private write(i: number, x: number, y: number, z: number) {
    if (this.layout.sculpt) {
      this.layout.sculpt(this.sculpted.set(x,y,z))
      x=this.sculpted.x
      y=this.sculpted.y
      z=this.sculpted.z
    }
    this.geo.attributes.position.setXYZ(i, x * this.scale, (y - 14) * this.scale, z * this.scale)
  }
  private poseMouth() {
    const a = this.affect
    for (let i = this.layout.mouth; i < this.layout.end; i++) {
      const x = this.rest[i * 3] / this.scale,
        t = x / 10.45
      const y = this.rest[3 * i + 1] / this.scale + 14 + a.smile * t * t + a.crook * t * t * t
      this.write(i, x, y, this.layout.sample!(x, y) + 0.42)
    }
    // Lift the cheek volumes with the corners of the mouth.
    for (let i = 0; i < 49 * 37; i++) {
      const x = this.rest[i * 3] / this.scale,
        y = this.rest[i * 3 + 1] / this.scale + 14,
        z = this.rest[i * 3 + 2] / this.scale
      if (y < 16 || y > 38 || z < 17 || Math.abs(x) < 12) continue
      const lift = (a.smile + a.crook * Math.sign(x)) * 0.3 * bump(Math.abs(x) - 20, 6) * bump(y - 29, 5)
      this.write(i, x, y + lift, z + 0.46 * lift)
    }
  }
  private poseEye(e: EyeLayout, index: number, pupilOnly:boolean) {
    const lids = this.layout.lids!, irisScale = this.layout.irisScale!
    const { s } = e,
      a = this.affect,
      blink = this.closure,
      depth = this.layout.sample!
    const { node, rest } = this.brows[index]
    node.position.copy(rest)
    node.position.y += this.scale * (a.brow + s * a.asym - 0.48 * blink)
    node.position.z += this.scale * (0.32 * Math.abs(a.brow) + 0.24 * Math.abs(a.asym))
    node.rotation.z = s * a.tilt - 0.06 * a.asym
    const gx = this.gaze.x * s,
      gy = this.gaze.y
    const cx = 16.97 + gx,
      cy = 46.45 + gy
    const low = (x: number) => {
      const w = Math.sin(Math.PI * THREE.MathUtils.clamp((x - 6.7) / 21.85, 0, 1))
      return measure(lids, x, 1) + w * mix(a.squint + 0.16 * gy, 1.37, blink)
    }
    const high = (x: number) => {
      const w = Math.sin(Math.PI * THREE.MathUtils.clamp((x - 6.7) / 21.85, 0, 1))
      const open = Math.max(low(x)+0.01,measure(lids, x, 2) + w * (a.opening + 0.29 * s * a.asym + 0.36 * gy + a.tilt * (x - 17)))
      // Project the upper lid's rotation along a spherical arc.
      const shut = low(x) + 0.006
      const angle = Math.asin(THREE.MathUtils.clamp((open - shut) / 22, -0.98, 0.98))
      return (open + shut) * 0.5 + 11 * Math.sin(angle * (1 - 2 * blink))
    }
    const lens = (x: number, y: number, bottom:number, top:number) =>
      depth(x, y) +
      0.17 +
      0.94 * Math.sin((Math.PI * (x - 6.7)) / 21.85) * ease(Math.min(top - y, y - bottom), 0, 4.4)
    const attr = this.geo.attributes
    const axis = new V()
    for (let i = pupilOnly?e.iris:e.white; i < e.iris; i++) {
      const glass = i >= e.glass
      const j = i - (glass ? e.glass : e.white)
      const x = 6.735 + (21.78 * (j % 45)) / 44,
        bottom=low(x),top=high(x),y = mix(bottom, top, Math.floor(j / 45) / 14)
      this.write(i, s * x, y, lens(x, y,bottom,top) + (glass ? 0.49 : 0))
      if (glass) {
        axis.set((s * (x - 16.97) - 0.28 * this.gaze.x) * 0.128, (y - 46 - 0.28 * gy) * 0.15, 1).normalize()
        attr.fibre.setXYZ(i, axis.x, axis.y, axis.z)
      }
    }
    // Re-clip both discs in the moving aperture. The iris stays round while
    // the upper lid travels over it, including when the gaze is off-axis.
    const color = new THREE.Color()
    for (let i = pupilOnly?e.pupil:e.iris; i < e.lash; i++) {
      const pupil = i >= e.pupil,
        n = pupil ? 28 : 48,
        j = i - (pupil ? e.pupil : e.iris)
      const dx = Math.sin(((j % (n + 1)) / n - 0.5) * 3.134),
        v = (Math.floor(j / (n + 1)) * 2) / n
      const x = cx + dx * (pupil ? 2.47 * this.dilation : 5.66)*irisScale
      const ry = (pupil ? 3.51 * this.dilation : 6.24)*irisScale,
        span = ry * Math.sqrt(1 - dx * dx)
      const mid = cy + (pupil ? 0.1 : 0),
        bottom = low(x),
        top = high(x)
      const y = mix(THREE.MathUtils.clamp(mid - span, bottom, top), THREE.MathUtils.clamp(mid + span, bottom, top), v)
      const dy = (y - mid) / ry
      this.write(i, s * x, y, lens(x, y,bottom,top) + (pupil ? 0.37 : 0.24))
      if (!pupil) {
        this.paintIris(color, dx, dy, top - y)
        attr.color.setXYZ(i, color.r, color.g, color.b)
      }
    }
    if(pupilOnly)return
    for (let i = e.lash; i < e.end; i++) {
      const x = (s * this.rest[3 * i]) / this.scale,
        y = this.rest[3 * i + 1] / this.scale + 14
      const at = Math.min(x, 28.55),
        under = i >= e.lower && i < e.crease
      const upper = measure(lids, at, 2)
      const delta = under ? low(x) - measure(lids, x, 1) : high(at) - upper
      const wing = i >= e.wing
      const dy = wing ? (high(25) - measure(lids, 25, 2)) * (1 - 0.4 * ease(x, 25, 30)) : delta
      const py = y + dy * (i >= e.crease && !wing ? 0.58 : 1)
      const crease = i >= e.crease && !wing
      const z = crease
        ? depth(x, py) + 0.58 + 0.72 * blink
        : this.rest[3 * i + 2] / this.scale + depth(x, py) - depth(x, y)
      this.write(i, s * x, py, z + (under ? -0.36 * blink : 0.25 * blink))
    }
    for (let i = e.end; i < e.lidEnd; i++) {
      const j = i - e.end,
        u = (j % 41) / 40,
        v = Math.floor(j / 41) / 8
      const x = 6.74 + u * 21.77
      const y = mix(high(x), Math.max(high(x) + 0.4, measure(lids, x, 2) + 3.6), v)
      const bulge = 0.12 + (0.24 + 0.62 * blink) * Math.sin(Math.PI * v) * Math.sin(Math.PI * u)
      this.write(i, s * x, y, depth(x, y) + bulge)
      axis.set(s * x * 0.022, 0.22 * (0.5 - v) - 0.32 * blink * (1 - v), 1).normalize()
      attr.normal.setXYZ(i, axis.x, axis.y, axis.z)
    }
  }
}

function ear(m: Part, s: number) {
  const p = (u: number, v: number): Point => {
    const x = 34 + 29 * u
    const y = 37 + 14 * u + v * (1 - u) ** 0.86 * 13
    const z = 16 - 23 * u + 4.5 * bump(Math.abs(v) - 0.77, 0.22) * (1 - u) - 3.5 * bump(v, 0.53) * bump(u - 0.32, 0.31)
    return [s * x, y, z]
  }
  for (const back of [false, true]) {
    m.grid(
      18,
      14,
      (u, t) => {
        const v = 2 * t - 1
        const a = new V(...p(0.999 * u, v))
        if (back) a.z -= 7 * (1 - v * v) * (1 - u)
        const c = new THREE.Color(skin).lerp(
          new THREE.Color(0xb55643),
          back ? 0.05 : 0.79 * bump(v, 0.6) * bump(u - 0.28, 0.39),
        )
        m.vertex(a, c, 1, u, t, plain)
      },
      back ? s > 0 : s < 0,
    )
  }
  const inner = (u: number, v: number): Point => {
    const [x, y, z] = p(u, v)
    return [x, y, z + 0.45]
  }
  m.sweep(
    [
      [...inner(0.13, -0.7), 0.7],
      [...inner(0.24, -0.16), 1.8],
      [...inner(0.55, 0.22), 1],
      [...inner(0.87, 0.7), 0.1],
    ],
    skin,
    plain,
    [0, 0, 1],
    10,
    5,
  )
}

// Transport a rounded diamond section without twisting it around tight
// bends. The long axis also drives the moving ribbon of reflected light.
function hairLock(m: Part, knots: Knot[], out: Point, base: THREE.Color, shade: THREE.Color,
  n: number, subdivisions: number, bone = 0, depth = 0, tuck = false) {
  const path = new THREE.CatmullRomCurve3(knots.map(([x, y, z]) => new V(x, y, z)))
  const profile = new THREE.CatmullRomCurve3(
    knots.map((k, i) => new V(k[3], k[4] ?? k[3] * (tuck ? 0.58 : 0.78), i * 10)),
    false,
    'catmullrom',
    0.4,
  )
  const steps = (knots.length - 1) * subdivisions
  const tangent = path.getTangent(0)
  const across = new V(...out).cross(tangent)
  if (across.lengthSq() < 1e-8) across.set(Math.abs(tangent.x)<0.9?1:0,1,0).cross(tangent)
  across.normalize()
  const first = m.count
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      next = path.getTangent(t)
    across.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(tangent, next))
    tangent.copy(next)
    const normal = next.clone().cross(across)
    const p = path.getPoint(t),
      size = profile.getPoint(t)
    const w = Math.max(0.035, size.x),
      d = Math.max(0.025, size.y)
    const start = m.count
    m.seams.push([start, start + n])
    for (let j = 0; j <= n; j++) {
      const a = tau * (j / n - 0.25)
      const x = pow(Math.cos(a), 1.15),
        v = pow(Math.sin(a), 1.15)
      const point = p
        .clone()
        .addScaledVector(across, x * w)
        .addScaledVector(normal, v * d)
      if (tuck && out[2] < 0.12) {
        const nearEar = ease(Math.abs(point.x), 34, 43) * (1 - ease(point.y, 50, 65))
        point.z -= nearEar * Math.max(0, point.z + 7)
      }
      const groove = 0.18 * bump(x - 0.33, 0.15) * ease(t, 0.12, 0.55)
      const occlusion =
        0.15 + 0.38 * Math.abs(x) + 0.24 * (1 - ease(t, 0, 0.2)) + 0.3 * ease(t, 0.67, 1) + depth + groove
      const c = base.clone().lerp(shade, Math.min(1, occlusion * 1.5))
      const grooveShadow = 0.34 * ease(occlusion, 0.28, 1.02)
      c.multiplyScalar((1 - grooveShadow)*(.78+.22*ease(t,0,.26)))
      m.vertex(point, c, 1, j / n, t, silk)
      tangent.toArray(m.fibres, (m.count - 1) * 3)
      if (bone) m.weight(m.count - 1, bone, ease(t, 0.26, 0.95))
      const k = m.count - 1
      if (i && j) m.idx.push(k - n - 2, k - n - 1, k - 1, k - n - 1, k, k - 1)
    }
  }
  for (let i = 2; i < n; i++) {
    const end = m.count - n - 1
    m.idx.push(first, first + i, first + i - 1, end, end + i - 1, end + i)
  }
}

export function crown(m: Part, color: number, shade: THREE.Color, spring=0, height=0) {
  const base = new THREE.Color(color)
  for (let i=0;i<11;i++) {
    const a = i*tau/11 + .14*Math.sin(3*i), wave = Math.cos(4*i)
    const p = (r:number,turn:number,y:number,w:number,d:number):Knot =>
      [5+r*Math.cos(a+turn),y+height,-4+r*Math.sin(a+turn),w,d]
    hairLock(m, [
      p(-6,.7,108,3,2),p(5,.61,114+wave,7,4.8),
      p(17,.23,112+1.5*wave,10,5),p(29,0,106+2*wave,9,4.8),
      p(39,-.12,97+2*wave,6,3.7),p(46+3*wave,-.25,85+5*wave,.04,.04),
    ], [0,1,0],base,shade,16,5,spring)
  }
  hairLock(m, [[12,110,-7,1],[5,116,-6,6,5],[-5,117,0,7,4],
    [-14,115,11,4,3],[-26,110,18,.04,.04]].map(([x,y,z,w,d])=>[x,y+height,z,w,d]),
    [0,1,0],base,shade,16,5,spring)
}

function mane(m: Part) {
  // Closed skull cap with a raised hairline, undercut at the ears and a
  // longer nape. Keep a single continuous shell under the moving layers.
  const cap: Ring[] = []
  for (let i = 0; i <= 36; i++) {
    const a = 0.012 + (i * (Math.PI - 0.024)) / 36
    cap.push([60 + 52 * Math.cos(a), 46 * Math.sin(a), 47 * Math.sin(a), -5])
  }
  m.body(cap, 0xa3b1c5, silk, 56, 1, (p, a) => {
    const front = ease(Math.sin(a), -0.42, 0.74)
    const back = 1 - ease(p.y, 15, 73)
    p.y += front * 50 * back - 6 * ease(p.y, 85, 112)
    p.z -= front * back * 6 + 6 * front * bump(p.y - 64, 14)
  })
  const start = m.count
  const spring = m.bone('hair_physics', [0, 80, -5])
  const white = new THREE.Color(hair), cool = new THREE.Color(0xb1c1d6)
  function lock(knots: Knot[], out: Point, bone = 0, depth = 0) {
    hairLock(m,knots,out,white,cool,16,5,bone,depth,true)
  }
  // Overlap the roots at the off-centre part. Staple the inner ends to
  // the scalp so wind cannot pull the crown apart in the overhead camera.
  crown(m,hair,cool,spring)
  const sways = [-1, 0, 1].map((s, i) =>
    m.bone(['hair_back_R', 'hair_back', 'hair_back_L'][i], [s * 29, 64, -25], spring),
  )
  for (let layer = 0; layer < 3; layer++) {
    const count = [10, 12, 10][layer]
    for (let i = 0; i < count; i++) {
      const a = (i / (count - 1) - 0.5) * (layer === 2 ? 2.92 : 2.72)
      const s = Math.sin(a),
        c = -Math.cos(a),
        j = Math.sin(i * 2.37 + layer * 3.8),
        l = Math.cos(i * 4.2 + layer)
      const bone = sways[s < -0.55 ? 0 : s > 0.55 ? 2 : 1]
      const pt = (r: number, y: number, q: number, w: number, d: number): Knot => [
        s * r - c * q,
        y,
        c * r + s * q - 5,
        w,
        d,
      ]
      const normal: Point = [s, 0, c]
      if (layer === 0)
        lock(
          [
            pt(26, 71, 0, 5, 4),
            pt(36, 43, -4, 13, 9),
            pt(37, 19, j * 4, 10, 7),
            pt(38 + 2 * j, 10 + 4 * l, 5 * j + 2, 5, 3),
            pt(41 + 4 * j, 2 + 4 * l, j * 8 + 4, 0.04, 0.04),
          ],
          normal,
          bone,
          0.25,
        )
      else if (layer === 1)
        lock(
          [
            pt(26, 91, -6, 5, 4),
            pt(38, 65, -5, 12, 8),
            pt(41, 40, 3 * l, 11.8, 7),
            pt(43, 23 + 6 * j, 5 * l + 2, 7, 4),
            pt(49 + 4 * l, 6 + 8 * j, 10 * l + 6, 0.04, 0.04),
          ],
          normal,
          bone,
          0.12,
        )
      else
        lock(
          [
            [10, 109, 2, 4, 3],
            pt(26, 103, -7 + 3 * l, 14, 8),
            pt(42, 86, -4 + 2 * j, 15.5, 9),
            pt(47, 67, 4 + 4 * l, 13, 8),
            pt(49, 49 + 8 * j, 8 + l * 6, 8, 5),
            pt(53 + 3 * l, 31 + 12 * j, 13 + l * 8, 0.03, 0.03),
          ],
          normal,
          bone,
        )
      if (layer === 2 && i % 2 === 1) {
        lock(
          [
            pt(15, 111, -5, 2, 1),
            pt(36, 99, -9, 6, 4),
            pt(51, 79, -4, 8, 5),
            pt(55, 63, 4, 5, 3),
            pt(58, 53 + 7 * l, 13, 0.03, 0.02),
          ],
          normal,
          bone,
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    const bone = m.bone(s > 0 ? 'hair_side_L' : 'hair_side_R', [s * 36, 65, 22], spring)
    const side: Point = [s * 0.66, 0, 0.78]
    // Short underlayer follows the temple and wraps the mastoid. Keep the
    // ear rim exposed and put only the lower tips on the secondary chain.
    lock(
      [
        [s * 31, 83, 6, 5, 3],
        [s * 39, 63, 9, 13, 5],
        [s * 39, 56, 6, 11, 4.6],
        [s * 38, 48, 1, 7, 4],
        [s * 37, 39, 0, 5, 4],
        [s * 34, 26, 4, 5, 3],
        [s * 30, 17, 11, 0.04],
      ],
      [s, 0, 0.24],
      bone,
      0.17,
    )
    lock(
      [
        [s * 35, 75, -5, 4],
        [s * 41, 53, -5, 9, 5],
        [s * 40, 35, -2, 8, 5],
        [s * 35, 21, 0, 5, 4],
        [s * 31, 9, 7, 0.04],
      ],
      [s, 0, 0.16],
      bone,
      0.09,
    )
    lock(
      [
        [28 * s, 85, 23, 2],
        [37 * s, 59, 29, 5],
        [39 * s, 38, 26, 4],
        [37 * s, 21, 22, 2.5],
        [41 * s, 8, 25, 0.03],
      ],
      side,
      bone,
      0.08,
    )
    lock(
      [
        [26 * s, 88, -18, 2],
        [45 * s, 62, -17, 7],
        [46 * s, 34, -16, 5],
        [43 * s, 18, -14, 3],
        [50 * s, 5, -14, 0.03],
      ],
      [s, 0, -0.25],
      bone,
      0.12,
    )
    lock(
      [
        [s * 25, 86, 19, 6],
        [s * 36, 61, 22, 9.4],
        [s * 35, 30, 21, 8],
        [s * 33, 8, 23, 4],
        [s * 29, -5, 26, 0.04],
      ],
      side,
      bone,
      0.13,
    )
    lock(
      [
        [s * 20, 96, 28, 4],
        [s * 33, 72, 31, 9],
        [s * 34, 49, 30, 6],
        [s * 33, 32, 29, 4],
        [s * 37, 19, 30, 0.03],
      ],
      side,
      bone,
    )
    lock(
      [
        [s * 15, 105, 7, 5],
        [s * 32, 95, 17, 12],
        [s * 42, 77, 15, 13],
        [s * 48, 64, 13, 7],
        [s * 59, 52, 8, 0.03],
      ],
      side,
      bone,
    )
    lock(
      [
        [s * 25, 96, -2, 3],
        [s * 43, 81, 1, 9],
        [s * 49, 66, -4, 8],
        [s * 55, 53, -7, 0.03],
      ],
      side,
      bone,
    )
  }
  const front: Point = [0, 0, 1]
  const fringe = m.bone('hair_fringe', [7, 94, 36], spring)
  const bang = (points: Knot[]) => lock(points, front, fringe)
  bang([
    [6, 104, 22, 1],
    [-12, 91, 47, 5],
    [-19, 75, 51, 4.4],
    [-23, 65, 48, 2.8],
    [-30, 55, 45, 0.035],
  ])
  bang([
    [11, 102, 27, 2],
    [12, 92, 44, 4],
    [12, 78, 51, 4],
    [11, 70, 51, 2.5],
    [16, 62, 44, 0.03],
  ])
  bang([
    [8, 99, 35, 1],
    [7, 86, 52, 3],
    [4, 73, 57, 3.2],
    [1, 60, 56, 2.2],
    [-3, 49, 49, 0.03],
  ])
  bang([
    [12, 108, 7, 4],
    [-11, 107, 22, 15],
    [-32, 91, 26, 15],
    [-44, 68, 22, 9],
    [-59, 54, 14, 0.04],
  ])
  bang([
    [12, 108, 6, 4],
    [-9, 111, 12, 9],
    [-29, 104, 16, 11],
    [-44, 94, 12, 5],
    [-57, 91, 7, 0.04],
  ])
  bang([
    [10, 107, 9, 4],
    [27, 101, 23, 12],
    [39, 85, 24, 11],
    [45, 74, 20, 6],
    [54, 67, 13, 0.04],
  ])
  bang([
    [10, 107, 15, 5],
    [24, 95, 35, 14],
    [30, 76, 39, 10],
    [33, 58, 36, 5],
    [36, 44, 30, 0.03],
  ])
  bang([
    [9, 105, 18, 4],
    [17, 94, 40, 9],
    [22, 79, 45, 8],
    [29, 58, 40, 0.04],
  ])
  bang([
    [10, 106, 14, 4],
    [-8, 101, 35, 14],
    [-24, 83, 42, 13],
    [-35, 60, 37, 10],
    [-49, 46, 23, 0.04],
  ])
  bang([
    [10, 103, 20, 4],
    [-1, 94, 41, 12],
    [-13, 76, 48, 10],
    [-23, 62, 44, 6],
    [-35, 52, 38, 0.03],
  ])
  bang([
    [10, 104, 18, 3],
    [10, 91, 42, 11],
    [6, 73, 50, 8.2],
    [0, 60, 50, 6],
    [-6, 47.6, 44, 0.03],
  ])
  bang([
    [4, 103, 27, 2],
    [-13, 93, 44, 6],
    [-24, 77, 48, 4],
    [-40, 61, 39, 0.04],
  ])
  bang([
    [12, 103, 26, 1],
    [15, 94, 41, 4],
    [17, 80, 48, 3],
    [18, 68, 45, 0.03],
  ])
  bang([
    [8, 101, 31, 1],
    [-1, 89, 50, 4],
    [-7, 76, 54, 3],
    [-18, 64, 49, 0.03],
  ])
  bang([
    [3, 94, 43, 1],
    [3, 83, 51, 3],
    [1, 67, 55, 2],
    [-7.3, 51, 48, 0.04],
  ])
  bang([
    [-8, 101, 31, 1],
    [-25, 89, 44, 3],
    [-34, 73, 44, 2],
    [-45, 61, 30, 0.04],
  ])
  bang([
    [14, 104, 20, 1],
    [26, 92, 43, 3],
    [29, 75, 44, 2],
    [31, 63, 40, 0.04],
  ])
  lock(
    [
      [13, 106, 4, 4],
      [9, 115, 4, 4],
      [0, 120, 1, 2.6],
      [-14, 122, 1, 0.035],
    ],
    front,
  )
  lock(
    [
      [11, 105, 4, 4],
      [20, 112, 5, 3],
      [31, 107, 2, 0.03],
    ],
    front,
  )
  // Tuck the back towards the skull and lower the crown, leaving room
  // over the temples for the ears and over the eyes for the moving fringe.
  for (let i = start * 3; i < m.pos.length; i += 3) {
    const y = m.pos[i + 1],
      z = m.pos[i + 2]
    const crown = ease(y, 48, 114)
    m.pos[i] *= 1 - 0.085 * crown - 0.06 * ease(Math.abs(m.pos[i]), 39, 56)
    m.pos[i + 1] -= 7 * crown
    m.pos[i + 2] = z < 0 ? z * 0.89 : z - 4 * ease(z, 38, 55) * ease(y, 44, 67)
  }
}

function stud(m: Part, x: number, y: number, z: number, r = 2, normal = new V(0, 0, 1)) {
  const q = new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), normal.clone().normalize())
  const start = m.count
  m.oval([0, 0, 0], [r * 1.28, r * 1.28, r * 0.34], edge, plain, 10)
  const dome = new THREE.SphereGeometry(r, 12, 6, 0, tau, 0, Math.PI / 2)
  const pole = m.fromGeometry(dome, (p, u, v) =>
    m.vertex(p.set(p.x, -p.z, p.y + 0.12), new THREE.Color(steel), 1, u, v, metal),
  )
  m.seams.push([pole + 12, pole + 11])
  const p = new V(),
    origin = new V(x, y, z)
  for (let i = start; i < m.count; i++)
    p.fromArray(m.pos, 3 * i)
      .applyQuaternion(q)
      .add(origin)
      .toArray(m.pos, 3 * i)
}
function buckle(m: Part, x: number, y: number, z: number, w: number, h: number, angle = 0) {
  const p = (a: number, b: number, d = 0): Point => [
    x + a * Math.cos(angle) - b * Math.sin(angle),
    y + a * Math.sin(angle) + b * Math.cos(angle),
    z + d,
  ]
  const path: Point[] = []
  const radius = Math.min(3.25, h * 0.48, w * 0.48)
  for (let corner = 0; corner < 4; corner++) {
    const signX = corner === 0 || corner === 3 ? 1 : -1,
      signY = corner < 2 ? 1 : -1
    for (let j = 0; j <= 4; j++) {
      const a = ((corner + j / 4) * Math.PI) / 2
      path.push(p(signX * (w - radius) + radius * Math.cos(a), signY * (h - radius) + radius * Math.sin(a)))
    }
  }
  m.sweep(
    path.map((p) => [...p, 1.55, 1.5]),
    steel,
    metal,
    [0, 0, 1],
    12,
    4,
    0.66,
    true,
  )
  m.line([p(0, 0, 1), p(w + 2, 0, 1)], 1.35, steel)
}

function pocket(m: Part, x: number, y: number, z: number, w: number, h: number, d: number, c = hide, yaw = 0) {
  const start = m.pos.length
  const flap = c === hide ? 0x865c43 : 0x383c44
  m.oval([x, y, z], [w, h, d], c, leather, 18, 0.33)
  m.oval([x, y + h * 0.44, z + d * 0.67], [w * 1.02, h * 0.55, d * 0.52], dark, plain, 12, 0.36)
  m.oval([x, y + h * 0.5, z + d * 0.76], [w * 1.02, h * 0.55, d * 0.55], flap, leather, 18, 0.4)
  m.line(
    [
      [x - w * 0.86, y + h * 0.45, z + d * 1.27],
      [x - w * 0.74, y + h * 0.18, z + d * 1.28],
      [x, y + h * 0.12, z + d * 1.3],
      [x + w * 0.74, y + h * 0.18, z + d * 1.28],
      [x + w * 0.86, y + h * 0.45, z + d * 1.27],
    ],
    0.6,
    c === hide ? trim : 0x52565d,
  )
  stud(m, x, y + h * 0.37, z + d * 1.34, w * 0.15)
  if (yaw) {
    const center = new V(x, y, z),
      axis = new V(0, 1, 0),
      p = new V()
    for (let i = start; i < m.pos.length; i += 3)
      p.fromArray(m.pos, i).sub(center).applyAxisAngle(axis, yaw).add(center).toArray(m.pos, i)
  }
}

function palm(m: Part, s: number, forearm?: THREE.Bone) {
  const parent = forearm ? m.bone('wrist', [0,0,0], 0, forearm) : 0
  const rows: Ring[] = [
    [-2,11.6,11.6], [2,11.7,11.45], [7,13.2,10.7], [12,14.9,9.45],
    [18,15.85,8.3], [22,15.9,7.3], [25,15.4,5.8], [27,14.85,3.2], [28,14,0.025],
  ]
  const tint = new THREE.Color(0xe18c69)
  const start = m.grid(80,30,(u,v)=>{
    const t=v*30-2, a=tau*u, side=Math.cos(a), front=Math.sin(a), f=ease(t,0,16)
    const x=measure(rows,t,1)*pow(side,1-0.33*f)
    const normal=pow(front,1-0.33*f)
    const thumb=bump(side*s+0.86,0.41)*bump(t-12,7.5)*ease(t,-2,5)
    const knuckle=0.5-0.5*Math.cos(tau*x/7.65)
    const crest=knuckle*bump(t-22,4.4)
    const tendons=bump(t-13,8)*(0.5-0.5*Math.cos(tau*x/(5+2.65*f)))
    const y=-t+ease(t,13,27)*(0.095*s*x+0.008*x*x-1.23*knuckle)
    const z=normal*measure(rows,t,2)-0.007*x*x*f
      +Math.max(0,front)*(1.1*crest+0.59*tendons)*ease(t,-2,5)-thumb*2.2
    const p=new V(x-s*thumb*4.7,y,z)
    const seam=bump(t-4.6-0.08*x,0.9)*Math.max(0,-front)
    const c=skinColor.clone().lerp(tint,0.15*crest+0.09*thumb+0.12*seam)
    m.vertex(p,c,1-0.075*(1-knuckle)*ease(t,16,26)-0.048*seam,u,v,epidermis)
    if (parent) m.weight(m.count-1,parent,1-ease(t,-2,9))
  })
  for (let i=0;i<=30;i++) m.seams.push([start+81*i,start+81*i+80])
}

type HandFinish = {color:number; tile:number}
function hand(m: Part, s: number, style: 'bare' | 'fingerless' | 'reinforced' = 'fingerless', finish?: HandFinish, forearm?: THREE.Bone) {
  const side = s === 1 ? 'L' : 'R'
  if (style === 'bare') palm(m,s,forearm)
  else m.body(
    [
      [6, 12, 12],
      [0, 12, 11],
      [-6, 13, 10],
      [-14, 15.6, 9],
      [-20, 16.5, 8.4],
      [-25, 16, 7],
      [-28, 14, 5],
    ],
    0x27252b,
    leather,
    28,
    0.76,
    (p, a) => {
      p.y += Math.sin(a) * 1.4 + p.x * s * 0.08
      p.z -= 0.008 * p.x * p.x
    },
  )
  if (style !== 'bare' && !finish)
    m.body(
      [
        [10, 13, 14],
        [7, 14, 15],
        [2, 14, 14],
        [-3, 13, 13],
      ],
      edge,
      leather,
      24,
    )
  if (style !== 'bare') m.oval([-s * 9, -12, -2], [8, 11, 8], 0x302a2a, leather, 20)
  if (style === 'reinforced' && !finish) {
    for (const x of [-11, -4, 4, 11]) m.oval([x, -21, 8 - 0.007 * x * x], [3.4, 4, 2], 0xc99957, metal, 12)
  }
  if (style !== 'bare' && !finish) m.oval([0, -15, 7.5], [12.8, 9, 3], 0x513932, leather, 16, 0.59)
  for (let j = 0; j < 5; j++) {
    const thumb = j === 4,
      x = s * (j - 1.5) * 7.65
    const name = ['index', 'middle', 'ring', 'little', 'thumb'][j] + '_' + side
    const start = thumb ? new V(-s * 10, -9, -2) : new V(x, -23 + 0.11 * x * s, -0.007 * x * x)
    const length = [26, 29, 26, 21, 25][j],
      width = [3.76, 3.96, 3.74, 3.32, 4.92][j]
    const path = thumb
      ? new THREE.CatmullRomCurve3([start, new V(-s * 16.6, -15.5, -4.6), new V(-s * 22, -23, -8), new V(-s * 24, -32, -11)])
      : new THREE.CatmullRomCurve3([
          start,
          start.clone().add(new V(0.046 * x, -length * 0.42, -0.25)),
          start.clone().add(new V(0.074 * x, -length * 0.75, -0.95)),
          start.clone().add(new V(0.069 * x, -length, -2.1 - j * 0.4)),
        ])
    const b0 = m.bone(name + '_1', start.toArray())
    const b1 = m.bone(name + '_2', path.getPoint(0.43).toArray(), b0)
    const b2 = m.bone(name + '_3', path.getPoint(0.76).toArray(), b1)
    // One continuous surface per digit. Blend both sides of each knuckle.
    const rings: Frame[] = []
    const count = 28,
      n = 16
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        direction = path.getTangent(t)
      const r =
        width *
        (1 - 0.23 * t + 0.09 * bump(t - 0.43, 0.07) + 0.068 * bump(t - 0.76, 0.052)
          + 0.065*bump(t-0.88,0.074) - 0.035*bump(t-0.59,0.07)) *
        Math.sqrt(Math.max(0.001, 1 - Math.max(0, (t - 0.86) / 0.14) ** 2))
      const u = new V(0, 0, 1).cross(direction).normalize(),
        v = direction.clone().cross(u)
      const crease = bump(t-0.39,0.028)+bump(t-0.71,0.024)
      rings.push({ p: path.getPoint(t), u: u.multiplyScalar(r), v: v.multiplyScalar(r * 1.09), light:1-0.105*crease })
    }
    const first = m.count
    m.loft(rings, style === 'reinforced' ? (finish ? 0x251f20 : 0x573a2a) : skin, style === 'reinforced' ? leather : epidermis, n)
    const gloveStart = m.count
    if (style !== 'bare' && !finish)
      m.loft(
        rings
          .slice(0, thumb ? 13 : 10)
          .map(({ p, u, v }) => ({ p, u: u.clone().multiplyScalar(1.13), v: v.clone().multiplyScalar(1.14) })),
        dark,
        leather,
        n,
      )
    for (let i = first; i < m.count; i++) {
      const covered = i >= gloveStart
      const row = Math.floor((i - (covered ? gloveStart : first)) / (n + 1))
      const last = covered ? (thumb ? 12 : 9) : count
      const t = (row <= last ? row : i < (covered ? m.count : gloveStart) - n ? 0 : last) / count
      if (t < 0.28) m.weight(i, b0, ease(t, 0, 0.23))
      else if (t < 0.6) m.weight(i, b1, ease(t, 0.31, 0.56), b0)
      else m.weight(i, b2, ease(t, 0.64, 0.87), b1)
    }
    if (finish) {
      for (const [a,b,bone] of [[1,12,b0],[13,20,b1],[21,28,b2]]) {
        const start=m.count
        const plate=rings.slice(a,b+1).map(({p,u,v},i)=>({
          p, u:u.clone().multiplyScalar(1.045), v:v.clone().multiplyScalar(1.15),
          light:i===0 || i===b-a ? 0.65 : 1,
        }))
        m.loft(plate,finish.color,finish.tile,12,0.82)
        m.bindFrom(start,bone)
      }
    } else if (style !== 'reinforced') {
      // The nail follows the distal phalanx and the curvature of the pad.
      const start=m.count
      m.grid(10,8,(u,v)=>{
        const w=2*u-1
        const t=mix(0.765+0.041*w*w,0.962-0.034*w*w,v)*count
        const k=Math.floor(t), a=rings[k], b=rings[k+1]
        const theta=(thumb ? -s*0.81 : 0)+w*0.75
        const p=a.p.clone().lerp(b.p,t-k)
        p.addScaledVector(a.u.clone().lerp(b.u,t-k),Math.sin(theta)*1.04)
        p.addScaledVector(a.v.clone().lerp(b.v,t-k),Math.cos(theta)*1.04)
        const c=new THREE.Color(0xf6b99c).lerp(new THREE.Color(0xffe3cb),ease(v,0.54,0.95))
        m.vertex(p,c,1-0.08*w*w,u,v,epidermis)
      },true)
      m.bindFrom(start,b2)
    }
  }
}

export {
  Part,
  V,
  tau,
  pow,
  mix,
  ease,
  bump,
  measure,
  fabricMaps,
  skinMaterial,
  cloth,
  leather,
  plain,
  rib,
  metal,
  silk,
  gem,
  epidermis,
  chitin,
  coatedLens,
  luminous,
  mail,
  oxide,
  rock,
  hoodie,
  pants,
  hide,
  trim,
  dark,
  edge,
  steel,
  skin,
  bone,
  face,
  mane,
  hand,
  stud,
  buckle,
  pocket,
  type Joint,
  type Point,
  type Ring,
  type Knot,
  type Deform,
  type Vec,
  type FaceCut,
}

export interface Outfit {
  belt(m: Part, joints: HumanoidJoints): void
  shirt(m: Part, chest: THREE.Bone, hips: THREE.Bone, joints: HumanoidJoints): void
  // Unbroken skin can run from the trunk to the wrists and ankles. Separate
  // mounts are only needed for garments or armour with their own geometry.
  torso?(m: Part, joints: HumanoidJoints): void
  upper?(m: Part, s: number, elbow: THREE.Bone, shoulder: THREE.Bone): void
  wrist?(m: Part, s: number): void
  glove(m: Part, s: number, forearm: THREE.Bone): void
  thigh?(m: Part, s: number, knee: THREE.Bone, hips: THREE.Bone): void
  shin?(m: Part, leg: THREE.Bone): void
  shoe(m: Part, s: number): void
  headwear?(m: Part, crown: number): void
  coversCrown?: boolean
}

export type Pose = 'A' | 'T' | 'IDLE'
type Proportions = {
  height?: number
  armX?: number
  thighX?: number
  idleSpread?: number
  neckColor?: number
  springs?: Spring[]
  skinTone?: number
  random?: () => number
  layout?: (joints: HumanoidJoints) => void
  neck?: (m: Part) => void
  measureAll?: boolean
}
type Spring = readonly [name: string, frequency: number, limit: number]
/** Local +Z forward, +X anatomical left. Positions and geometry are in metres.
 * The 19 public joint aliases reference the humanoid skeleton directly. */
export function createHumanoid(name: string, outfit: Outfit, sculpt: (m: Part) => void, shape: Proportions = {}) {
  const root = new THREE.Group(),
    joints = {} as HumanoidJoints
  root.name = name
  const pulse = { value: 1 }
  const material = skinMaterial(pulse)
  const parts: { group: THREE.Bone; draw: (part: Part) => void; part: Part; offset: Vec }[] = []
  function joint(
    name: Joint,
    parent: THREE.Object3D,
    position: Point,
    draw?: (p: Part) => void,
    origin: Point = [0, 0, 0],
  ) {
    const group = new THREE.Bone()
    group.position.set(...position)
    group.name = humanoidNames[name]
    parent.add(group)
    joints[name] = group
    if (draw) {
      const part = new Part()
      parts.push({ group, part, draw, offset: new V(...origin) })
    }
    return group
  }
  const hips = joint('hips', root, [0, 330, 0], (m) => outfit.belt(m, joints), [0, 330, 0])
  const spine = joint('spine', hips, [0, 28, 0], (m) => outfit.shirt(m, joints.chest, hips, joints), [0, 358, 0])
  const chest = joint('chest', spine, [0, 88, 0], (m) => outfit.torso?.(m, joints), [0, 446, 0])
  const neck = joint('neck', chest, [0, 98, 0], (m) => {
    if (shape.neck) return shape.neck(m)
    const rows: Ring[] = []
    for (let y = 42; y >= -10; y -= 2) {
      const flare = Math.max(0, 25 - y) ** 2
      rows.push([y, 16 + 0.011 * flare, 16 + 0.008 * flare, -2, 0, 0.7 + 0.24 * ease(29 - y, 0, 20)])
    }
    m.body(rows, shape.neckColor ?? skin, shape.neckColor === undefined ? epidermis : cloth, 40)
  })
  const head = joint(
    'head',
    neck,
    [0, 28, 3],
    (m) => {
      sculpt(m)
    },
    [0, 14, 0],
  )
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? 1 : -1
    const shoulder = joint(`shoulder_${side}`, chest, [s * 23, 87, 0])
    const arm = joint(`upperArm_${side}`, shoulder, [s * ((shape.armX ?? 69) - 23), -15, 0], (m) =>
      outfit.upper?.(m, s, joints[`forearm_${side}`], shoulder),
    )
    arm.rotation.z = s * 0.8
    const elbow = joint(`forearm_${side}`, arm, [0, -94, 0], (m) => outfit.wrist?.(m, s))
    // Roll around the long axis after bending. A neutral wrist keeps the
    // middle metacarpal in line with the radius in every inspection pose.
    elbow.rotation.set(-0.07, s * 0.58, s * 0.018, 'ZXY')
    const hand = joint(`hand_${side}`, elbow, [0, -94, 0], (m) => outfit.glove(m, s, elbow))
    // Rest pose keeps the third metacarpal in line with the radius.
    hand.rotation.z = 0
    const leg = joint(`thigh_${side}`, hips, [s * (shape.thighX ?? 35), -1, 0], (m) => outfit.thigh?.(m, s, joints[`shin_${side}`], hips))
    leg.rotation.z = s * 0.09
    const knee = joint(`shin_${side}`, leg, [0, -145, 0], (m) => outfit.shin?.(m, leg))
    knee.rotation.z = -s * 0.045
    const foot = joint(`foot_${side}`, knee, [0, -145, 0], (m) => outfit.shoe(m, s))
    foot.rotation.z = -s * 0.045
    foot.rotation.y = s * 0.13
    foot.rotation.order = 'ZXY'
  }
  shape.layout?.(joints)
  const tint = shape.skinTone === undefined ? null : new THREE.Color(shape.skinTone)
  for (const { draw, part } of parts) {
    draw(part)
    if (!tint) continue
    // The antialiased lip edge blends into the character's own complexion.
    for (let i = 0; i < part.count; i++) if (part.surface[i] === epidermis || part.surface[i] === lipLine) {
      part.rgb[i*3] *= tint.r / skinColor.r
      part.rgb[i*3+1] *= tint.g / skinColor.g
      part.rgb[i*3+2] *= tint.b / skinColor.b
    }
  }
  // Measure the sculpted crown and both soles, including the rest pose rotations.
  root.updateMatrixWorld(true)
  let floor = Infinity,
    top = -Infinity
  const p = new V()
  for (const { group, part, offset } of parts) {
    if (!shape.measureAll && group !== head && !group.name.endsWith('Foot')) continue
    for (let i = 0; i < part.pos.length; i += 3) {
      p.fromArray(part.pos, i).sub(offset).applyMatrix4(group.matrixWorld)
      floor = Math.min(floor, p.y)
      top = Math.max(top, p.y)
    }
  }
  const height = shape.height ?? 1.75
  const scale = height / (top - floor)
  hips.position.y -= floor
  for (const group of Object.values(joints)) group.position.multiplyScalar(scale)
  root.updateMatrixWorld(true)
  const bones = Object.values(joints)
  // Equipment sockets belong to the skeleton, even under outfits without cords.
  function socket(parent: THREE.Bone, name: string, p: Point) {
    const b = new THREE.Bone()
    b.name = name
    b.position.set(...p).multiplyScalar(scale)
    parent.add(b)
    bones.push(b)
  }
  socket(hips, 'amulet', [-52, 17, 37])
  socket(chest, 'cord_L', [20, 87, 50])
  socket(chest, 'cord_R', [-20, 87, 50])
  const meshes = parts.map(({ group, part, offset }) => part.finish(group, material, scale, offset, bones))
  root.updateMatrixWorld(true)
  const skeleton = new THREE.Skeleton(bones)
  for (const mesh of meshes) {
    if (!mesh) continue
    mesh.bind(skeleton, mesh.matrixWorld)
    mesh.frustumCulled = false
  }
  root.updateMatrixWorld(true)
  const headIndex = parts.findIndex((p) => p.group === head)
  const faceData = parts[headIndex].part.faceData
  const headMesh = meshes[headIndex]!
  // The clear front lens shares vertex buffers with the deforming head,
  // but has its own transparent pass, ahead of the iris and pupil.
  const lens = new THREE.BufferGeometry()
  for (const [name, a] of Object.entries(headMesh.geometry.attributes)) lens.setAttribute(name, a)
  lens.setIndex(faceData.glass)
  const gloss = material.clone()
  // The moving corneal normals carry the reflection across the iris.
  gloss.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 fibre;\n'+shader.vertexShader.replace(
      '#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=fibre;')
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eyeLight=vec3(-.4,.6,.7);
      #if NUM_DIR_LIGHTS > 0
        eyeLight=directionalLights[0].direction;
      #endif
      vec3 halfAngle=normalize(eyeLight+geometryViewDir+vec3(.0001));
      float spot=smoothstep(.974,.993,dot(normal,halfAngle));
      outgoingLight=totalSpecular*.1+vec3(spot)*min(1.,totalDiffuse.g*1.4);
      #include <opaque_fragment>
    `)
  }
  gloss.opacity = 0.86
  gloss.transparent = true
  gloss.depthWrite = false
  gloss.blending = THREE.AdditiveBlending
  const reflection = new THREE.SkinnedMesh(lens, gloss)
  reflection.name = 'Cornea'
  reflection.receiveShadow = true
  reflection.frustumCulled = false
  if (faceData.glass.length) head.add(reflection)
  else lens.dispose()
  reflection.bind(skeleton, headMesh.matrixWorld)
  root.updateMatrixWorld(true)
  const eyes = new EyeController(joints, headMesh.geometry, faceData, scale, shape.random)
  const secondary = createSecondaryMotion(joints, shape.springs)
  const wind = new V()
  const rest = bones
    .filter((b) => Object.values(joints).includes(b) || /_[LR]_[123]$/.test(b.name))
    .map((b) => ({ b, p: b.position.clone(), q: b.quaternion.clone() }))
  let pose: Pose = 'A',
    clock = 0
  function setPose(next: Pose) {
    pose = next
    eyes.idleGaze = pose === 'IDLE'
    for (const { b, p, q } of rest) {
      b.position.copy(p)
      b.quaternion.copy(q)
    }
    for (const side of ['L', 'R'] as const) {
      const s = side === 'L' ? 1 : -1
      if (next === 'T') {
        joints[`upperArm_${side}`].rotation.set(0, 0, (s * Math.PI) / 2)
        joints[`forearm_${side}`].rotation.set(0, (s * Math.PI) / 2, 0)
      } else if (next === 'IDLE') {
        // Resting cascade. The little and ring fingers close more than the
        // index. Flexion is distributed across MCP, PIP and DIP joints.
        for (const [i, digit] of ['index','middle','ring','little','thumb'].entries()) {
          const curl = [0.43, 0.57, 0.7, 0.79, 0.22][i]
          for (const [segment, share] of [0.33, 0.46, 0.21].entries()) {
            const b = skeleton.getBoneByName(`${digit}_${side}_${segment+1}`)!
            b.rotation.x = curl * share
          }
        }
      }
    }
    if (next === 'IDLE') breathe()
    root.updateMatrixWorld(true)
  }
  const chestY = chest.position.y, shoulderY = joints.shoulder_L.position.y
  const chestPitch = chest.rotation.x, neckPitch = neck.rotation.x
  function breathe() {
    const inhale = Math.sin(1.67 * clock) + 0.16 * Math.sin(3.34 * clock - 0.6)
    chest.position.y = chestY + 1.12 * inhale * scale
    chest.rotation.x = chestPitch - 0.011 * inhale
    neck.rotation.x = neckPitch + 0.008 * inhale
    head.rotation.y = 0.024 * Math.sin(0.79 * clock)
    for (const s of [-1, 1] as const) {
      const suffix = s > 0 ? 'L' : 'R'
      joints[`shoulder_${suffix}`].position.y = shoulderY + 1.06 * inhale * scale
      joints[`upperArm_${suffix}`].rotation.set(0.055 * s, 0, s * ((shape.idleSpread ?? 0.217) + 0.014 * inhale))
      joints[`forearm_${suffix}`].rotation.set(-0.176 - 0.015 * inhale, s * 1.25, s * 0.012)
    }
  }
  function update(dt: number, detail: 'full' | 'distant' = 'full') {
    if (!Number.isFinite(dt) || dt <= 0) return
    clock += dt
    if (pose === 'IDLE') breathe()
    // At map scale faces span only a few pixels. Keep accessory springs
    // live without deforming the facial and cloth buffers on the CPU.
    if (detail === 'distant') {
      secondary(dt, wind)
      for (const {mesh} of mounts) {
        if (mesh && clothPanels.get(mesh.geometry)?.some(panel=>panel.layer==='harness'))
          clothUpdates.get(mesh.geometry)?.(dt,wind)
      }
      return
    }
    eyes.update(dt)
    secondary(dt, wind)
    for (const {mesh} of mounts) {
      if (mesh) clothUpdates.get(mesh.geometry)?.(dt,wind)
    }
    root.updateMatrixWorld(true)
    contacts()
  }
  const crown = top - 558
  const mounts = parts
    .map(({ group, offset, draw }, i) => ({
      group,
      offset,
      draw,
      mesh: meshes[i],
      bind: group.matrixWorld.clone(),
    }))
    .filter(({ group }) => group !== neck && group !== head)
  const contacts = garmentContacts(joints, mounts, clothPanels, scale)
  // Use the original A-pose matrices even when swapping during an external clip.
  // Keep the face buffers, gaze, fingers, secondary bones and PBR atlas alive.
  const headBind = head.matrixWorld.clone()
  // Omit locks enclosed by the helmet from both colour and shadow passes.
  const indices = headMesh.geometry.index!
  const fullHead = indices.array.slice()
  const attributes = headMesh.geometry.attributes
  const helmetHead = fullHead.slice()
  let visible = 0
  for (let i = 0; i < fullHead.length; i += 3) {
    if (
      attributes.surface.getX(fullHead[i]) === silk &&
      Math.min(...[0, 1, 2].map((j) => attributes.position.getY(fullHead[i + j]))) > (68 - 14) * scale
    )
      continue
    for (let j = 0; j < 3; j++) helmetHead[visible++] = fullHead[i + j]
  }
  let hat: THREE.SkinnedMesh | undefined
  function headwear() {
    indices.array.set(outfit.coversCrown ? helmetHead : fullHead)
    indices.needsUpdate = true
    headMesh.geometry.setDrawRange(0, outfit.coversCrown ? visible : fullHead.length)
    if (hat) {
      hat.removeFromParent()
      hat.geometry.dispose()
      hat = undefined
    }
    if (!outfit.headwear) return
    const part = new Part()
    outfit.headwear(part, crown)
    hat = part.finish(head, material, scale, new V(0, 14, 0), bones)!
    hat.name = 'Headwear'
    hat.bind(skeleton, headBind)
    hat.frustumCulled = false
  }
  headwear()
  function equip(next: Outfit) {
    if (outfit === next) return
    outfit = next
    for (const mount of mounts) {
      mount.mesh?.removeFromParent()
      mount.mesh?.geometry.dispose()
      const part = new Part()
      mount.draw(part)
      const mesh = part.finish(mount.group, material, scale, mount.offset, bones)
      mount.mesh = mesh
      if (!mesh) continue
      mesh.bind(skeleton, mount.bind)
      mesh.frustumCulled = false
    }
    headwear()
    root.updateMatrixWorld(true)
  }
  return {
    root,
    height,
    joints,
    skeleton,
    eyes,
    wind,
    pulse,
    scale,
    getPose: () => pose,
    setPose,
    setExpression: (state: Expression) => eyes.setExpression(state),
    update,
    equip,
    dispose() {
      root.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose()
      })
      skeleton.dispose()
      material.map?.dispose()
      material.normalMap?.dispose()
      material.roughnessMap?.dispose()
      material.dispose()
      gloss.dispose()
    },
  }
}

/**
 * Optional damped follow-through. Call the returned function after animating
 * the primary joints. No clock, listener or renderer is installed on the model.
 */
export function createSecondaryMotion(joints: HumanoidJoints, additional: Spring[] = []) {
  const springs: Spring[] = [
    ['hair_physics', 18, 0.036],
    ['hair_back', 15, 0.12],
    ['hair_back_L', 17, 0.1],
    ['hair_back_R', 16, 0.1],
    ['hair_side_L', 20, 0.072],
    ['hair_side_R', 21, 0.072],
    ['hair_fringe', 23, 0.042],
    ['cord_L', 18, 0.075],
    ['cord_R', 19, 0.075],
    ['amulet', 14, 0.19],
    ['satchel', 11, 0.15],
    ['phial', 15, 0.22],
    ['kerchief_L', 12, 0.26],
    ['kerchief_R', 14, 0.23],
    ...additional,
  ]
  const state = springs.flatMap(([name, frequency, limit]) => {
    const bone = joints.hips.getObjectByName(name)
    if (!bone) return []
    const parent = bone.parent!
    return {
      bone,
      parent,
      frequency,
      limit,
      angle: new V(),
      speed: new V(),
      previous: parent.getWorldQuaternion(new THREE.Quaternion()),
      origin: bone.getWorldPosition(new V()),
      velocity: new V(),
    }
  })
  const turn = new THREE.Quaternion(),
    inverse = new THREE.Quaternion()
  const delta = new V(),
    point = new V(),
    velocity = new V()
  let phase = 0
  const breeze = new V()
  return (seconds: number, wind?: Vec) => {
    phase += Math.max(0, Math.min(0.1, seconds))
    if (!(seconds > 0)) return
    const dt = Math.min(0.06, seconds)
    const steps = Math.ceil(dt * 120),
      h = dt / steps
    for (const { bone, parent, frequency, limit, angle, speed, previous, origin, velocity: last } of state) {
      parent.getWorldQuaternion(inverse).invert()
      turn.multiplyQuaternions(inverse, previous)
      previous.copy(inverse).invert()
      bone.getWorldPosition(point)
      velocity.subVectors(point, origin).multiplyScalar(1 / dt)
      origin.copy(point)
      delta.subVectors(velocity, last).applyQuaternion(inverse).clampLength(0, 3)
      last.copy(velocity)
      // Reset after a teleport or a paused simulation instead of injecting a large impulse.
      if (seconds > 0.1 || velocity.lengthSq() > 144) {
        angle.setScalar(0)
        speed.setScalar(0)
      } else {
        speed.x += delta.z * 0.62
        speed.z -= delta.x * 0.62
        delta.set(turn.x, turn.y, turn.z).multiplyScalar(turn.w < 0 ? -1 : 1)
        angle.addScaledVector(delta, 1.24)
        breeze.set(0, 0, 0)
        if (wind && /^(hair|cape|cord_|amulet|satchel|phial|kerchief_)/.test(bone.name)) {
          breeze.copy(wind).applyQuaternion(inverse)
          const gust = 0.49 + 0.24 * Math.sin(phase * 2.7 + frequency) + 0.17 * Math.sin(phase * 4.7 + 0.02 * origin.x)
          breeze
            .set(-breeze.z, 0.16 * breeze.x, breeze.x)
            .multiplyScalar(limit * gust * (/^(amulet|satchel|phial)/.test(bone.name) ? 0.32 : 1))
            .clampLength(0, limit * 0.8)
        }
        for (let i = 0; i < steps; i++) {
          speed
            .addScaledVector(breeze, frequency * frequency * h)
            .addScaledVector(angle, -frequency * frequency * h)
            .multiplyScalar(Math.exp(-frequency * 1.12 * h))
          angle.addScaledVector(speed, h).clampLength(0, limit)
        }
      }
      bone.rotation.set(angle.x, angle.y, angle.z)
    }
  }
}
