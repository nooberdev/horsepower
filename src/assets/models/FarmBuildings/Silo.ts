import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1592
export const colliderDesc = boxCollider([0.08353251218795776,4.484870009124279,0.09043353796005249], [1.83375746011734,4.534316010773182,1.7549964785575867])
export const url = '/assets/compiled/FarmBuildings/Silo.glb'
export function createSilo() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createSilo(), placements)
}
export { createSilo as create }
