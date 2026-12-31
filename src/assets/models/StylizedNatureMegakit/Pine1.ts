import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 3947
export const colliderDesc = boxCollider([0.023529887199401855,3.423370234668255,-0.20773112773895264], [2.4723490476608276,3.658458836376667,2.269201636314392])
export const url = '/assets/compiled/StylizedNatureMegakit/Pine1.glb'
export function createPine1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createPine1(), placements)
}
export { createPine1 as create }
