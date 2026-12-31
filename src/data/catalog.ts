import { z } from 'zod'
import items from './items.json'
import weapons from './weapons.json'
import enemies from './enemies.json'
import quests from './quests.json'

const id = z.string().regex(/^[a-z][a-z0-9_]*$/)
const name = z.string().trim().min(1)
const count = z.int().positive()
const positive = z.number().positive()
const material = z.enum(['chatarra', 'cables', 'polvora', 'plastico'])
const loot = z.strictObject({ item: id, amount: count })

export const itemSchema = z.strictObject({
  id, name, stack: count,
  kind: z.enum(['material', 'ammo', 'weapon', 'tool', 'quest']),
  salvage: z.partialRecord(material, count).optional(),
}).refine(item => item.kind !== 'weapon' || item.stack === 1, 'Un arma ocupa una ranura')

const weapon = { id, damage: positive, cooldown: positive, noiseRadius: z.number().nonnegative() }
export const weaponSchema = z.discriminatedUnion('type', [
  z.strictObject({ ...weapon, type: z.literal('melee'), reach: positive }),
  z.strictObject({ ...weapon, type: z.literal('firearm'), ammo: id, magazine: count, reload: positive }),
])

export const enemySchema = z.strictObject({
  id, name, health: positive, drops: z.array(loot),
  faction: z.enum(['guard', 'scavengers', 'malakor', 'rift']),
  weakPoint: z.enum(['visor', 'head', 'core', 'battery']),
})

export const questSchema = z.strictObject({
  id, name, requires: z.array(id), rewards: z.array(loot),
  objectives: z.array(z.discriminatedUnion('type', [
    loot.extend({ type: z.literal('collect') }),
    z.strictObject({ type: z.literal('defeat'), enemy: id, amount: count }),
  ])).min(1),
})

export const catalogSchema = z.strictObject({
  items: z.array(itemSchema).min(1),
  weapons: z.array(weaponSchema).min(1),
  enemies: z.array(enemySchema).min(1),
  quests: z.array(questSchema).min(1),
}).superRefine((data, ctx) => {
  function error(path: (string | number)[], message: string) {
    ctx.addIssue({ code: 'custom', path, message })
  }
  function index<T extends { id: string }>(key: string, rows: T[]) {
    const result = new Map<string, T>()
    rows.forEach((row, i) => {
      if (result.has(row.id)) error([key, i, 'id'], 'ID duplicado ' + row.id)
      result.set(row.id, row)
    })
    return result
  }
  const items = index('items', data.items)
  const weapons = index('weapons', data.weapons)
  const enemies = index('enemies', data.enemies)
  const quests = index('quests', data.quests)
  for (const key of material.options) {
    if (items.get(key)?.kind !== 'material') error(['items'], 'Falta el material ' + key)
  }
  data.items.forEach((item, i) => {
    if (item.kind === 'weapon' && !weapons.has(item.id)) error(['items', i, 'id'], 'Falta la ficha del arma')
  })
  data.weapons.forEach((w, i) => {
    if (items.get(w.id)?.kind !== 'weapon') error(['weapons', i, 'id'], 'Falta el objeto de tipo arma')
    if (w.type === 'firearm' && items.get(w.ammo)?.kind !== 'ammo') error(['weapons', i, 'ammo'], 'Munición inválida')
  })
  data.enemies.forEach((e, i) => e.drops.forEach(({ item }, j) => {
    if (!items.has(item)) error(['enemies', i, 'drops', j, 'item'], 'Botín desconocido ' + item)
  }))
  const visiting = new Set<string>()
  const visited = new Set<string>()
  function visit(key: string): boolean {
    if (visiting.has(key)) return false
    if (visited.has(key)) return true
    visiting.add(key)
    const valid = quests.get(key)?.requires.every(visit) ?? true
    visiting.delete(key)
    visited.add(key)
    return valid
  }
  data.quests.forEach((quest, i) => {
    if (!visit(quest.id)) error(['quests', i, 'requires'], 'Ciclo entre misiones')
    quest.requires.forEach((key, j) => {
      if (!quests.has(key)) error(['quests', i, 'requires', j], 'Misión desconocida ' + key)
    })
    quest.rewards.forEach(({ item }, j) => {
      if (!items.has(item)) error(['quests', i, 'rewards', j], 'Recompensa desconocida ' + item)
    })
    quest.objectives.forEach((goal, j) => {
      if (goal.type === 'collect' ? !items.has(goal.item) : !enemies.has(goal.enemy))
        error(['quests', i, 'objectives', j], 'Objetivo desconocido')
    })
  })
})

export type Catalog = z.infer<typeof catalogSchema>
export const catalog = catalogSchema.parse({ items, weapons, enemies, quests })
if (import.meta.main) {
  for (const [key, rows] of Object.entries(catalog)) console.log(key, rows.length)
}
