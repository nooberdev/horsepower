import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 354
export const colliderDesc = boxCollider([0,1.878912627696991,0.012504488229751587], [0.682457685470581,0.8628683686256409,0.2647875249385834])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowWideRound1.glb'
export function createWindowWideRound1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowWideRound1(), placements)
}
export { createWindowWideRound1 as create }
