import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 9600
export const colliderDesc = boxCollider([0.8630857467651367,9.167642824351788,-1.4962515830993652], [5.19040584564209,9.369117505848408,5.646543025970459])
export const url = '/assets/compiled/StylizedNatureMegakit/TwistedTree4.glb'
export function createTwistedTree4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTwistedTree4(), placements)
}
export { createTwistedTree4 as create }
