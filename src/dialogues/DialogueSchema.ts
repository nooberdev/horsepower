import { z } from 'zod'
import { catalog } from '../data/catalog'
import { tokenize } from './Markup'

const id=z.string().regex(/^[a-z][a-z0-9_]*$/)
const flags=z.array(id).refine(list=>new Set(list).size===list.length,'Bandera duplicada')
const act=z.union([z.int().min(0).max(5),z.literal('dlc')])
const conditions=z.strictObject({
  act:act.optional(),
  flag_true:flags.optional(),
  flag_false:flags.optional(),
  has_item:z.array(id.refine(key=>catalog.items.some(item=>item.id===key),'Objeto desconocido')).optional(),
  quest_stage:z.record(id.refine(key=>catalog.quests.some(q=>q.id===key),'Misión desconocida'),z.int().nonnegative()).optional(),
}).refine(c=>!c.flag_true?.some(f=>c.flag_false?.includes(f)),'Condiciones incompatibles')

export const voiceProfile=z.enum(['eelce_lazy','seraphina_royal','dwarf_grumpy','borin_smith','sign_terminal','vane_knight'])
export const portrait=z.enum(['eelce','seraphina','tarek','borin','sign','vane','villager'])
export const emotion=z.enum(['neutral','angry','smug','surprised','happy','tired'])
const event=z.enum(['vane_enters','vane_interrupted','tarek_training','rumor_heard'])
const effects={set_flags:flags.optional(),trigger_event:event.optional()}
const text=z.string().trim().min(1).max(400).superRefine((value,ctx)=>{
  try { tokenize(value) }
  catch(e) {ctx.addIssue({code:'custom',message:String(e)})}
})
const line=z.strictObject({text,emotion,...effects})
const node=z.strictObject({
  id,priority:z.int(),conditions,lines:z.array(line).min(1),
  auto_end:z.boolean().default(false),...effects,
})
const unique=(rows:{id:string}[])=>new Set(rows.map(row=>row.id)).size===rows.length
export const DialogueSchema=z.strictObject({
  id,speaker:z.string().trim().min(1),voice_profile:voiceProfile,portrait,
  nodes:z.array(node).min(1).refine(unique,'Nodo duplicado'),
})
export const DialogueFileSchema=z.strictObject({
  dialogues:z.array(DialogueSchema).min(1).refine(unique,'Diálogo duplicado'),
})
export type Dialogue=z.infer<typeof DialogueSchema>
export type DialogueNode=z.infer<typeof node>
export type VoiceProfile=z.infer<typeof voiceProfile>
export type Emotion=z.infer<typeof emotion>
export type Portrait=z.infer<typeof portrait>
export type DialogueEvent=z.infer<typeof event>
export type Act=z.infer<typeof act>
