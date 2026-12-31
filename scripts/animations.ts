import * as T from 'three'
import type { Animation, Document, Node } from '@gltf-transform/core'
import { createEelceModel } from '../src/entities/models/EelceModel'
import { createUALRetargeter } from '../src/entities/models/UALRetarget'

export function boneName(name: string) {
  const clean = name.replace(/^DEF-/, '').replace(/^f_/, '').toLowerCase()
  const torso: Record<string, string> = { hips: 'pelvis', neck: 'neck_01', head: 'Head' }
  if (Object.hasOwn(torso, clean)) return torso[clean]
  return clean.replace(/^spine\.00(\d)$/, 'spine_0$1')
    .replace(/\.([lr])$/, '_$1').replace(/\.(0\d)_/, '_$1_')
    .replace(/^upper_arm_/, 'upperarm_').replace(/^shoulder_/, 'clavicle_')
    .replace(/^forearm_/, 'lowerarm_').replace(/^shin_/, 'calf_')
}

export function identifier(name: string) {
  const key = name.normalize('NFKD').split(/[^a-zA-Z0-9]+/).filter(Boolean)
    .map(word => word[0].toUpperCase() + word.slice(1)).join('')
  if (!key) throw new Error('Nombre vacío')
  return /^\d/.test(key) ? 'Asset' + key : key
}

export function clipName(name: string) {
  const key = identifier(name.split('|').at(-1)!)
  return ({ WalkLoop: 'Walk', JogFwdLoop: 'Run', PistolAimNeutral: 'PistolAim', ClimbUp1m: 'ClimbUp1M' } as Record<string,string>)[key] ?? key
}

function channelSampler(animation: Animation, bones: Map<Node, T.Bone>) {
  const times = new Set<number>()
  const steps: ((time: number) => void)[] = []
  for (const channel of animation.listChannels()) {
    const source = channel.getTargetNode()!
    const bone = bones.get(source)!
    const path = channel.getTargetPath()
    const sampler = channel.getSampler()!
    const input = sampler.getInput()!.getArray()!
    for (const t of input) times.add(t)
    // Keep the bind transform of root/armature, including axis conversion.
    if (path === 'weights' || !bone || !bone.parent || bone.name === 'root') continue
    const out = Array.from(sampler.getOutput()!.getArray()!)
    const target = path === 'rotation' ? bone.quaternion : path === 'translation' ? bone.position : bone.scale
    const n = path === 'rotation' ? 4 : 3
    const mode = sampler.getInterpolation()
    let i = 0
    const v = new Array<number>(n)
    steps.push(time => {
      while (i+1 < input.length && input[i+1] <= time) i++
      const j = Math.min(input.length - 1, i+1)
      const dt = input[j] - input[i]
      const t = dt && mode !== 'STEP' ? Math.max(0, (time - input[i]) / dt) : 0
      if (mode === 'CUBICSPLINE') {
        for (let k=0;k<n;k++) {
          const a = n*(3*i+1)+k, b = n*(3*j+1)+k
          v[k] = (1+2*t)*(1-t)**2*out[a] + t*(1-t)**2*dt*out[a+n] +
            (3-2*t)*t*t*out[b] + (t-1)*t*t*dt*out[b-n]
        }
      } else if (path === 'rotation') {
        T.Quaternion.slerpFlat(v, 0, out, i*n, out, j*n, t)
      } else for (let k=0;k<n;k++) v[k] = out[i*n+k]*(1-t) + out[j*n+k]*t
      target.fromArray(v)
      if (target instanceof T.Quaternion) target.normalize()
    })
  }
  return { times: [...times].sort((a,b)=>a-b), steps }
}

const literal = (values: number[]) => 'new Float32Array([' + values.map(v => {
  if (!Number.isFinite(v)) throw new Error('Muestra de animación no finita')
  return Number(v.toPrecision(8))
}).join(',') + '])'

export function makeAnimator() {
  const target = createEelceModel()
  const joints = target.skeleton.bones.filter(b => Object.values(target.joints).includes(b) || /_[LR]_[123]$/.test(b.name))
  const rest = target.joints.hips.position.clone()
  function compile(doc: Document, animation: Animation, name: string) {
    const bones = new Map<Node, T.Bone>()
    for (const node of doc.getRoot().listNodes()) {
      const bone = new T.Bone()
      bone.name = boneName(node.getName())
      bone.position.fromArray(node.getTranslation())
      bone.quaternion.fromArray(node.getRotation())
      bone.scale.fromArray(node.getScale())
      bones.set(node, bone)
    }
    for (const [node, bone] of bones) {
      const parent = node.getParentNode()
      if (parent) bones.get(parent)!.add(bone)
    }
    for (const bone of bones.values()) if (!bone.parent) bone.updateMatrixWorld(true)
    const source = new T.Skeleton([...bones.values()])
    const apply = createUALRetargeter(source, target)
    const { times, steps } = channelSampler(animation, bones)
    if (!times.length) throw new Error('Clip vacío ' + name)
    const rotations = joints.map(() => [] as number[])
    const position: number[] = []
    for (const t of times) {
      for (const sample of steps) sample(t)
      apply()
      // Horizontal locomotion belongs to Rapier. Preserve vertical pose
      // (crouch, step, jump) relative to the CharacterCore bind height.
      position.push(rest.x, target.joints.hips.position.y, rest.z)
      joints.forEach((joint, i) => {
        const q = joint.quaternion.clone().normalize(), values = rotations[i]
        if (values.length && q.dot(new T.Quaternion().fromArray(values, values.length-4)) < 0)
          q.set(-q.x,-q.y,-q.z,-q.w)
        values.push(...q.toArray())
      })
    }
    source.dispose()
    const tracks = joints.map((b,i) => "  new QuaternionKeyframeTrack('" + b.name + ".quaternion', times, " + literal(rotations[i]) + "),")
    return [
      "import { AnimationClip, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three'",
      'const times = ' + literal(times),
      "export const " + name + " = new AnimationClip('" + name + "', -1, [",
      "  new VectorKeyframeTrack('Hips.position', times, " + literal(position) + "),",
      ...tracks, "])", 'export default ' + name, '',
    ].join('\n')
  }
  return { compile, dispose: target.dispose }
}
