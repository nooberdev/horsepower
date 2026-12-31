import * as T from 'three'
import type { Scenery } from './Scenery'
import { streamX, type Terrain } from './Terrain'
import { seeded } from './Workshop'

export function plantValley(scene:Scenery,land:Terrain){
  const rng=seeded(7215)
  // Pebbles are flush with the track. Avoid putting the large clumps on
  // the centreline or across the benchmark route.
  for(let i=0;i<1750;i++){
    const x=rng()*42-21,z=rng()*42-21,d=land.pathAt(x,z)
    if(d<.43 || d>1.22 || land.bankAt(x,z)<1.15 || Math.hypot(x,z)<1.3)continue
    const width=.12+.38*rng()**2
    scene.place('paver',x,z,width,.04,width,rng()*6.28,false,-width*.046)
  }
  for(let i=0;i<62;i++){
    const z=8+rng()*15,x=streamX(z)+(i%2?1:-1)*(1.1+rng()*1.6)
    if(land.bankAt(x,z)<.74)continue
    if(i%3===0){
      const size=.37+.76*rng()
      scene.place('stone',x,z,size,size,size,rng()*6.28,size>=.87,-size*.26)
    }else scene.place('rush',x,z,.52,.42+rng()*.78,.52,rng()*6.28,false,-.05)
  }
  for(let i=0;i<54;i++){
    const x=rng()*44-22,z=rng()*44-22
    if(land.pathAt(x,z)<1.48 || land.bankAt(x,z)<1.24 || Math.hypot(x-31,z)<14)continue
    if(i%3===0 && Math.hypot(x,z)>7)scene.place('shrub',x,z,1.25+rng(),1,1,rng()*6.28,false,-.14)
    for(let j=0;j<4;j++){
      scene.place(i%3?'flowers':'bells',x+rng()*1.16,z+rng()*.76,.35+rng()*.28,.54,.4,rng()*6.28,false,-.024)
    }
  }
}

export class ValleyWind {
  readonly clock={value:0}
  private readonly surfaces=new WeakSet<T.Material>()
  private readonly depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  readonly pollen:T.Points<T.BufferGeometry,T.ShaderMaterial>

  constructor(terrain:Terrain,crowns:T.Vector3[],private sun:T.IUniform<T.Vector3>){
    this.sway(this.depth)
    const rng=seeded(731),n=1230+crowns.length*28,geometry=new T.BufferGeometry()
    const points=new T.BufferAttribute(new Float32Array(3*n),3)
    const shafts=new T.BufferAttribute(new Float32Array(n),1)
    for(let i=0;i<n;i++){
      if(i>=1230){
        const tree=crowns[Math.floor((i-1230)/28)]
        points.setXYZ(i,tree.x+4*rng()-2,tree.y-.9,tree.z+4*rng()-2)
        shafts.setX(i,1.3+5.7*rng())
        continue
      }
      const x=rng()*50-25,z=rng()*50-25
      points.setXYZ(i,x,terrain.heightAt(x,z)+.35+3.2*rng()**2,z)
    }
    geometry.setAttribute('position',points)
    geometry.setAttribute('shaft',shafts)
    const material=new T.ShaderMaterial({
      uniforms:{clock:this.clock,sun},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        uniform float clock;
        uniform vec3 sun;
        attribute float shaft;
        varying float light;
        void main(){
          vec3 p=position-sun*shaft;
          float seed=dot(p.xz,vec2(13.182,4.9));
          float phase=seed+clock*.74;
          p.xz+=vec2(1.2,.72)*sin(clock*.39+seed)+vec2(.16,.21)*sin(phase*1.8);
          p.y+=.21*sin(phase);
          vec4 mv=modelViewMatrix*vec4(p,1.);
          float fade=smoothstep(2.,8.,-mv.z)*(1.-smoothstep(16.,27.,-mv.z));
          light=fade*pow(.5+.5*cos(phase),2.)*(.26+.55*fract(seed));
          if(shaft>0.)light*=2.35;
          gl_PointSize=clamp((42.+31.*fract(seed*8.))/-mv.z,1.,8.);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`
        varying float light;
        void main(){
          float r=length(gl_PointCoord-.5);
          float a=1.-smoothstep(.02,.22,r)+.18*(1.-smoothstep(.15,.5,r));
          gl_FragColor=vec4(2.2,1.43,.38,a*light);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
    this.pollen=new T.Points(geometry,material)
  }

  attach(tree:T.Object3D){
    tree.traverse(node=>{
      if(!(node instanceof T.InstancedMesh))return
      const mat=node.material
      if(!(mat instanceof T.MeshStandardMaterial)||!mat.name.startsWith('Leaves'))return
      node.customDepthMaterial=this.depth
      if(this.surfaces.has(mat))return
      this.surfaces.add(mat)
      this.sway(mat)
    })
  }

  private sway(mat:T.Material){
    const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+':valley-wind'
    mat.onBeforeCompile=(shader,renderer)=>{
      previous.call(mat,shader,renderer)
      shader.uniforms.uValleyTime=this.clock
      shader.uniforms.hpSun=this.sun
      shader.vertexShader='uniform float uValleyTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 leafP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        float gust=.5+.5*sin(dot(leafP.xz,vec2(.32,.19))-uValleyTime*1.22);
        float phase=dot(leafP.xz,vec2(.66,.41))-uValleyTime*1.64;
        transformed.xz+=vec2(.092,.051)*(.39+gust)*(sin(phase)+.36*sin(phase*2.9+leafP.y));
      `)
      if(mat===this.depth)return
      shader.vertexShader='varying vec3 crownNormal;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        vec3 radial=leafP-(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
        crownNormal=normalize(vec3(radial.x,radial.y*.32,radial.z));
        #include <project_vertex>
      `)
      shader.fragmentShader='uniform vec3 hpSun; varying vec3 crownNormal;\n'+shader.fragmentShader
        .replace('#include <normal_fragment_maps>',`
          normal=normalize(.22*normal+mat3(viewMatrix)*crownNormal);
          nonPerturbedNormal=normal;
        `).replace('#include <lights_fragment_begin>',`
          // Leaf cards overlap heavily. Evaluate a diffuse canopy lobe and
          // one filtered sun sample instead of a specular BRDF per layer.
          float light=1.;
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0 && defined(SHADOWMAP_TYPE_PCF)
            vec3 sc=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
            sc.z+=directionalLightShadows[0].shadowBias;
            float edge=max(abs(sc.x-.5),abs(sc.y-.5));
            light=mix(texture(directionalShadowMap[0],sc),1.,smoothstep(.45,.5,edge));
          #endif
          vec3 ambient=vec3(.33,.44,.49)*(.88+.25*crownNormal.y);
          #if NUM_DIR_LIGHTS > 0
            float lambert=clamp(.2+.8*dot(normal,directionalLights[0].direction),0.,1.);
            reflectedLight.directDiffuse=diffuseColor.rgb*directionalLights[0].color*lambert*(.26+.74*light)*.31831;
          #endif
          reflectedLight.indirectDiffuse=diffuseColor.rgb*ambient;
        `).replace('#include <lights_fragment_maps>','').replace('#include <lights_fragment_end>','')
        .replace('#include <opaque_fragment>',`
        vec3 ray=normalize(hpSurface-cameraPosition);
        float transmitted=pow(max(0.,dot(normalize(ray.xz),normalize(hpSun.xz))),3.);
        outgoingLight+=diffuseColor.rgb*vec3(.82,.95,.42)*(.08+.65*transmitted);
        #include <opaque_fragment>
      `)
    }
  }

  dispose(){
    this.depth.dispose()
    this.pollen.removeFromParent()
    this.pollen.geometry.dispose()
    this.pollen.material.dispose()
  }
}
