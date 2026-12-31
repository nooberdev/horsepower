import { tokenize } from '../dialogues/Markup'
import type { VoiceProfile } from '../dialogues/DialogueSchema'

const profiles = {
  eelce_lazy:      { hz:367, ms:55, size:1.73, grit:.03, contour:-.15 },
  seraphina_royal: { hz:493, ms:47, size:2.01, grit:.01, contour:.09 },
  dwarf_grumpy:    { hz:236, ms:52, size:1.39, grit:.14, contour:-.24 },
  borin_smith:     { hz:302, ms:56, size:1.58, grit:.06, contour:.04 },
  sign_terminal:   { hz:628, ms:43, size:1.86, grit:0,   contour:0 },
  vane_knight:     { hz:272, ms:66, size:1.47, grit:.04, contour:.16 },
} satisfies Record<VoiceProfile,object>

// First three vocal tract resonances. Scale the throat separately from pitch.
const formants:Record<string,[number,number,number]>={
  a:[820,1280,2720],e:[515,1880,2640],i:[310,2270,2950],o:[510,910,2440],u:[350,790,2180],
  m:[265,1110,2090],n:[315,1500,2180],l:[430,1320,2650],r:[460,1560,1860],
}
export interface Phone {
  at:number
  duration:number
  letter:string
  pitch:number
  gain:number
}
export interface SpeechPlan {
  profile:VoiceProfile
  text:string
  duration:number
  phones:Phone[]
  cues:{at:number;end:number;shake:boolean}[]
}

export function planSpeech(source:string,profile:VoiceProfile):SpeechPlan {
  const p=profiles[profile]
  const tokens=tokenize(source)
  const text=tokens.map(t=>t.kind==='text'?t.value:'').join('')
  const plan:SpeechPlan={profile,text,duration:0,phones:[],cues:[]}
  let i=0,speed=1,at=0
  for(const token of tokens){
    if(token.kind==='pause'){at+=token.ms/1000;continue}
    if(token.kind==='speed'){speed=token.factor;continue}
    if(token.kind==='shake'){plan.cues.push({at,end:i,shake:true});continue}
    for(const glyph of token.value){
      i+=glyph.length
      plan.cues.push({at,end:i,shake:false})
      if(glyph==='.' && text[i]==='.') { at+=.04; continue }
      if(glyph==='…'||(glyph==='.' && text.slice(i-3,i)==='...')){at+=.45;continue}
      if(/[,;:]/.test(glyph)){at+=.19;continue}
      if(/[.?!]/.test(glyph)){at+=.24;continue}
      if(!/[\p{L}\d]/u.test(glyph)){at+=.026/speed;continue}
      const lower=glyph.toLowerCase()
      const letter=lower==='ñ'?'ñ':lower.normalize('NFD')[0]
      const step=p.ms/1000/speed
      // Bend the last voiced letters, not the silent punctuation itself.
      const tail=text.slice(i,i+5).match(/^[\p{L}\d]{0,4}([?!])/u)
      const rise=tail?(6-tail[0].length)/5:0
      const stress=/[áéíóú]/i.test(glyph)
      const emphatic=tail?.[1]==='!'
      const variation=profile==='sign_terminal'?(letter.charCodeAt(0)%3)*.085:
        Math.sin(i*1.73)*.105+Math.sin(i*.44)*.068+(letter.charCodeAt(0)%5-2)*.032
      const pitch=p.hz*(1+variation+(stress?.10:0)+rise*(emphatic?.14:.36))
      const vowel=/[aeiou]/.test(letter)
      const duration=step*(vowel?1.35:formants[letter]?.84:.59)
      const gain=(vowel?1:formants[letter]?.72:.58)*(emphatic?1.22:1)*(stress?1.1:1)
      plan.phones.push({at,duration,letter,pitch,gain})
      at+=duration
    }
  }
  plan.duration=Math.max(at,...plan.phones.map(f=>f.at+f.duration))
  return plan
}

// Build a single cycle of a voiced sound. The formants shape harmonics of
// the same pitch, so no unrelated oscillator beats against the voice.
const period=256
function wave(shape:string,hz:number,size:number,rate:number){
  const samples=new Float32Array(period+1)
  const [a,b,c]=formants[shape]
  const peak=(d:number)=>Math.exp(-d*d*.5)
  const width=Math.max(130*size,hz*.54)
  let power=0
  for(let h=1;h<=Math.min(30,rate*.39/hz);h++){
    const freq=h*hz
    const amp=(.25/h+peak((freq-a*size)/width)+
      .54*peak((freq-b*size)/(width*1.12))+.29*peak((freq-c*size)/(width*1.35)))/
      (1+(freq/4300)**2)
    power+=amp*amp
    for(let j=0;j<period;j++)samples[j]+=amp*Math.sin((2*Math.PI*j/period+.24)*h)
  }
  const scale=.174/Math.sqrt(power)
  for(let j=0;j<period;j++)samples[j]*=scale
  samples[period]=samples[0]
  return samples
}

function mouth(letter:string){
  if(formants[letter])return letter
  if(/[pbvf]/.test(letter))return 'm'
  if(/[tdsñzc]/.test(letter))return 'n'
  if(/[jyx]/.test(letter))return 'i'
  return 'u'
}

export function synthesize(plan:SpeechPlan,rate=24000){
  const pcm=new Float32Array(Math.ceil(plan.duration*rate)+1)
  const p=profiles[plan.profile],terminal=plan.profile==='sign_terminal'
  const phones=plan.phones
  for(let i=0;i<phones.length;i++){
    const first=phones[i]
    let last=first
    // Give a consonant and its following vowel one attack and one release.
    // Do not join across a word boundary or an explicit pause.
    while(!terminal && !/[aeiou]/.test(last.letter) && i+1<phones.length &&
      phones[i+1].at-last.at-last.duration<.0001 && last.at-first.at<.045){
      last=phones[++i]
    }
    const start=Math.round(first.at*rate),duration=last.at+last.duration-first.at
    const length=Math.floor(rate*duration)
    const vowel=mouth(last.letter)
    const hz=last.pitch
    const body=wave(vowel,hz,p.size,rate)
    const onset=first===last?body:wave(mouth(first.letter),hz,p.size,rate)
    const blend=first===last?0:Math.min(.48,(last.at-first.at)/duration+.09)
    const glide=last.pitch>p.hz*1.25?.27:p.contour+Math.sin(i*4.17)*.1
    let phase=0
    for(let n=0;n<length;n++){
      const t=n/length
      const env=Math.sin(Math.PI*.5*Math.min(1,t*7,(1-t)*4.2))**2
      const f0=hz*(1+glide*(t-.43)-.125*Math.exp(-t*15)+.048*Math.sin(5.6*t))
      phase+=f0/rate
      const u=(phase%1)*period,j=Math.floor(u),fraction=u-j
      const open=blend?Math.min(1,t/blend):1
      const a=onset[j]+fraction*(onset[j+1]-onset[j])
      const b=body[j]+fraction*(body[j+1]-body[j])
      const voice=a*(1-open)*.52+b*open
      const sample=terminal?.42*voice+.088*Math.sin(phase*2*Math.PI)+.026*Math.sin(phase*4*Math.PI):
        voice*(1+p.grit*Math.sin(Math.PI*phase))
      pcm[start+n]=Math.tanh(sample*env*last.gain)
    }
  }
  return pcm
}

export class VoiceSynthEngine {
  private context?:AudioContext
  private source?:AudioBufferSourceNode
  private gain?:GainNode
  private origin=0
  private silentStart=0

  // Invoke from the user's click/key, including the first sign of a sequence.
  play(plan:SpeechPlan,audible=true,offset=0) {
    this.stop()
    this.silentStart=performance.now()-offset*1000
    if(!audible || offset>=plan.duration || typeof AudioContext==='undefined') return
    try {
      const ctx=this.context??=new AudioContext({latencyHint:'interactive'})
      const src=ctx.createBufferSource()
      if(ctx.state!=='running') void ctx.resume().catch(()=>{if(this.source===src)this.stop()})
      const pcm=synthesize(plan)
      const buffer=ctx.createBuffer(1,pcm.length,24000)
      buffer.copyToChannel(pcm,0)
      const gain=ctx.createGain()
      src.buffer=buffer
      src.connect(gain).connect(ctx.destination)
      src.onended=()=>{src.disconnect();gain.disconnect()}
      this.source=src
      this.gain=gain
      const now=ctx.currentTime
      gain.gain.setValueAtTime(0,now).linearRampToValueAtTime(1,now+.006)
      this.origin=now-offset
      src.start(now,offset)
    }catch(error){
      this.stop()
      console.warn('Voz no disponible. Continúan los subtítulos.',error)
    }
  }

  get elapsed(){
    if(this.source && this.context?.state==='running') return this.context.currentTime-this.origin
    return (performance.now()-this.silentStart)/1000
  }

  stop(){
    if(this.source && this.gain && this.context){
      const now=this.context.currentTime
      this.gain.gain.cancelAndHoldAtTime(now)
      this.gain.gain.linearRampToValueAtTime(0,now+.012)
      this.source.stop(now+.014)
    }
    this.source=undefined
    this.gain=undefined
  }

  dispose(){
    this.stop()
    void this.context?.close()
    this.context=undefined
  }
}
