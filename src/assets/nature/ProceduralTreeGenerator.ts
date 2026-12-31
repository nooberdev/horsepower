import * as T from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { disposeModel, instances } from '../Model'
import { seeded } from '../../devmap/Workshop'

export const presets = {
  CENTRAL_VALLEY: { height:5.2, radius:0.32, bark:0x885334, leaf:0x71b840, limbs:9, lean:0.04 },
  ANCIENT_FOREST: { height:9.6, radius:0.67, bark:0x634135, leaf:0x28795c, limbs:15, lean:0.08 },
  VOLCANIC_HIGHLANDS: { height:6.2, radius:0.24, bark:0x4f3834, leaf:0x324f49, limbs:14, lean:0.02 },
  FLOODED_SWAMP: { height:5.7, radius:0.38, bark:0x594837, leaf:0x65934a, limbs:10, lean:0.32 },
  ARID_PLAINS: { height:4.1, radius:0.28, bark:0x995d3d, leaf:0xc68e44, limbs:7, lean:0.24 },
} as const
export type BiomePreset = keyof typeof presets
const V = T.Vector3

function barkNormal(seed: number) {
  const size = 128, data = new Uint8Array(size*size*4)
  const field = (x:number,y:number) => {
    const u = x*2*Math.PI/size, v = y*2*Math.PI/size
    const phase = u + 0.035*Math.sin(v*2+3*u+seed) + 0.017*Math.cos(v*3-u*7)
    return 0.75*Math.sin(phase*13) + 0.5*Math.cos(phase*26+v) + 0.21*Math.sin(phase*51+v*2)
  }
  const n = new V()
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    n.set(field(x-1,y)-field(x+1,y),field(x,y-1)-field(x,y+1),2).normalize()
    data.set([(n.x+1)*127.5,(n.y+1)*127.5,(n.z+1)*127.5,255],(x+y*size)*4)
  }
  const map = new T.DataTexture(data,size,size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = map.needsUpdate = true
  map.minFilter = T.LinearMipmapLinearFilter
  return map
}

function taper(points: T.Vector3[], r0: number, r1: number, steps=7, sides=7) {
  const path = new T.CatmullRomCurve3(points)
  const g = new T.TubeGeometry(path, steps, 1, sides, false)
  const p = g.attributes.position, v = new V()
  for (let i=0;i<=steps;i++) {
    const t = i/steps, center = path.getPointAt(t)
    const radius = T.MathUtils.lerp(r0,r1,Math.pow(t,0.78))
    for (let j=0;j<=sides;j++) {
      const k = i*(sides+1)+j
      v.fromBufferAttribute(p,k).sub(center).multiplyScalar(radius).add(center)
      p.setXYZ(k,v.x,v.y,v.z)
    }
  }
  g.computeVertexNormals()
  return g
}

function crown(center:T.Vector3, size:T.Vector3, phase:number, conifer:boolean) {
  // Staggered branch sprays with an uneven skirt and a narrow crest.
  const raw=new T.CylinderGeometry(.04,1,1,9,3,false)
  raw.deleteAttribute('uv')
  raw.deleteAttribute('normal')
  const g=mergeVertices(raw)
  raw.dispose()
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),t=p.getY(i)+.5
    const a=Math.atan2(z,x)
    const span=(1+.25*Math.sin(3*a+phase)+.19*Math.cos(5*a-phase))*(1+.65*Math.sin(t*Math.PI))
    p.setXYZ(i,(x*span+.32*t*Math.sin(phase))*size.x,
      (1.6*t-.56+.23*Math.sin(a*4+phase)*(1-t))*size.y,
      (z*span*(conifer?1:.69)+.23*t)*size.z)
  }
  g.computeVertexNormals()
  return g.rotateY(phase).translate(center.x,center.y,center.z)
}

function cylinder(g:T.BufferGeometry, end:T.Vector3) {
  const axis=end.clone().normalize(), p=g.attributes.position, v=new V()
  let min=Infinity, max=-Infinity, radius=0
  for (let i=0;i<p.count;i++) {
    v.fromBufferAttribute(p,i)
    const h=v.dot(axis)
    min=Math.min(min,h); max=Math.max(max,h)
    radius=Math.max(radius,v.addScaledVector(axis,-h).length())
  }
  const center=axis.clone().multiplyScalar((min+max)/2)
  const rotation=new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis)
  const halfHeight=(max-min)/2
  return { radius, halfHeight, center, rotation, create: () =>
    RAPIER.ColliderDesc.cylinder(halfHeight,radius).setRotation(rotation).setTranslation(center.x,center.y,center.z) }
}

function foliageWind(material:T.Material, clock:T.IUniform<number>, height:number) {
  const previous=material.onBeforeCompile, key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+':canopy'
  material.onBeforeCompile=(shader,renderer)=>{
    previous.call(material,shader,renderer)
    shader.uniforms.windTime=clock
    shader.uniforms.crownHeight={value:height}
    shader.vertexShader='uniform float windTime, crownHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec4 worldLeaf=vec4(position,1.);
      #ifdef USE_INSTANCING
        worldLeaf=instanceMatrix*worldLeaf;
      #endif
      worldLeaf=modelMatrix*worldLeaf;
      float phase=dot(worldLeaf.xz,vec2(.65,.38))-windTime*1.9;
      transformed.xz+=vec2(.13,.05)*smoothstep(.12,1.,position.y/crownHeight)*
         (sin(phase)+.33*sin(phase*2.87+worldLeaf.y*2.));
    `)
  }
}

export function createProceduralTree(seed:number, biomePreset:BiomePreset) {
  const spec=presets[biomePreset], rng=seeded(seed)
  const dry=biomePreset==='ARID_PLAINS', pine=biomePreset==='VOLCANIC_HIGHLANDS'
  const willow=biomePreset==='FLOODED_SWAMP'
  const h=spec.height*(0.89+rng()*0.22), r=spec.radius*h/spec.height
  const angle=rng()*Math.PI*2, lean=new V(Math.cos(angle),0,Math.sin(angle)).multiplyScalar(h*spec.lean)
  const point=(t:number)=>new V(Math.sin(t*7)*r*t, h*t, Math.sin(t*9)*r*t).addScaledVector(lean,t*t)
  const end=point(0.94)
  const trunk=taper([point(0),point(.17),point(.42),point(.7),end],r*1.36,r*.12,14,10)
  const colliderDesc=cylinder(trunk,end)
  const wood:T.BufferGeometry[]=[trunk], foliage:T.BufferGeometry[]=[]
  const clump=(v:T.Vector3,scale:number)=>{
    const g=crown(v,new V(scale,scale*(pine?1.3:0.73),scale*0.93),rng()*10,pine)
    const c=new T.Color(spec.leaf).offsetHSL((rng()-.5)*.07,.01,(rng()-.45)*.13)
    const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for(let i=0;i<colors.count;i++) colors.setXYZ(i,c.r,c.g,c.b)
    g.setAttribute('color',colors)
    foliage.push(g)
  }
  for(let i=0;i<6;i++){
    const a=i*1.047+rng()*.4, dir=new V(Math.cos(a),0,Math.sin(a))
    wood.push(taper([point(.13),dir.clone().multiplyScalar(1.6*r).setY(r*.47),dir.multiplyScalar(r*(3+rng())).setY(-.06)],r*.69,r*.04,4,5))
  }
  for(let i=0;i<spec.limbs;i++){
    const u=i/spec.limbs,a=i*2.4+rng()*.4
    const base=point(.32+u*.54), dir=new V(Math.sin(a),0,Math.cos(a))
    const reach=h*(pine?.17:.33)*(1-.63*u)*(.83+rng()*.37)
    const elbow=base.clone().addScaledVector(dir,reach*.43).add(new V(0,h*.09,r*(rng()-.5)))
    const tip=base.clone().addScaledVector(dir,reach).add(new V(0,h*(pine?.03:.16+rng()*.13),0))
    wood.push(taper([base,elbow,tip],r*.45,r*.05))
    const fork=elbow.clone().add(new V(-dir.z*reach*.55,h*.16,dir.x*reach*.55))
    if(!pine) wood.push(taper([elbow,elbow.clone().lerp(fork,.5).addScaledVector(dir,r),fork],r*.28,.008,4,5))
    if(!dry) clump(tip,h*(pine?.115:.205)*(1-u*.35))
    if(willow) for(let j=0;j<6;j++){
      const p=tip.clone().add(new V(rng()*1.5-.75,0,rng()*1.5-.75))
      const l=h*(.15+rng()*.23)
      const g=taper([p,p.clone().add(new V(.17,-l*.52,.02)),p.clone().add(new V(.21,-l,-.08))],.12,.015,4,4)
      g.deleteAttribute('uv')
      g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(0.45+rng()*.36),3))
      const c=new T.Color(spec.leaf)
      for(let k=0;k<g.attributes.position.count;k++) g.attributes.color.setXYZ(k,c.r,c.g,c.b)
      foliage.push(g)
    }
  }
  if(!dry) clump(end,h*(pine?.118:.21))
  const root=new T.Group(), time={ value:0 }
  const bark=new T.MeshStandardMaterial({color:spec.bark,normalMap:barkNormal(seed),roughness:0.93})
  const stem=new T.Mesh(mergeGeometries(wood),bark)
  stem.name='Trunk'
  stem.castShadow=stem.receiveShadow=true
  root.add(stem)
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  if(foliage.length){
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:0.86})
    foliageWind(mat,time,h)
    foliageWind(depth,time,h)
    const leaves=new T.Mesh(mergeGeometries(foliage),mat)
    leaves.name='Canopy'
    leaves.customDepthMaterial=depth
    leaves.castShadow=leaves.receiveShadow=true
    root.add(leaves)
  }
  for(const g of [...wood,...foliage]) g.dispose()
  return { root, colliderDesc, time,
    createInstances(placements:readonly T.Matrix4[]){
      const group=instances(root,placements)
      if(group.children[1]) group.children[1].customDepthMaterial=depth
      return group
    },
    dispose(){depth.dispose();disposeModel(root)} }
}
