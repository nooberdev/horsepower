import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 126
export const colliderDesc = boxCollider([0.007486894726753235,0.00998542457818985,-0.0009100846946239471], [0.1906956434249878,0.12485303729772568,0.10781499370932579])
export const url = '/assets/compiled/MedievalVillageMegakit/PropBrick3.glb'
export function createPropBrick3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropBrick3(), placements)
}
export { createPropBrick3 as create }
