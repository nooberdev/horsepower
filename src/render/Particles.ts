import * as T from 'three'

export type Shape='smoke'|'glow'|'shard'|'leaf'
const shapes:Record<Shape,number>={smoke:0,glow:1,shard:2,leaf:3}
export interface Puff {
  x:number;y:number;z:number
  vx?:number;vy?:number;vz?:number
  color:T.ColorRepresentation;alpha?:number
  size:number;grow?:number;life:number
  gravity?:number;drag?:number;shape?:Shape
  floor?:number
}

const vertexShader=`
  attribute vec4 tint;
  attribute vec3 info; // diameter in metres, shape, spin
  uniform float scale;
  varying vec4 colour;
  varying float kind,spin;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    colour=tint;
    kind=info.y;
    spin=info.z;
    gl_PointSize=clamp(info.x*scale/max(.4,-p.z),0.,420.);
    gl_Position=projectionMatrix*p;
  }`
const fragmentShader=`
  varying vec4 colour;
  varying float kind,spin;
  uniform bool additive;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float c=cos(spin),s=sin(spin);
    p=mat2(c,-s,s,c)*p;
    float r=length(p),a;
    if(kind<.5){
      float lobes=.11*sin(atan(p.y,p.x)*3.+spin*7.)+.07*sin(atan(p.y,p.x)*5.-spin*3.);
      a=1.-smoothstep(.12,.95+lobes,r);
    }else if(kind<1.5)a=pow(max(0.,1.-r),1.7)+.6*(1.-smoothstep(.0,.3,r));
    else if(kind<2.5)a=step(max(abs(p.x)*1.5,abs(p.y)),.82);
    else a=step(abs(p.x)*4.4+p.y*p.y*.9,.88);
    if(a*colour.a<.004)discard;
    gl_FragColor=additive?vec4(colour.rgb*a*colour.a,a*colour.a):vec4(colour.rgb,a*colour.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

// Lights add their colour and lower the alpha of the HDR target. The
// atmosphere pass reads that alpha as emission, so they bloom by themselves.
export function emissive(){
  return {blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor} as const
}

class Pool {
  private readonly position:T.BufferAttribute
  private readonly tint:T.BufferAttribute
  private readonly info:T.BufferAttribute
  private readonly motion:Float32Array // velocity, gravity, drag, age, life, size, grow, alpha, floor
  private readonly material:T.ShaderMaterial
  private readonly colour=new T.Color()
  readonly points:T.Points
  private next=0
  private alive=0
  constructor(private readonly capacity:number,private readonly scale:{value:number},additive:boolean){
    const attribute=(n:number)=>new T.BufferAttribute(new Float32Array(capacity*n),n).setUsage(T.DynamicDrawUsage)
    this.position=attribute(3)
    this.tint=attribute(4)
    this.info=attribute(3)
    this.motion=new Float32Array(capacity*11)
    this.material=new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false,
      uniforms:{scale:this.scale,additive:{value:additive}},...(additive?emissive():{})})
    const g=new T.BufferGeometry().setAttribute('position',this.position)
      .setAttribute('tint',this.tint).setAttribute('info',this.info)
    this.points=new T.Points(g,this.material)
    this.points.frustumCulled=false
    this.points.renderOrder=additive?5:4
    this.points.visible=false
  }

  add(p:Puff,spin:number){
    const i=this.next++%this.capacity,m=this.motion,k=i*11
    this.position.setXYZ(i,p.x,p.y,p.z)
    const c=this.colour.set(p.color)
    this.tint.setXYZW(i,c.r,c.g,c.b,0)
    this.info.setXYZ(i,p.size,shapes[p.shape??'smoke'],spin)
    m.set([p.vx??0,p.vy??0,p.vz??0,p.gravity??0,p.drag??0,0,p.life,p.size,p.grow??0,p.alpha??1,p.floor??-1e4],k)
    this.points.visible=true
    this.alive=Math.max(this.alive,p.life)
  }

  update(dt:number){
    if(!this.points.visible)return
    this.alive-=dt
    if(this.alive<=0){this.clear();return}
    const m=this.motion,p=this.position.array as Float32Array,t=this.tint.array as Float32Array,s=this.info.array as Float32Array
    for(let i=0;i<this.capacity;i++){
      const k=i*11,life=m[k+6]
      if(!life)continue
      const age=m[k+5]+=dt
      if(age>=life){m[k+6]=0;s[i*3]=0;t[i*4+3]=0;continue}
      const damp=Math.exp(-m[k+4]*dt)
      m[k]*=damp;m[k+2]*=damp
      m[k+1]=(m[k+1]-m[k+3]*dt)*damp
      p[i*3]+=m[k]*dt;p[i*3+1]+=m[k+1]*dt;p[i*3+2]+=m[k+2]*dt
      if(p[i*3+1]<m[k+10]){
        p[i*3+1]=m[k+10]
        m[k]*=.55;m[k+2]*=.55;m[k+1]*=-.34
      }
      const u=age/life
      s[i*3]=m[k+7]+m[k+8]*Math.sqrt(u)
      s[i*3+2]+=dt*(1.2+Math.abs(m[k])+Math.abs(m[k+2]))*(i%2?1:-1)*(s[i*3+1]>1.5?3:.35)
      t[i*4+3]=m[k+9]*Math.min(1,u*12)*(1-u)*(s[i*3+1]>1.5?1.6:1)
    }
    this.position.needsUpdate=this.tint.needsUpdate=this.info.needsUpdate=true
  }

  clear(){
    this.points.visible=false
    this.alive=0
    this.motion.fill(0)
    ;(this.info.array as Float32Array).fill(0)
  }
  dispose(){
    this.points.removeFromParent()
    this.points.geometry.dispose()
    this.material.dispose()
  }
}

// Short bright segments: sparks, tracers and rushing air.
class Streaks {
  private readonly a:T.InstancedBufferAttribute
  private readonly b:T.InstancedBufferAttribute
  private readonly tint:T.InstancedBufferAttribute
  private readonly motion:Float32Array // velocity, gravity, age, life, length, alpha, drag
  readonly mesh:T.Mesh
  private readonly material:T.ShaderMaterial
  private readonly geometry=new T.InstancedBufferGeometry()
  private readonly colour=new T.Color()
  private next=0
  private alive=0
  constructor(private readonly capacity=360){
    const attribute=(n:number)=>new T.InstancedBufferAttribute(new Float32Array(capacity*n),n).setUsage(T.DynamicDrawUsage)
    this.a=attribute(3);this.b=attribute(4);this.tint=attribute(4)
    this.motion=new Float32Array(capacity*9)
    this.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3))
    this.geometry.setIndex([0,1,2,0,2,3])
    this.geometry.setAttribute('a',this.a).setAttribute('b',this.b).setAttribute('tint',this.tint)
    this.geometry.instanceCount=capacity
    this.material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...emissive(),
      vertexShader:`
        attribute vec3 a;
        attribute vec4 b,tint;
        varying vec4 colour;
        varying vec2 q;
        void main(){
          vec4 p=modelViewMatrix*vec4(a,1.),e=modelViewMatrix*vec4(b.xyz,1.);
          vec3 side=normalize(cross(e.xyz-p.xyz+vec3(1e-5),p.xyz));
          vec3 v=mix(p.xyz,e.xyz,position.x)+side*position.y*b.w;
          colour=tint;
          q=position.xy;
          gl_Position=projectionMatrix*vec4(v,1.);
        }`,
      fragmentShader:`
        varying vec4 colour;
        varying vec2 q;
        void main(){
          float a=(1.-q.y*q.y)*q.x*colour.a;
          gl_FragColor=vec4(colour.rgb*a*(1.+1.6*q.x),a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`})
    this.mesh=new T.Mesh(this.geometry,this.material)
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=6
    this.mesh.visible=false
  }

  add(p:T.Vector3,v:T.Vector3,o:{color:T.ColorRepresentation;width?:number;length?:number;life:number;gravity?:number;alpha?:number;drag?:number}){
    const i=this.next++%this.capacity,k=i*9
    this.b.setXYZW(i,p.x,p.y,p.z,o.width??.012)
    this.a.setXYZ(i,p.x,p.y,p.z)
    const c=this.colour.set(o.color)
    this.tint.setXYZW(i,c.r,c.g,c.b,o.alpha??1)
    this.motion.set([v.x,v.y,v.z,o.gravity??0,0,o.life,o.length??.05,o.alpha??1,o.drag??0],k)
    this.mesh.visible=true
    this.alive=Math.max(this.alive,o.life)
  }

  update(dt:number){
    if(!this.mesh.visible)return
    this.alive-=dt
    if(this.alive<=0){this.clear();return}
    const m=this.motion
    for(let i=0;i<this.capacity;i++){
      const k=i*9
      if(!m[k+5])continue
      m[k+4]+=dt
      if(m[k+4]>=m[k+5]){m[k+5]=0;this.tint.setW(i,0);this.b.setW(i,0);continue}
      const damp=Math.exp(-m[k+8]*dt)
      m[k+1]-=m[k+3]*dt
      for(let j=0;j<3;j++)m[k+j]*=damp
      const x=this.b.getX(i)+m[k]*dt,y=this.b.getY(i)+m[k+1]*dt,z=this.b.getZ(i)+m[k+2]*dt
      this.b.setXYZ(i,x,y,z)
      const l=m[k+6]
      this.a.setXYZ(i,x-m[k]*l,y-m[k+1]*l,z-m[k+2]*l)
      this.tint.setW(i,m[k+7]*(1-m[k+4]/m[k+5]))
    }
    this.a.needsUpdate=this.b.needsUpdate=this.tint.needsUpdate=true
  }

  clear(){
    this.mesh.visible=false
    this.alive=0
    this.motion.fill(0)
    ;(this.b.array as Float32Array).fill(0)
  }
  dispose(){
    this.mesh.removeFromParent()
    this.geometry.dispose()
    this.material.dispose()
  }
}

export class Particles {
  readonly root=new T.Group()
  private readonly scale={value:600}
  private readonly soft=new Pool(520,this.scale,false)
  private readonly light=new Pool(420,this.scale,true)
  readonly streaks=new Streaks()
  private seed=71
  private readonly p=new T.Vector3()
  private readonly v=new T.Vector3()
  constructor(){this.root.add(this.soft.points,this.light.points,this.streaks.mesh)}

  random(){
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0
    return this.seed/4294967296
  }
  spread(range:number){return (this.random()*2-1)*range}

  add(p:Puff){(p.shape==='glow'?this.light:this.soft).add(p,this.random()*6.28)}

  sparks(at:T.Vector3,normal:T.Vector3,count:number,speed:number,color:T.ColorRepresentation='#ffc062',life=.38){
    for(let i=0;i<count;i++){
      this.v.set(normal.x+this.spread(.85),normal.y+this.spread(.85)+.25,normal.z+this.spread(.85))
        .normalize().multiplyScalar(speed*(.35+.65*this.random()))
      this.streaks.add(this.p.copy(at),this.v,{color,life:life*(.5+.5*this.random()),gravity:9.8,length:.028,width:.011,drag:1.2})
    }
  }

  dust(x:number,y:number,z:number,count:number,power=1,color:T.ColorRepresentation='#c2a274'){
    for(let i=0;i<count;i++){
      const a=this.random()*6.283,r=power*(.5+this.random())
      this.add({x:x+Math.cos(a)*.12,y:y+.05+this.random()*.06,z:z+Math.sin(a)*.12,vx:Math.cos(a)*r,vz:Math.sin(a)*r,
        vy:.25+this.random()*.45*power,color,alpha:.34,size:.14+.1*this.random(),grow:.42*power,life:.45+.4*this.random(),drag:3.2})
    }
  }

  update(dt:number){this.soft.update(dt);this.light.update(dt);this.streaks.update(dt)}
  project(height:number,camera:T.PerspectiveCamera){this.scale.value=height*camera.projectionMatrix.elements[5]*.5}
  reset(){this.soft.clear();this.light.clear();this.streaks.clear()}
  dispose(){this.soft.dispose();this.light.dispose();this.streaks.dispose();this.root.removeFromParent()}
}
