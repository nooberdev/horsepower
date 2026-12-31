import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 130
export const colliderDesc = boxCollider([0.01854756847023964,0.1375408727908507,-0.013891518115997314], [0.12240707501769066,0.138675932190381,0.11862218379974365])
export const url = '/assets/compiled/FantasyPropsMegakit/BookGroupSmall3.glb'
export function createBookGroupSmall3() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookGroupSmall3(), placements)
}
export { createBookGroupSmall3 as create }
