import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 52
export const colliderDesc = boxCollider([0.0034226207062602043,0.13340097852051258,-0.015870612114667892], [0.03229739237576723,0.13416740112006664,0.10498550161719322])
export const url = '/assets/compiled/FantasyPropsMegakit/BookSimplifiedSingle.glb'
export function createBookSimplifiedSingle() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookSimplifiedSingle(), placements)
}
export { createBookSimplifiedSingle as create }
