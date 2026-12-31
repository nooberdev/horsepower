import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 136
export const colliderDesc = boxCollider([-0.000856935977935791,0.2591356635093689,-0.08029282093048096], [0.3316101133823395,0.25274133682250977,1.1258295774459839])
export const url = '/assets/compiled/MedievalVillageMegakit/RoofModularRoundTiles.glb'
export function createRoofModularRoundTiles() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRoofModularRoundTiles(), placements)
}
export { createRoofModularRoundTiles as create }
