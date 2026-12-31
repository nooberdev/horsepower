import assert from 'node:assert/strict'
import { test } from 'bun:test'
import { Box3, Vector3 } from 'three'
import { createEelceModel, createEelceSecondaryMotion } from '../src/entities/models/EelceModel.ts'
import { outfitLabels } from '../src/entities/models/EelceVariants.ts'
import { characters } from '../src/entities/models/CharacterRegistry.ts'
import { ualNames } from '../src/entities/models/UALRetarget.ts'

const { root, joints, skeleton } = createEelceModel()
const mainNames = [
  'Hips',
  'Spine',
  'Chest',
  'Neck',
  'Head',
  ...['Left', 'Right'].flatMap((side) =>
    ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot'].map((limb) => side + limb),
  ),
]
const world = (joint) => joint.getWorldPosition(new Vector3())
const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-7, `${value} ≠ ${expected}`)

test('19 pivotes anatómicos, ejes y jerarquía en pose A', () => {
  assert.equal(Object.keys(joints).length, 19)
  function chain(parent, ...names) {
    for (const name of names) {
      const child = joints[name]
      assert.ok(child.isBone && child.parent === parent && skeleton.getBoneByName(child.name) === child)
      assert.deepEqual(child.scale.toArray(), [1, 1, 1])
      parent = child
    }
  }
  assert.deepEqual(
    Object.values(joints).map((b) => b.name),
    mainNames,
  )
  chain(root, 'hips', 'spine', 'chest', 'neck', 'head')
  for (const s of ['L', 'R']) {
    chain(joints.chest, ...['shoulder', 'upperArm', 'forearm', 'hand'].map((n) => n + '_' + s))
    chain(joints.hips, ...['thigh', 'shin', 'foot'].map((n) => n + '_' + s))
    const hand = world(joints['hand_' + s])
    assert.ok(hand.y < world(joints['forearm_' + s]).y)
    assert.ok(hand.x * (s === 'L' ? 1 : -1) > 0.4)
  }
})

test('1,75 m de alto y ambas suelas apoyadas en el plano XZ, punteras hacia +Z', () => {
  const box = new Box3().setFromObject(root, true)
  near(box.min.y, 0)
  near(box.max.y - box.min.y, 1.75)
  for (const foot of [joints.foot_L, joints.foot_R]) {
    const bounds = new Box3().setFromObject(foot, true)
    near(bounds.min.y, 0)
    assert.ok(bounds.max.z - world(foot).z > world(foot).z - bounds.min.z)
  }
})

test('la flexión del codo arrastra la muñeca y conserva el pivote y el lado opuesto', () => {
  const { joints: j } = createEelceModel()
  const elbow = world(j.forearm_L),
    left = world(j.hand_L),
    right = world(j.hand_R)
  j.forearm_L.rotateX(-1)
  near(world(j.forearm_L).distanceTo(elbow), 0)
  near(world(j.hand_R).distanceTo(right), 0)
  near(world(j.hand_L).distanceTo(elbow), left.distanceTo(elbow))
  assert.ok(world(j.hand_L).distanceTo(left) > 0.15)
  near(world(joints.hand_L).distanceTo(left), 0)
})

test('mallas indexadas con un esqueleto común y pase corneal independiente', () => {
  const materials = new Set()
  let draws = 0,
    triangles = 0
  root.traverse((mesh) => {
    if (!mesh.isMesh) return
    assert.ok(mesh.isSkinnedMesh && mesh.skeleton === skeleton)
    const g = mesh.geometry
    materials.add(mesh.material)
    draws++
    triangles += g.index.count / 3
    for (const attr of ['position', 'normal', 'uv', 'color']) {
      const a = g.getAttribute(attr)
      assert.equal(a.count, g.attributes.position.count)
      assert.ok(a.array.every(Number.isFinite))
    }
    assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
    const normal = new Vector3()
    for (let i = 0; i < g.attributes.normal.count; i++) {
      near(normal.fromBufferAttribute(g.attributes.normal, i).length(), 1)
    }
  })
  assert.equal(materials.size, 2)
  assert.equal(draws, 18)
  assert.ok(root.getObjectByName('Cornea').material.transparent)
  console.log(`${draws} mallas · ${triangles} triángulos`)
})

test('mapas lineales y pesos de deformación normalizados', () => {
  const material = root.getObjectByName('Head_surface').material
  assert.ok(material.isMeshStandardMaterial)
  for (const map of [
    material.map,
    material.normalMap,
    material.roughnessMap,
    material.metalnessMap,
    material.bumpMap,
  ]) {
    assert.equal(map.image.width, 1024)
    assert.equal(map.image.height, 1024)
    assert.ok(map.image.data.some((v) => v !== map.image.data[0]))
  }
  root.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return
    const { skinWeight: w, skinIndex: i } = mesh.geometry.attributes
    for (let k = 0; k < w.count; k++) {
      near(w.getX(k) + w.getY(k), 1)
      assert.ok(i.getX(k) < mesh.skeleton.bones.length && i.getY(k) < mesh.skeleton.bones.length)
    }
  })
})

test('las dos muñecas están alineadas y las 30 falanges deforman sus vértices', () => {
  for (const s of ['L', 'R']) {
    const hand = joints['hand_' + s]
    near(hand.quaternion.w, 1)
    const mesh = hand.getObjectByName(hand.name + '_surface')
    const { skinWeight: w, skinIndex: i } = mesh.geometry.attributes
    for (const digit of ['thumb', 'index', 'middle', 'ring', 'little'])
      for (const segment of [1, 2, 3]) {
        const b = hand.getObjectByName(digit + '_' + s + '_' + segment)
        assert.ok(b.isBone)
        const id = mesh.skeleton.bones.indexOf(b)
        let moved = false
        for (let k = w.count - 1; k >= 0; k--) {
          if (i.getX(k) !== id || w.getX(k) < 0.75) continue
          const initial = mesh.getVertexPosition(k, new Vector3())
          b.rotation.x = 0.4
          b.updateMatrixWorld(true)
          moved = initial.distanceTo(mesh.getVertexPosition(k, new Vector3())) > 0.0005
          b.rotation.x = 0
          b.updateMatrixWorld(true)
          if (moved) break
        }
        assert.ok(moved, b.name)
      }
  }
})

test('las palmas descansan hacia dentro, con muñecas neutras y flexión progresiva', () => {
  const actor = createEelceModel()
  actor.setPose('IDLE')
  actor.update(1 / 60)
  for (const side of ['L','R']) {
    const hand = actor.joints['hand_'+side]
    near(hand.quaternion.w, 1)
    const palm = new Vector3(0, 0, -1).transformDirection(hand.matrixWorld)
    assert.ok(palm.x * (side === 'L' ? -1 : 1) > 0.87)
    const curl = digit => actor.skeleton.getBoneByName(digit+'_'+side+'_2').rotation.x
    assert.ok(curl('little') > curl('ring') && curl('ring') > curl('middle') && curl('middle') > curl('index'))
  }
  actor.setPose('T')
  near(actor.skeleton.getBoneByName('middle_L_2').rotation.x, 0)
  near(new Vector3(0,0,-1).transformDirection(actor.joints.hand_R.matrixWorld).y,-1)
  actor.dispose()
})

test('cejas independientes y retorno amortiguado del pelo después de girar la cabeza', () => {
  const brow = root.getObjectByName('brow_L')
  const opposite = root.getObjectByName('brow_R')
  const before = world(opposite)
  brow.position.y += 0.004
  near(world(opposite).distanceTo(before), 0)
  brow.position.y -= 0.004
  const step = createEelceSecondaryMotion(joints)
  const hair = root.getObjectByName('hair_back')
  joints.head.rotation.y = 0.48
  step(1 / 60)
  assert.ok(Math.abs(hair.rotation.y) > 0.015 && Math.abs(hair.rotation.y) <= 0.12)
  joints.head.rotation.y = 0
  for (let i = 0; i < 180; i++) step(1 / 60)
  near(hair.rotation.y, 0)
})

test('ejes ópticos de los mechones y los iris en el espacio local del rig', () => {
  const { fibre, surface } = root.getObjectByName('Head_surface').geometry.attributes
  let locks = 0,
    iris = 0
  const axis = new Vector3()
  assert.equal(fibre.count, surface.count)
  for (let i = 0; i < fibre.count; i++) {
    axis.fromBufferAttribute(fibre, i)
    if (axis.lengthSq() === 0) continue
    assert.ok(Math.abs(axis.length() - 1) < 0.00004)
    if (surface.getX(i) === 5) locks++
    if (surface.getX(i) === 9) {
      assert.ok(axis.z > 0)
      iris++
    }
  }
  assert.ok(locks > 1000 && iris > 1000)
})

test('pesos interpolados entre los dos lados de cintura, hombro, codo y rodilla', () => {
  const pairs = new Set()
  root.traverse((o) => {
    if (!o.isSkinnedMesh) return
    const { skinIndex: i, skinWeight: w } = o.geometry.attributes
    for (let k = 0; k < i.count; k++) {
      if (w.getX(k) < 0.1 || w.getX(k) > 0.9) continue
      pairs.add(
        [i.getX(k), i.getY(k)]
          .map((id) => skeleton.bones[id].name)
          .sort()
          .join('/'),
      )
    }
  })
  for (const pair of [
    'Spine/Hips',
    'Spine/Chest',
    ...['Left', 'Right'].flatMap((s) => [
      s + 'Shoulder/' + s + 'Arm',
      s + 'Arm/' + s + 'ForeArm',
      s + 'Leg/' + s + 'UpLeg',
    ]),
  ]) {
    assert.ok(pairs.has(pair.split('/').sort().join('/')), pair)
  }
})

test('apertura palpebral, seguimiento 3D, expresión y recuperación de la pose de referencia', () => {
  const m = createEelceModel(),
    { eyes, joints: j } = m
  const g = m.root.getObjectByName('Head_surface').geometry
  const rows = []
  for (let i = 0; i < g.attributes.surface.count; i++)
    if (g.attributes.surface.getX(i) === 10 && g.attributes.position.getX(i) > 0) rows.push(i)
  const aperture = () =>
    Math.max(...rows.map((i) => g.attributes.position.getY(i))) -
    Math.min(...rows.map((i) => g.attributes.position.getY(i)))
  const full = aperture()
  eyes.autoBlink = false
  eyes.blink()
  m.update(0.09)
  near(eyes.blinkAmount, 1)
  assert.ok(aperture() < full * 0.55)
  const step = (count) => {
    for (let i = 0; i < count; i++) m.update(1 / 60)
  }
  step(12)
  near(eyes.blinkAmount, 0)
  near(aperture(), full)
  eyes.lookAt(new Vector3(1, 2.1, 2))
  step(1)
  const partial = eyes.direction.x
  step(25)
  assert.ok(partial > 0 && eyes.direction.x > partial && eyes.direction.y > 0)
  eyes.lookAt(null)
  const brow = m.root.getObjectByName('brow_L')
  const rest = brow.position.y
  const poses = new Set()
  for (const state of ['SMUG', 'ANNOYED', 'NERVOUS', 'COMBAT', 'NEUTRAL_SERIOUS']) {
    m.setExpression(state)
    step(45)
    poses.add(brow.position.y.toFixed(4))
    if (state === 'NERVOUS') assert.ok(eyes.pupilScale < 0.85)
    assert.ok(g.attributes.position.array.every(Number.isFinite))
  }
  assert.equal(poses.size, 5)
  assert.ok(Math.abs(brow.position.y - rest) < 1e-5)
  m.setPose('T')
  near(world(j.hand_L).y, world(j.upperArm_L).y)
  m.setPose('IDLE')
  const h = world(j.chest).y
  m.wind.set(1, 0, 0.3)
  step(37)
  assert.ok(Math.abs(world(j.chest).y - h) > 0.0001)
  assert.ok(Math.abs(m.root.getObjectByName('hair_side_L').rotation.z) > 0.001)
  m.setPose('A')
  near(j.upperArm_L.rotation.z, 0.8)
  eyes.autoBlink = true
  let closed = false
  for (let i = 0; i < 430; i++) {
    m.update(1 / 60)
    if (eyes.blinkAmount > 0.99) {
      closed = true
      break
    }
  }
  assert.ok(closed)
})

test('el cambio de atuendo conserva el rig, la pose, la cara y los mapas', () => {
  const variants = Object.keys(outfitLabels)
  assert.deepEqual(variants, [
    'DEFAULT_SURVIVOR', 'DEFAULT_NOCLOTHES', 'ROYAL_ENGINEER', 'TACTICAL_SCAVENGER', 'CEREMONIAL_PROPHET', 'BODY_BASE',
    'FOREST_RANGER', 'CRIMSON_DUELIST', 'SKY_COURIER',
  ])
  assert.deepEqual(
    characters[0].options.map((o) => o.id),
    variants,
  )
  const actor = createEelceModel('DEFAULT_NOCLOTHES')
  const { root, skeleton, joints, eyes } = actor
  const head = root.getObjectByName('Head_surface')
  const rest = skeleton.bones.slice()
  const count = head.geometry.index.count
  const shapes = new Set()
  assert.equal(new Set(Object.values(ualNames)).size, 19)
  actor.setExpression('COMBAT')
  eyes.autoBlink = false
  for (const id of [...variants, variants[0]]) {
    actor.setPose('T')
    const before = world(joints.hand_L)
    actor.setOutfit(id)
    assert.equal(actor.outfit, id)
    assert.equal(eyes.expression, 'COMBAT')
    near(before.distanceTo(world(joints.hand_L)), 0)
    assert.equal(skeleton.bones.length, rest.length)
    assert.ok(rest.every((bone, i) => bone === skeleton.bones[i]))
    assert.equal(root.getObjectByName('Head_surface'), head)
    assert.equal(head.geometry.drawRange.count < count, id === 'TACTICAL_SCAVENGER')
    assert.equal(!!root.getObjectByName('Headwear'), ['ROYAL_ENGINEER', 'TACTICAL_SCAVENGER'].includes(id))
    actor.setPose('A')
    const box = new Box3().setFromObject(root, true)
    near(box.min.y, 0)
    near(box.max.y, 1.75)
    let vertices = 0
    root.traverse((o) => {
      if (!o.isSkinnedMesh) return
      assert.equal(o.skeleton, skeleton)
      assert.equal(o.material.map, head.material.map)
      const { position, skinIndex, skinWeight } = o.geometry.attributes
      vertices += position.count
      for (const a of Object.values(o.geometry.attributes)) assert.ok(a.array.every(Number.isFinite), o.name)
      assert.ok(skinIndex.array.every((i) => i < rest.length))
      for (let i = 0; i < position.count; i++) near(skinWeight.getX(i) + skinWeight.getY(i), 1)
    })
    shapes.add(vertices)
    actor.setPose('IDLE')
    eyes.blink()
    actor.update(0.09)
    near(eyes.blinkAmount, 1)
    for (let i = 0; i < 5; i++) actor.update(0.05)
    near(eyes.blinkAmount, 0)
  }
  assert.equal(shapes.size, variants.length)
  actor.dispose()
})
