import * as THREE from 'three'
import { lipCoverage } from './entities/models/CharacterCore.ts'

// The depth pass hides points on the far side. Use the same vertex buffers,
// bind matrices and bone texture as the mesh, including the moving eyelids.
function vertexCloud(mesh: THREE.SkinnedMesh, diameter: THREE.IUniform<number>) {
  const skeleton = mesh.skeleton
  if (!skeleton.boneTexture) skeleton.computeBoneTexture()
  const g = new THREE.BufferGeometry()
  for (const name of ['position','skinWeight','skinIndex']) g.setAttribute(name, mesh.geometry.getAttribute(name))
  // Draw referenced vertices once. Ignore the extra cornea pass and hair
  // triangles omitted by a helmet.
  const {start, count} = mesh.geometry.drawRange
  const indices = mesh.geometry.index!.array
  g.setIndex([...new Set(indices.subarray(start, start + count))])
  const material = new THREE.ShaderMaterial({
    uniforms: {
      bindMatrix: {value: mesh.bindMatrix}, bindMatrixInverse: {value: mesh.bindMatrixInverse},
      boneTexture: {value: skeleton.boneTexture}, diameter,
    },
    vertexShader: `
      #define USE_SKINNING
      attribute vec4 skinIndex;
      attribute vec4 skinWeight;
      uniform float diameter;
      #include <skinning_pars_vertex>
      void main() {
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        gl_Position.z -= 0.00025 * gl_Position.w;
        gl_PointSize = diameter;
      }
    `,
    fragmentShader: `
      void main() {
        if (distance(gl_PointCoord,vec2(.5))>.5) discard;
        gl_FragColor=vec4(.012,.097,.128,1.);
      }
    `,
  })
  const points = new THREE.Points(g,material)
  points.frustumCulled = false
  points.renderOrder = 2
  mesh.add(points)
  return () => {
    points.removeFromParent()
    g.dispose()
    material.dispose()
  }
}

// Reversible overrides are scoped to one outfit. No debug material is
// retained by the actor or exported into the game.
export function inspect(scene: THREE.Scene, root: THREE.Group, mode: string, diameter: THREE.IUniform<number>) {
  if (mode === 'studio') return () => {}
  const restore: (() => void)[] = []
  const original = (root.getObjectByName('Head_surface') as THREE.SkinnedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material
  const material = (() => {
    switch (mode) {
      case 'vertices': return new THREE.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1})
      case 'wire': return new THREE.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:3})
      case 'color': return new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.83})
      case 'unlit': return new THREE.MeshBasicMaterial({vertexColors:true,map:original.map})
      case 'normal': return new THREE.MeshNormalMaterial()
      case 'bones': return new THREE.MeshBasicMaterial({color:0x395f69,transparent:true,opacity:0.11,depthWrite:false})
      default: return new THREE.MeshStandardMaterial({color:0xc3bbae,roughness:0.9})
    }
  })()
  if (mode === 'color' || mode === 'unlit' || mode === 'clay' || mode === 'normal') {
    // The mouth uses a cutout within a deforming patch. Reuse that cutout
    // in the flat passes, even when the normal atlas is disconnected.
    material.onBeforeCompile = shader => {
      shader.vertexShader = 'attribute float surface; varying vec3 maskUV;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nmaskUV=vec3(uv,surface);'
      )
      shader.fragmentShader = 'varying vec3 maskUV;\n'+lipCoverage+shader.fragmentShader.replace(
        'void main() {',`void main() {
          if(abs(maskUV.z-8.)<.25 && lipCoverage(maskUV.xy)<.5) discard;
        `
      ).replace('#include <opaque_fragment>',`
        if(abs(maskUV.z-8.)<.25) outgoingLight=vec3(.18,.052,.041);
        #include <opaque_fragment>
      `)
    }
  }
  const wire = mode === 'wire' ? new THREE.MeshBasicMaterial({color:0x214455,wireframe:true}) : null
  if(wire) restore.push(()=>wire.dispose())
  const parts: THREE.SkinnedMesh[] = []
  root.traverse(o => { if (o instanceof THREE.SkinnedMesh) parts.push(o) })
  for (const mesh of parts) {
    const previous = mesh.material, shown = mesh.visible
    if (mesh.name === 'Cornea') mesh.visible = false
    else {
      mesh.material = material
      if (mode === 'vertices') restore.push(vertexCloud(mesh,diameter))
      if (wire) {
        const lines = new THREE.SkinnedMesh(mesh.geometry,wire)
        lines.bind(mesh.skeleton,mesh.bindMatrix)
        lines.frustumCulled=false
        lines.renderOrder=2
        mesh.add(lines)
        restore.push(()=>{lines.removeFromParent()})
      }
    }
    restore.push(() => { mesh.material = previous; mesh.visible = shown })
  }
  if (mode === 'bones') {
    const helper = new THREE.SkeletonHelper(root)
    helper.renderOrder = 4
    helper.setColors(new THREE.Color(0x0d2d3e),new THREE.Color(0x0a877e))
    scene.add(helper)
    restore.push(() => { helper.removeFromParent(); helper.dispose() })
  }
  return () => {
    for (const undo of restore) undo()
    material.dispose()
  }
}
