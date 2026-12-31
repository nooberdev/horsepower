import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2822
export const colliderDesc = boxCollider([7.450580596923828e-9,0.7503413669764996,0.6001799423247576], [0.1786707267165184,0.6685038097202778,0.6511572282761335])
export const url = '/assets/compiled/FantasyPropsMegakit/LanternWall.glb'
export function createLanternWall() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createLanternWall(), placements)
}
export { createLanternWall as create }
