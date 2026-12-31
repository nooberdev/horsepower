import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 230
export const colliderDesc = boxCollider([-2.9802322387695312e-8,0.5331518948078156,2.9802322387695312e-8], [0.5417912304401398,0.5297903716564178,0.541791170835495])
export const url = '/assets/compiled/MedievalVillageMegakit/PropCrate.glb'
export function createPropCrate() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropCrate(), placements)
}
export { createPropCrate as create }
