import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2142
export const colliderDesc = boxCollider([0,0.6053042565472424,-8.940696716308594e-8], [0.3540586233139038,0.6168792094103992,0.3540586233139038])
export const url = '/assets/compiled/UltimateRPG/Potion5Filled.glb'
export function createPotion5Filled() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPotion5Filled(), placements)
}
export { createPotion5Filled as create }
