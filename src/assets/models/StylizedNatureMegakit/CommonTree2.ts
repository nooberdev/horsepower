import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 5648
export const colliderDesc = boxCollider([0.009137153625488281,3.5787258595228195,0.28645646572113037], [2.2321507930755615,3.8214978724718094,2.13792622089386])
export const url = '/assets/compiled/StylizedNatureMegakit/CommonTree2.glb'
export function createCommonTree2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createCommonTree2(), placements)
}
export { createCommonTree2 as create }
