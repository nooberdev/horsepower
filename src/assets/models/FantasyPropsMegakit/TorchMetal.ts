import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 970
export const colliderDesc = boxCollider([0,0.04643338918685913,0.19425477880031394], [0.11158035695552826,0.3240804374217987,0.19419888359516335])
export const url = '/assets/compiled/FantasyPropsMegakit/TorchMetal.glb'
export function createTorchMetal() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTorchMetal(), placements)
}
export { createTorchMetal as create }
