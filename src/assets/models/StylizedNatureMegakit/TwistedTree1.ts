import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 9564
export const colliderDesc = boxCollider([4.583636283874512,8.16127322614193,-0.9520971775054932], [6.757877349853516,8.362747922539711,5.774682283401489])
export const url = '/assets/compiled/StylizedNatureMegakit/TwistedTree1.glb'
export function createTwistedTree1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createTwistedTree1(), placements)
}
export { createTwistedTree1 as create }
