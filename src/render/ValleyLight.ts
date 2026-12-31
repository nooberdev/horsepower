import * as T from 'three'
import { CanopyShafts } from './CanopyShafts'

const vertexShader=`
  varying vec2 tex;
  void main(){
    tex=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }`

// Integrate direct light along the visible part of each ray using the same
// PCF depth texture as the trees. A low resolution buffer softens the shafts.
const scatter=`
  varying vec2 tex;
  uniform sampler2D image,depthMap;
  uniform highp sampler2DShadow lightDepth;
  uniform mat4 unproject,lightMatrix;
  uniform vec3 origin;
  uniform vec2 pixel;
  uniform float groundY,steps;
  void main(){
    float z=texture2D(depthMap,tex).r;
    vec4 p=unproject*vec4(tex*2.-1.,z*2.-1.,1.);
    vec3 surface=p.xyz/p.w;
    vec3 ray=origin-surface;
    float distanceToEye=length(ray);
    float span=min(distanceToEye,13.);
    vec3 stepRay=ray*(span/max(distanceToEye,.1)/steps);
    float jitter=fract(dot(gl_FragCoord.xy,vec2(.754877,.56984)));
    vec3 sampleP=surface+stepRay*jitter;
    vec3 shadowP=(lightMatrix*vec4(sampleP,1.)).xyz;
    vec3 stepUV=(lightMatrix*vec4(stepRay,0.)).xyz;
    float scatterLight=0.;
    for(int i=0;i<16;i++){
      if(float(i)>=steps)break;
      float density=1.-smoothstep(groundY+.3,groundY+7.8,sampleP.y);
      float margin=max(abs(shadowP.x-.5),abs(shadowP.y-.5));
      float lit=texture(lightDepth,shadowP);
      scatterLight+=density*lit*(1.-smoothstep(.39,.5,margin));
      sampleP+=stepRay;
      shadowP+=stepUV;
    }
    vec3 glow=vec3(0.);
    for(int i=0;i<6;i++){
      float a=float(i)*2.4;
      vec4 c=texture2D(image,tex+vec2(cos(a),sin(a))*pixel*float(i)*1.35);
      glow+=min(c.rgb,vec3(5.))*(1.-c.a);
    }
    gl_FragColor=vec4(glow/6.,clamp(scatterLight*span/(7.4*steps),0.,1.));
  }`

const composite=`
  varying vec2 tex;
  uniform sampler2D image,depthMap,radiance;
  uniform vec2 pixel,clipPlanes;
  uniform float intensity,clock,groundY,focusDistance;
  uniform bool highQuality;
  uniform vec3 origin,mist;
  uniform mat4 unproject;
  float cloud(vec2 p){
    p-=clock*vec2(.30,.14);
    p+=1.3*sin(p.yx*.46);
    float mass=.52*sin(p.x*.32+p.y*.21)+.31*cos(p.y*.49-p.x*.17)
      +.13*sin(p.x*.76+p.y*.91)+.07*cos(p.y*1.33);
    return smoothstep(.04,.78,mass);
  }
  float depthAt(vec2 coord){
    float z=texture2D(depthMap,coord).r;
    return clipPlanes.x*clipPlanes.y/mix(clipPlanes.y,clipPlanes.x,z);
  }
  float cavity(vec2 offset,float center){
    float a=center-depthAt(tex+offset),b=center-depthAt(tex-offset);
    float k=smoothstep(.025,.21,a+b);
    return k*(1.-smoothstep(.28,.78,max(abs(a),abs(b))));
  }
  void main(){
    vec3 original=texture2D(image,tex).rgb;
    float z=depthAt(tex);
    if(focusDistance>0.){
      float blur=smoothstep(1.6,8.,abs(z-focusDistance))*5.;
      for(int i=0;i<8;i++){
        float a=float(i)*2.4;
        original+=texture2D(image,tex+vec2(cos(a),sin(a))*pixel*blur).rgb;
      }
      original/=9.;
    }
    vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
    vec2 radius=pixel*(9./max(5.,z))*6.;
    float occlusion=cavity(vec2(radius.x,0.),z)+cavity(vec2(0.,radius.y),z);
    if(highQuality)occlusion+=cavity(radius*1.47,z)+cavity(radius*vec2(-1.,1.)*1.47,z);
    vec4 veil=texture2D(radiance,tex)*.32;
    veil+=.17*(texture2D(radiance,tex+dx*4.)+texture2D(radiance,tex-dx*4.)+
      texture2D(radiance,tex+dy*4.)+texture2D(radiance,tex-dy*4.));
    vec4 world=unproject*vec4(tex*2.-1.,texture2D(depthMap,tex).r*2.-1.,1.);
    vec3 p=world.xyz/world.w;
    float shade=cloud(p.xz)*(1.-smoothstep(26.,45.,z));
    vec3 c=original*(1.-.106*occlusion)*mix(vec3(1.),vec3(.63,.76,.91),shade);
    float lum=dot(c,vec3(.2126,.7152,.0722));
    c*=mix(vec3(.74,.94,1.18),vec3(1.12,1.035,.92),smoothstep(.045,.58,lum));
    c+=vec3(.7,.94,1.24)*.006*(1.-smoothstep(.035,.24,lum));
    float low=exp(-max(0.,p.y-groundY)*.81);
    float path=length(p-origin)/max(1.,abs(origin.y-p.y));
    float aerial=smoothstep(1.35,4.5,path);
    c=mix(c,mist,.098*low*aerial+.054*smoothstep(19.,37.,z));
    // Keep direct sun off the haze floor. Only long, low rays carry
    // substantial golden scatter, so a high camera preserves local colour.
    c+=(.79*veil.rgb+vec3(.023,.018,.008)*(.5+1.6*aerial)*veil.a*veil.a)*(1.-.54*shade);
    vec2 uv=tex-.5;
    c*=1.-.26*smoothstep(.055,.52,dot(uv,uv));
    gl_FragColor=vec4(mix(original,c,intensity),1.);
    #include <tonemapping_fragment>
    vec3 mapped=gl_FragColor.rgb;
    float grey=dot(mapped,vec3(.2126,.7152,.0722));
    float lowChannel=min(mapped.r,min(mapped.g,mapped.b));
    float highChannel=max(mapped.r,max(mapped.g,mapped.b));
    float gain=min(.13,.78*min(lowChannel/max(.001,grey-lowChannel),(1.-highChannel)/max(.001,highChannel-grey)));
    gl_FragColor.rgb=mapped+(mapped-grey)*max(0.,gain);
    #include <colorspace_fragment>
  }`

export class ValleyLight {
  enabled=true
  private failed=false
  high=false
  mode:'gameplay'|'cinematic'|'dialogue'='gameplay'
  private readonly colour=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,samples:0,depthTexture:new T.DepthTexture(1,1),
  })
  private readonly light=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  private readonly uniforms={
    image:{value:this.colour.texture},depthMap:{value:this.colour.depthTexture},
    radiance:{value:this.light.texture},lightDepth:{value:null as T.DepthTexture|null},
    lightMatrix:{value:new T.Matrix4()},unproject:{value:new T.Matrix4()},
    pixel:{value:new T.Vector2()},clipPlanes:{value:new T.Vector2()},
    origin:{value:new T.Vector3()},groundY:{value:0},intensity:{value:0},
    clock:{value:0},steps:{value:16},highQuality:{value:false},
    focusDistance:{value:0},mist:{value:new T.Color()},
  }
  private readonly haze=new T.ShaderMaterial({uniforms:this.uniforms,vertexShader,fragmentShader:scatter,depthTest:false,depthWrite:false})
  private readonly combine=new T.ShaderMaterial({uniforms:this.uniforms,vertexShader,fragmentShader:composite,depthTest:false,depthWrite:false})
  private readonly quad=new T.Mesh(new T.PlaneGeometry(2,2),this.haze)
  private readonly lens=new T.OrthographicCamera(-1,1,1,-1,0,1)

  private readonly beams:CanopyShafts
  constructor(private sun:T.DirectionalLight,crowns:T.Vector3[],private dir:T.Vector3,clock:T.IUniform<number>){
    this.uniforms.clock=clock
    this.beams=new CanopyShafts(this.uniforms,crowns)
    this.quad.frustumCulled=false
  }

  private direct(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,reason:unknown){
    // A failed HDR pass must never leave a blank canvas: drop to a plain
    // scene render (which is also what gameplay sees with effects off).
    this.failed=true
    this.enabled=false
    console.error('[Horsepower][ValleyLight] HDR disabled, direct render fallback:',reason)
    renderer.setRenderTarget(null)
    renderer.render(scene,camera)
    return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  }

  render(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,actor:T.Vector3){
    const u=this.uniforms
    const hdr=this.enabled && !this.failed && renderer.extensions.has('EXT_color_buffer_float')
    if(hdr){
      const {width,height}=renderer.domElement
      try{
        this.colour.setSize(width,height)
        const scale=this.high?3:4
        this.light.setSize(Math.ceil(width/scale),Math.ceil(height/scale))
        u.pixel.value.set(1/width,1/height)
        renderer.setRenderTarget(this.colour)
      }catch(error){return this.direct(renderer,scene,camera,error)}
    }
    renderer.render(scene,camera)
    const stats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
    if(!hdr)return stats
    if(!this.sun.shadow.map?.depthTexture)
      return this.direct(renderer,scene,camera,new Error('sun shadow map unavailable'))
    u.intensity.value=1
    u.steps.value=this.high?16:8
    u.highQuality.value=this.high
    u.focusDistance.value=this.mode==='gameplay'?0:camera.position.distanceTo(actor)
    if(scene.fog)u.mist.value.copy(scene.fog.color)
    u.clipPlanes.value.set(camera.near,camera.far)
    u.groundY.value=actor.y-.86
    u.origin.value.copy(camera.position)
    u.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    try{
      u.lightDepth.value=this.sun.shadow.map!.depthTexture
      u.lightMatrix.value.copy(this.sun.shadow.matrix)
      this.quad.material=this.haze
      renderer.setRenderTarget(this.light)
      renderer.render(this.quad,this.lens)
      this.beams.render(renderer,camera,this.dir,this.light)
      this.quad.material=this.combine
      renderer.setRenderTarget(null)
      renderer.render(this.quad,this.lens)
    }catch(error){return this.direct(renderer,scene,camera,error)}
    return stats
  }

  dispose(){
    this.beams.dispose()
    this.quad.geometry.dispose()
    this.haze.dispose()
    this.combine.dispose()
    this.colour.dispose()
    this.light.dispose()
  }
}
