import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 364
export const colliderDesc = boxCollider([0.5159571766853333,1.00533127784729,-0.34550725668668747], [0.21155309677124023,0.12116992473602295,0.1495138481259346])
export const url = '/assets/compiled/FantasyPropsMegakit/WorkbenchDrawers.glb'
export function createWorkbenchDrawers() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWorkbenchDrawers(), placements)
}
export { createWorkbenchDrawers as create }
