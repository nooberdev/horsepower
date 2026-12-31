import * as T from 'three'
import { seeded } from './Workshop'

const count=84

export class RollTrail {
  private readonly random=seeded(338)
  private readonly positions=new T.BufferAttribute(new Float32Array(count*3),3)
  private readonly life=new T.BufferAttribute(new Float32Array(count),1)
  private readonly geometry=new T.BufferGeometry().setAttribute('position',this.positions).setAttribute('life',this.life)
  private readonly dust=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute float life;
      varying float fade;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.y+=.32*(1.-life);
        p.x+=.16*(1.-life);
        fade=life*smoothstep(0.,.15,1.-life);
        gl_PointSize=clamp((110.+340.*(1.-life))/max(1.,-p.z),1.,78.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying float fade;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.66,.47,.24,fade*.36*(1.-smoothstep(.06,.49,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  readonly points=new T.Points(this.geometry,this.dust)
  private next=0
  private readonly last=new T.Vector3()
  private active=false
  constructor(){
    this.points.frustumCulled=false
    this.points.visible=false
  }

  reset(){
    this.active=this.points.visible=false
    this.life.array.fill(0)
  }

  update(dt:number,p:T.Vector3,rolling:boolean){
    if(!rolling && !this.points.visible)return
    let alive=false
    for(let i=0;i<count;i++){
      const a=this.life.getX(i)
      if(a<=0)continue
      this.life.setX(i,Math.max(0,a-dt*2.3))
      alive=true
    }
    if(rolling && (!this.active || this.last.distanceToSquared(p)>.23**2)){
      this.last.copy(p)
      for(let j=0;j<7;j++){
        const k=this.next++%count
        this.positions.setXYZ(k,p.x+(this.random()-.5)*.42,p.y-.8+.13*this.random(),p.z+(this.random()-.5)*.42)
        this.life.setX(k,.78+.22*this.random())
      }
      this.positions.needsUpdate=alive=true
    }
    this.active=rolling
    this.points.visible=alive
    this.life.needsUpdate=true
  }

  dispose(){
    this.points.removeFromParent()
    this.geometry.dispose()
    this.dust.dispose()
  }
}
