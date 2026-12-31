import RAPIER from '@dimforge/rapier3d-compat'
import { STEP } from './Engine'

let ready: Promise<void> | undefined
// Attack sensors occupy their own membership bit. Solid scenery keeps the
// default groups, including while a roll ignores this bit.
export const attackGroups = 0x4000ffff

export class PhysicsWorld {
  private readonly world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })

  private constructor() {
    this.world.timestep = STEP
  }

  static async create(): Promise<PhysicsWorld> {
    await (ready ??= RAPIER.init())
    return new PhysicsWorld()
  }

  createBody(desc: RAPIER.RigidBodyDesc, ...shapes: RAPIER.ColliderDesc[]): RAPIER.RigidBody {
    const body = this.world.createRigidBody(desc)
    for (const shape of shapes) this.world.createCollider(shape, body)
    return body
  }

  box(x: number, y: number, z: number, width: number, height: number, depth: number, yaw = 0, surface={climbable:false}) {
    const desc = RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z).setUserData(surface)
    desc.setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) })
    return this.createBody(desc, RAPIER.ColliderDesc.cuboid(width / 2, height / 2, depth / 2))
  }

  // Cast just the rounded sole. A ray through the capsule centre loses
  // contact at ledges and reads the wrong distance on steep slopes.
  private readonly sole = new RAPIER.Ball(.29)

  touching(body:RAPIER.RigidBody){
    const p=body.translation()
    const hit=this.world.castShape({x:p.x,y:p.y-.565,z:p.z},{x:0,y:0,z:0,w:1},
      {x:0,y:-1,z:0},this.sole,0,.012,true,RAPIER.QueryFilterFlags.EXCLUDE_SENSORS,undefined,undefined,body)
    return !!hit && hit.normal1.y>=.71
  }

  support(body:RAPIER.RigidBody) {
    const p=body.translation()
    const hit=this.world.castShape({x:p.x,y:p.y-.49,z:p.z},{x:0,y:0,z:0,w:1},
      {x:0,y:-1,z:0},this.sole,0,.155,true,RAPIER.QueryFilterFlags.EXCLUDE_SENSORS,undefined,undefined,body)
    // A glancing contact with a vertical wall must not hide walkable ground.
    if(hit && hit.normal1.y<.71){
      const floor=this.floorAt(p.x,p.y-.48,p.z,.44)
      if(floor && floor.normal.y>=.71 && floor.height<=p.y-.77)return floor.normal
    }
    return hit?.normal1
  }

  probe(body:RAPIER.RigidBody,direction:RAPIER.Vector,offset:number,reach:number) {
    const p=body.translation()
    const ray=new RAPIER.Ray({x:p.x,y:p.y+offset,z:p.z},direction)
    return this.world.castRayAndGetNormal(ray,reach,true,
      RAPIER.QueryFilterFlags.ONLY_FIXED|RAPIER.QueryFilterFlags.EXCLUDE_SENSORS,undefined,undefined,body)
  }

  // First fixed surface along a horizontal ray. Hands and toes rest on it.
  wallAt(x:number,y:number,z:number,direction:RAPIER.Vector,reach:number){
    const hit=this.world.castRayAndGetNormal(new RAPIER.Ray({x,y,z},direction),reach,true,
      RAPIER.QueryFilterFlags.ONLY_FIXED|RAPIER.QueryFilterFlags.EXCLUDE_SENSORS)
    return hit && this.climbable(hit.collider)?hit.timeOfImpact:null
  }

  climbable(collider:RAPIER.Collider){
    const data=collider.parent()?.userData as {climbable?:boolean}|undefined
    return data?.climbable===true
  }

  floorAt(x:number,y:number,z:number,reach:number){
    const ray=new RAPIER.Ray({x,y,z},{x:0,y:-1,z:0})
    const hit=this.world.castRayAndGetNormal(ray,reach,true,
      RAPIER.QueryFilterFlags.ONLY_FIXED|RAPIER.QueryFilterFlags.EXCLUDE_SENSORS)
    return hit && {height:y-hit.timeOfImpact,normal:hit.normal,collider:hit.collider}
  }

  shortDrop(body:RAPIER.RigidBody,dir:RAPIER.Vector,speed:number,lift:number){
    const p=body.translation(),feet=p.y-.86
    const at=(d:number,side=0)=>this.floorAt(p.x+d*dir.x+side*dir.z,feet+.16,p.z+d*dir.z-side*dir.x,2.16)
    const lip=at(.36)
    if(lip && feet-lip.height<.28)return false
    const start=at(0)
    if(!start || start.normal.y<.84 || Math.abs(start.height-feet)>.09)return false
    // Predict touchdown on the actual lower floor. A continuous downhill
    // grade, a void or a tiny foothold must not trigger an automatic leap.
    let time=2*lift/9.81
    for(let i=0;i<3;i++){
      const floor=at(speed*time)
      if(!floor || floor.normal.y<.76)return false
      const drop=feet-floor.height
      if(drop<.24 || drop>1.65)return false
      time=(lift+Math.sqrt(lift*lift+19.62*drop))/9.81
    }
    const end=feet+lift*time-4.905*time*time
    for(const side of [-.18,0,.18]){
      const support=at(speed*time,side)
      if(!support || support.normal.y<.76 || Math.abs(support.height-end)>.12)return false
    }
    const shape=body.collider(0).shape
    for(let i=0;i<=10;i++){
      const t=time*i/10
      if(this.world.intersectionWithShape({
        x:p.x+dir.x*speed*t,y:p.y+.06+lift*t-4.905*t*t,z:p.z+dir.z*speed*t,
      },body.rotation(),shape,RAPIER.QueryFilterFlags.ONLY_FIXED|RAPIER.QueryFilterFlags.EXCLUDE_SENSORS))return false
    }
    return true
  }

  overlaps(a:RAPIER.Collider,b:RAPIER.Collider){
    return this.world.intersectionPair(a,b)
  }

  canMantle(body:RAPIER.RigidBody,into:RAPIER.Vector){
    const p=body.translation()
    const x=p.x+into.x*.58,z=p.z+into.z*.58
    // Losing the low grip probe puts the lip just below the capsule centre.
    // Require a walkable strip across the landing, not just an isolated point.
    for(const side of [0,-.13,.13]){
      const hit=this.floorAt(x+side*into.z,p.y+.1,z-side*into.x,.83)
      if(!hit || hit.normal.y<.74 || hit.height>p.y-.27 || !this.climbable(hit.collider))return false
    }
    const capsule=body.collider(0).shape
    for(const d of [0,.32,.66]){
      if(this.world.intersectionWithShape({x:p.x+into.x*d,y:p.y+.65,z:p.z+into.z*d},
        body.rotation(),capsule,RAPIER.QueryFilterFlags.ONLY_FIXED|RAPIER.QueryFilterFlags.EXCLUDE_SENSORS))return false
    }
    return true
  }

  remove(body: RAPIER.RigidBody): void {
    if (body.isValid()) this.world.removeRigidBody(body)
  }

  step(): void {
    this.world.step()
  }

  dispose(): void {
    this.world.free()
  }
}
