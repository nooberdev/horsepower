import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 66
export const colliderDesc = boxCollider([0.047453850507736206,1.928743839263916,0.5117224231362343], [0.7082428634166718,0.5905277729034424,0.5895270332694054])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowRoofWide.glb'
export function createWindowRoofWide() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowRoofWide(), placements)
}
export { createWindowRoofWide as create }
