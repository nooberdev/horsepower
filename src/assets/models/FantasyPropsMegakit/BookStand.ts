import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1526
export const colliderDesc = boxCollider([0.00007559359073638916,0.7208965691970661,0.00007618963718414307], [0.2535572797060013,0.7233960953308269,0.25559352338314056])
export const url = '/assets/compiled/FantasyPropsMegakit/BookStand.glb'
export function createBookStand() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookStand(), placements)
}
export { createBookStand as create }
