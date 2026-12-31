import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1556
export const colliderDesc = boxCollider([0.012671887874603271,0.41155165433883667,-1.5273690223693848e-7], [0.43559926748275757,1.0757281184196472,0.0677427388727665])
export const url = '/assets/compiled/UltimateRPG/AxeDoubleGolden.glb'
export function createAxeDoubleGolden() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createAxeDoubleGolden(), placements)
}
export { createAxeDoubleGolden as create }
