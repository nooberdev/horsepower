import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1646
export const colliderDesc = boxCollider([0.22236394882202148,4.1268151849508286,-0.6674035787582397], [3.2100703716278076,4.361903801560402,3.111000657081604])
export const url = '/assets/compiled/StylizedNatureMegakit/Pine5.glb'
export function createPine5() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPine5(), placements)
}
export { createPine5 as create }
