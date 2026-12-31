import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 164
export const colliderDesc = boxCollider([0.00035723764449357986,-0.006030375720001757,-0.053447648882865906], [0.02300363313406706,0.009110232233069837,0.13591468334197998])
export const url = '/assets/compiled/FantasyPropsMegakit/TableSpoon.glb'
export function createTableSpoon() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTableSpoon(), placements)
}
export { createTableSpoon as create }
