import { MeshPhysicalMaterial, MeshStandardMaterial, SkinnedMesh, Vector2 } from 'three'
import { createHumanoid, ease, tau, luminous, plain, metal, type Part, type Outfit, type Point, type Ring } from '../CharacterCore.ts'
import { piping } from '../CharacterDetails.ts'
import { battery, brass, gunmetal, place, ring } from '../SalvageDetails.ts'
import { creatureMotion, digit, orbit } from './CreatureDetails.ts'

const aqua=0x27eccc, flash=0x96ffec, teal=0x137887, blue=0x1d86e6

function electrolyte(base:MeshStandardMaterial, pulse:{value:number}){
  const gel=new MeshPhysicalMaterial({
    color:0x75ffec,roughness:0.105,metalness:0,transmission:0.82,thickness:0.22,ior:1.23,
    attenuationColor:0x29c9b2,attenuationDistance:0.91,clearcoat:0.91,clearcoatRoughness:0.12,
    normalMap:base.normalMap,normalScale:new Vector2(0.035,0.035),vertexColors:true,
    transparent:true,opacity:0.76,emissive:0x038983,emissiveIntensity:0.26,
  })
  gel.name='Volt / electrolito'
  gel.onBeforeCompile=shader=>{
    shader.uniforms.charge=pulse
    shader.fragmentShader='uniform float charge;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float angle=clamp(dot(normal,geometryViewDir),0.,1.);
      float fresnel=pow(1.-angle,2.5);
      float bands=.56+.23*smoothstep(.27,.32,normal.y)+.21*smoothstep(.68,.72,normal.y);
      outgoingLight=outgoingLight*bands+vec3(.016,.47,.49)*(.25+fresnel*charge);
      outgoingLight+=vec3(.16,.76,.82)*pow(1.-angle,6.);
      diffuseColor.a=clamp(.53+fresnel*.42,.0,1.);
      #include <opaque_fragment>
    `)
  }
  return gel
}
function arc(m:Part,points:Point[],color:number){
  piping(m,points,3.3,color,luminous,1)
  piping(m,points.map(([x,y,z])=>[x,y,z+2.8]),1.05,flash,luminous,1)
}
function contents(m:Part){
  const cell=m.bone('battery',[0,293,0]), first=m.count
  place(m,[0,293,0],1.76,0.11,-0.17,-0.12,()=>battery(m))
  for(const s of [-1,1]){
    piping(m,[[s*85,375,17],[s*133,379,45],[s*153,313,67],[s*127,275,89],[s*108,260,102]],6,s>0?0xe34427:gunmetal,plain,6)
    arc(m,[[s*109,260,102],[s*143,245,111],[s*124,227,127],[s*171,203,98]],aqua)
  }
  m.bindFrom(first,cell)
  for(let i=0;i<9;i++){
    const t=i*2.4,x=155*Math.sin(t),y=220+22*i,z=107*Math.cos(t)
    const id=m.bone('nut_'+i,[x,y,z]),n=m.count
    place(m,[x,y,z],0.76+(i%3)*0.22,t,0.6*t,0.23*i,()=>{
      ring(m,[0,0,0],13,6,i%2?brass:0xb6c3cc,metal,6)
      ring(m,[0,0,3],8,1.8,gunmetal,metal,6)
    })
    m.bindFrom(n,id)
  }
}
function face(m:Part){
  for(const s of [-1,1]){
    orbit(m,s,[s*59,33,24],21,28,flash)
    for(let i=0;i<3;i++)m.oval([s*(84+i*9),8+5*(i%2),17-i*4],[3,6,4],aqua,luminous,12)
  }
  piping(m,[[-21,11,45],[-9,5,47],[0,10,48],[9,5,47],[21,11,45]],3.5,teal,plain,4)
  arc(m,[[-39,144,-164],[-21,194,-173],[3,178,-171],[32,227,-189]],aqua)
  m.oval([32,227,-189],[10,10,10],flash,luminous,16)
}

export function createVoltSlimeModel(){
  const outfit:Outfit={
    belt:contents,
    shirt(m,chest,hips,j){
      const upper=m.bone('top',[0,0,0],0,chest),base=m.bone('base',[0,0,0],0,hips)
      const sides=[j.thigh_R,j.thigh_L,j.shin_R,j.shin_L].map(b=>m.bone(b.name,[0,0,0],0,b))
      const sections:Ring[]=Array.from({length:49},(_,i)=>{
        const a=0.005+i/48*1.98,t=i/48,r=Math.sin(a)*(0.82+0.22*t)
        return [175+379*Math.cos(a*0.83),260*r,225*r]
      })
      sections.push([128,241,207],[115,222,181],[111,181,155],[112,4,4])
      m.body(sections,0xc9fffa,plain,88,1,(p,a)=>{
        const spread=1-ease(p.y,125,310)
        const ripple=1+spread*(0.092*Math.cos(7*a)+0.033*Math.sin(4*a))+0.02*Math.cos(a*3+p.y/50)
        p.x*=ripple;p.z*=ripple
        p.y+=spread*8*Math.sin(7*a)*ease(p.y,118,166)
      })
      for(let i=0;i<m.count;i++){
        const x=m.pos[3*i],y=m.pos[3*i+1]
        if(y>330)m.weight(i,upper,ease(y,330,506))
        else {
          const w=1-ease(y,143,305),side=ease(x,-117,117),k=4*i
          m.bindings[k]=base;m.weights[k]=1-w
          for(const f of [0,1]){
            m.bindings[k+f+1]=sides[f+(y<178?2:0)]
            m.weights[k+f+1]=w*(f?side:1-side)
          }
        }
      }
    },
    torso(m){
      for(let i=0;i<31;i++){
        const t=i*2.399,y=170+(i*43)%343,r=8-(i%6)
        const radius=181*Math.sqrt(1-((y-273)/292)**2)
        m.oval([radius*Math.cos(t),y,radius*Math.sin(t)],[r,r,r],i%3?blue:flash,luminous,12)
      }
    },
    upper(m,s,e,h){
      const joint=m.bone('shoulder',[0,0,0],0,h)
      m.oval([0,8,0],[14,15,14],aqua,luminous,16)
      m.bindFrom(0,joint)
      arc(m,[[0,7,0],[s*11,-19,13],[-s*5,-28,6],[0,-57,0]],blue)
    },
    wrist(m,s){arc(m,[[0,0,0],[s*13,-18,3],[-s*6,-24,7],[0,-46,0]],aqua)},
    glove(m,s){
      m.oval([0,0,0],[12,12,12],flash,luminous,16)
      for(let i=0;i<5;i++){
        const x=(i-2)*10
        digit(m,s,i,[[0,0,0],[x,-11,2],[x*0.7,-22,11],[x*1.7,-37,15]],2.3,i%2?blue:aqua,luminous)
      }
    },
    shoe(m,s){
      for(let i=0;i<4;i++){
        const a=0.4+i*0.79
        m.oval([s*(179*Math.sin(a)-83),-19,156*Math.cos(a)],[24,14,26],teal,plain,20)
      }
    },
  }
  const actor=createHumanoid('Limo estático',outfit,face,{
    height:0.91,measureAll:true,neck(m){m.oval([0,0,0],[13,11,10],aqua,luminous)},layout(j){
      j.neck.position.set(0,-26,158)
      j.head.position.set(0,-6,2)
      for(const side of ['L','R'] as const){
        const s=side==='L'?1:-1
        j[`shoulder_${side}`].position.set(40*s,-21,0)
        j[`forearm_${side}`].position.y=-57
        j[`hand_${side}`].position.y=-46
        j[`thigh_${side}`].position.x=s*83
        j[`shin_${side}`].position.y=-80
        j[`foot_${side}`].position.y=-105
      }
    },
  })
  const surface=actor.root.getObjectByName('Spine_surface') as SkinnedMesh
  const gel=electrolyte(surface.material as MeshStandardMaterial,actor.pulse)
  surface.material=gel
  surface.castShadow=false
  const floating=Array.from({length:10},(_,i)=>{
    const b=actor.skeleton.getBoneByName(i?'nut_'+(i-1):'battery')!
    return {b,y:b.position.y}
  })
  const entity=creatureMotion(actor,(t)=>{
    const squash=1+0.044*Math.sin(3.8*t)
    actor.joints.spine.scale.set(1/Math.sqrt(squash),squash,1/Math.sqrt(squash))
    actor.pulse.value=1.08+0.19*Math.sin(17*t)+0.7*Math.pow(Math.max(0,Math.sin(6*t)),9)
    floating.forEach(({b,y},i)=>{
      b.position.y=y+0.023*Math.sin(t*2+i*4.1)
      b.rotation.z=i?t*0.64+i:0.08*Math.sin(t*1.3)
      b.rotation.y=i?t*0.83+i:0.09*Math.cos(t*1.3)
    })
  })
  return {...entity,gel,dispose(){gel.dispose();actor.dispose()}}
}
