import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3505
export const colliderDesc = boxCollider([0.044957876205444336,4.469822928309441,0.05957293510437012], [2.0314230918884277,4.7125949412584305,2.1205384731292725])
export const url = '/assets/compiled/StylizedNatureMegakit/CommonTree3.glb'
export function createCommonTree3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCommonTree3(), placements)
}
export { createCommonTree3 as create }
