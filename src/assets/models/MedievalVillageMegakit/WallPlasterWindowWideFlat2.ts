import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 122
export const colliderDesc = boxCollider([-5.960464477539063e-8,1.5498214960098267,-0.1107943058013916], [1.0000000596046448,1.5728672742843628,0.2032410204410553])
export const url = '/assets/compiled/MedievalVillageMegakit/WallPlasterWindowWideFlat2.glb'
export function createWallPlasterWindowWideFlat2() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWallPlasterWindowWideFlat2(), placements)
}
export { createWallPlasterWindowWideFlat2 as create }
