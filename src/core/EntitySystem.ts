import { Quaternion, Vector3, type Object3D } from 'three'
import type { RigidBody } from '@dimforge/rapier3d-compat'
import { z } from 'zod'
import type { PhysicsWorld } from './PhysicsWorld'

const scalar = z.number().min(-1e5).max(1e5)
const vector = z.tuple([scalar, scalar, scalar])
export const bodySchema = z.strictObject({
  position: vector,
  rotation: z.tuple([scalar, scalar, scalar, scalar]).refine(q => Math.abs(Math.hypot(...q) - 1) < 0.001),
  velocity: vector,
  spin: vector,
})
export type BodyState = z.infer<typeof bodySchema>

export interface Entity {
  root: Object3D
  body: RigidBody
  animate?(dt: number): void
  dispose?(): void
}

class Transform {
  readonly position = new Vector3()
  readonly rotation = new Quaternion()

  read(body: RigidBody) {
    this.position.copy(body.translation())
    const { x, y, z, w } = body.rotation()
    this.rotation.set(x, y, z, w)
    return this
  }
}

type Entry = Entity & { previous: Transform; current: Transform }

export class EntitySystem {
  private readonly entries = new Map<string, Entry>()

  constructor(private readonly physics: PhysicsWorld) {}

  add(id: string, entity: Entity) {
    if (this.entries.has(id)) throw new Error('Entidad duplicada ' + id)
    const previous = new Transform().read(entity.body)
    const current = new Transform().read(entity.body)
    entity.root.position.copy(current.position)
    entity.root.quaternion.copy(current.rotation)
    this.entries.set(id, { ...entity, previous, current })
  }

  remove(id: string) {
    const entry = this.entries.get(id)
    if (!entry) return
    this.entries.delete(id)
    entry.root.removeFromParent()
    this.physics.remove(entry.body)
    entry.dispose?.()
  }

  step() {
    this.physics.step()
    for (const entry of this.entries.values()) {
      const previous = entry.previous
      entry.previous = entry.current
      entry.current = previous.read(entry.body)
    }
  }

  animate(dt: number) {
    for (const entry of this.entries.values()) entry.animate?.(dt)
  }

  interpolate(alpha: number) {
    for (const { root, previous, current } of this.entries.values()) {
      root.position.lerpVectors(previous.position, current.position, alpha)
      root.quaternion.slerpQuaternions(previous.rotation, current.rotation, alpha)
    }
  }

  snapshot(): Record<string, BodyState> {
    const result: Record<string, BodyState> = {}
    for (const [id, { body, current }] of this.entries) {
      const v = body.linvel(), w = body.angvel()
      result[id] = {
        position: current.position.toArray(),
        rotation: current.rotation.toArray(),
        velocity: [v.x, v.y, v.z],
        spin: [w.x, w.y, w.z],
      }
    }
    return result
  }

  restore(states: Record<string, BodyState>) {
    // Check the whole set before touching any body. Teleports reset both
    // samples so interpolation cannot sweep through the old scene.
    if (Object.keys(states).length !== this.entries.size ||
        [...this.entries.keys()].some(id => !Object.hasOwn(states, id))) {
      throw new Error('Las entidades no corresponden a este mapa')
    }
    for (const [id, { body, previous, current }] of this.entries) {
      const state = states[id]
      body.setTranslation(new Vector3(...state.position), true)
      body.setRotation(new Quaternion(...state.rotation).normalize(), true)
      body.setLinvel(new Vector3(...state.velocity), true)
      body.setAngvel(new Vector3(...state.spin), true)
      previous.read(body)
      current.read(body)
    }
    this.interpolate(1)
  }

  dispose() {
    for (const id of this.entries.keys()) this.remove(id)
  }
}
