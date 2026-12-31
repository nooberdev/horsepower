import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1948
export const colliderDesc = boxCollider([0,-0.02063167095184326,0.004809528589248657], [1.0025075674057007,1.2818626165390015,0.2985212802886963])
export const url = '/assets/compiled/MedievalWeapons/ShieldHeater.glb'
export function createShieldHeater() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createShieldHeater(), placements)
}
export { createShieldHeater as create }
