// VSync deltas measure missed presentation slots. Wait for a sustained
// slowdown before reallocating targets and recover more slowly than we drop.
export class RenderScale {
  private elapsed=0
  private frames=0
  private stable=0
  private cooldown=0
  private limit=1
  private floor=1
  private automatic=false
  private ratio=1

  configure(pixels:number,high:boolean,scale:number|'auto'){
    this.elapsed=this.frames=this.stable=0
    this.cooldown=1
    this.automatic=scale==='auto'
    const hd=Math.sqrt(1280*720/Math.max(1,pixels))
    this.limit=high?1:.85
    this.floor=Math.min(this.limit,hd*(high?.74:.66))
    return this.ratio=scale==='auto'?Math.min(this.limit,hd*(high?1:.75)):scale
  }

  update(dt:number){
    if(!this.automatic || dt<=0)return
    if(this.cooldown>0){this.cooldown-=dt;return}
    this.frames++
    this.elapsed+=dt
    if(this.elapsed<1.2)return
    const fps=this.frames/this.elapsed
    this.elapsed=this.frames=0
    this.stable=fps>=59.6?this.stable+1:0
    let next=this.ratio
    if(fps<57.5)next=Math.max(this.floor,this.ratio*Math.max(.79,Math.sqrt(fps/62)))
    else if(this.stable>=8)next=Math.min(this.limit,this.ratio*1.065)
    if(Math.abs(next-this.ratio)<.005)return
    this.cooldown=.55
    this.stable=0
    return this.ratio=next
  }
}
