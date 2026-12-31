import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2046
export const colliderDesc = boxCollider([-0.0025558769702911377,1.2913931680377573,-0.05654875189065933], [0.8015600144863129,1.2930856870952994,0.2385849878191948])
export const url = '/assets/compiled/MedievalVillageMegakit/DoorFrameRoundBrick.glb'
export function createDoorFrameRoundBrick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createDoorFrameRoundBrick(), placements)
}
export { createDoorFrameRoundBrick as create }
