import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1460
export const colliderDesc = boxCollider([0.020588800311088562,0.058508580550551414,-0.023022428154945374], [0.4039108008146286,0.061789700761437416,0.4225001782178879])
export const url = '/assets/compiled/FantasyPropsMegakit/Rope2.glb'
export function createRope2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createRope2(), placements)
}
export { createRope2 as create }
