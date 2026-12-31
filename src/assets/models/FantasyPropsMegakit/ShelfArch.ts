import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1286
export const colliderDesc = boxCollider([5.960464477539063e-8,0.18011009693145752,0.1509560588747263], [0.622575581073761,0.7945848703384399,0.15580550394952297])
export const url = '/assets/compiled/FantasyPropsMegakit/ShelfArch.glb'
export function createShelfArch() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createShelfArch(), placements)
}
export { createShelfArch as create }
