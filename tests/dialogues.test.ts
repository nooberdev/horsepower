import { expect,test } from 'bun:test'
import { dialogue,dialogues } from '../src/dialogues'
import { DialogueFileSchema,DialogueSchema,voiceProfile } from '../src/dialogues/DialogueSchema'
import { DialogueSession,selectNode,type StoryState } from '../src/dialogues/DialogueSession'
import { planSpeech,synthesize } from '../src/audio/VoiceSynthEngine'
import { PlayerState, playerSchema } from '../src/player/PlayerState'

test('los TOML nativos contienen los interlocutores, voces y líneas reproducibles',()=>{
  expect([...dialogues.keys()].sort()).toEqual(['borin','eelce','rumors','seraphina','sign','tarek','vane'])
  expect(new Set([...dialogues.values()].map(d=>d.voice_profile))).toEqual(new Set(voiceProfile.options))
  for(const d of dialogues.values()) for(const n of d.nodes) for(const line of n.lines){
    const plan=planSpeech(line.text,d.voice_profile)
    expect(plan.text).not.toMatch(/[{}]/)
    expect(plan.phones.length).toBeGreaterThan(0)
    expect(plan.cues.at(-1)!.end).toBe(plan.text.length)
    expect(plan.duration).toBeGreaterThan(plan.phones.at(-1)!.at)
  }
})

test('Zod rechaza errores de autor, referencias rotas y extensiones accidentales',()=>{
  const d=dialogue('sign'),n=d.nodes[0],line=n.lines[0]
  const valid=(delta:object)=>DialogueSchema.safeParse({...d,nodes:[{...n,...delta}]}).success
  expect(valid({})).toBeTrue()
  for(const patch of [{priority:.5},{extra:true},{lines:[]},{trigger_event:'van_enters'},{set_flags:['bad flag']}])
    expect(valid(patch)).toBeFalse()
  for(const conditions of [{item:'glock_9mm'},{act:6},{act:'0'},{has_item:['ghost']},{quest_stage:{despertar:-1}},
    {quest_stage:{missing:0}},{flag_true:['x'],flag_false:['x']}]) expect(valid({conditions})).toBeFalse()
  for(const patch of [{emotion:'weird'},{unknown:0},...['','{shake}','Hola {shake','x}','{stop}a',
    'a{pause:-3}','a{speed:0}','a{speed:Infinity}','a{speed:15}','a{pause:20000}'].map(text=>({text}))])
    expect(valid({lines:[{...line,...patch}]})).toBeFalse()
  for(const patch of [{voice_profile:'fake'},{portrait:'file.exe'},{speaker:''},{nodes:[n,n]},{extra:true}])
    expect(DialogueSchema.safeParse({...d,...patch}).success).toBeFalse()
  expect(DialogueFileSchema.safeParse({dialogues:[d,d]}).success).toBeFalse()
})

function island():StoryState{
  return {act:0,items:new Set(['glock_9mm']),flags:new Set(['read_sign']),stages:new Map([['discurso',0]])}
}
test('todas las condiciones se combinan y gana la prioridad más alta con desempate estable',()=>{
  const state=island(),vane=dialogue('vane')
  expect(selectNode(vane,state)?.id).toBe('unfinished_speech')
  for(const change of [{act:1 as const},{items:new Set<string>()},{flags:new Set<string>()},
    {flags:new Set(['read_sign','vane_down'])},{stages:new Map([['discurso',1]])},{stages:new Map()}]){
    expect(selectNode(vane,{...state,...change})).toBeUndefined()
  }
  const n=vane.nodes[0]
  const tied={...vane,nodes:[{...n,id:'a',priority:1},{...n,id:'b',priority:2},{...n,id:'c',priority:2}]}
  expect(selectNode(tied,state)?.id).toBe('b')
})

test('las líneas y nodos solo aplican sus efectos al avanzar y se pueden cancelar',()=>{
  const story=new DialogueSession(island())
  const events:string[]=[]
  story.events.on('rumor_heard',event=>events.push(event.node))
  const d=dialogue('tarek'),n=d.nodes[0]
  const sample={...d,nodes:[{...n,conditions:{},lines:[
    {...n.lines[0],set_flags:['first'],trigger_event:'rumor_heard' as const},n.lines[1],
  ]}]}
  story.start(sample)
  story.cancel()
  story.advance()
  expect(story.state.flags.has('first')).toBeFalse()
  story.start(sample)
  story.advance()
  expect(story.state.flags.has('first')).toBeTrue()
  expect(story.state.flags.has('met_tarek')).toBeFalse()
  story.advance()
  story.advance()
  expect(story.state.flags.has('met_tarek')).toBeTrue()
  expect(events).toEqual(['powder'])
})

test('el cartel inicia a Vane por EventBus, la interrupción gasta una bala, Eelce y los rumores reaccionan',()=>{
  const m=new PlayerState()
  const sequence:string[]=[]
  for(const event of ['vane_enters','vane_interrupted'] as const)
    m.story.events.on(event,e=>sequence.push(e.dialogue))
  m.talk('sign')
  m.story.advance()
  expect(m.story.current?.dialogue.id).toBe('vane')
  expect(m.story.current?.node.auto_end).toBeTrue()
  m.cycle()
  m.fire()
  expect(m.rounds).toBe(7)
  m.story.advance()
  expect(sequence).toEqual(['sign','vane'])
  expect(m.rounds).toBe(6)
  expect(m.story.current?.node.id).toBe('key')
  expect(m.objective).toContain('llave')
  expect(m.talk('sign')?.node.id).toBe('after')
  m.story.advance()
  expect(m.rounds).toBe(6)
  expect(m.talk('rumors')?.node.id).toBe('vane')
  m.story.advance()
  expect(m.talk('rumors')?.node.id).toBe('first')
})

test('cambiar de arma afecta a Tarek y las noticias en el valle',()=>{
  const m=new PlayerState()
  expect(m.talk('tarek')?.node.id).toBe('powder')
  for(let i=0;i<3;i++) m.story.advance()
  expect(m.talk('tarek')?.node.id).toBe('again')
  m.cycle()
  m.cycle()
  expect(m.talk('tarek')?.node.id).toBe('lesson')
  m.story.advance()
  m.story.advance()
  expect(m.talk('rumors')?.node.id).toBe('lesson')
  m.story.advance()
})

test('cargadores independientes, reserva finita y sin disparo de guion cuando faltan balas',()=>{
  const m=new PlayerState()
  m.fire()
  m.cycle()
  m.fire()
  m.reload()
  expect([m.rounds,m.spare]).toEqual([2,15])
  m.cycle()
  m.fire()
  expect(m.rounds).toBe(0)
  m.cycle()
  expect([m.rounds,m.spare]).toEqual([6,42])
  m.reload()
  expect([m.rounds,m.spare]).toEqual([7,41])
  for(let i=0;i<7;i++){
    for(let j=0;j<10;j++) m.fire()
    expect(m.rounds).toBe(0)
    expect(m.talk('sign')).toBeUndefined()
    m.reload()
  }
  expect([m.rounds,m.spare]).toEqual([0,0])
  expect(m.story.state.flags.has('vane_down')).toBeFalse()
})

test('el estado del jugador mide ruido, gasta gasolina solo al conducir y se guarda completo',()=>{
  const m=new PlayerState()
  m.step(1,5,false,'GROUND')
  m.step(1,0,true,'GROUND')
  expect(m.fuel).toBe(74)
  expect(m.step(1,5,true,'GROUND')).toBe(20)
  expect(m.fuel).toBeLessThan(74)
  expect(m.step(0,0,false,'ROLL')).toBe(10)
  m.fire()
  expect(m.step(0,0,false,'GROUND')).toBe(55)
  expect(m.step(1,0,false,'GROUND')).toBe(0)
  m.hurt(2)
  const copy=new PlayerState()
  copy.restore(playerSchema.parse(JSON.parse(JSON.stringify(m.save()))))
  expect(copy.save()).toEqual(m.save())
  expect([copy.health,copy.rounds]).toEqual([4,6])
  m.hurt(99)
  expect(m.dead).toBeTrue()
  m.restore()
  expect([m.health,m.rounds]).toEqual([6,7])
})

test('el reloj de audio y texto respeta etiquetas, comas, puntos suspensivos y entonación',()=>{
  const line=(text:string)=>planSpeech(text,'eelce_lazy')
  const base=line('a'),last=(text:string)=>line(text).phones.at(-1)!
  expect(last('a?').pitch).toBeGreaterThan(last('a').pitch)
  expect(last('a!').gain).toBeGreaterThan(last('a').gain)
  expect(line('a...b').phones[1].at).toBeGreaterThan(line('a,b').phones[1].at)
  expect(line('a,b').phones[1].at).toBeGreaterThan(line('ab').phones[1].at)
  const marked=line('{shake}a{pause:300}{speed:2}a')
  expect(marked.text).toBe('aa')
  expect(marked.cues[0].shake).toBeTrue()
  expect(marked.phones[1].duration).toBeCloseTo(base.phones[0].duration/2)
  expect(marked.phones[1].at-line('aa').phones[1].at).toBeCloseTo(.3)
  expect(synthesize(marked).slice(2500,7000).every(n=>n===0)).toBeTrue()
})

test('cada perfil genera PCM finito, audible y diferenciado sin saturación',()=>{
  const pitches=new Set<number>()
  for(const profile of voiceProfile.options){
    const plan=planSpeech('¡Qué! ¿Hoy, mañana...?',profile)
    pitches.add(plan.phones[0].pitch)
    const sound=synthesize(plan)
    const peak=sound.reduce((max,n)=>Math.max(max,Math.abs(n)),0)
    expect(peak).toBeGreaterThan(.05)
    expect(peak).toBeLessThan(1)
    expect(sound.length/24000).toBeCloseTo(plan.duration,3)
  }
  expect(pitches.size).toBe(voiceProfile.options.length)
})
