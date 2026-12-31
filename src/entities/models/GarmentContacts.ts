import { Matrix4, Vector3, type Bone, type BufferGeometry, type SkinnedMesh } from 'three'
import type { HumanoidJoints } from './CharacterCore.ts'
import type { ClothPanel } from './ClothMotion.ts'

type Mount = { group: Bone; mesh?: SkinnedMesh }

// Work in posed hip space. The inverse of the same blended transform sends
// contact corrections back to the vertex buffer before GPU skinning.
export function garmentContacts(j:HumanoidJoints, mounts:Mount[],
  panels:WeakMap<BufferGeometry,ClothPanel[]>, scale:number) {
  const hip = new Matrix4(), blend = new Matrix4()
  const palette=Array.from({length:mounts.find(m=>m.mesh)?.mesh?.skeleton.bones.length??0},()=>new Matrix4())
  const p = new Vector3(), delta = new Vector3()
  const limbs = [
    {a:j.hips,b:j.chest,rx:48,rz:31},
    {a:j.chest,b:j.neck,rx:60,rz:36},
    {a:j.thigh_L,b:j.shin_L,rx:32,rz:34},
    {a:j.shin_L,b:j.foot_L,rx:22,rz:24},
    {a:j.thigh_R,b:j.shin_R,rx:32,rz:34},
    {a:j.shin_R,b:j.foot_R,rx:22,rz:24},
    {a:j.upperArm_L,b:j.forearm_L,rx:25,rz:25},
    {a:j.forearm_L,b:j.hand_L,rx:20,rz:20},
    {a:j.upperArm_R,b:j.forearm_R,rx:25,rz:25},
    {a:j.forearm_R,b:j.hand_R,rx:20,rz:20},
  ].map(l=>({...l,start:new Vector3(),end:new Vector3(),axis:new Vector3(),invLengthSq:0}))

  // Front and back depths of inner garments, sampled in four-unit cells.
  const width=80, height=160
  const front=new Float32Array(width*height), back=new Float32Array(width*height)
  const legBones=new Set([j.thigh_L,j.thigh_R,j.shin_L,j.shin_R])
  const cell=()=>Math.floor(p.y/4+90)*width+Math.floor(p.x/4+40)
  function record() {
    if(Math.abs(p.x)>=156 || p.y < -350 || p.y>270) return
    const k=cell()
    for(let row=k-width;row<=k+width;row+=width) for(let n=row-1;n<=row+1;n++){
      front[n]=Math.max(front[n],p.z)
      back[n]=Math.min(back[n],p.z)
    }
  }
  let lastMesh:SkinnedMesh|undefined
  function visit(mesh:SkinnedMesh, first:number, end:number, layer?:ClothPanel['layer']) {
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes
    const {bones,boneInverses}=mesh.skeleton
    if(mesh!==lastMesh)for(let b=0;b<bones.length;b++){
      const m=palette[b]
      m.multiplyMatrices(hip,bones[b].matrixWorld).multiply(boneInverses[b]).multiply(mesh.bindMatrix)
      m.elements[12]/=scale
      m.elements[13]/=scale
      m.elements[14]/=scale
    }
    lastMesh=mesh
    const active:Uint8Array|undefined=mesh.geometry.userData.activeVertices
    for(let i=first;i<end;i++){
      if(active && !active[i]) continue
      const k=4*i
      let transform=palette[skinIndex.array[k]]
      // Inner layers only contribute a depth sample. Transform the point
      // directly instead of building an invertible matrix for each sample.
      if(!layer){
        const x=position.array[3*i]/scale,y=position.array[3*i+1]/scale,z=position.array[3*i+2]/scale
        let px=0,py=0,pz=0,total=0
        for(let n=k;n<k+4;n++){
          const weight=skinWeight.array[n]
          if(!weight)continue
          const a=palette[skinIndex.array[n]].elements
          px+=weight*(a[0]*x+a[4]*y+a[8]*z+a[12])
          py+=weight*(a[1]*x+a[5]*y+a[9]*z+a[13])
          pz+=weight*(a[2]*x+a[6]*y+a[10]*z+a[14])
          total+=weight
          if(weight===1)break
        }
        if(total){p.set(px/total,py/total,pz/total);record()}
        continue
      }
      if(skinWeight.array[k]!==1){
        const e=blend.elements
        e.fill(0)
        for(let n=k;n<k+4;n++){
          const w=skinWeight.array[n]
          if(!w)continue
          const a=palette[skinIndex.array[n]].elements
          for(let c=0;c<16;c++) e[c]+=w*a[c]
        }
        transform=blend
      }
      p.fromBufferAttribute(position,i).multiplyScalar(1/scale).applyMatrix4(transform)
      const x=p.x,y=p.y,z=p.z
      const sign=position.getZ(i)<0?-1:1
      const start=layer==='skirt'?2:0
      const stop=layer==='outer'?limbs.length:layer==='skirt'?6:2
      for(let n=start;n<stop;n++){
        const l=limbs[n]
        const t=Math.max(0,Math.min(1,delta.subVectors(p,l.start).dot(l.axis)*l.invLengthSq))
        delta.addScaledVector(l.axis,-t)
        const taper=n===2||n===4?1-0.31*t:1
        const d=(delta.x**2+delta.y**2)/(l.rx*taper)**2+(delta.z/(l.rz*taper))**2
        if(d>=1)continue
        if(layer==='skirt')p.addScaledVector(delta,1/Math.sqrt(Math.max(d,0.0001))-1)
        else p.z+=sign*Math.sqrt((1-d)*(l.rz*taper)**2+delta.z**2)-delta.z
      }
      if(layer!=='shirt' && Math.abs(x)<155 && y>-350 && y<270 && (layer!=='skirt'||Math.abs(z)>16)){
        const k=cell(), depth=sign>0?front[k]:-back[k]
        const gap=sign*p.z-depth
        // Retain some separation between trim and its backing under compression.
        if(depth>0 && gap<3 && gap>-42) p.z=sign*(depth+1.3+1.7*Math.exp((gap-3)/1.7))
      }
      if(x===p.x&&y===p.y&&z===p.z)continue
      if(Math.abs(transform.determinant())<1e-6)continue
      p.applyMatrix4(blend.copy(transform).invert()).multiplyScalar(scale)
      position.setXYZ(i,p.x,p.y,p.z)
    }
  }
  return ()=>{
    if(!mounts.some(({mesh})=>mesh&&panels.has(mesh.geometry)))return
    lastMesh=undefined
    hip.copy(j.hips.matrixWorld).invert()
    for(const l of limbs){
      l.start.setFromMatrixPosition(l.a.matrixWorld).applyMatrix4(hip).multiplyScalar(1/scale)
      l.end.setFromMatrixPosition(l.b.matrixWorld).applyMatrix4(hip).multiplyScalar(1/scale)
      l.axis.subVectors(l.end,l.start)
      l.invLengthSq=1/Math.max(1,l.axis.lengthSq())
    }
    const chest=mounts.find(m=>m.group===j.chest)?.mesh
    const layers=chest&&panels.get(chest.geometry)
    const skirt=mounts.find(m=>m.group===j.hips)?.mesh
    const skirtContact=skirt&&panels.has(skirt.geometry)
    front.fill(-Infinity); back.fill(Infinity)
    if(skirtContact){
      for(const {group,mesh} of mounts){
        if(mesh&&legBones.has(group))
          visit(mesh,0,mesh.geometry.attributes.position.count)
      }
    }
    for(const {group,mesh} of mounts){
      if(!mesh||group===j.chest)continue
      for(const panel of panels.get(mesh.geometry)??[])visit(mesh,panel.first,panel.end,panel.layer)
    }
    if(!chest||!layers)return
    const reuseLegs=skirtContact && !mounts.some(({group,mesh})=>legBones.has(group)&&mesh&&panels.has(mesh.geometry))
    if(!reuseLegs){front.fill(-Infinity); back.fill(Infinity)}
    for(const {group,mesh} of mounts){
      if(mesh && (group===j.spine || group===j.hips || (!reuseLegs && legBones.has(group))))
        visit(mesh,0,mesh.geometry.attributes.position.count)
    }
    let sleevesAdded=false
    for(const {first,end,layer} of layers){
      if(layer==='outer'&&!sleevesAdded){
        for(const {group,mesh} of mounts){
          if(mesh&&(group===j.upperArm_L||group===j.upperArm_R||group===j.forearm_L||group===j.forearm_R))
            visit(mesh,0,mesh.geometry.attributes.position.count)
        }
        sleevesAdded=true
      }
      visit(chest,first,end,layer)
      if(layer==='harness'&&layers.length>1)visit(chest,first,end)
    }
  }
}
