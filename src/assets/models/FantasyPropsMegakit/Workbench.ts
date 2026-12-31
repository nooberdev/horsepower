import type { Matrix4 } from 'three'
import { boxCollider, instances, externalModel } from '../../Model'
export const triangles = 1368
export const colliderDesc = boxCollider([1.1920928955078125e-7,0.4474972282332601,-0.002673208713531494], [1.0095484256744385,0.44732262745674234,0.5121180415153503])
export const url = '/assets/compiled/FantasyPropsMegakit/Workbench.glb'
export function createWorkbench() {
  return externalModel(url)
}
export async function createInstances(placements: readonly Matrix4[]) {
  return instances(await createWorkbench(), placements)
}
export { createWorkbench as create }
