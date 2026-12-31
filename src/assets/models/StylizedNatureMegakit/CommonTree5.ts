import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3182
export const colliderDesc = boxCollider([-0.07677191495895386,3.2603478878736496,-0.05262291431427002], [1.835582673549652,3.5031199008226395,2.109825015068054])
export const url = '/assets/compiled/StylizedNatureMegakit/CommonTree5.glb'
export function createCommonTree5() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCommonTree5(), placements)
}
export { createCommonTree5 as create }
