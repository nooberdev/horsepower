import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 36
export const colliderDesc = boxCollider([0,-0.19149950332939625,-0.30684542655944824], [1,0.13293263129889965,0.7147666215896606])
export const url = '/assets/compiled/MedievalVillageMegakit/OverhangRoofInclineUnevenBricks.glb'
export function createOverhangRoofInclineUnevenBricks() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createOverhangRoofInclineUnevenBricks(), placements)
}
export { createOverhangRoofInclineUnevenBricks as create }
