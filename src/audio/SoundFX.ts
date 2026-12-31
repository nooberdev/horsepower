// Short synthesized effects. No files: every sound is filtered noise, a
// swept tone or both. Web Audio starts with the first key or click.
type Layer={noise?:[from:number,to:number,q?:number];tone?:[from:number,to:number,type?:OscillatorType];
  length:number;gain:number;at?:number;attack?:number}
const recipes={
  step:[{noise:[900,260],length:.07,gain:.16}],
  grass:[{noise:[3400,1500,.6],length:.1,gain:.1}],
  hold:[{noise:[1500,420],length:.08,gain:.22},{tone:[150,90],length:.06,gain:.12}],
  land:[{noise:[700,120],length:.2,gain:.5},{tone:[95,42],length:.17,gain:.5}],
  whoosh:[{noise:[500,2300,1.4],length:.26,gain:.22,attack:.09}],
  breath:[{noise:[1500,700,.9],length:.34,gain:.15,attack:.13}],
  exhausted:[{tone:[320,120,'triangle'],length:.42,gain:.2},{noise:[1300,500],length:.4,gain:.16,attack:.1}],
  denied:[{tone:[190,150,'square'],length:.07,gain:.07},{tone:[150,120,'square'],length:.09,gain:.07,at:.09}],
} satisfies Record<string,Layer[]>
const loops={slide:[950,.8] as const}
export type Sound=keyof typeof recipes
type Loop=keyof typeof loops

export class SoundFX {
  private context?:AudioContext
  private output?:BiquadFilterNode
  private noise?:AudioBuffer
  private readonly running=new Map<Loop,GainNode>()
  muted=false

  unlock(){
    if(this.context){if(this.context.state==='suspended')void this.context.resume();return}
    if(typeof AudioContext==='undefined')return
    const c=this.context=new AudioContext()
    this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate)
    const data=this.noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    const press=c.createDynamicsCompressor()
    this.output=c.createBiquadFilter()
    this.output.type='lowpass'
    this.output.frequency.value=19000
    this.output.connect(press).connect(c.destination)
  }

  // Pitch and brightness drop together while time runs slowly.
  dull(slow:boolean){
    if(this.context)this.output!.frequency.setTargetAtTime(slow?780:19000,this.context.currentTime,.06)
  }

  play(name:Sound,volume=1){
    const c=this.context
    if(!c || this.muted || c.state!=='running')return
    const vary=.93+Math.random()*.14
    for(const layer of recipes[name] as Layer[]){
      const start=c.currentTime+(layer.at??0),end=start+layer.length
      const gain=c.createGain()
      gain.gain.setValueAtTime(.0001,start)
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002,layer.gain*volume),start+(layer.attack??.004))
      gain.gain.exponentialRampToValueAtTime(.0001,end)
      gain.connect(this.output!)
      if(layer.noise){
        const [from,to,q]=layer.noise,source=c.createBufferSource(),filter=c.createBiquadFilter()
        source.buffer=this.noise!
        filter.type=q?'bandpass':'lowpass'
        filter.Q.value=q??.7
        filter.frequency.setValueAtTime(from*vary,start)
        filter.frequency.exponentialRampToValueAtTime(to*vary,end)
        source.connect(filter).connect(gain)
        source.start(start,Math.random()*.4,layer.length+.02)
      }
      if(layer.tone){
        const [from,to,type]=layer.tone,source=c.createOscillator()
        source.type=type??'sine'
        source.frequency.setValueAtTime(from*vary,start)
        source.frequency.exponentialRampToValueAtTime(to*vary,end)
        source.connect(gain)
        source.start(start)
        source.stop(end+.02)
      }
    }
  }

  loop(name:Loop,volume:number){
    const c=this.context
    if(!c)return
    let gain=this.running.get(name)
    if(!gain){
      if(!volume)return
      const source=c.createBufferSource(),filter=c.createBiquadFilter()
      source.buffer=this.noise!
      source.loop=true
      filter.type='bandpass'
      filter.frequency.value=loops[name][0]
      filter.Q.value=loops[name][1]
      gain=c.createGain()
      gain.gain.value=0
      source.connect(filter).connect(gain).connect(this.output!)
      source.start()
      this.running.set(name,gain)
    }
    gain.gain.setTargetAtTime(this.muted?0:volume*.2,c.currentTime,.05)
  }

  dispose(){void this.context?.close()}
}
