import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 208
export const colliderDesc = boxCollider([-0.003334350883960724,0.10801159706898034,0.006070755422115326], [0.14246559888124466,0.10685632261447608,0.11314346641302109])
export const url = '/assets/compiled/FantasyPropsMegakit/BookStack1.glb'
export function createBookStack1() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createBookStack1(), placements)
}
export { createBookStack1 as create }
