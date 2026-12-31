import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2878
export const colliderDesc = boxCollider([0,0.7619089926593006,-1.043081283569336e-7], [0.3540586233139038,0.7525117550976574,0.3540586084127426])
export const url = '/assets/compiled/UltimateRPG/Potion6Filled.glb'
export function createPotion6Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion6Filled(), placements)
}
export { createPotion6Filled as create }
