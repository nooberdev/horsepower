import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1840
export const colliderDesc = boxCollider([0,0.5976856499910355,-7.450580596923828e-8], [0.3540586233139038,0.6168791502714157,0.3540586084127426])
export const url = '/assets/compiled/UltimateRPG/Potion5Empty.glb'
export function createPotion5Empty() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion5Empty(), placements)
}
export { createPotion5Empty as create }
