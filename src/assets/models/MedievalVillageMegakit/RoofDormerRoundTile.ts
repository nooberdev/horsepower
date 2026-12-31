import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 904
export const colliderDesc = boxCollider([0.9169350266456604,1.366217240691185,0.00006562471389770508], [0.9831854701042175,1.3365572839975357,1.2195797562599182])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofDormerRoundTile.glb'
export function createRoofDormerRoundTile() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofDormerRoundTile(), placements)
}
export { createRoofDormerRoundTile as create }
