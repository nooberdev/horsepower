import { createHumanoid, face, mane } from './CharacterCore.ts'
import { assemble, loadout, outfits, slotLabels, type EelceSlot, type EelceOutfitId } from './EelceVariants.ts'

export {
  humanoidNames,
  EyeController,
  createSecondaryMotion as createEelceSecondaryMotion,
  type Expression,
  type Pose,
  type HumanoidJoints as EelceJoints,
} from './CharacterCore.ts'
export type { EelceOutfitId, EelceSlot, Equipment } from './EelceVariants.ts'

export function createEelceModel(initial: EelceOutfitId = 'DEFAULT_SURVIVOR') {
  let outfit = initial
  let kit=loadout(initial)
  const { equip, ...model } = createHumanoid('Eelce', outfits[initial], (m) => {
    face(m)
    mane(m)
  })
  function equipPiece(slot:EelceSlot,id:EelceOutfitId|null){
    if(!Object.hasOwn(slotLabels,slot)|| (id!==null && (!Object.hasOwn(outfits,id)||!loadout(id)[slot])))
      throw new RangeError('Prenda incompatible con '+slot)
    if(kit[slot]===id)return
    kit={...kit,[slot]:id}
    equip(assemble(kit,outfit))
  }
  return {
    ...model,
    getEquipment:()=>({...kit}),
    equipPiece,
    unequipPiece:(slot:EelceSlot)=>equipPiece(slot,null),
    get outfit() {
      return outfit
    },
    setOutfit(id: EelceOutfitId) {
      if (!Object.hasOwn(outfits, id)) throw new RangeError('Unknown Eelce outfit ' + id)
      equip(outfits[id])
      kit=loadout(id)
      outfit = id
    },
  }
}
