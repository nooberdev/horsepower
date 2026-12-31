import * as T from 'three'
import type { Terrain } from '../devmap/Terrain'

const capacity=192
const life=16
const up=new T.Vector3(0,1,0)

// A bounded pool shared by soles, tyre tread and impact scars. All instances
// use a local tangent frame so the same impact works on a wall or a slope.
export class DecalSystem {
  private readonly stamp=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2)
  private readonly clock={value:0}
  private readonly geometry=new T.PlaneGeometry()
  private readonly material=new T.ShaderMaterial({
    uniforms:{clock:this.clock},transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    vertexShader:`
      attribute vec2 stamp;
      uniform float clock;
      varying vec2 q;
      varying float kind,fade;
      void main(){
        q=uv*2.-1.;
        kind=stamp.x;
        fade=1.-smoothstep(8.,${life.toFixed(1)},clock-stamp.y);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 q;
      varying float kind,fade;
      void main(){
        float grain=fract(sin(dot(floor(q*24.),vec2(31.2,51.8)))*1532.);
        float ink;
        if(kind<.5){
          float toe=length((q-vec2(.0,.34))*vec2(1.05,1.58));
          float heel=length((q+vec2(.0,.64))*vec2(1.27,3.));
          ink=(1.-smoothstep(.77,1.,min(toe,heel)))*(.68+.32*step(.24,fract(q.y*5.)));
        }else if(kind<1.5){
          ink=(1.-smoothstep(.68,1.,abs(q.x)))*(.62+.38*step(.18,fract(q.y*3.+abs(q.x)*.8)));
        }else{
          ink=1.-smoothstep(.24,.94,length(q)+grain*.22);
        }
        gl_FragColor=vec4(.065,.032,.016,ink*fade*(.43+.29*grain));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  readonly mesh=new T.InstancedMesh(this.geometry,this.material,capacity)
  private readonly pose=new T.Matrix4()
  private readonly right=new T.Vector3()
  private readonly forward=new T.Vector3()
  private readonly normal=new T.Vector3()
  private readonly point=new T.Vector3()
  private next=0
  private stride=0
  private side=1
  private timeout=0
  constructor(private land:Terrain){
    this.geometry.setAttribute('stamp',this.stamp)
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=1
    this.reset()
  }

  reset(){
    this.next=this.stride=this.mesh.count=0
    this.mesh.visible=false
  }

  private add(kind:number,p:T.Vector3,n:T.Vector3,d:T.Vector3,w:number,h:number){
    this.right.crossVectors(d,n).normalize()
    this.forward.crossVectors(n,this.right)
    this.pose.makeBasis(this.right.multiplyScalar(w),this.forward.multiplyScalar(h),n)
    this.pose.setPosition(this.point.copy(p).addScaledVector(n,.009))
    const i=this.next++%capacity
    this.mesh.setMatrixAt(i,this.pose)
    this.stamp.setXY(i,kind,this.clock.value)
    this.stamp.needsUpdate=this.mesh.instanceMatrix.needsUpdate=true
    this.mesh.count=Math.min(this.next,capacity)
    this.mesh.visible=true
    this.timeout=this.clock.value+life
  }

  impact(point:T.Vector3,normal:T.Vector3){
    if(normal.lengthSq()<1e-6)return
    const n=this.normal.copy(normal).normalize()
    this.add(2,point,n,Math.abs(n.y)<.95?up:this.forward.set(0,0,1),.32,.32)
  }

  update(dt:number,p:T.Vector3,v:T.Vector3,grounded:boolean,vehicle:boolean,skid:boolean){
    this.clock.value+=dt
    if(this.clock.value>this.timeout)this.mesh.visible=false
    const speed=Math.hypot(v.x,v.z)
    if(!grounded || speed<.32 || (vehicle && !skid)){this.stride=0;return}
    this.stride+=dt*speed
    const step=vehicle?.155:T.MathUtils.clamp(speed*.24,.48,1.53)
    if(this.stride<step)return
    this.stride%=step
    const dx=v.x/speed,dz=v.z/speed
    this.side*=-1
    for(let i=0;i<(vehicle?2:1);i++){
      const bias=vehicle?(i?.64:-.64):this.side*.107
      const x=p.x+dz*bias,z=p.z-dx*bias,y=this.land.heightAt(x,z)
      if(Math.abs(p.y-y-.86)>.23 || (y<.025 && this.land.bankAt(x,z)<1.2))continue
      if(!vehicle && this.land.pathAt(x,z)>1 && this.land.bankAt(x,z)>1.42)continue
      const at=this.land.heightAt
      this.normal.set(at(x-.08,z)-at(x+.08,z),.16,at(x,z-.08)-at(x,z+.08)).normalize()
      this.add(vehicle?1:0,this.point.set(x,y,z),this.normal,this.forward.set(dx,0,dz),
        vehicle?.16:.135,vehicle?.19:.28)
    }
  }

  dispose(){
    this.mesh.removeFromParent()
    this.mesh.dispose()
    this.geometry.dispose()
    this.material.dispose()
  }
}
