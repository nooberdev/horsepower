import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 618
export const colliderDesc = boxCollider([-0.02711080014705658,1.588937669992447,0], [0.4728892594575882,1.5889376103878021,0.5000000596046448])
export const url = '/assets/compiled/MedievalVillageMegakit/PropChimney.glb'
export function createPropChimney() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropChimney(), placements)
}
export { createPropChimney as create }
