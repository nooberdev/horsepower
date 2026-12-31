import * as T from 'three'
import { pools,streamEnd,streamStart,streamX,type Terrain } from '../devmap/Terrain'

const level=.024

// All shallow pools share one mirrored view. Projection from world coordinates
// keeps the reflection anchored while the camera pans, orbits and aims.
export class PlanarWater {
  high=false
  readonly root = new T.Group()
  private readonly mirror = new T.PerspectiveCamera()
  private readonly direction = new T.Vector3()
  private readonly projection = new T.Matrix4()
  private readonly frustum = new T.Frustum()
  private readonly bounds:T.Box3[]=[]
  private readonly target = new T.WebGLRenderTarget(512,288,{
    generateMipmaps:false,samples:0,
  })
  private readonly time = {value:0}
  private readonly rings=Array.from({length:8},()=>new T.Vector4(0,0,-10,0))
  private readonly sun=new T.Vector3()
  private nextRing=0
  private wet=false
  private readonly material = new T.ShaderMaterial({
    transparent:true,depthWrite:true,
    uniforms:{mirrorVP:{value:new T.Matrix4()},lake:{value:this.target.texture},clock:this.time,sun:{value:this.sun},rings:{value:this.rings}},
    vertexShader:`
      uniform mat4 mirrorVP;
      uniform float clock;
      attribute float waterDepth;
      varying float depth;
      varying vec2 slope;
      void gerstner(inout vec3 p,vec2 dir,float k,float amp,float rate){
        float phase=k*dot(dir,p.xz)-rate*clock;
        p.xz+=dir*(.52*amp*cos(phase));
        p.y+=amp*sin(phase);
        slope+=dir*k*amp*cos(phase);
      }
      varying vec4 reflected;
      varying vec3 world;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        depth=waterDepth;
        slope=vec2(0.);
        float swell=smoothstep(0.,.24,depth);
        gerstner(w.xyz,vec2(.6,.8),3.7,.024*swell,1.75);
        gerstner(w.xyz,vec2(-.8,.6),6.6,.012*swell,2.25);
        gerstner(w.xyz,vec2(.28,.96),9.3,.005*swell,w.z<32.?4.1:1.65);
        reflected=mirrorVP*w;
        world=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      varying float depth;
      varying vec4 reflected;
      varying vec3 world;
      uniform sampler2D lake;
      uniform vec4 rings[8];
      uniform vec3 sun;
      varying vec2 slope;
      uniform float clock;
      void main(){
        if(depth<=0.)discard;
        float river=1.-step(32.,world.z);
        vec2 q=world.xz;
        float t=clock*(.32+.68*river);
        q.y-=.43*t;
        // Bend fine ripples with the channel without stretching them over time.
        q.x=world.x-.55*.43*t-1.24*sin((world.z-8.5)*.53)*river;
        float swirl=sin(q.x*2.+sin(q.y*1.7)+clock*.71)+.6*cos(q.y*2.3+q.x);
        vec2 cap=sin(vec2(q.x*7.+q.y*11.+swirl*2.,q.y*19.+q.x*3.-swirl*2.4+clock));
        vec2 grad=slope+cap*vec2(.021,.037);
        float wake=0.;
        for(int i=0;i<8;i++){
          float age=clock-rings[i].z;
          if(age<0.||age>1.65)continue;
          vec2 offset=world.xz-rings[i].xy-vec2(.11,.23)*river*age;
          float r=length(offset),delta=r-.09-age*1.12;
          float crest=(1.-smoothstep(.0,.22,abs(delta)))*(1.-smoothstep(.12,1.65,age))*rings[i].w;
          grad+=offset/max(.01,r)*sin(delta*23.)*.26*crest;
          wake+=crest*(1.-smoothstep(.0,.065,abs(delta)));
        }
        vec3 N=normalize(vec3(-grad.x,1.,-grad.y));
        vec3 V=normalize(cameraPosition-world);
        float grazing=pow(1.-clamp(dot(N,V),0.,1.),4.);
        vec2 uv=reflected.xy/reflected.w*.5+.5+grad*.065;
        vec2 edge=min(uv,1.-uv);
        vec3 mirror=mix(vec3(.36,.58,.74),texture2D(lake,clamp(uv,.002,.998)).rgb,smoothstep(0.,.045,min(edge.x,edge.y)));
        float deep=smoothstep(.012,.41,depth);
        vec3 shallows=mix(vec3(.125,.34,.214),vec3(.082,.48,.39),river);
        vec3 body=mix(shallows,vec3(.009,.106,.126),deep)*(.95+.09*swirl+grad.y);
        vec3 surface=mix(body,mirror,.19+.13*deep+.54*grazing);
        float shine=max(0.,dot(reflect(-V,N),sun));
        surface+=vec3(1.,.86,.58)*(.24*pow(shine,32.)+2.2*pow(shine,310.));
        float lace=depth+.012*(cap.x+cap.y+swirl);
        float foam=(1.-smoothstep(.012,.048,abs(lace-.034)))*smoothstep(-.35,.93,swirl+cap.x);
        surface=mix(surface,vec3(.76,.95,.83),clamp(.69*foam+.56*wake,0.,.9));
        gl_FragColor=vec4(surface,smoothstep(0.,.023,depth)*clamp(.34+.45*deep+.23*grazing+.42*foam+.21*wake,0.,.98));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  private last=-Infinity

  constructor(private readonly land:Terrain){
    // One continuous grid per watershed, including overlapping pools.
    for(const [x,z,w,h] of [[(streamX(streamEnd)+pools[0][0])/2,(streamStart+streamEnd)/2,16,20],[0,51,28,24]]){
      const g=new T.PlaneGeometry(w,h,w*6,h*6).rotateX(-Math.PI/2)
      const p=g.getAttribute('position'),depth=new T.BufferAttribute(new Float32Array(p.count),1)
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)+x,v=p.getZ(i)+z
        depth.setX(i,land.bankAt(u,v)<1.28?level-land.heightAt(u,v):-1)
      }
      const index=g.index!.array,wet:number[]=[]
      const bands=new Map<number,T.Box3>()
      for(let i=0;i<index.length;i+=3){
        const a=index[i],b=index[i+1],c=index[i+2]
        if(Math.max(depth.getX(a),depth.getX(b),depth.getX(c))<=0)continue
        wet.push(a,b,c)
        const k=Math.floor(p.getZ(a)/2)
        if(!bands.has(k))bands.set(k,new T.Box3())
        bands.get(k)!.expandByPoint(this.direction.set(x+p.getX(a),level,z+p.getZ(a)))
      }
      for(const box of bands.values())this.bounds.push(box.expandByScalar(.25))
      g.setIndex(wet).setAttribute('waterDepth',depth)
      this.add(g,x,z)
    }
  }

  interact(actor:T.Vector3,time:number,vehicle:boolean,sun:T.Vector3){
    this.sun.copy(sun)
    const {x,y,z}=actor
    const onBridge=Math.abs(x)<1.18 && Math.abs(z-51)<7.1
    if(onBridge || y-.87>level+.055 || this.land.bankAt(x,z)>1.28 || this.land.heightAt(x,z)>=level){
      this.wet=false
      return
    }
    const last=this.rings[(this.nextRing+this.rings.length-1)%this.rings.length]
    if(this.wet && (time-last.z<.1 || Math.hypot(last.x-x,last.y-z)<(vehicle?.55:.39)))return
    this.rings[this.nextRing].set(x,z,time,vehicle?1.55:this.wet?.78:1.25)
    this.nextRing=(this.nextRing+1)%this.rings.length
    this.wet=true
  }

  private add(geometry:T.BufferGeometry,x:number,z:number){
    const mesh=new T.Mesh(geometry,this.material)
    mesh.position.set(x,level,z)
    mesh.updateMatrixWorld()
    this.root.add(mesh)
  }

  render(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,ground:T.Object3D,time:number){
    this.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    this.root.visible=this.bounds.some(box=>this.frustum.intersectsBox(box))
    if(!this.root.visible) {
      this.last=-Infinity
      return
    }
    this.time.value=time
    if(time-this.last<(this.high?1/24:1/12)-1e-6)return
    const width=this.high?704:384
    this.target.setSize(width,Math.max(1,Math.min(width,Math.round(width/camera.aspect))))
    this.last=time
    const c=this.mirror
    c.copy(camera,false)
    c.layers.set(1)
    c.position.y=2*level-camera.position.y
    const direction=camera.getWorldDirection(this.direction)
    direction.y*=-1
    c.up.setFromMatrixColumn(camera.matrixWorld,1)
    c.up.y*=-1
    c.lookAt(direction.add(c.position))
    c.updateMatrixWorld()
    this.material.uniforms.mirrorVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
    this.root.visible=ground.visible=false
    const shadows=renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate=false
    try{
      renderer.setRenderTarget(this.target)
      renderer.render(scene,c)
    }finally{
      renderer.setRenderTarget(null)
      renderer.shadowMap.autoUpdate=shadows
      this.root.visible=ground.visible=true
    }
  }

  dispose(){
    for(const mesh of this.root.children) (mesh as T.Mesh).geometry.dispose()
    this.material.dispose()
    this.target.dispose()
    this.root.removeFromParent()
  }
}
