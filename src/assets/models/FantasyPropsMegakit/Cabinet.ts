import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2388
export const colliderDesc = boxCollider([0,0.4988957345485687,-0.002014756202697754], [0.6809141635894775,0.49870821833610535,0.17853224277496338])
export const url = '/assets/compiled/FantasyPropsMegakit/Cabinet.glb'
export function createCabinet() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCabinet(), placements)
}
export { createCabinet as create }
