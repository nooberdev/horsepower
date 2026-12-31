import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 82
export const colliderDesc = boxCollider([0.6712263338267803,0.4226818010210991,-0.6645357981324196], [0.7721301801502705,0.5915253236889839,0.778430663049221])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofWooden2x1Corner.glb'
export function createRoofWooden2x1Corner() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofWooden2x1Corner(), placements)
}
export { createRoofWooden2x1Corner as create }
