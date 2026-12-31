import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5702
export const colliderDesc = boxCollider([0.6177026033401489,6.049934148788452,0.2672722339630127], [3.9804710149765015,6.385488748550415,3.866222620010376])
export const url = '/assets/compiled/StylizedNatureMegakit/DeadTree4.glb'
export function createDeadTree4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDeadTree4(), placements)
}
export { createDeadTree4 as create }
