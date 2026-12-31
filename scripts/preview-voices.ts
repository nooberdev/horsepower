// Render the same first lines the HUD plays, without requiring an audio device.
import { dialogue } from '../src/dialogues'
import { planSpeech,synthesize } from '../src/audio/VoiceSynthEngine'

const rate=24000
const samples=['tarek','eelce','seraphina','borin','vane','sign'].map(id=>{
  const character=dialogue(id)
  const line=character.nodes[0].lines[0]
  return synthesize(planSpeech(line.text,character.voice_profile),rate)
})
const gap=Math.round(rate*.32)
const frames=samples.reduce((total,sample)=>total+sample.length+gap,0)
const wav=Buffer.alloc(44+frames*2)
wav.write('RIFF')
wav.writeUInt32LE(wav.length-8,4)
wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16)
wav.writeUInt16LE(1,20)
wav.writeUInt16LE(1,22)
wav.writeUInt32LE(rate,24)
wav.writeUInt32LE(rate*2,28)
wav.writeUInt16LE(2,32)
wav.writeUInt16LE(16,34)
wav.write('data',36)
wav.writeUInt32LE(frames*2,40)
let offset=44
for(const sample of samples){
  for(const value of sample){
    wav.writeInt16LE(Math.round(32767*value),offset)
    offset+=2
  }
  offset+=gap*2
}
await Bun.write('dist/inspection/hud/voces.wav',wav)
