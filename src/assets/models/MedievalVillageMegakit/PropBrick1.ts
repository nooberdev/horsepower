import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 108
export const colliderDesc = boxCollider([0.004912540316581726,-0.006360556930303574,-0.0003442838788032532], [0.17281806468963623,0.10401416942477226,0.12508297711610794])
export const url = '/assets/compiled/MedievalVillageMegakit/PropBrick1.glb'
export function createPropBrick1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropBrick1(), placements)
}
export { createPropBrick1 as create }
