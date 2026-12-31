import * as THREE from 'three'
import type { HumanoidJoints, Joint } from './CharacterCore.ts'

export const ualNames: Record<Joint, string> = {
  hips: 'pelvis',
  spine: 'spine_01',
  chest: 'spine_03',
  neck: 'neck_01',
  head: 'Head',
  shoulder_L: 'clavicle_l',
  upperArm_L: 'upperarm_l',
  forearm_L: 'lowerarm_l',
  hand_L: 'hand_l',
  shoulder_R: 'clavicle_r',
  upperArm_R: 'upperarm_r',
  forearm_R: 'lowerarm_r',
  hand_R: 'hand_r',
  thigh_L: 'thigh_l',
  shin_L: 'calf_l',
  foot_L: 'foot_l',
  thigh_R: 'thigh_r',
  shin_R: 'calf_r',
  foot_R: 'foot_r',
}

type Target = { joints: HumanoidJoints; skeleton: THREE.Skeleton; setPose(pose: 'T'): void }

// Quaternius GLB, Unreal-Godot export. Keep the source scene at the origin.
// Use absolute rotations relative to the bind pose, so spine_02 motion is
// inherited by Chest even though there is no corresponding local track.
export function createUALRetargeter(source: THREE.Skeleton, target: Target) {
  const bind = (rig: THREE.Skeleton, bone: THREE.Bone) => rig.boneInverses[rig.bones.indexOf(bone)].clone().invert()
  const required = (name: string) => {
    const bone = source.getBoneByName(name)
    if (!bone) throw new Error('Missing UAL joint ' + name)
    return bone
  }
  const pelvis = required('pelvis')
  const origin = new THREE.Vector3().setFromMatrixPosition(bind(source, pelvis))
  const hips = target.joints.hips
  const rest = new THREE.Vector3().setFromMatrixPosition(bind(target.skeleton, hips))
  const scale = rest.y / origin.y
  const rotations = new Map<THREE.Object3D, THREE.Quaternion>()
  function pair(src: THREE.Bone, dst: THREE.Bone, reference: THREE.Quaternion) {
    const correction = new THREE.Quaternion()
    bind(source, src).decompose(new THREE.Vector3(), correction, new THREE.Vector3())
    correction.invert().multiply(reference)
    const world = new THREE.Quaternion()
    rotations.set(dst, world)
    return { src, dst, correction, world, parent: rotations.get(dst.parent!) }
  }
  const pairs = (Object.keys(ualNames) as Joint[]).map((key) => {
    const reference = new THREE.Quaternion()
    // Eelce is sculpted down the -Y axis. The UAL bind pose is T, palms down.
    const sign = key.endsWith('_L') ? 1 : -1
    if (/^(upperArm|forearm|hand)/.test(key)) {
      reference.setFromAxisAngle(new THREE.Vector3(0, 0, 1), (sign * Math.PI) / 2)
      if (key.startsWith('hand'))
        reference.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (sign * Math.PI) / 2))
    }
    return pair(required(ualNames[key]), target.joints[key], reference)
  })
  for (const side of ['L', 'R'] as const) {
    const palm = pairs.find((p) => p.dst === target.joints[`hand_${side}`])!
    const q = new THREE.Quaternion()
    bind(source, palm.src).decompose(new THREE.Vector3(), q, new THREE.Vector3())
    q.multiply(palm.correction)
    for (const digit of ['index', 'middle', 'ring', 'pinky', 'thumb'])
      for (let i = 1; i <= 3; i++) {
        const src = source.getBoneByName(`${digit}_0${i}_${side.toLowerCase()}`)
        const dst = target.skeleton.getBoneByName(`${digit === 'pinky' ? 'little' : digit}_${side}_${i}`)
        if (src && dst) pairs.push(pair(src, dst, q))
      }
  }
  target.setPose('T')
  const inverse = new THREE.Quaternion()
  return () => {
    pelvis.updateWorldMatrix(true, true)
    hips.position.setFromMatrixPosition(pelvis.matrixWorld).sub(origin).multiplyScalar(scale).add(rest)
    for (const { src, dst, world, parent, correction } of pairs) {
      src.getWorldQuaternion(world).multiply(correction)
      dst.quaternion.copy(world)
      if (parent) dst.quaternion.premultiply(inverse.copy(parent).invert())
    }
    hips.updateWorldMatrix(true, true)
  }
}
