import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1366
export const colliderDesc = boxCollider([0,-0.00012815231457352638,0.009801585227251053], [0.02903752215206623,0.006140792276710272,0.061140406876802444])
export const url = '/assets/compiled/FantasyPropsMegakit/KeyGold.glb'
export function createKeyGold() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createKeyGold(), placements)
}
export { createKeyGold as create }
