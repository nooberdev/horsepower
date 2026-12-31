import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 46
export const colliderDesc = boxCollider([0.035723522305488586,1.9268827438354492,0.5117224156856537], [0.42591337859630585,0.5886666774749756,0.589527040719986])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowRoofThin.glb'
export function createWindowRoofThin() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowRoofThin(), placements)
}
export { createWindowRoofThin as create }
