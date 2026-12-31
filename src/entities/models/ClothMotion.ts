import { Quaternion, Vector3, type Bone, type BufferGeometry } from 'three'

export interface ClothPanel {
  first: number
  end: number
  top: number
  travel: number
  layer: 'shirt' | 'skirt' | 'outer' | 'harness'
}

// A pinned chain of horizontal bands drives both sides of the cloth and
// any attached trim. Positions are in bind space, before leg skinning.
export function clothMotion(geo: BufferGeometry, mount: Bone, panels: ClothPanel[], scale: number, offsetY: number) {
  const pos = geo.getAttribute('position')
  const normal = geo.getAttribute('normal')
  const rows = 8
  const fields = panels.map(({first,end,top,travel}) => {
    const rest = pos.array.slice(first*3,end*3)
    const normals = normal.array.slice(first*3,end*3)
    let bottom = top - 1
    for (let k=1;k<rest.length;k+=3) bottom = Math.min(bottom,rest[k]/scale+offsetY)
    const band = new Float32Array(end-first)
    for (let i=0;i<band.length;i++) {
      const y = rest[i*3+1]/scale+offsetY
      band[i] = rows*Math.max(0,Math.min(1,(top-y)/(top-bottom)))
    }
    const chain = () => Array.from({length:rows+1},()=>new Vector3())
    return {first,rest,normals,band,span:(top-bottom)*scale,limit:travel*scale,shift:chain(),speed:chain()}
  })
  const last = new Vector3(), velocity = new Vector3(), previous = new Vector3()
  const local = new Quaternion(), point = new Vector3(), impulse = new Vector3(), air = new Vector3()
  const slope = new Vector3()
  let ready = false, time = 0
  return (seconds:number, wind:Vector3) => {
    const dt = Math.min(seconds,0.1), steps = Math.ceil(dt*120), h = dt/steps
    time += dt
    // Track a point below the pivot so turns also impart momentum.
    mount.localToWorld(point.set(0,-80*scale,0))
    mount.getWorldQuaternion(local).invert()
    velocity.subVectors(point,last).multiplyScalar(1/dt)
    last.copy(point)
    const reset = !ready || seconds>0.2 || velocity.lengthSq()>144
    ready = true
    if (reset) velocity.setScalar(0)
    impulse.subVectors(previous,velocity).applyQuaternion(local).clampLength(0,1.5)
    previous.copy(velocity)
    air.copy(wind).applyQuaternion(local).clampLength(0,2)
    const active:Uint8Array|undefined=geo.userData.activeVertices
    for (const {first,rest,normals,band,span,limit,shift,speed} of fields) {
      for(let r=1;r<=rows;r++) {
        if(reset) { shift[r].setScalar(0); speed[r].setScalar(0) }
        speed[r].addScaledVector(impulse,limit*6*r/rows)
      }
      for(let step=0;step<steps;step++) {
        for(let r=1;r<=rows;r++) {
          const t=r/rows, phase=time*4-3*t
          const force=limit*t*(0.57+0.22*Math.sin(phase)+0.14*Math.sin(phase*1.71))
          speed[r].addScaledVector(air,force*95*h)
            .addScaledVector(shift[r-1],230*h)
            .addScaledVector(shift[Math.min(rows,r+1)],230*h)
            .addScaledVector(shift[r],-555*h)
            .multiplyScalar(Math.exp(-8*h))
        }
        for(let r=1;r<=rows;r++)
          shift[r].addScaledVector(speed[r],h).clampLength(0,limit*r/rows)
      }
      for(let i=0;i<band.length;i++) {
        if(active && !active[first+i]) continue
        if(!band[i]) {
          const k=i*3
          pos.setXYZ(first+i,rest[k],rest[k+1],rest[k+2])
          continue
        }
        const r=Math.min(rows-1,Math.floor(band[i])), t=band[i]-r
        point.lerpVectors(shift[r],shift[r+1],t)
        const k=i*3
        pos.setXYZ(first+i,rest[k]+point.x,rest[k+1]+point.y,rest[k+2]+point.z)
        // Inverse transpose of the local shear, preserving sculpted seams.
        slope.subVectors(shift[r],shift[r+1]).multiplyScalar(rows/span)
        point.fromArray(normals,k)
        point.y=(point.y-slope.x*point.x-slope.z*point.z)/Math.max(0.1,1+slope.y)
        point.normalize()
        normal.setXYZ(first+i,point.x,point.y,point.z)
      }
    }
    pos.needsUpdate=true
    normal.needsUpdate=true
  }
}
