import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 120
export const colliderDesc = boxCollider([-8.940696716308594e-8,1.8052598237991333,0.22034980356693268], [0.6734676659107208,0.7120157480239868,0.06788478791713715])
export const url = '/assets/compiled/MedievalVillageMegakit/WindowShuttersWideFlatClosed.glb'
export function createWindowShuttersWideFlatClosed() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWindowShuttersWideFlatClosed(), placements)
}
export { createWindowShuttersWideFlatClosed as create }
