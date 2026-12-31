import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 750
export const colliderDesc = boxCollider([0.06136505305767059,0.2806979623856023,0], [0.5407800227403641,0.27802423562388867,0.20077557861804962])
export const url = '/assets/compiled/FantasyPropsMegakit/Anvil.glb'
export function createAnvil() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createAnvil(), placements)
}
export { createAnvil as create }
