import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 136
export const colliderDesc = boxCollider([-8.940696716308594e-8,1.9168379306793213,0.22034980356693268], [0.6734676659107208,0.8235938549041748,0.06788478791713715])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersWideRoundClosed.glb'
export function createWindowShuttersWideRoundClosed() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersWideRoundClosed(), placements)
}
export { createWindowShuttersWideRoundClosed as create }
