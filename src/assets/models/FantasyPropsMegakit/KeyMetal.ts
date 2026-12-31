import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 546
export const colliderDesc = boxCollider([-0.0007169349119067192,-0.0000994466245174408,0.0030224788933992386], [0.023981262929737568,0.006213928107172251,0.05552447773516178])
export const url = '/assets/compiled/FantasyPropsMegakit/KeyMetal.glb'
export function createKeyMetal() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createKeyMetal(), placements)
}
export { createKeyMetal as create }
