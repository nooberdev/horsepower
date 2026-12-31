import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 112
export const colliderDesc = boxCollider([-0.011072799563407898,1.753731518983841,-0.048709332942962646], [0.3939855247735977,0.7789835631847382,0.2178715169429779])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowThinFlat1.glb'
export function createWindowThinFlat1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowThinFlat1(), placements)
}
export { createWindowThinFlat1 as create }
