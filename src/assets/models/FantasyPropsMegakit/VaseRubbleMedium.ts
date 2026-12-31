import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1113
export const colliderDesc = boxCollider([0.018836870789527893,0.09050054848194122,0.021255701780319214], [0.39847396314144135,0.0873124748468399,0.29922038316726685])
export const url = '/assets/compiled/FantasyPropsMegakit/VaseRubbleMedium.glb'
export function createVaseRubbleMedium() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createVaseRubbleMedium(), placements)
}
export { createVaseRubbleMedium as create }
