import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1612
export const colliderDesc = boxCollider([1.8133646696805954,0.05654546618461609,0], [2.235633209347725,0.48344990611076355,0.1232668086886406])
export const url = '/assets/compiled/Survival/ShotgunShortStock.glb'
export function createShotgunShortStock() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createShotgunShortStock(), placements)
}
export { createShotgunShortStock as create }
