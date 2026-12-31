import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 9134
export const colliderDesc = boxCollider([-1.3385341167449951,9.27312683314085,-0.9394241571426392], [5.281436204910278,9.47460151463747,4.601293921470642])
export const url = '/assets/compiled/StylizedNatureMegakit/TwistedTree2.glb'
export function createTwistedTree2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTwistedTree2(), placements)
}
export { createTwistedTree2 as create }
