import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1918
export const colliderDesc = boxCollider([0.020450174808502197,0.7082094550132751,0.00041840970516204834], [1.1085454821586609,2.4854822754859924,0.40285371243953705])
export const url = '/assets/compiled/MedievalWeapons/HammerDouble.glb'
export function createHammerDouble() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createHammerDouble(), placements)
}
export { createHammerDouble as create }
