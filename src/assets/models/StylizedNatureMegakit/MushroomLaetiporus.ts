import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3216
export const colliderDesc = boxCollider([0.033197253942489624,0.22325380146503448,0.2232901006937027], [0.6830163300037384,0.38347916305065155,0.5515912622213364])
export const url = '/assets/compiled/StylizedNatureMegakit/MushroomLaetiporus.glb'
export function createMushroomLaetiporus() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createMushroomLaetiporus(), placements)
}
export { createMushroomLaetiporus as create }
