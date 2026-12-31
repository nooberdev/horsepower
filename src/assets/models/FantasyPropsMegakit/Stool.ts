import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 152
export const colliderDesc = boxCollider([-0.00030650198459625244,0.28791294852271676,-0.0003065168857574463], [0.23730403184890747,0.29436148842796683,0.23730404675006866])
export const url = '/assets/compiled/FantasyPropsMegakit/Stool.glb'
export function createStool() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createStool(), placements)
}
export { createStool as create }
