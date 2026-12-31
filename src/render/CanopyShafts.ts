import * as T from 'three'
import { seeded } from '../devmap/Workshop'

// Back faces bound the pixels to integrate. Clip each camera ray against the
// opaque depth buffer so the beam fades into the grass and stops at a roof.
const fragmentShader=`
  uniform sampler2D depthMap;
  uniform highp sampler2DShadow lightDepth;
  uniform mat4 unproject,lightMatrix;
  uniform vec2 shaftSize;
  uniform float clock;
  varying vec3 exitPoint,top,axis;
  varying float radius;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 g=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(g),hash(g+vec2(1.,0.)),f.x),
      mix(hash(g+vec2(0.,1.)),hash(g+1.),f.x),f.y);
  }
  void main(){
    vec2 uv=gl_FragCoord.xy/shaftSize;
    vec4 w=unproject*vec4(uv*2.-1.,texture2D(depthMap,uv).r*2.-1.,1.);
    vec3 eye=cameraPosition,ray=normalize(exitPoint-eye);
    float d=min(length(w.xyz/w.w-eye),length(exitPoint-eye));
    vec3 n=normalize(axis);
    vec3 a=eye-top;
    vec3 b=ray-n*dot(ray,n);
    float sin2=max(.001,dot(b,b));
    float closest=-dot(a,b)/sin2;
    float halfSpan=radius*inversesqrt(sin2);
    float lo=max(0.,closest-halfSpan),hi=min(d,closest+halfSpan);
    if(hi<=lo)discard;
    float sum=0.;
    for(int i=0;i<7;i++){
      vec3 p=eye+ray*mix(lo,hi,(float(i)+.5)/7.);
      float t=dot(p-top,n)/length(axis);
      vec3 q=p-top-axis*t;
      float edge=length(q)/radius;
      float weight=(1.-smoothstep(.04,.99,edge))*smoothstep(0.,.18,t)*(1.-smoothstep(.69,1.,t));
      vec3 shadow=(lightMatrix*vec4(p,1.)).xyz;
      float margin=max(abs(shadow.x-.5),abs(shadow.y-.5));
      // The shadow map treats leaf cards as opaque. Keep a diffuse component
      // beneath the crown for light transmitted between clusters of leaves.
      float light=mix(.32,1.,texture(lightDepth,shadow))*(1.-smoothstep(.40,.5,margin));
      float dust=noise((q.xz+top.xz)*3.8+vec2(clock*.17,clock*.09)+t*.7);
      sum+=weight*light*(.35+1.3*dust);
    }
    gl_FragColor=vec4(vec3(1.,.78,.42)*sum*min(2.2,hi-lo)*.054,0.);
  }`

const up=new T.Vector3(0,1,0)
export class CanopyShafts {
  private readonly size=new T.Vector2()
  private readonly pose=new T.Object3D()
  private readonly mesh:T.InstancedMesh<T.CylinderGeometry,T.ShaderMaterial>
  private readonly anchors:{top:T.Vector3;radius:number}[]=[]
  private readonly previous=new T.Vector3()

  constructor(uniforms:Record<string,T.IUniform>,trees:T.Vector3[]){
    const rng=seeded(655)
    for(const crown of trees){
      const side=rng()*6.28
      for(let j=0;j<4;j++){
        const a=side+j*.49,r=1.15+1.04*rng()
        const top=crown.clone().add(new T.Vector3(Math.cos(a)*r,-.55-rng()*.9,Math.sin(a)*r))
        this.anchors.push({top,radius:j===0?.88:.24+.32*rng()})
      }
    }
    const material=new T.ShaderMaterial({
      uniforms:{...uniforms,shaftSize:{value:this.size}},side:T.BackSide,
      transparent:true,depthTest:false,depthWrite:false,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
      vertexShader:`
        varying vec3 exitPoint,top,axis;
        varying float radius;
        void main(){
          exitPoint=(instanceMatrix*vec4(position,1.)).xyz;
          axis=instanceMatrix[1].xyz;
          radius=length(instanceMatrix[0].xyz);
          top=instanceMatrix[3].xyz-.5*axis;
          gl_Position=projectionMatrix*viewMatrix*vec4(exitPoint,1.);
        }`,fragmentShader,
    })
    this.mesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,14),material,this.anchors.length)
    this.mesh.frustumCulled=false
  }

  render(renderer:T.WebGLRenderer,camera:T.Camera,dir:T.Vector3,target:T.WebGLRenderTarget){
    if(!dir.equals(this.previous)){
      this.previous.copy(dir)
      const pose=this.pose,down=dir.clone().negate()
      pose.quaternion.setFromUnitVectors(up,down)
      this.anchors.forEach(({top,radius},i)=>{
        const length=9.6
        pose.position.copy(top).addScaledVector(down,length*.5)
        pose.scale.set(radius,length,radius)
        pose.updateMatrix()
        this.mesh.setMatrixAt(i,pose.matrix)
      })
      this.mesh.instanceMatrix.needsUpdate=true
    }
    this.size.set(target.width,target.height)
    const clear=renderer.autoClear
    renderer.autoClear=false
    try{renderer.render(this.mesh,camera)}finally{renderer.autoClear=clear}
  }

  dispose(){
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.mesh.dispose()
  }
}
