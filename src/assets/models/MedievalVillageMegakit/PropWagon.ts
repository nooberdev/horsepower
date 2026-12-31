import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1672
export const colliderDesc = boxCollider([-0.003654956817626953,0.7677283901721239,-1.1384238600730896], [0.9757041931152344,0.7645985465496778,2.012008249759674])
export const url = '/assets/compiled/MedievalVillageMegakit/PropWagon.glb'
export function createPropWagon() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropWagon(), placements)
}
export { createPropWagon as create }
