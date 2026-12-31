import { Color } from 'three'
import { V, tau, metal, oxide, plain, dark, leather, bone, type Part, type Point } from './CharacterCore.ts'
import { piping, relief } from './CharacterDetails.ts'

export const brass = 0xe1ab5b, rust = 0xaa5333, gunmetal = 0x545467, rubber = 0x242431

export function ring(m: Part, [x,y,z]: Point, radius: number, wire: number, color: number, tile = metal, n = 24) {
  piping(m, Array.from({length:n}, (_,i) => {
    const a = tau*i/n
    return [x+radius*Math.sin(a),y+radius*Math.cos(a),z]
  }),wire,color,tile,2,true)
}

// Build one prop in local coordinates, then place the whole assembly on a mount.
export function place(m: Part, origin: Point, size: number, pitch: number, yaw: number, roll: number, draw: () => void) {
  const first = m.count, offset = new V(...origin)
  draw()
  const x = new V(1,0,0), y = new V(0,1,0), z = new V(0,0,1), p = new V()
  for (let i = first; i < m.count; i++) {
    p.fromArray(m.pos,i*3).multiplyScalar(size).applyAxisAngle(z,roll).applyAxisAngle(x,pitch)
      .applyAxisAngle(y,yaw).add(offset).toArray(m.pos,i*3)
  }
}

export function battery(m: Part) {
  m.oval([0,0,0],[66,40,32],rubber,plain,28,0.18)
  m.oval([0,37,0],[69,7,34],0x393944,plain,24,0.22)
  m.oval([0,-36,0],[68,4,33],gunmetal,oxide,20,0.22)
  for (let i=-2;i<=2;i++) m.oval([i*15,45,-5],[5,2,5],dark,plain,12,0.46)
  for (const s of [-1,1]) {
    const x = 49*s
    m.body([[54,7,7,9,x],[48,8,8,9,x],[44,9,9,9,x]],0xd2c9b5,metal,12)
    m.oval([x,46,9],[12,4,12],s>0?0xe5472c:0x357894,plain,16,0.56)
    for (const z of [-1,1]) {
      m.oval([x,8,z*32],[8,1.9,1.3],bone,plain,8,0.45)
      if (s>0) m.oval([x,8,z*32],[1.9,8,1.3],bone,plain,8,0.45)
      for (let i=0;i<3;i++) m.oval([s*(36+10*i),-18,z*32],[2,12,1.6],gunmetal,oxide,8,0.33)
    }
  }
  m.oval([0,-2,32],[30,23,1],0xe5a62e,plain,16,0.22)
  relief(m,[[3,18],[-14,-5],[-3,-5],[-7,-21],[15,4],[4,4],[11,18]],33.5,0.8,dark,0.2,plain)
  m.sweep([[-32,41,-23,3],[-31,56,-23,3],[-24,61,-23,3],[24,61,-23,3],[31,56,-23,3],[32,41,-23,3]],gunmetal,metal,[0,0,1],10,3)
}

// Closely wound strands travel around a shared oval. The phase offset keeps
// the spiral continuous where the two ends meet at the back.
export function rope(m: Part, y: number, w: number, d: number, slope = 0) {
  for (let k=0;k<3;k++) {
    const c = new Color([0x886042,0xc49963,0xe0bd84][k])
    const start = m.grid(200,6,(u,v)=>{
      const a = tau*u, turn = tau*(25*u+k/3), b = tau*v
      const r = 1.8*Math.sin(turn)+1.92*Math.sin(b)
      m.vertex(new V((w+r)*Math.sin(a), y+1.8*Math.cos(turn)+1.92*Math.cos(b)+slope*Math.sin(a), (d+r)*Math.cos(a)),
        c,0.83+0.17*Math.sin(b),u,v,leather)
    },true)
    for (let j=0;j<=6;j++) m.seams.push([start+201*j,start+201*j+200])
    for (let i=0;i<=200;i++) m.seams.push([start+i,start+1206+i])
  }
}
