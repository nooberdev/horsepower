import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2880
export const colliderDesc = boxCollider([0,1.0655914687085897,0.05685350298881531], [0.638372004032135,1.0727754689287394,0.7434414923191071])
export const url = '/assets/compiled/FarmBuildings/Well.glb'
export function createWell() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWell(), placements)
}
export { createWell as create }
