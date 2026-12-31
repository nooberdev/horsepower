import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 126
export const colliderDesc = boxCollider([-0.0000050067901611328125,0.009985428303480148,-0.005192611366510391], [0.12833601236343384,0.12485303357243538,0.10781499370932579])
export const url = '/assets/compiled/MedievalVillageMegakit/PropBrick4.glb'
export function createPropBrick4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPropBrick4(), placements)
}
export { createPropBrick4 as create }
