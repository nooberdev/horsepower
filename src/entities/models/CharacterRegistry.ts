import { createEelceModel } from './EelceModel.ts'
import { createLadySeraphinaModel } from './characters/LadySeraphinaModel.ts'
import { createBorinModel } from './characters/BorinModel.ts'
import { createTarekModel } from './characters/TarekModel.ts'
import { createLordMalakorModel } from './characters/LordMalakorModel.ts'
import { createSirVaneModel } from './characters/SirVaneModel.ts'
import { outfitLabels } from './EelceVariants.ts'
import type { createHumanoid } from './CharacterCore.ts'
import { createVillager, villagerLabels, type VillagerRole } from './VillagerGenerator.ts'
import { createRoyalGuardModel } from './enemies/RoyalGuardModel.ts'
import { createScavengerBanditModel, type ScavengerGear } from './enemies/ScavengerBanditModel.ts'
import { createScrapGoblinModel, type GoblinShell } from './monsters/ScrapGoblinModel.ts'
import { createRustGolemModel } from './monsters/RustGolemModel.ts'
import { createVoltSlimeModel } from './monsters/VoltSlimeModel.ts'
import { createCinderWyvernModel } from './monsters/CinderWyvernModel.ts'

type Actor = Omit<ReturnType<typeof createHumanoid>, 'equip'>
export function registerCharacter<Id extends string>(
  label: string,
  variants: Record<Id, string>,
  create: (variant: Id, seed: number) => Actor & Partial<Pick<ReturnType<typeof createEelceModel>,'getEquipment'|'equipPiece'>> & { setOutfit?(id: Id): void; setVisor?(opening: number): void },
  category: 'Héroes' | 'NPCs' | 'Aldeanos [Seed]' | 'Enemigos' | 'Monstruos' = 'Héroes',
  defaultSeed = 1340,
) {
  const options = Object.keys(variants) as Id[]
  return {
    label,
    category,
    defaultSeed,
    options: options.map((id) => ({ id, label: variants[id] })),
    spawn(seed = defaultSeed, variant: string = options[0]) {
      const key = options.find(id => id === variant)
      if (key === undefined) throw new RangeError(variant)
      const actor = create(key, seed)
      return {
        ...actor,
        select(id: string) {
          const match = options.find((key) => key === id)
          if (match === undefined) throw new RangeError(id)
          actor.setOutfit?.(match)
        },
      }
    },
  }
}

export const characters = [
  registerCharacter('Eelce', outfitLabels, createEelceModel),
  registerCharacter('Lady Seraphina', { REGENT: 'Regente · Princesa Aurelia' }, createLadySeraphinaModel, 'NPCs'),
  registerCharacter('Borin', { SMITH: 'Herrero arcanista' }, createBorinModel, 'NPCs'),
  registerCharacter('Tarek', { MASTER_AT_ARMS: 'Maestro de armas' }, createTarekModel, 'NPCs'),
  ...(Object.keys(villagerLabels) as VillagerRole[]).map(role =>
    registerCharacter(villagerLabels[role], { [role]: 'Aethelgard' }, (_,seed)=>createVillager(seed,role), 'Aldeanos [Seed]',
      {PEASANT:1322,MERCHANT:1320,SCHOLAR_ALCHEMIST:1332,CARGO_CULTIST:1340}[role])),
  registerCharacter('Lord Malakor', { WARLORD: 'Señor de la guerra' }, createLordMalakorModel, 'Enemigos'),
  registerCharacter('Sir Vane', { EXECUTIONER: 'Caballero verdugo' }, createSirVaneModel, 'Enemigos'),
  registerCharacter<'SOLDIER' | 'CAPTAIN'>('Guardia real', { SOLDIER: 'Soldado raso', CAPTAIN: 'Capitán' }, createRoyalGuardModel, 'Enemigos'),
  registerCharacter<ScavengerGear>('Saqueador', { STOP_CONE:'STOP y cono', PLATE_STRAINER:'Matrícula y colador' },createScavengerBanditModel,'Enemigos'),
  registerCharacter<GoblinShell>('Trasgo chatarrero', { POT:'Olla', BATTERY:'Batería' },createScrapGoblinModel,'Monstruos'),
  registerCharacter('Gólem de anomalía', { RUST:'Chatarra rúnica' },createRustGolemModel,'Monstruos'),
  registerCharacter('Limo estático', { VOLT:'Gelatina de batería' },createVoltSlimeModel,'Monstruos'),
  registerCharacter('Guiverno de escoria', { CINDER:'Escamas volcánicas' },createCinderWyvernModel,'Monstruos'),
]
