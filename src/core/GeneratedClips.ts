import { AnimationClip, type Interpolant, Quaternion, QuaternionKeyframeTrack, Vector3, VectorKeyframeTrack } from 'three'

export type Key={at:number;clip:AnimationClip;time:number;lift?:number}

// Read any clip at any time without a mixer.
export class ClipReader {
  private readonly tracks
  constructor(readonly clip:AnimationClip){
    this.tracks=new Map(clip.tracks.map(track=>[track.name,(track as unknown as {createInterpolant():Interpolant}).createInterpolant()]))
  }
  has(name:string){return this.tracks.has(name)}
  rotation(bone:string,time:number,out:Quaternion){
    const track=this.tracks.get(bone+'.quaternion')
    if(!track)return false
    out.fromArray(track.evaluate(Math.max(0,Math.min(this.clip.duration,time))) as Float32Array).normalize()
    return true
  }
  position(bone:string,time:number,out:Vector3){
    const track=this.tracks.get(bone+'.position')
    if(!track)return false
    out.fromArray(track.evaluate(Math.max(0,Math.min(this.clip.duration,time))) as Float32Array)
    return true
  }
}

// Build a missing transition out of poses that the UAL library does have.
// `trunk` supplies the pelvis when the source pose carries its own root spin.
export function compose(name:string,keys:Key[],trunk?:{clip:AnimationClip;time:number}){
  const readers=new Map<AnimationClip,ClipReader>()
  const read=(clip:AnimationClip)=>{
    if(!readers.has(clip))readers.set(clip,new ClipReader(clip))
    return readers.get(clip)!
  }
  const times=new Float32Array(keys.map(k=>k.at)),q=new Quaternion(),p=new Vector3()
  const tracks=keys[0].clip.tracks.map(({name:track})=>{
    const [bone,property]=track.split('.')
    const values:number[]=[]
    for(const key of keys){
      const own=trunk && bone==='Hips'?trunk:key
      if(property==='position'){
        if(!read(own.clip).position(bone,own.time,p))p.set(0,.86,0)
        p.y+=key.lift??0
        values.push(...p.toArray())
      }else{
        if(!read(own.clip).rotation(bone,own.time,q))q.identity()
        values.push(...q.toArray())
      }
    }
    return property==='position'?new VectorKeyframeTrack(track,times,new Float32Array(values))
      :new QuaternionKeyframeTrack(track,times,new Float32Array(values))
  })
  return new AnimationClip(name,-1,tracks)
}
