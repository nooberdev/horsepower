import { Document, type Accessor, type Texture } from '@gltf-transform/core'
import { unpartition } from '@gltf-transform/functions'
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import * as T from 'three'
import { basename } from 'node:path'

export async function farm(path: string) {
  const scene = new OBJLoader().parse(await Bun.file(path).text())
  const mtl = await Bun.file(path.replace(/\.obj$/i,'.mtl')).text()
  const colors = new Map([...mtl.matchAll(/newmtl (.+)\r?\n(?:(?!newmtl)[\s\S])*?Kd (.+)/g)]
    .map(m => [m[1].trim(), m[2].trim().split(/\s+/).map(Number)]))
  const doc = new Document(), buffer = doc.createBuffer(), mesh = doc.createMesh()
  doc.createScene().addChild(doc.createNode().setMesh(mesh))
  scene.traverse(child => {
    if (!(child instanceof T.Mesh)) return
    const g = child.geometry
    const groups = g.groups.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }]
    for (const { start, count, materialIndex } of groups) {
      const mat = Array.isArray(child.material) ? child.material[materialIndex ?? 0] : child.material
      const rgb = colors.get(mat.name) ?? [0.5,0.5,0.5]
      const p = doc.createPrimitive().setMaterial(doc.createMaterial().setBaseColorFactor([rgb[0],rgb[1],rgb[2],1]).setMetallicFactor(0))
      for (const [attr, semantic] of [['position','POSITION'],['uv','TEXCOORD_0'],['normal','NORMAL']]) {
        const a = g.getAttribute(attr)
        if (a) p.setAttribute(semantic,doc.createAccessor().setBuffer(buffer).setType(attr === 'uv' ? 'VEC2' : 'VEC3')
          .setArray(new Float32Array(a.array.slice(start*a.itemSize,(start+count)*a.itemSize))))
      }
      mesh.addPrimitive(p)
    }
  })
  return doc
}

const imageId = (t: Texture) => Bun.hash(t.getImage()!).toString(16)
export async function optimize(doc: Document) {
  // Pack the original buffers without welding seams or resampling textures.
  await doc.transform(unpartition())
}

const textures = new Set<string>()
async function texture(t: Texture) {
  const id = 'map' + imageId(t)
  if (!textures.has(id)) {
    const url = '/assets/compiled/textures/' + id + (t.getMimeType()==='image/jpeg'?'.jpg':'.png')
    await Bun.write('public'+url,t.getImage()!)
    await Bun.write('src/assets/textures/' + id + '.ts',
      "import { textureData } from '../Model'\nexport const " + id + " = () => textureData('" + url + "')\n")
    textures.add(id)
  }
  return id
}

function attribute(a: Accessor, size: number) {
  const data = new Float32Array(a.getCount()*size), temp: number[] = []
  for (let i=0;i<a.getCount();i++) {
    a.getElement(i, temp)
    for (let j=0;j<size;j++) data[i*size+j] = temp[j]
  }
  return new T.BufferAttribute(data,size)
}

function array(a: ArrayLike<number>, type = 'Float32Array') {
  return 'new ' + type + '([' + Array.from(a, v => Number(v.toPrecision(9))).join(',') + '])'
}

export async function modelSource(doc: Document, pack: string, name: string, path: string) {
  const root = doc.getRoot()
  const scene = root.getDefaultScene() ?? root.listScenes()[0]
  const parts: string[] = [], maps = new Set<string>()
  const bounds = new T.Box3()
  const point = new T.Vector3()
  let triangles = 0
  // Let GLTFLoader handle materials beyond the inline format.
  const complex = root.listMaterials().some(m => m.getNormalTexture() || m.getOcclusionTexture() ||
    m.getMetallicRoughnessTexture() || m.getEmissiveTexture() || m.getEmissiveFactor().some(Boolean) ||
    m.listExtensions().length || m.getAlphaMode() !== 'OPAQUE' ||
    (m.getBaseColorTextureInfo()?.getTexCoord() ?? 0) !== 0)
  const nodes: import('@gltf-transform/core').Node[] = []
  scene.traverse(node => { if (node.getMesh()) nodes.push(node) })
  for (const node of nodes) for (const p of node.getMesh()!.listPrimitives()) {
    if (p.getMode() !== 4) throw new Error('Se esperaban triángulos en ' + path)
    const matrix = new T.Matrix4().fromArray(node.getWorldMatrix())
    const position = attribute(p.getAttribute('POSITION')!,3).applyMatrix4(matrix)
    const index = Array.from(p.getIndices()?.getArray() ?? Array.from({length:position.count},(_,i)=>i))
    if (matrix.determinant() < 0) for (let i=0; i<index.length; i+=3) [index[i],index[i+1]] = [index[i+1],index[i]]
    for (const i of index) bounds.expandByPoint(point.fromBufferAttribute(position,i))
    triangles += index.length/3
    if (complex || triangles >= 1500) continue
    const normal = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0'), colors = p.getAttribute('COLOR_0')
    const geom = new T.BufferGeometry().setAttribute('position', position).setIndex(index)
    if (!normal) geom.computeVertexNormals()
    const mat = p.getMaterial()
    const map = mat?.getBaseColorTexture()
    const id = map && await texture(map)
    if (id) maps.add(id)
    const desc = { color: mat?.getBaseColorFactor() ?? [1,1,1,1], doubleSided: mat?.getDoubleSided() ?? false,
      roughness: mat?.getRoughnessFactor() ?? 1, metalness: mat?.getMetallicFactor() ?? 1 }
    parts.push(JSON.stringify(desc).slice(0,-1) + ',\n position:' + array(position.array) +
      ',\n normal:' + array(normal ? attribute(normal,3).applyNormalMatrix(new T.Matrix3().getNormalMatrix(matrix)).array : geom.attributes.normal.array) +
      ',\n uv:' + array(uv ? attribute(uv,2).array : new Float32Array(position.count*2)) +
      ',\n index:' + array(index,'Uint16Array') + (colors ? ',\n vertexColor:' + array(attribute(colors,3).array) : '') +
      (id ? ',\n texture:' + id : '') + '}')
  }
  if (bounds.isEmpty() || !Number.isInteger(triangles) || !triangles) throw new Error('Sin geometría válida ' + path)
  const center = bounds.getCenter(point).toArray(), half = bounds.getSize(point).multiplyScalar(0.5).toArray()
  const large = complex || triangles >= 1500
  const url = '/assets/compiled/' + pack + '/' + name + '.glb'
  const source = [
    "import type { Matrix4 } from 'three'",
    "import { boxCollider, instances, " + (large ? 'externalModel' : 'inlineModel, type Part') + " } from '../../Model'",
    ...(large ? [] : [...maps].map(id => "import { " + id + " } from '../../textures/" + id + "'")),
    'export const triangles = ' + triangles,
    'export const colliderDesc = boxCollider(' + JSON.stringify(center) + ', ' + JSON.stringify(half) + ')',
    large ? "export const url = '" + url + "'" : 'const parts: Part[] = [\n' + parts.join(',\n') + '\n]',
    'export function create' + name + '() {',
    '  return ' + (large ? 'externalModel(url' : 'inlineModel(parts') + ')',
    '}',
    'export ' + (large ? 'async ' : '') + 'function createInstances(placements: readonly Matrix4[]) {',
    '  return instances(' + (large ? 'await ' : '') + 'create' + name + '(), placements)',
    '}',
    'export { create' + name + ' as create }', '',
  ].join('\n')
  return { large, url, source, triangles, file: basename(path) }
}
