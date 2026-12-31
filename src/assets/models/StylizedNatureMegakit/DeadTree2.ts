import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 6557
export const colliderDesc = boxCollider([1.0324651002883911,5.4085609912872314,0.6663919687271118], [3.3648089170455933,5.744115591049194,3.1892679929733276])
export const url = '/assets/compiled/StylizedNatureMegakit/DeadTree2.glb'
export function createDeadTree2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDeadTree2(), placements)
}
export { createDeadTree2 as create }
