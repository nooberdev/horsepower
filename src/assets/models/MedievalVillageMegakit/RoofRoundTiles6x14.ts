import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5372
export const colliderDesc = boxCollider([0,2.0539588928222656,-0.024187564849853516], [4.124891757965088,2.836085796356201,7.852941513061523])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofRoundTiles6x14.glb'
export function createRoofRoundTiles6x14() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofRoundTiles6x14(), placements)
}
export { createRoofRoundTiles6x14 as create }
