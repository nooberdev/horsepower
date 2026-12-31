import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 120
export const colliderDesc = boxCollider([0.0015756487846374512,1.8052598237991333,0.36491499096155167], [1.2402847409248352,0.7120157480239868,0.2282593473792076])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersWideFlatOpen.glb'
export function createWindowShuttersWideFlatOpen() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersWideFlatOpen(), placements)
}
export { createWindowShuttersWideFlatOpen as create }
