import * as T from 'three'
import { extent,type Terrain } from '../devmap/Terrain'
import { surfaceRelief } from '../devmap/Surfaces'

// The opaque HDR target reserves inverse alpha for emission. Preserve
// the sampled emissive map so dark areas of a lamp never seed the blur.
export function selectiveBloom(m:T.MeshStandardMaterial){
  const previous=m.onBeforeCompile,baseKey=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>baseKey+':emissive'
  m.onBeforeCompile=(shader,renderer)=>{
    previous.call(m,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      '#include <opaque_fragment>\n gl_FragColor.a=1.-step(.001,length(totalEmissiveRadiance));')
  }
}

// Sample the same two triangles as Rapier, even under a wide rock on a slope.
// Terrain.heights stores Z as the contiguous (texture X) coordinate.
const surface=`
  uniform sampler2D hpHeight,hpAtlas,hpGrain;
  uniform float hpSpan,hpDetail;
  varying vec3 hpSurface;
  float terrainY(vec2 xz){
    int n=textureSize(hpHeight,0).x-1;
    vec2 g=clamp(xz.yx/hpSpan+.5,0.,1.)*float(n);
    ivec2 p=min(ivec2(g),ivec2(n-1));
    vec2 f=g-vec2(p);
    float upper=max(0.,f.x+f.y-1.);
    return texelFetch(hpHeight,p,0).r*max(0.,1.-f.x-f.y)
      +texelFetch(hpHeight,p+ivec2(1),0).r*upper
      +texelFetch(hpHeight,p+ivec2(1,0),0).r*(f.x-upper)
      +texelFetch(hpHeight,p+ivec2(0,1),0).r*(f.y-upper);
  }
`

export class EnvironmentCohesion {
  private readonly seen=new WeakSet<T.Material>()
  private readonly height:T.DataTexture
  constructor(terrain:Terrain,private atlas:T.Texture,private grain:T.Texture){
    const n=Math.sqrt(terrain.heights.length)
    this.height=new T.DataTexture(terrain.heights,n,n,T.RedFormat,T.FloatType)
    this.height.needsUpdate=true
  }

  attach(root:T.Object3D,asset:string){
    const rock=['stone','crag','bluff','paver','well','wall','arch'].includes(asset)
    const timber=['oak','elm','ash','beech','twisted','dead','log','fence','rail','deck','barrel','cart','wagon','door','stall','chest'].includes(asset)
    root.traverse(node=>{
      if(!(node instanceof T.InstancedMesh))return
      for(const m of Array.isArray(node.material)?node.material:[node.material]){
        if(!(m instanceof T.MeshStandardMaterial)||this.seen.has(m))continue
        this.seen.add(m)
        if(asset==='fire' && m.color.r>.3)m.emissive.setRGB(4.6,1.18,.095)
        if(m.emissive.getHex()!==0 || m.emissiveMap)selectiveBloom(m)
        if(asset==='fire')continue
        const leaves=/^Leaves/.test(m.name)
        if(leaves){
          m.alphaTest=.49
          m.roughness=1
          m.metalness=0
        }
        const detail=rock?1:timber && !/^Leaves/.test(m.name)?2:0
        const before=m.onBeforeCompile,key=m.customProgramCacheKey()
        m.customProgramCacheKey=()=>key+':environment'+(leaves?':foliage':'')
        m.onBeforeCompile=(shader,renderer)=>{
          before.call(m,shader,renderer)
          Object.assign(shader.uniforms,{
            hpHeight:{value:this.height},hpAtlas:{value:this.atlas},hpGrain:{value:this.grain},
            hpSpan:{value:extent},hpDetail:{value:detail},
          })
          shader.vertexShader='varying vec3 hpSurface;\n'+shader.vertexShader.replace('#include <project_vertex>',`
            hpSurface=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
            #include <project_vertex>
          `)
          shader.fragmentShader=surface+shader.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            ${leaves?`
              float green=dot(diffuseColor.rgb,vec3(.25,.64,.11));
              float leafMask=smoothstep(.0,.06,diffuseColor.g-diffuseColor.b);
              float crown=.5+.5*sin(hpSurface.x*.88+hpSurface.z*.53+hpSurface.y);
              vec3 tint=mix(vec3(.19,.68,.37),vec3(.66,.93,.22),crown);
              diffuseColor.rgb=mix(diffuseColor.rgb,tint*(.062+green*1.22),.68*leafMask);
            `:''}
            ${leaves && timber?'':`
              float base=1.-smoothstep(0.,.25,hpSurface.y-terrainY(hpSurface.xz));
              vec3 earth=texture2D(hpAtlas,hpSurface.xz*vec2(1.,-1.)/hpSpan+.5).rgb;
              diffuseColor.rgb=mix(diffuseColor.rgb,earth,.39*base)*(1.-.23*base*base);
            `}
            float speck=0.;
            if(hpDetail>.5){
              vec3 p=hpSurface;
              vec2 uvGrain=vec2(p.x+.57*p.z,p.y-.63*p.z);
              vec4 fleck=texture2D(hpGrain,uvGrain*(hpDetail>1.5?vec2(1.5,.24):vec2(.74)));
              vec4 layers=texture2D(hpGrain,uvGrain*.33);
              float vein=sin(uvGrain.x*85.+12.*layers.a+fleck.g*2.);
              speck=hpDetail>1.5 ? .22*vein+.6*(fleck.r-.5)+.5*(layers.a-.5)
                : fleck.b-.5+.79*(layers.g-.5)+.42*(fleck.a-.5);
              diffuseColor.rgb*=1.+.41*speck;
            }
          `).replace('#include <roughnessmap_fragment>',`
            #include <roughnessmap_fragment>
            if(hpDetail>.5 && metalness<.5)
              roughnessFactor=clamp(mix(roughnessFactor,hpDetail>1.5?.59:.78,.72)+.36*speck,.39,1.);
          `).replace('#include <normal_fragment_maps>',`
            #include <normal_fragment_maps>
            float hpRelief=speck*(hpDetail>1.5?.005:.016);
            ${surfaceRelief}
          `)
        }
      }
    })
  }
  dispose(){this.height.dispose()}
}
