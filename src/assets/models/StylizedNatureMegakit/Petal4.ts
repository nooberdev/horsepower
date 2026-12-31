import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 30
export const colliderDesc = boxCollider([0.0211518332362175,0.12602802200014906,-0.00007016211748123169], [0.1645466461777687,0.12602815943066759,0.12222599238157272])
export const url = '/assets/compiled/StylizedNatureMegakit/Petal4.glb'
export function createPetal4() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPetal4(), placements)
}
export { createPetal4 as create }
