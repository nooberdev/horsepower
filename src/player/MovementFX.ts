import { Vector3, type Object3D } from 'three'
import type { SoundFX } from '../audio/SoundFX'
import type { DynamicTopDownCamera } from '../core/DynamicTopDownCamera'
import type { Locomotion } from '../core/Locomotion'
import type { Traversal, TraversalEvent } from '../core/Traversal'
import type { Terrain } from '../devmap/Terrain'
import type { Particles } from '../render/Particles'

const sole=.84

// Everything the ground, the wall and the air answer to Eelce's movement.
export class MovementFX {
  private stride=0
  private scrape=0
  private breath=0
  private readonly p=new Vector3()
  private readonly v=new Vector3()
  private readonly side=new Vector3()

  constructor(private readonly fx:Particles,private readonly sound:SoundFX,private readonly motion:Locomotion,
    private readonly eye:DynamicTopDownCamera,private readonly land:Terrain){
    if(motion.climbIK)motion.climbIK.onHold=(p,hand)=>{
      this.sound.play('hold',.5)
      for(let i=0;i<(hand?4:3);i++)this.fx.add({x:p.x+fx.spread(.06),y:p.y,z:p.z+fx.spread(.06),
        vx:fx.spread(.4),vy:.1,vz:.35+fx.spread(.3),color:'#cbb79c',alpha:.4,size:.06,grow:.18,life:.45,drag:3,gravity:.8})
      for(let i=0;i<2;i++)this.fx.add({x:p.x,y:p.y,z:p.z,vx:fx.spread(.7),vy:.3,vz:.5+fx.random()*.5,
        color:'#8d7c68',alpha:.95,size:.035,life:.9,gravity:9.8,shape:'shard'})
    }
  }

  // Dirt is ochre on the paths and greener inside the meadow.
  private soil(p:Vector3){return this.land.grassAt(p.x,p.z)>.5?'#aeb27c':'#c4a477'}

  event(event:TraversalEvent,power:number,p:Vector3,facing:Vector3){
    const fx=this.fx,y=p.y-sole
    switch(event){
      case 'LAND':
        this.motion.land(power)
        fx.dust(p.x,y,p.z,Math.min(22,5+power*3),Math.min(1.9,.7+power*.2),this.soil(p))
        if(power>4)this.eye.shake(Math.min(.5,power*.045))
        this.sound.play('land',Math.min(1,.35+power*.09))
        break
      case 'BACKFLIP':
        fx.dust(p.x,y,p.z,13,1.5,this.soil(p))
        this.arc(p,facing,.85)
        this.sound.play('whoosh',.8)
        break
      case 'HOP':
        fx.dust(p.x,y,p.z,8,1.1,this.soil(p))
        this.sound.play('whoosh',.5)
        break
      case 'ROLL': this.sound.play('whoosh',.6);break
      case 'JUMP':
        fx.dust(p.x,y,p.z,7,1,this.soil(p))
        this.sound.play('whoosh',.35)
        break
      case 'VAULT':
        fx.dust(p.x,y,p.z,16,1.7,this.soil(p))
        this.sound.play('whoosh',.8)
        break
      case 'LEAP':
        for(let i=0;i<9;i++)fx.streaks.add(this.p.set(p.x+fx.spread(.4),p.y-.6+fx.spread(.3),p.z+fx.spread(.2)),
          this.v.set(0,4.5+fx.random()*2,0),{color:'#eafff0',alpha:.22,life:.28,length:.12,width:.012})
        this.sound.play('whoosh',.7)
        break
      case 'EXHAUSTED': this.sound.play('exhausted',.8);break
      case 'DENIED': this.sound.play('denied',.5)
    }
  }

  // Thin air lines that follow the outside of the flip.
  private arc(p:Vector3,facing:Vector3,power:number){
    const fx=this.fx
    this.side.set(facing.z,0,-facing.x)
    for(let i=0;i<14;i++){
      const a=i/14*Math.PI,s=fx.spread(.32)
      this.p.copy(p).addScaledVector(facing,Math.cos(a)*.8).addScaledVector(this.side,s)
      this.p.y+=Math.sin(a)*.95
      this.v.copy(facing).multiplyScalar(-Math.sin(a)*5.4)
      this.v.y=Math.cos(a)*4+2.4
      fx.streaks.add(this.p,this.v,{color:'#f4fff0',alpha:.2*power,life:.34,length:.085,width:.014})
    }
  }

  update(dt:number,actor:Traversal,p:Vector3,velocity:Vector3,head:Object3D){
    const fx=this.fx,speed=Math.hypot(velocity.x,velocity.z),y=p.y-sole
    if(actor.sliding){
      this.scrape+=dt*(24+speed*7)
      while(this.scrape>1){
        this.scrape--
        this.side.set(-velocity.z,0,velocity.x).normalize()
        const s=fx.spread(.24)
        this.p.copy(p).addScaledVector(this.side,s).addScaledVector(velocity,-.05)
        fx.add({x:this.p.x,y:this.p.y-sole+.08,z:this.p.z,vx:velocity.x*.25+fx.spread(.5),vy:.7+fx.random()*.7,
          vz:velocity.z*.25+fx.spread(.5),color:'#c9ab80',alpha:.36,size:.16,grow:.75,life:.75,drag:2.3})
        if(fx.random()<.4)fx.add({x:this.p.x,y:this.p.y-sole+.1,z:this.p.z,vx:velocity.x*.7+fx.spread(1.2),vy:1.2+fx.random()*1.8,
          vz:velocity.z*.7+fx.spread(1.2),color:fx.random()<.5?'#7f6b55':'#a58d6d',alpha:1,size:.05+.04*fx.random(),
          life:1.1,gravity:9.8,shape:'shard'})
      }
      this.sound.loop('slide',Math.min(1,.25+speed*.1))
    }else{
      this.scrape=0
      this.sound.loop('slide',0)
    }
    if(actor.mode==='GROUND' && speed>1){
      this.stride+=speed*dt
      const step=speed>5.8?1.42:speed>3?1.1:.72
      if(this.stride>step){
        this.stride%=step
        this.sound.play(this.land.grassAt(p.x,p.z)>.5?'grass':'step',Math.min(.55,.1+speed*.05))
        if(speed>4)fx.dust(p.x-velocity.x*.03,y,p.z-velocity.z*.03,speed>6?4:2,.55,this.soil(p))
      }
    }else this.stride=0
    if(actor.tired){
      this.breath-=dt
      if(this.breath<=0){
        this.breath=.75
        head.getWorldPosition(this.p)
        this.sound.play('breath',.35)
        for(let i=0;i<4;i++)fx.add({x:this.p.x+actor.facing.x*.16,y:this.p.y+.1,z:this.p.z+actor.facing.z*.16,
          vx:actor.facing.x*.7+fx.spread(.12),vy:.08,vz:actor.facing.z*.7+fx.spread(.12),
          color:'#f3fbff',alpha:.24,size:.07,grow:.26,life:.7,drag:2.4})
        // Sweat drops off the forehead.
        fx.add({x:this.p.x+fx.spread(.1),y:this.p.y+.2,z:this.p.z+fx.spread(.1),vx:fx.spread(.6),vy:1.1,vz:fx.spread(.6),
          color:'#bfeaff',alpha:.9,size:.05,life:.6,gravity:9.8,shape:'leaf'})
      }
    }else this.breath=0
  }
}
