import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 2882
export const colliderDesc = boxCollider([-0.13366246968507767,1.5028885481879115,0.15599972009658813], [0.35615258663892746,1.5214034439995885,0.37821072340011597])
export const url = '/assets/compiled/MedievalVillageMegakit/CornerExteriorWideBrick.glb'
export function createCornerExteriorWideBrick() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCornerExteriorWideBrick(), placements)
}
export { createCornerExteriorWideBrick as create }
