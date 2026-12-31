import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import type { PhysicsWorld } from '../core/PhysicsWorld'
import { plots } from './Biomes'

export const extent=160
const cells=320, stride=cells+1, step=extent/cells, half=extent/2
const {smoothstep,lerp,clamp}=T.MathUtils

// The same curves drive the dirt colour, the depression and the grass exclusion.
export const paths=plots.slice(1).map(({x,z})=>new T.CubicBezierCurve(
  new T.Vector2(),new T.Vector2(x*.18-z*.037,z*.16+x*.054),
  new T.Vector2(x*.7+z*.063,z*.68-x*.1),new T.Vector2(x,z)))

function pathDistances(){
  const distances=new Float32Array(stride*stride).fill(3)
  for(const path of paths){
    const points=path.getPoints(48)
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.y-a.y
      const left=Math.floor((Math.min(a.x,b.x)+half-3)/step)
      const top=Math.floor((Math.min(a.y,b.y)+half-3)/step)
      for(let col=left;col<=(Math.max(a.x,b.x)+half+3)/step;col++){
        for(let row=top;row<=(Math.max(a.y,b.y)+half+3)/step;row++){
          const x=col*step-half-a.x,z=row*step-half-a.y
          const t=clamp((x*dx+z*dz)/(dx*dx+dz*dz),0,1)
          const k=col*stride+row
          distances[k]=Math.min(distances[k],Math.hypot(x-t*dx,z-t*dz))
        }
      }
    }
  }
  return distances
}

export const pools=[
  [7.3,8.5,2.4,1.56],[0,51,12,6.4],[6,42.3,3.1,1.76],[-4,59.33,2.44,1.45],
] as const
export const streamStart=8.5,streamEnd=23
export function streamX(z:number){
  const t=z-streamStart
  return 7.3+.55*t+1.24*Math.sin(.53*t)
}

function waterDistance(x:number,z:number){
  const u=clamp(z,streamStart,streamEnd)
  let d=Math.hypot((x-streamX(u))*.78,z-u)/(1.32+.16*Math.cos(u*1.5))
  for(const [cx,cz,rx,rz] of pools){
    const a=Math.atan2((cz-z)/rz,(x-cx)/rx)
    d=Math.min(d,Math.hypot((x-cx)/rx,(z-cz)/rz)/(1+.07*Math.sin(5*a+cx)+.04*Math.cos(9*a-cz)))
  }
  return d
}

// Training scarp north-east of the crossing. West of x = 10 it is a sheer face
// covered by a climbable ruin. East of it, a 50 degree scree slope to slide on.
// The far side falls gently, so the top can also be reached on foot.
export const scarp={x:13.2,z:-30,top:6.4,wall:[5.7,9.7]} as const
function scarpHeight(x:number,z:number){
  const across=smoothstep(x,scarp.x-11.5,scarp.x-9.2)*(1-smoothstep(x,scarp.x+5,scarp.x+12))
  const scree=smoothstep(x,scarp.x-1.5,scarp.x+.8),face=lerp(.84,6.1,scree)
  // The west face rises inside the ruin walls (front z=-29.94, back z=-30.78)
  // so the plateau meets the wall top instead of leaving a crevice behind it.
  const foot=lerp(-.06,0,scree)
  return scarp.top*across*smoothstep(scarp.z-z-foot,0,face)*(1-smoothstep(scarp.z-z,9,25))
}

function elevation(x:number,z:number,path:number,water:number){
  const rise=(cx:number,cz:number,radius:number)=>Math.exp(-((x-cx)**2+(z-cz)**2)/(radius*radius))
  const ridge=.56*Math.sin(.15*x+.08*z)*Math.sin(.18*z-.05*x)+.26*Math.cos(.39*x+.19*z)
    +.13*Math.sin(.47*z-.25*x)+.48*Math.cos(.085*z-.16*x)
  let h=.57+ridge+2.35*rise(-11,-12,7)+1.86*rise(12,-8,6.5)+1.55*rise(-8,13,6)
    +3.8*rise(-11,-63,10)+4.8*rise(11,-61,9)+2.4*rise(54,-52,10)
  h*=.44+.56*smoothstep(Math.hypot(x,z),3,13)
  h-=.19*(1-smoothstep(path,.12,1.65))
  // Grassy shelf west of the south path. The last half-metre is a lip,
  // with a clear landing below and a continuous walkable bypass on the path.
  h+=.74*smoothstep(z,.2,5.1)*(1-smoothstep(z,5.5,6))*
    (1-smoothstep(Math.abs(x+2.35),.62,1.74))
  // Keep foundations, the two camp clearings and the bridge approaches level.
  h*=smoothstep(Math.hypot(x-31,z),14,20)*smoothstep(Math.hypot(x,z+54),4.8,15)
    *smoothstep(Math.hypot(x-46,z+43),5,11)
  h+=scarpHeight(x,z)*smoothstep(path,.4,2.6)
  const bank=.12+.065*smoothstep(water,1,1.65)
  h=lerp(bank,h,smoothstep(water,1.28,4.6))
  return h-(z>32?.52:.47)*(1-smoothstep(water,.17,1.12))
}

export class Terrain {
  // Rapier stores Z rows contiguously in each X column.
  readonly heights=new Float32Array(stride*stride)
  private readonly roads=pathDistances()
  private readonly banks=new Float32Array(stride*stride)
  private readonly turf=new Float32Array(stride*stride)

  constructor(){
    for(let col=0;col<=cells;col++)for(let row=0;row<=cells;row++){
      const k=col*stride+row,x=col*step-half,z=row*step-half
      this.banks[k]=waterDistance(x,z)
      this.heights[k]=elevation(x,z,this.roads[k],this.banks[k])
      // One continuous field drives both the turf shader and blade placement.
      const fringe=.46*Math.sin(x*.92+z*.71)+.23*Math.cos(z*2.5-x)
      const clearing=Math.min(Math.hypot(x-31,z)-10,Math.hypot(x,z+54)-12,
        Math.hypot(x-46,z+43)-11)
      this.turf[k]=smoothstep(clearing+fringe,-1,4)*
        smoothstep(this.banks[k],.96,1.16)*smoothstep(this.roads[k]+fringe*.27,.46,1.2)*
        (1-smoothstep(Math.abs(scarpHeight(x,z-.4)-scarpHeight(x,z+.4)),.42,.7))
    }
  }

  private sample(values:Float32Array,x:number,z:number){
    const u=clamp((x+half)/step,0,cells),v=clamp((z+half)/step,0,cells)
    const i=Math.min(cells-1,Math.floor(u)),j=Math.min(cells-1,Math.floor(v))
    const s=u-i,t=v-j,k=i*stride+j
    // Both the plane and the heightfield split the quad from (0,1) to (1,0).
    return s+t<=1
      ? values[k]*(1-s-t)+values[k+stride]*s+values[k+1]*t
      : values[k+stride+1]*(s+t-1)+values[k+stride]*(1-t)+values[k+1]*(1-s)
  }

  heightAt=(x:number,z:number)=>this.sample(this.heights,x,z)
  pathAt(x:number,z:number){return this.sample(this.roads,x,z)}
  bankAt(x:number,z:number){return this.sample(this.banks,x,z)}
  grassAt=(x:number,z:number)=>this.sample(this.turf,x,z)

  attach(world:PhysicsWorld){
    return world.createBody(R.RigidBodyDesc.fixed(),R.ColliderDesc.heightfield(
      cells,cells,this.heights,{x:extent,y:1,z:extent},R.HeightFieldFlags.FIX_INTERNAL_EDGES))
  }

  geometry(){
    const g=new T.PlaneGeometry(extent,extent,cells,cells).rotateX(-Math.PI/2)
    const p=g.getAttribute('position'), weights=new T.BufferAttribute(new Float32Array(p.count*3),3)
    for(let row=0;row<=cells;row++)for(let col=0;col<=cells;col++){
      const i=row*stride+col,k=col*stride+row
      p.setY(i,this.heights[k])
      weights.setXYZ(i,this.roads[k],Math.min(3,this.banks[k]),this.turf[k])
    }
    g.setAttribute('surfaceDistances',weights)
    g.computeVertexNormals()
    return g
  }
}
