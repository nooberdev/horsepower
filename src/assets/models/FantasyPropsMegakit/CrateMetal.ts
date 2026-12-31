import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2738
export const colliderDesc = boxCollider([0,0.43657296150922775,0], [0.43194907903671265,0.4339432790875435,0.43296074867248535])
export const url = '/assets/compiled/FantasyPropsMegakit/CrateMetal.glb'
export function createCrateMetal() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCrateMetal(), placements)
}
export { createCrateMetal as create }
