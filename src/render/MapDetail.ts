import * as T from 'three'
import { MeshoptSimplifier } from 'meshoptimizer/simplifier'

// Keep source vertices, UVs and skin bindings intact. The map never swaps
// outfits, so only the index buffer and the active cloth mask need to change.
export function simplifyForMap(g:T.BufferGeometry,ratio:number,error:number){
  if(!g.index || g.index.count<300 || g.userData.mapDetail)return
  const start=g.drawRange.start
  const original=g.index.array.subarray(start,start+g.drawRange.count)
  const p=g.attributes.position,positions=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    positions[i*3]=p.getX(i)
    positions[i*3+1]=p.getY(i)
    positions[i*3+2]=p.getZ(i)
  }
  const [indices]=MeshoptSimplifier.simplify(new Uint32Array(original),
    positions,3,
    Math.floor(original.length*ratio/3)*3,error,['Permissive'])
  g.setIndex(new T.BufferAttribute(indices,1))
  g.setDrawRange(0,indices.length)
  g.userData.mapDetail=true
}

export function prepareMapCharacter(root:T.Object3D){
  root.traverse(node=>{
    if(!(node instanceof T.SkinnedMesh) || node.name==='Cornea')return
    const g=node.geometry as T.BufferGeometry
    const head=node.name==='Head_surface'
    simplifyForMap(g,head?.23:.19,head?.003:.006)
    const active=new Uint8Array(g.attributes.position.count)
    for(const index of g.index!.array)active[index]=1
    g.userData.activeVertices=active
  })
}

// Share vertex buffers across tiles and cull by tight local bounds.
export function terrainTiles(source:T.BufferGeometry,material:T.Material){
  const root=new T.Group()
  const width=Math.sqrt(source.attributes.position.count)-1
  const indices=source.index!.array,tile=32
  for(let row=0;row<width;row+=tile)for(let col=0;col<width;col+=tile){
    const g=new T.BufferGeometry()
    for(const [name,a] of Object.entries(source.attributes))g.setAttribute(name,a)
    const subset=new Uint32Array(tile*tile*6)
    for(let i=0;i<tile;i++){
      const start=((row+i)*width+col)*6
      subset.set(indices.subarray(start,start+tile*6),i*tile*6)
    }
    g.setIndex(new T.BufferAttribute(subset,1))
    const mesh=new T.Mesh(g,material)
    const box=new T.Box3(),p=new T.Vector3()
    for(const i of subset)box.expandByPoint(p.fromBufferAttribute(g.attributes.position,i))
    g.boundingSphere=box.getBoundingSphere(new T.Sphere())
    mesh.intersectsFrustum=f=>f.intersectsBox(box)
    mesh.receiveShadow=true
    root.add(mesh)
  }
  return root
}
