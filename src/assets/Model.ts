import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import RAPIER from '@dimforge/rapier3d-compat'
type Vec = [number, number, number]
export function boxCollider(center: Vec, halfExtents: Vec) {
  return {
    center, halfExtents,
    // Construct after PhysicsWorld.create() has initialized the WASM module.
    create: () => RAPIER.ColliderDesc.cuboid(...halfExtents).setTranslation(...center),
  }
}

export interface Part {
  position: Float32Array
  normal: Float32Array
  uv: Float32Array
  index: Uint16Array
  color: number[]
  vertexColor?: Float32Array
  texture?: () => T.Texture
  doubleSided: boolean
  metalness: number
  roughness: number
}

export function textureData(url:string) {
  // Geometry tests run without a DOM. Browser builds decode the source image.
  const texture = typeof document === 'undefined' ? new T.Texture() : new T.TextureLoader().load(url)
  texture.flipY = false
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.colorSpace = T.SRGBColorSpace
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.generateMipmaps = true
  return texture
}


export function inlineModel(parts: Part[]) {
  const group = new T.Group()
  for (const p of parts) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(p.position, 3))
    g.setAttribute('normal', new T.BufferAttribute(p.normal, 3))
    g.setAttribute('uv', new T.BufferAttribute(p.uv, 2))
    g.setIndex(new T.BufferAttribute(p.index, 1))
    if (p.vertexColor) g.setAttribute('color', new T.BufferAttribute(p.vertexColor, 3))
    const m = new T.MeshStandardMaterial({
      color: new T.Color().fromArray(p.color), map: p.texture?.() ?? null,
      side: p.doubleSided ? T.DoubleSide : T.FrontSide, vertexColors: !!p.vertexColor,
      metalness: p.metalness, roughness: p.roughness,
    })
    const mesh = new T.Mesh(g, m)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}

// Three caches the decoded bitmap. Share its GPU source too, while each
// glTF sampler, UV transform and colour space stays on its own Texture.
const sources = new WeakMap<object,T.Texture['source']>()
export async function externalModel(url: string) {
  const { scene } = await new GLTFLoader().loadAsync(url)
  scene.traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return
    for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
      for(const value of Object.values(material)){
        if(!(value instanceof T.Texture) || !value.image)continue
        const source=sources.get(value.image)
        if(source)value.source=source
        else sources.set(value.image,value.source)
      }
    }
    mesh.castShadow = mesh.receiveShadow = true
  })
  return scene
}

// A glTF can have many primitives and local pivots. Bake the node matrix
// into each placement, keeping all instances of the same primitive in one draw.
export function instances(source: T.Object3D, placements: readonly T.Matrix4[]) {
  const group = new T.Group()
  source.updateMatrixWorld(true)
  const matrix = new T.Matrix4()
  source.traverse(node => {
    if (!(node instanceof T.Mesh)) return
    const mesh = new T.InstancedMesh(node.geometry, node.material, placements.length)
    placements.forEach((transform, i) => mesh.setMatrixAt(i, matrix.multiplyMatrices(transform, node.matrixWorld)))
    mesh.castShadow = mesh.receiveShadow = true
    mesh.computeBoundingSphere()
    group.add(mesh)
  })
  return group
}

export function disposeModel(root: T.Object3D) {
  const resources = new Set<{ dispose(): void }>()
  root.traverse(node => {
    if (!(node instanceof T.Mesh)) return
    if (node instanceof T.InstancedMesh) resources.add(node)
    resources.add(node.geometry)
    for (const m of Array.isArray(node.material) ? node.material : [node.material]) {
      resources.add(m)
      for (const v of Object.values(m)) if (v instanceof T.Texture) resources.add(v)
    }
  })
  for (const resource of resources) resource.dispose()
}
