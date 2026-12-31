import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 10104
export const colliderDesc = boxCollider([1.0009187459945679,7.6296131536364555,-1.6454826593399048], [4.747356057167053,7.831087835133076,4.6935142278671265])
export const url = '/assets/compiled/StylizedNatureMegakit/TwistedTree5.glb'
export function createTwistedTree5() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTwistedTree5(), placements)
}
export { createTwistedTree5 as create }
