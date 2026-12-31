import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1504
export const colliderDesc = boxCollider([-2.9802322387695312e-8,0,-4.284083843231201e-8], [0.4389382600784302,0.4389382302761078,0.05041673593223095])
export const url = '/assets/compiled/UltimateRPG/Snowflake3.glb'
export function createSnowflake3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSnowflake3(), placements)
}
export { createSnowflake3 as create }
