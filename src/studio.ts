import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { characters } from './entities/models/CharacterRegistry'
import { CHARACTER_STEP, CharacterClock } from './core/CharacterClock'
import { slots, slotLabels, outfitLabels, loadout, type EelceOutfitId } from './entities/models/EelceVariants'
import { inspect } from './inspection'
import type { Pose, Expression } from './entities/models/CharacterCore'

const canvas = document.querySelector('canvas')!
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias:true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene()
// A linear radiance field for the studio. Metal and lenses sample it through
// Three's BRDF in addition to the individually shadowed direct lights.
const room = new RoomEnvironment()
const pmrem = new THREE.PMREMGenerator(renderer)
const studioEnvironment = pmrem.fromScene(room)
scene.environment = studioEnvironment.texture
room.dispose()
pmrem.dispose()
const character = document.querySelector<HTMLSelectElement>('#character')!
const outfit = document.querySelector<HTMLSelectElement>('#outfit')!
const gear = document.querySelector<HTMLButtonElement>('#gear')!
const pieces = document.querySelector<HTMLDivElement>('#pieces')!
function showGear(open:boolean){
  pieces.hidden=!open
  gear.setAttribute('aria-expanded',String(open))
}
function refreshPieces(){
  const current=model.getEquipment?.()
  pieces.replaceChildren()
  if(!current)return
  for(const slot of slots){
    const label=document.createElement('label'),select=document.createElement('select')
    label.textContent=slotLabels[slot]
    select.add(new Option('Sin equipar',''))
    for(const id of Object.keys(outfitLabels) as EelceOutfitId[]){
      if(loadout(id)[slot])select.add(new Option(outfitLabels[id],id))
    }
    select.value=current[slot]??''
    select.onchange=()=>{
      restore()
      restore=()=>{}
      model.equipPiece?.(slot,select.value as EelceOutfitId || null)
      visualize()
    }
    label.append(select)
    pieces.append(label)
  }
  const reset=document.createElement('button')
  reset.textContent='Restaurar conjunto'
  reset.onclick=()=>outfit.dispatchEvent(new Event('change'))
  pieces.append(reset)
}
gear.onclick=()=>{refreshPieces();showGear(!!pieces.hidden)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')showGear(false)})
canvas.addEventListener('pointerdown',()=>showGear(false))
const catalog = document.querySelector<HTMLDetailsElement>('#catalog')!
const visor = document.querySelector<HTMLInputElement>('#visor')!
const roster = document.querySelector<HTMLElement>('#roster')!
const seed = document.createElement('input')
seed.type = 'number'
seed.value = '1340'
let customSeed = false
seed.setAttribute('aria-label', 'Semilla')
const narrow = matchMedia('(max-width:1100px),(max-height:620px)')
catalog.open = !narrow.matches
const entries: HTMLButtonElement[] = []
for (const category of new Set(characters.map(item=>item.category))) {
  const heading = document.createElement('h2')
  heading.textContent = category
  roster.append(heading)
  if(category==='Aldeanos [Seed]'){
    const tools = document.createElement('div'), next = document.createElement('button')
    next.textContent = '↻'
    next.title = 'Nueva semilla'
    next.onclick = () => { seed.value = String(Math.floor(Math.random()*1000000)); seed.dispatchEvent(new Event('change')) }
    tools.append(seed,next)
    roster.append(tools)
  }
  const group = document.createElement('optgroup')
  group.label = category
  character.append(group)
  characters.forEach((item,i)=>{
    if(item.category!==category) return
    group.append(new Option(item.label,String(i)))
    const button = document.createElement('button')
    button.textContent=item.label
    button.onclick=()=>{
      character.value=String(i)
      character.dispatchEvent(new Event('change'))
      if(narrow.matches) catalog.open=false
    }
    entries[i]=button
    roster.append(button)
  })
}
const initial = characters.findIndex(c=>c.label === decodeURI(location.hash.slice(1)))
character.value = String(Math.max(0,initial))
function loadCharacter(variant?:string) {
  const entry = characters[character.selectedIndex]
  if(!customSeed && entry.category==='Aldeanos [Seed]') seed.value=String(entry.defaultSeed)
  entries.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===character.selectedIndex)))
  outfit.replaceChildren(...entry.options.map(({ id, label }) => new Option(label, id)))
  if(variant) outfit.value=variant
  outfit.disabled = entry.options.length === 1
  document.title = entry.label + ' · Estudio 3D'
  canvas.setAttribute('aria-label', 'Modelo tridimensional de ' + entry.label + '. Arrastra para rotar y usa la rueda para acercar.')
  const actor = entry.spawn(seed.valueAsNumber,variant)
  gear.hidden=!actor.equipPiece
  showGear(false)
  document.getElementById('visorTools')!.hidden = !actor.setVisor
  actor.setVisor?.(visor.valueAsNumber/100)
  scene.add(actor.root)
  return actor
}
let model = loadCharacter()
let eyes = model.eyes
scene.add(new THREE.HemisphereLight(0xfffaff, 0xe9dbd7, 1.43))
function softbox(color: number, intensity: number, x: number, y: number, z: number) {
  const light = new THREE.DirectionalLight(color, intensity)
  light.position.set(x, y, z)
  scene.add(light)
  return light
}
const key = softbox(0xfff1db, 2.28, -3, 4, 4)
key.target.position.y = 0.87
scene.add(key.target)
key.castShadow = true
key.shadow.mapSize.set(2048, 2048)
Object.assign(key.shadow.camera, { left: -1.12, right: 1.12, top: 1.12, bottom: -1.12, near: 4, far: 9 })
key.shadow.camera.updateProjectionMatrix()
key.shadow.normalBias = 0.0018
key.shadow.bias = -0.00018
key.shadow.intensity = 0.58
key.shadow.radius = 2
key.shadow.autoUpdate = false
key.shadow.needsUpdate = true
softbox(0xd4ecff, 1.15, 4, 1, 2)
softbox(0xe0efff, 2.35, 2, 2, -4)

// A transparent receiver lets the key cast a real silhouette over the studio background.
const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.17, depthWrite: false })
const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), groundMaterial)
ground.rotation.x = -Math.PI / 2
ground.position.y = -0.001
ground.receiveShadow = true
scene.add(ground)

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 12)
const controls = new OrbitControls(camera, canvas)
controls.screenSpacePanning = true
controls.minZoom = 0.55
controls.maxZoom = 10
controls.autoRotateSpeed = 2
controls.rotateSpeed = 0.76
const spin = document.querySelector<HTMLButtonElement>('#spin')!
const display = document.querySelector<HTMLSelectElement>('#display')!
const diameter = { value: 2.5 }
let restore = () => {}
function visualize() {
  restore()
  restore = inspect(scene, model.root, display.value, diameter)
  ground.visible = display.value === 'studio'
  renderer.shadowMap.enabled = ['studio','clay','color'].includes(display.value)
  dirty = key.shadow.needsUpdate = true
}
display.onchange = visualize
const views = document.querySelectorAll<HTMLButtonElement>('[data-view]')
let dirty = true,
  active = 'front'
const lightButton = document.querySelector<HTMLButtonElement>('#light')!
const panel = document.querySelector<HTMLFormElement>('#lighting')!
lightButton.onclick = () => {
  panel.hidden = !panel.hidden
  lightButton.setAttribute('aria-expanded', String(!panel.hidden))
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !panel.hidden) {
    lightButton.click()
    lightButton.focus()
  }
})
function relight() {
  const read = (id: string, unit: string) => {
    const value = panel.querySelector<HTMLInputElement>('#' + id)!.valueAsNumber
    panel.querySelector<HTMLOutputElement>('output[for="' + id + '"]')!.value = value + unit
    return value
  }
  const az = THREE.MathUtils.degToRad(read('azimuth', '°'))
  const el = THREE.MathUtils.degToRad(read('elevation', '°'))
  key.position.setFromSphericalCoords(6.4, Math.PI / 2 - el, az).add(key.target.position)
  key.color.set(panel.querySelector<HTMLInputElement>('#lightTint')!.value)
  key.intensity = (2.28 * read('intensity', '%')) / 100
  scene.environmentIntensity = (0.16 * read('environment', '%')) / 100
  eyes.ambientLight = 0.35 + (0.65 * key.intensity) / 2.28
  key.shadow.needsUpdate = true
  groundMaterial.opacity = 0.19 * THREE.MathUtils.smoothstep(el, 0, 0.55) * Math.min(1, key.intensity / 2.28)
  dirty = true
}
panel.addEventListener('input', relight)
panel.addEventListener('reset', () => requestAnimationFrame(relight))
relight()
function resize() {
  const width = canvas.clientWidth,
    height = canvas.clientHeight,
    aspect = width / height
  const wide = model.root.name==='Guiverno de escoria'
  const horizontal = wide ? 2.52 : model.root.name==='Limo estático'?1.29:model.root.name==='Gólem de anomalía'?1.35:
    document.querySelector('[data-pose="T"][aria-pressed="true"]') ? 1.15 : 0.93
  const panels = catalog.open || document.querySelector('#performance[open]')
  const available = !narrow.matches && panels ? width - 2*(width*0.03+222) : width
  const span = Math.max(
    model.height * horizontal * height / available,
    model.height * (wide?1.15:1) / Math.max(0.6, 1 - 202 / height),
  )
  camera.top = span / 2
  camera.bottom = -span / 2
  camera.right = (span * aspect) / 2
  camera.left = -camera.right
  camera.updateProjectionMatrix()
  const factor = window.devicePixelRatio
  diameter.value=Math.max(1,1.75*factor)
  renderer.setSize(Math.max(1, Math.round(width * factor)),Math.max(1, Math.round(height * factor)),false)
  dirty = true
}
function select(view: string) {
  active = view
  for (const button of views) button.setAttribute('aria-pressed', String(button.dataset.view === view))
}
function rotate(enabled: boolean) {
  spin.setAttribute('aria-pressed', String(enabled))
  controls.autoRotate = enabled
  if (enabled) select('')
}
function pose(view: string) {
  rotate(false)
  select(view)
  const close = view === 'face' || view === 'profile'
  const eyeHeight = model.joints.head.getWorldPosition(new THREE.Vector3()).y + model.scale * 32
  const y = close ? eyeHeight - 0.018 : model.height * 0.49
  controls.target.set(0, y, 0)
  camera.position.set(0, y + 0.15, 4)
  if (view === 'side') camera.position.set(4, y, 0)
  if (view === 'profile') camera.position.set(-4, y, 0)
  if(close){
    const z=model.joints.head.getWorldPosition(new THREE.Vector3()).z + (model.root.name==='Guiverno de escoria'?0.16:0)
    controls.target.z=z
    camera.position.z+=z
  }
  if (view === 'back') camera.position.set(0, y, -4)
  if (view === 'top') camera.position.set(0, y + 4, 0.001)
  const crown = model.height - y
  camera.zoom = close ? Math.min(3.85, camera.right / (crown * 1.1), model.height * 0.46 / crown) : 1
  if(close && model.root.name==='Guiverno de escoria') camera.zoom=2.2
  if (view === 'hand') {
    const wrist = model.joints.hand_L
    const normal = new THREE.Vector3(0.2, 0.05, 1).transformDirection(wrist.matrixWorld)
    const finger = model.skeleton.getBoneByName('middle_L_3')!
    const length = wrist.getWorldPosition(new THREE.Vector3()).distanceTo(finger.getWorldPosition(new THREE.Vector3()))
    controls.target.copy(wrist.localToWorld(new THREE.Vector3(0,-0.41*length,0)))
    camera.position.copy(controls.target).addScaledVector(normal,4)
    camera.zoom = Math.min(9, camera.right / (1.18*length), model.height / (2.27*length))
  }
  camera.updateProjectionMatrix()
  controls.update()
  dirty = true
}
for (const button of views) button.onclick = () => pose(button.dataset.view!)
spin.onclick = () => rotate(!controls.autoRotate)
controls.addEventListener('start', () => {
  rotate(false)
  if (active) select('')
})
controls.addEventListener('change', () => {
  dirty = true
})
window.addEventListener('resize', resize)
catalog.addEventListener('toggle',resize)
document.getElementById('performance')!.addEventListener('toggle',resize)
resize()
pose('front')
const animation = document.querySelector<HTMLDetailsElement>('#performance')!
if (matchMedia('(max-width:1100px),(max-height:620px)').matches) animation.open = false
const poses = document.querySelectorAll<HTMLButtonElement>('[data-pose]')
let idle = false
let activeFor = 1
visor.oninput = () => {
  model.setVisor?.(visor.valueAsNumber/100)
  activeFor = 0.5
}
for (const b of poses)
  b.onclick = () => {
    model.setPose(b.dataset.pose as Pose)
    idle = b.dataset.pose === 'IDLE'
    for (const other of poses) other.setAttribute('aria-pressed', String(other === b))
    resize()
    if (active === 'hand') pose(active)
    activeFor = 1
  }
const expression = document.querySelector<HTMLSelectElement>('#expression')!
expression.onchange = () => {
  model.setExpression(expression.value as Expression)
  activeFor = 1
}
document.querySelector<HTMLButtonElement>('#blink')!.onclick = () => {
  eyes.blink()
  activeFor = 0.5
}
const auto = document.querySelector<HTMLInputElement>('#auto')!
auto.onchange = () => {
  eyes.autoBlink = auto.checked
}
const wind = document.querySelector<HTMLInputElement>('#wind')!
function changeWind() {
  model.wind.set(wind.valueAsNumber / 100, 0, -wind.valueAsNumber / 350)
  document.querySelector<HTMLOutputElement>('output[for=wind]')!.value = wind.value + '%'
  activeFor = 1
}
wind.oninput = changeWind
changeWind()
const follow = document.querySelector<HTMLButtonElement>('#follow')!
outfit.onchange = () => {
  if(!model.setOutfit) { switchCharacter(outfit.value); return }
  restore()
  restore = () => {}
  model.select(outfit.value)
  refreshPieces()
  visualize()
  activeFor = 1
  dirty = key.shadow.needsUpdate = true
}
character.onchange = () => switchCharacter()
seed.onchange = () => {
  customSeed = true
  if(!Number.isSafeInteger(seed.valueAsNumber)) seed.value='1340'
  if(characters[character.selectedIndex].category!=='Aldeanos [Seed]') character.selectedIndex=characters.findIndex(c=>c.category==='Aldeanos [Seed]')
  switchCharacter()
}
function switchCharacter(variant?:string) {
  restore()
  restore = () => {}
  scene.remove(model.root)
  model.dispose()
  model = loadCharacter(variant)
  eyes = model.eyes
  eyes.autoBlink = auto.checked
  eyes.lookAt(tracking ? targetPoint : null)
  model.setPose(document.querySelector<HTMLElement>('[data-pose][aria-pressed=true]')!.dataset.pose as Pose)
  model.setExpression(expression.value as Expression)
  resize()
  pose(active || 'front')
  const extent=Math.max(1.12,model.height*(model.root.name==='Guiverno de escoria'?1.25:0.67))
  key.target.position.y=model.height/2
  Object.assign(key.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:2,far:11})
  key.shadow.camera.updateProjectionMatrix()
  visualize()
  changeWind()
  relight()
}
let tracking = false
const pointer = new THREE.Vector2(),
  targetPoint = new THREE.Vector3()
follow.onclick = () => {
  tracking = !tracking
  follow.setAttribute('aria-pressed', String(tracking))
  eyes.lookAt(tracking ? targetPoint : null)
  activeFor = 1
}
canvas.addEventListener('pointermove', (event) => {
  if (event.buttons) return
  const rect = canvas.getBoundingClientRect()
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2)
})
animation.addEventListener('toggle', () => {
  if (animation.open && innerWidth <= 740 && !panel.hidden) lightButton.click()
})
lightButton.addEventListener('click', () => {
  if (!panel.hidden && innerWidth <= 740) animation.open = false
})
const eyeCenter = new THREE.Vector3(),
  aim = new THREE.Vector3(),
  offset = new THREE.Vector3()
let previous = 0
const poseClock = new CharacterClock()
renderer.setAnimationLoop((time) => {
  const dt = previous ? Math.min(0.2, (time - previous) / 1000) : 0
  previous = time
  if (controls.autoRotate) controls.update(dt)
  if (tracking) {
    model.joints.head.getWorldPosition(eyeCenter)
    targetPoint.set(pointer.x, pointer.y, 0).unproject(camera)
    aim.set(0, 0, 1).applyQuaternion(camera.quaternion)
    targetPoint.addScaledVector(aim, offset.copy(eyeCenter).sub(targetPoint).dot(aim) + 0.62)
  }
  activeFor -= dt
  const previousBlink = eyes.blinkAmount
  const steps = poseClock.advance(dt)
  for (let i=0;i<steps;i++) model.update(CHARACTER_STEP)
  if (steps && ('animated' in model || idle || tracking || activeFor > 0 || model.wind.lengthSq() > 0 || eyes.blinkAmount !== previousBlink)) {
    dirty = true
    key.shadow.needsUpdate = true
  }
  if (!dirty) return
  dirty = false
  renderer.render(scene, camera)
})
