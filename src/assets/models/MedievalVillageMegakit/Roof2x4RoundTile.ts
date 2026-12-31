import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1112
export const colliderDesc = boxCollider([1.1920928955078125e-7,0.9913032054901123,-0.008414030075073242], [1.6467092037200928,1.332855463027954,2.1160948276519775])
export const url = '/assets/compiled/MedievalVillageMegakit/Roof2x4RoundTile.glb'
export function createRoof2x4RoundTile() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoof2x4RoundTile(), placements)
}
export { createRoof2x4RoundTile as create }
