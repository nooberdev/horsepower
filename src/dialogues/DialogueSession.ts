import { EventBus } from '../core/EventBus'
import type { Act, Dialogue, DialogueEvent, DialogueNode } from './DialogueSchema'

export interface StoryState {
  act:Act
  flags:Set<string>
  items:ReadonlySet<string>
  stages:ReadonlyMap<string,number>
}

export type DialogueEvents=Record<DialogueEvent,{dialogue:string;node:string}>

export function selectNode(dialogue:Dialogue,state:StoryState):DialogueNode | undefined {
  let best:DialogueNode|undefined
  for(const node of dialogue.nodes){
    if(best && best.priority>=node.priority) continue // Author order breaks ties.
    const c=node.conditions
    if(c.act!==undefined && c.act!==state.act) continue
    if(c.flag_true?.some(key=>!state.flags.has(key))) continue
    if(c.flag_false?.some(key=>state.flags.has(key))) continue
    if(c.has_item?.some(key=>!state.items.has(key))) continue
    if(Object.entries(c.quest_stage??{}).some(([key,stage])=>state.stages.get(key)!==stage)) continue
    best=node
  }
  return best
}

// Only advancing commits a line. Skipping its typing, replay and cancellation
// never mutate the story. An event handler may synchronously start another node.
export class DialogueSession {
  readonly events=new EventBus<DialogueEvents>()
  current?:{dialogue:Dialogue;node:DialogueNode;index:number}
  constructor(readonly state:StoryState) {}

  start(dialogue:Dialogue) {
    const node=selectNode(dialogue,this.state)
    this.current=node?{dialogue,node,index:0}:undefined
    return this.current
  }

  cancel(){this.current=undefined}

  advance(){
    const current=this.current
    if(!current) return
    const {node,dialogue,index}=current
    const last=index===node.lines.length-1
    this.current=last?undefined:{dialogue,node,index:index+1}
    const effects=last?[node.lines[index],node]:[node.lines[index]]
    for(const effect of effects)
      for(const flag of effect.set_flags??[]) this.state.flags.add(flag)
    for(const effect of effects)
      if(effect.trigger_event) this.events.emit(effect.trigger_event,{dialogue:dialogue.id,node:node.id})
  }
}
