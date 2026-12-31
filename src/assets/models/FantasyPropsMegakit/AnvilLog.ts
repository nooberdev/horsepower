import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3808
export const colliderDesc = boxCollider([0.052725449204444885,0.5381207406753674,0.0637761652469635], [0.4646434038877487,0.5366891681915149,0.4106962978839874])
export const url = '/assets/compiled/FantasyPropsMegakit/AnvilLog.glb'
export function createAnvilLog() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createAnvilLog(), placements)
}
export { createAnvilLog as create }
