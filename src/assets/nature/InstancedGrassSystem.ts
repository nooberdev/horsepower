import * as T from 'three'
import { MeshoptSimplifier } from 'meshoptimizer/simplifier'
import { seeded } from '../../devmap/Workshop'
import { create as grassSource } from '../models/StylizedNatureMegakit/GrassCommonShort'
import { disposeModel } from '../Model'
import { type BiomePreset } from './ProceduralTreeGenerator'

const tips: Record<BiomePreset,number> = {
  CENTRAL_VALLEY:0xcaff39, ANCIENT_FOREST:0x9aef36, VOLCANIC_HIGHLANDS:0xef8548,
  FLOODED_SWAMP:0xc6d55f, ARID_PLAINS:0xffce65,
}

// The original clump has several disconnected blades. Split the indexed
// triangles once so the density budget counts blades, not whole bouquets.
export function blades(g:T.BufferGeometry) {
  const p=g.getAttribute('position'), index=g.getIndex()!
  const parent=Array.from({length:p.count},(_,i)=>i)
  const find=(i:number):number=>parent[i]===i ? i : (parent[i]=find(parent[i]))
  for(let i=0;i<index.count;i+=3) for(let k=1;k<3;k++)
    parent[find(index.getX(i+k))]=find(index.getX(i))
  const groups=new Map<number,number[]>()
  for(let i=0;i<index.count;i++) {
    const k=index.getX(i), root=find(k)
    if(!groups.has(root)) groups.set(root,[])
    groups.get(root)!.push(k)
  }
  return [...groups.values()].map(indices=>{
    const ids=[...new Set(indices)].sort((a,b)=>p.getY(a)-p.getY(b))
    const base=ids[0], h=p.getY(ids.at(-1)!)-p.getY(base)
    if(h<=0) throw new Error('Brizna sin altura')
    const pos:number[]=[], normals:number[]=[], uv:number[]=[]
    for(const id of ids){
      const t=(p.getY(id)-p.getY(base))/h
      pos.push((p.getX(id)-p.getX(base))/h,t,(p.getZ(id)-p.getZ(base))/h)
      normals.push(0,1,0)
      uv.push(0,t)
    }
    const result=new T.BufferGeometry()
    result.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    result.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    result.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    result.setIndex(indices.map(k=>ids.indexOf(k)))
    return result
  })
}

export interface Meadow {
  center:T.Vector3
  size:number
  seed:number
  biome:BiomePreset
  terrain:T.ColorRepresentation
  map?:T.Texture
  atlas?:T.Vector3
  density?:number
  bladeHeight?:readonly [number,number]
  clear?:(x:number,z:number)=>boolean
  heightAt?:(x:number,z:number)=>number
  growth?:(x:number,z:number)=>number
  dense?:boolean
}
type Patch = { center:T.Vector3; size:number; material:T.MeshLambertMaterial; meshes:T.InstancedMesh[] }

// Three triangles per stem keep the valley's dense cover affordable. The
// middle pair and tip have independent curvature under wind and foot pressure.
function meadowBlade(lean:number){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([
    -.057,0,0,.057,0,0, -.038,.55,lean*.26,.038,.55,lean*.26, .012,1,lean,
  ],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,.55,1,.55,.5,1],2))
  g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],3))
  return g.setIndex([0,1,2,2,1,3,2,3,4])
}

// The middle bend is smaller than a pixel at a distance. Keep the same
// roots, lean and projected area so changing LOD doesn't thin the meadow.
function distantBlade(lean:number){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-.066,0,0,.066,0,0,.012,1,lean],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2))
  g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3))
  return g.setIndex([0,1,2])
}

export class InstancedGrassSystem {
  high=true
  readonly root = new T.Group()
  private readonly geometry:T.BufferGeometry[]
  private readonly reduced:T.BufferGeometry[]=[]
  private readonly meadow=[.17,.24,.32,.13].map(meadowBlade)
  private readonly distant=[.17,.24,.32,.13].map(distantBlade)
  private readonly chunks = new Map<string,Patch>()
  private readonly frustum=new T.Frustum()
  private readonly projection=new T.Matrix4()
  private readonly wind={value:0}
  private readonly player={value:new T.Vector3()}
  private readonly vehicle={value:new T.Vector3(1e6,0,1e6)}
  readonly sunDirection={value:new T.Vector3(-1,1,0).normalize()}
  visibleCount=0

  constructor(source?:T.BufferGeometry){
    if(source) this.geometry=blades(source)
    else {
      const original=grassSource()
      this.geometry=blades((original.children[0] as T.Mesh).geometry)
      disposeModel(original)
    }
  }

  async prepareLOD() {
    await MeshoptSimplifier.ready
    if(this.reduced.length) return
    for(const g of this.geometry){
      const {position,uv}=g.attributes
      const lock=Uint8Array.from({length:position.count},(_,i)=>Number(uv.getY(i)===0 || uv.getY(i)===1))
      const [indices]=MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(g.index!.array),
        new Float32Array(position.array),3,new Float32Array(uv.array),2,[0,.01],lock,9,.048,['Permissive'])
      const simple=g.clone().setIndex(new T.BufferAttribute(indices,1))
      this.reduced.push(simple)
    }
  }

  private material(config: Meadow) {
    const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
    const original=mat.onBeforeCompile, key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+':grass:'+!!config.map
    mat.onBeforeCompile=(shader,renderer)=>{
      original.call(mat,shader,renderer)
      Object.assign(shader.uniforms,{uClock:this.wind,uPlayerPos:this.player,uVehiclePos:this.vehicle,
        uSun:this.sunDirection,uBase:{value:new T.Color(config.terrain)},uTips:{value:new T.Color(tips[config.biome])},
        uGround:{value:config.map ?? null},uPatch:{value:config.atlas??new T.Vector3(config.center.x,config.center.z,config.size)}})
      shader.vertexShader=`
        uniform float uClock;
        uniform vec3 uPlayerPos,uVehiclePos;
        varying float vHeight;
        varying vec3 vGround;
        vec2 press(vec3 p, vec3 actor, float radius){
          vec2 d=p.xz-actor.xz;
          float len=length(d);
          return d/max(.02,len)*(1.-smoothstep(.04,radius,len))*(1.-smoothstep(1.,2.4,abs(p.y-actor.y)));
        }
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vHeight=uv.y;
        vGround=instanceMatrix[3].xyz;
      `).replace('#include <project_vertex>',`
        vec4 blade=instanceMatrix*vec4(transformed,1.);
        if(vHeight>0.){
        float phase=dot(vGround.xz,vec2(.66,.41))-uClock*1.64;
        float gust=.5+.5*sin(dot(vGround.xz,vec2(.32,.19))-uClock*1.22);
        float wave=(.4+gust)*(.62+sin(phase)+.39*sin(phase*2.1+vGround.z)+.14*sin(phase*4.32+vGround.x));
        vec2 bend=press(vGround,uPlayerPos,.92)+press(vGround,uVehiclePos,2.45);
        float rise=blade.y-vGround.y;
        blade.xz+=rise*vHeight*(vec2(.125,.078)*wave+1.08*bend);
        blade.y-=rise*vHeight*min(.73,.81*length(bend)+.013*wave*wave);
        }
        vec4 mvPosition=viewMatrix*blade;
        gl_Position=projectionMatrix*mvPosition;
      `).replace('#include <worldpos_vertex>','vec4 worldPosition=blade;')
      shader.fragmentShader=`
        uniform vec3 uBase,uTips,uPatch,uSun;
        uniform sampler2D uGround;
        varying float vHeight;
        varying vec3 vGround;
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        vec2 groundUV=(vGround.xz-uPatch.xy)*vec2(1.,-1.)/uPatch.z+.5;
        vec3 soil=${config.map?'texture2D(uGround,groundUV).rgb':'uBase'};
        float clump=.5+.3*sin(vGround.x*1.7+sin(vGround.z*1.3))+.2*cos(dot(vGround.xz,vec2(.73,2.4)));
        vec3 green=mix(vec3(.021,.163,.084),vec3(.218,.428,.063),clump);
        diffuseColor.rgb=mix(soil*vec3(.39,.48,.54),mix(soil,green,.84),smoothstep(.02,.85,vHeight));
      `).replace('#include <lights_fragment_begin>',`
        // The field shares one bent-up normal. A single hardware-filtered
        // comparison per fragment keeps coverage affordable under trees.
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0 && defined(SHADOWMAP_TYPE_PCF)
          vec3 sc=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
          sc.z+=directionalLightShadows[0].shadowBias;
          float visible=texture(directionalShadowMap[0],sc);
          float border=max(abs(sc.x-.5),abs(sc.y-.5));
          visible=mix(visible,1.,smoothstep(.45,.5,border));
          reflectedLight.directDiffuse=diffuseColor.rgb*directionalLights[0].color*(.16+.84*visible)*max(.18,uSun.y+.14*(clump-.5)+.12*(vHeight-.5))*.31831;
          reflectedLight.indirectDiffuse=diffuseColor.rgb*vec3(.41,.51,.52);
        #else
          reflectedLight.indirectDiffuse=diffuseColor.rgb;
        #endif
      `).replace('#include <lights_fragment_maps>','').replace('#include <lights_fragment_end>','')
        .replace('#include <normal_fragment_maps>',`
        normal=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
        nonPerturbedNormal=normal;
      `).replace('#include <opaque_fragment>',`
        float backlight=pow(max(0.,dot(normalize(vGround.xz-cameraPosition.xz),normalize(uSun.xz))),4.);
        vec3 tip=mix(uTips,vec3(1.,.73,.16),.46*clump*clump);
        outgoingLight+=tip*(.28+.68*backlight)*clamp(outgoingLight.g,0.,.6)*smoothstep(.38,1.,vHeight);
        #include <opaque_fragment>
      `)
    }
    return mat
  }

  addChunk(id:string, config:Meadow){
    const count=config.density ?? Math.min(40000,Math.ceil(config.size**2*18))
    if(!Number.isSafeInteger(count) || count<4 || count>40000 || !(config.size>0)) throw new RangeError('Pradera inválida')
    this.removeChunk(id)
    const rng=seeded(config.seed), mat=this.material(config), pose=new T.Object3D()
    const {center,size}=config
    const [low,high]=config.bladeHeight??[.55,.95]
    // Sample overlapping ellipses and scatter a new tuft every few blades.
    // Interleave the tufts so even the shortest LOD prefix keeps clearings.
    const meshes:T.InstancedMesh[]=[]
    const cells=size>16?4:2
    for(let i=0;i<cells*cells;i++){
      const x0=center.x+(i%cells/cells-.5)*size, z0=center.z+(Math.floor(i/cells)/cells-.5)*size
      const clumps=Array.from({length:Math.max(4,Math.round((size/cells)**2/3.6))},()=>({
        x:x0+rng()*size/cells,z:z0+rng()*size/cells,a:rng()*6.28,
        rx:.65+rng()*1.72,rz:.38+rng()*.84,h:rng(),
      }))
      const budget=Math.floor((count+i)/(cells*cells))
      const matrices=new Float32Array(16*budget)
      const bounds=new T.Box3()
      let placed=0
      const plant=(x:number,z:number,h:number,angle:number)=>{
        if(x<x0||z<z0||x>x0+size/cells||z>z0+size/cells||config.clear?.(x,z))return
        if(config.dense){
          const turf=config.growth?.(x,z)??1
          if(turf<=0)return
          h*=(.97+.11*Math.sin(x*1.23+z*.8)+.07*Math.cos(z*2.9-x))*(.28+.72*turf)
        }
        const width=h*(config.dense?1.18+rng()*.64:1.16+rng()*.56)
        pose.position.set(x,config.heightAt?.(x,z)??center.y,z)
        bounds.expandByPoint(pose.position)
        pose.rotation.y=angle
        pose.scale.set(width,h,width)
        pose.updateMatrix()
        pose.matrix.toArray(matrices,16*placed++)
      }
      // A stratified base stays in the first LOD prefix. Even on sparse
      // hills the random high tufts can never leave a bare patch between them.
      const grid=config.dense?Math.min(Math.ceil(size/cells*6),Math.floor(Math.sqrt(budget*.45))):0
      for(let k=0;k<grid*grid;k++){
        const x=x0+(k%grid+.15+.7*rng())*size/cells/grid
        const z=z0+(Math.floor(k/grid)+.15+.7*rng())*size/cells/grid
        plant(x,z,low+(high-low)*.48*rng(),rng()*Math.PI*2)
      }
      const baseCount=placed
      const limit=grid?Math.round(budget*baseCount/(grid*grid)):budget
      for(let attempt=0;placed<limit && attempt<budget*3;attempt++){
        const c=clumps[Math.floor(rng()*clumps.length)]
        const a=rng()*Math.PI*2,r=Math.sqrt(rng())*(1+.18*Math.sin(a*3+c.a))
        const dx=r*Math.cos(a)*c.rx,dz=r*Math.sin(a)*c.rz
        // Short undergrowth fills gaps between taller wind-blown clusters.
        const fill=config.bladeHeight!==undefined && attempt%(config.dense?2:3)===0
        const px=fill?x0+rng()*size/cells:c.x+dx*Math.cos(c.a)-dz*Math.sin(c.a)
        const pz=fill?z0+rng()*size/cells:c.z+dx*Math.sin(c.a)+dz*Math.cos(c.a)
        const n=4+Math.floor(rng()*6)
        for(let j=0;j<n && placed<limit;j++){
          const angle=rng()*Math.PI*2, radius=rng()*.18
          const x=px+Math.sin(angle)*radius,z=pz+Math.cos(angle)*radius
          const h=low+(high-low)*(fill?.42*rng():.52*rng()+.26*c.h+.22*Math.max(0,1-r))
          plant(x,z,h,angle)
        }
      }
      if(!placed)continue
      const geometry=config.dense?this.meadow:this.geometry
      const mesh=new T.InstancedMesh(geometry[meshes.length%geometry.length],mat,placed)
      mesh.userData.dense=!!config.dense
      mesh.renderOrder=1
      mesh.receiveShadow=true
      mesh.instanceMatrix.array.set(matrices.subarray(0,16*placed))
      mesh.userData.baseCount=baseCount
      // Accumulate the root bounds while planting, then allow for wind and lean.
      if(config.dense){
        bounds.expandByVector(new T.Vector3(1.14+high,.12,1.14+high))
        bounds.max.y+=high*1.3
        mesh.boundingBox=bounds
        mesh.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
      }else{
        mesh.computeBoundingSphere()
        mesh.boundingSphere!.radius+=1
        mesh.computeBoundingBox()
        mesh.boundingBox!.expandByVector(new T.Vector3(1.14,.12,1.14))
      }
      mesh.intersectsFrustum=frustum=>frustum.intersectsBox(mesh.boundingBox!)
      this.root.add(mesh)
      meshes.push(mesh)
    }
    this.chunks.set(id,{center:center.clone(),size,meshes,material:mat})
    return ()=>this.removeChunk(id)
  }

  update(seconds:number,camera:T.Camera,player:T.Vector3,vehicle?:T.Vector3) {
    this.wind.value=seconds
    this.player.value.copy(player)
    if(vehicle) this.vehicle.value.copy(vehicle)
    else this.vehicle.value.set(1e6,0,1e6)
    this.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    this.visibleCount=0
    const focusDistance=camera.position.distanceTo(player)
    for(const {meshes} of this.chunks.values()){
      for(let i=0;i<meshes.length;i++){
        const mesh=meshes[i], bounds=mesh.boundingSphere!
        if(!mesh.intersectsFrustum(this.frustum)){mesh.visible=false;continue}
        const distance=camera.position.distanceTo(bounds.center)
        const fraction=mesh.userData.dense
          ? (this.high?1:.68)*(1-T.MathUtils.smoothstep(distance,Math.max(14,focusDistance),Math.max(30,focusDistance+11)))
          : 1-T.MathUtils.smoothstep(distance,25,48)
        const simplified=distance>(this.high?17:12)+(mesh.geometry.index!.count===3?-.65:.65)
        const variants=mesh.userData.dense ? (simplified?this.distant:this.meadow)
          : this.reduced.length && distance>10 ? this.reduced : this.geometry
        mesh.geometry=variants[i%variants.length]
        mesh.count=Math.max(mesh.userData.baseCount,Math.round(mesh.instanceMatrix.count*fraction))
        mesh.visible=mesh.count>0
        if(mesh.visible) this.visibleCount+=mesh.count
      }
    }
  }

  cutGrassInRadius(center:T.Vector3,radius:number) {
    if(!Number.isFinite(radius)||radius<0) throw new RangeError('Radio inválido')
    let removed=0
    for(const patch of this.chunks.values()) {
      if(Math.hypot(center.x-patch.center.x,center.z-patch.center.z)>radius+patch.size*.71) continue
      for(const mesh of patch.meshes){
        const box=mesh.boundingBox
        if(box && (center.x+radius<box.min.x || center.x-radius>box.max.x ||
          center.z+radius<box.min.z || center.z-radius>box.max.z))continue
        let changed=false
        const data=mesh.instanceMatrix.array
        for(let i=0;i<mesh.instanceMatrix.count;i++){
          const k=i*16
          if(!data[k+5] || (data[k+12]-center.x)**2+(data[k+14]-center.z)**2>radius*radius)continue
          data.fill(0,k,k+12)
          removed++
          changed=true
        }
        if(changed) mesh.instanceMatrix.needsUpdate=true
      }
    }
    return removed
  }

  removeChunk(id:string) {
    const patch=this.chunks.get(id)
    if(!patch) return
    for(const mesh of patch.meshes){mesh.removeFromParent();mesh.dispose()}
    patch.material.dispose()
    this.chunks.delete(id)
  }

  dispose(){
    for(const id of this.chunks.keys()) this.removeChunk(id)
    for(const g of [...this.geometry,...this.reduced,...this.meadow,...this.distant]) g.dispose()
  }
}
