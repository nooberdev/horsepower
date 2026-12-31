import { MathUtils, Mesh, PerspectiveCamera, Vector2, Vector3, type Material, type Object3D } from 'three'
import { z } from 'zod'

export const cameraSchema = z.strictObject({
  distance: z.number().min(7).max(24),
  elevation: z.number().min(34).max(73),
  yaw: z.number().min(-Math.PI).max(Math.PI),
})
export type CameraSettings = z.infer<typeof cameraSchema>
export type CameraMode = 'ON_FOOT' | 'AIMING' | 'VEHICLE'

const defaults = { distance: 15, elevation: 50, yaw: 0 }
const radians = MathUtils.degToRad
const clamp = MathUtils.clamp

export class DynamicTopDownCamera {
  readonly camera = new PerspectiveCamera(33, 1, 0.2, 135)
  readonly focus = new Vector3()
  readonly pointer = new Vector2()
  private settings = { ...defaults }
  private readonly goal = new Vector3()
  private readonly offset = new Vector3()
  private length = defaults.distance
  private pitch = defaults.elevation
  private rotation = 0
  private snap = true
  private readonly occluders=new WeakSet<Material>()
  private readonly feet=new Vector3()
  private readonly head=new Vector3()
  mode: CameraMode = 'ON_FOOT'
  private trauma = 0
  private shakeTime = 0
  private readonly kickOffset = new Vector3()

  // Trauma adds up and decays linearly. The offset follows its square.
  shake(power: number) { this.trauma = Math.min(1, this.trauma + power) }
  kick(direction: Vector3, metres: number) { this.kickOffset.addScaledVector(direction, metres) }

  get distance() { return this.length }
  get elevation() { return this.pitch }
  get yaw() { return this.rotation }
  get preferences(): CameraSettings { return { ...this.settings } }

  resize(width: number, height: number) {
    this.camera.aspect = Math.max(1, width) / Math.max(1, height)
    this.camera.updateProjectionMatrix()
  }

  zoom(delta: number) {
    this.settings.distance = clamp(this.settings.distance * Math.exp(delta * 0.0012), 7, 24)
  }

  orbit(dx: number, dy: number) {
    const yaw = this.settings.yaw - dx * 0.006
    this.settings.yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw))
    this.settings.elevation = clamp(this.settings.elevation + dy * 0.22, 34, 73)
  }

  center() {
    this.settings = { ...defaults }
  }

  restore(settings: CameraSettings) {
    this.settings = cameraSchema.parse(settings)
    this.snap = true
  }

  // Convert screen movement (right, down) to horizontal world axes.
  horizontal(right: number, down: number, out: Vector3) {
    const c = Math.cos(this.rotation), s = Math.sin(this.rotation)
    return out.set(right * c + down * s, 0, down * c - right * s)
  }

  update(subject: Vector3, speed: number, dt: number) {
    const aiming = this.mode === 'AIMING', driving = this.mode === 'VEHICLE'
    const fast = driving ? clamp(speed / 8, 0, 1) : 0
    const smooth = this.snap ? 1 : 1 - Math.exp(-7 * dt)
    const follow = this.snap ? 1 : 1 - Math.exp(-12 * dt)
    this.snap = false
    const zoom = driving ? 1.33 + fast * 0.48 : aiming ? 0.91 : 1
    this.length = MathUtils.lerp(this.length, this.settings.distance * zoom, smooth)
    this.pitch = MathUtils.lerp(this.pitch, Math.max(29, this.settings.elevation - (aiming ? 12 : 0)), smooth)
    const delta = this.settings.yaw - this.rotation
    this.rotation += Math.atan2(Math.sin(delta), Math.cos(delta)) * follow
    const fov = driving ? 34 + fast : aiming ? 30 : 33
    this.camera.fov = MathUtils.lerp(this.camera.fov, fov, smooth)
    this.camera.updateProjectionMatrix()
    const angle = radians(this.pitch)
    this.goal.copy(subject)
    if (aiming) {
      const half = this.length * Math.tan(radians(this.camera.fov * 0.5))
      this.horizontal(clamp(this.pointer.x, -1, 1) * Math.min(2, this.camera.aspect),
        -clamp(this.pointer.y, -1, 1) / Math.sin(angle), this.offset)
      this.goal.addScaledVector(this.offset, 0.45 * half)
    }
    const height=this.focus.y
    this.focus.lerp(this.goal, follow)
    this.focus.y=MathUtils.lerp(height,this.goal.y,follow===1?1:1-Math.exp(-8*dt))
    this.offset.setFromSphericalCoords(this.length, Math.PI / 2 - angle, this.rotation)
    this.camera.position.copy(this.focus).add(this.offset)
    this.camera.lookAt(this.focus)
    if (this.trauma > 0 || this.kickOffset.lengthSq() > 1e-7) {
      this.trauma = Math.max(0, this.trauma - dt * 1.9)
      this.kickOffset.multiplyScalar(Math.exp(-13 * dt))
      this.shakeTime += dt
      const t = this.shakeTime * 34, power = this.trauma ** 2 * this.length * 0.021
      this.camera.position.add(this.kickOffset)
      this.camera.translateX(power * (Math.sin(t) + 0.5 * Math.sin(t * 2.3 + 1)))
      this.camera.translateY(power * (Math.cos(t * 1.13) + 0.5 * Math.sin(t * 1.9)))
      this.camera.rotateZ(this.trauma ** 2 * 0.012 * Math.sin(t * 0.9))
    }
    this.camera.updateMatrixWorld()
    for(const point of [this.feet,this.head]){
      point.copy(subject)
      point.y+=point===this.head ? .76 : -.69
      point.applyMatrix4(this.camera.matrixWorldInverse)
      point.z*=-1
    }
  }

  // Cut a soft window around the projected body. Other instances in the
  // same draw, reflections and the shadow pass retain their silhouettes.
  dissolveObstacles(root:Object3D){
    root.traverse(node=>{
      if(!(node instanceof Mesh))return
      for(const material of (Array.isArray(node.material)?node.material:[node.material]) as Material[]){
        if(this.occluders.has(material))continue
        this.occluders.add(material)
        const before=material.onBeforeCompile,key=material.customProgramCacheKey()
        material.customProgramCacheKey=()=>key+':camera-window'
        material.onBeforeCompile=(shader,renderer)=>{
          before.call(material,shader,renderer)
          shader.uniforms.hpEye={value:this.camera.position}
          shader.uniforms.hpFeet={value:this.feet}
          shader.uniforms.hpHead={value:this.head}
          shader.vertexShader='varying vec3 hpView;\n'+shader.vertexShader.replace(
            '#include <project_vertex>','#include <project_vertex>\n hpView=vec3(mvPosition.xy,-mvPosition.z);')
          shader.fragmentShader='varying vec3 hpView; uniform vec3 hpEye, hpFeet, hpHead;\n'+shader.fragmentShader.replace(
            '#include <clipping_planes_fragment>',`
              #include <clipping_planes_fragment>
              if(distance(cameraPosition,hpEye)<.001 && hpView.z<hpFeet.z){
                vec2 rayXY=hpView.xy/max(.001,hpView.z);
                vec2 a=hpFeet.xy-rayXY*hpFeet.z;
                vec2 b=hpHead.xy-rayXY*hpHead.z;
                vec2 delta=b-a;
                float t=clamp(-dot(a,delta)/max(.00001,dot(delta,delta)),0.,1.);
                float bodyDepth=mix(hpFeet.z,hpHead.z,t);
                float gap=bodyDepth-hpView.z;
                // A canopy close to the lens can fill the whole screen. Open
                // the view of the route as well as the character in that case.
                float nearLens=smoothstep(.18,.71,gap/max(.01,bodyDepth));
                float radius=.78+nearLens*bodyDepth*.27;
                float fade=(1.-smoothstep(radius,radius+.43,length(a+t*delta)))*smoothstep(.02,.24,gap);
                fade=max(fade,smoothstep(.67,.74,gap/bodyDepth));
                float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
                if(threshold<fade)discard;
              }
            `)
        }
        material.needsUpdate=true
      }
    })
  }

  // Intersect the actual cursor ray with the horizontal plane through the actor.
  aimDirection(subject: Vector3, out: Vector3) {
    out.set(this.pointer.x, this.pointer.y, 0.5).unproject(this.camera).sub(this.camera.position)
    out.multiplyScalar((subject.y - this.camera.position.y) / out.y).add(this.camera.position).sub(subject)
    out.y = 0
    return out.normalize()
  }
}
