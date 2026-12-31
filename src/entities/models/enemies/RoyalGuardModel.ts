import { Color } from 'three'
import {
  createHumanoid, V, face, stud, cloth, mail, metal, leather, silk, plain, bump, mix, type Part, type Outfit, type Point,
} from '../CharacterCore.ts'
import { band, drape, fitWaist, piping, plateLimbs, relief, shoulderPlate } from '../CharacterDetails.ts'
import { brass, ring } from '../SalvageDetails.ts'

const plate=0xa8bac9, silver=0xe1eefb, steel=0x50627b, royal=0x1f4aa3, navy=0x13274e
export type RoyalGuardRank = 'SOLDIER' | 'CAPTAIN'
function helm(m: Part, captain: boolean) {
  face(m,{cut:captain?'mature':'angular',brow:0x402c25,browWidth:1.27,ears:'covered'})
  m.body([[117,6,8,-5],[112,24,28,-5],[97,40,46,-5],[75,47,52,-3],[62,48,52,-1],[58,47,51]],plate,metal,40)
  band(m,69,49,54,9,steel)
  band(m,66,50,55,4,captain?brass:silver)
  m.body([[77,47,38,-13],[47,48,36,-14],[17,49,30,-18],[2,51,25,-25]],steel,metal,32)
  for(const s of [-1,1]){
    m.sweep([[s*40,73,12,9,23],[s*43,49,12,8,20],[s*41,27,16,8,20],[s*33,6,21,6,18],
      [s*30,-4,25,1,9]],plate,metal,[0,0,1],16,4,0.66)
    m.oval([s*48,57,7],[6,11,11],steel,metal,20)
    m.oval([s*53,57,7],[4,7,7],brass,metal,16)
  }
  piping(m,[[0,63,53],[0,91,45],[0,112,25],[0,118,-4],[0,108,-40],[0,71,-56]],3.7,silver,metal,6)
  if(captain){
    m.oval([0,118,0],[12,14,14],brass,metal,16,0.56)
    const plume = m.bone('hair_plume',[0,120,0]), first=m.count
    for(let i=-4;i<=4;i++) m.sweep([[i,121,1,3],[i*2,147,8,7],[i*3,163-i*i*0.8,-19,10],
      [i*3,159-i*i,-54,12],[i*3,127-i*i,-77,8],[i*2,86+i*4,-87,0.3]],
      [0x224998,0x3f77d3,0xc1e7ff][(i+6)%3],silk,[1,0,0],12,6)
    m.bindFrom(first,plume)
  }
  const hinge=m.bone('visor',[0,57,7]), start=m.count
  const z=(x:number)=>62-0.012*x*x
  for(const s of [-1,1]){
    m.sweep([[s*50,57,6,6,3],[s*50,55,26,7,4],[s*42,41,43,8,4],[s*29,35,52,8,4]],steel,metal,[0,0,1],12,5)
    relief(m,[[0,39],[s*19,38],[s*39,43],[s*41,26],[s*26,5],[0,-6]],z,2,plate,1)
    for(let i=0;i<4;i++){
      const x=s*(6+i*7)
      piping(m,[[x,8+3*i,z(x)+3],[x,30+i,z(x)+3]],1.85,0x172534,plain)
    }
    piping(m,[[0,40,65],[s*19,39,60],[s*40,44,45]],2,silver)
    piping(m,[[0,-5,65],[s*24,6,58],[s*39,26,45]],2,steel)
  }
  relief(m,[[-3,61],[3,61],[4,34],[0,-6],[-4,34]],64,2,captain?brass:silver)
  m.bindFrom(start,hinge)
}

export function createRoyalGuardModel(rank: RoyalGuardRank = 'SOLDIER') {
  const captain=rank==='CAPTAIN', trim=captain?brass:silver
  const armor:Outfit={
    ...plateLimbs(plate,silver,steel,true,mail),
    belt(m,joints){
      const p=(u:number,t:number):Point=>[u*(36+9*t),369-t*(176-24*Math.abs(u)),58-t*4+5*Math.cos(7*u)*t]
      m.body([[374,77,55],[322,84,56],[264,94,52]],steel,mail,44)
      for(const back of [true,false]){
        const c = new Color(back?navy:royal)
        m.grid(28,20,(u,t)=>{
          const q=new V(...p(2*u-1,t))
          q.z+=back?-1:3
          m.vertex(q,c,0.91+0.09*Math.cos(14*u),u,t,cloth)
        },!back)
      }
      for(const s of [-1,1]){
        for(const k of [0.8,0.98]) piping(m,Array.from({length:12},(_,i)=>{
          const q=p(s*k,i/11);q[2]+=4;return q
        }),k<0.9?1:2,silver,cloth)
        piping(m,[[0,196,60],[s*21,207,57],[s*44,220,59]],2.4,silver,cloth)
      }
      drape(m,0,joints)
      band(m,386,80,65,24,0x483327,leather)
      for(const y of [386,367]) band(m,y,81,66,4,trim)
      ring(m,[0,374,67],14,3,trim,metal,8)
      relief(m,[[0,386],[8,374],[0,362],[-8,374]],66,3,silver)
      for(const s of [-1,1]) for(let i=1;i<4;i++) stud(m,s*(16*i+8),374,65*Math.sqrt(1-((16*i+8)/80)**2),3)
    },
    shirt(m,c,h){
      m.body([[551,32,28],[535,76,47],[513,88,54],[491,89,57],[458,85,56],[436,77,52],
        [400,70,49],[371,76,51],[343,79,53]],steel,mail,40)
      m.body([[545,58,39],[530,81,49],[512,92,56],[484,94,63],[451,87,60],[428,77,56]],plate,metal,36,0.85)
      for(let i=0;i<3;i++){
        const y=438-i*19
        m.body([[y,78-i*2,56],[y-16,79-i*2,57],[y-20,78-i*2,55]],plate,metal,32)
        band(m,y-14,80-i*2,58,5,steel)
      }
      const depth=(x:number,y:number)=>60+8*bump(y-480,45)-0.002*x*x-0.48*Math.max(0,y-515)
      for(const s of [-1,1]){
        const color=new Color(royal)
        m.grid(32,34,(u,v)=>{
          const x=(u-0.5)*(74+20*v), y=mix(375,526,v)
          m.vertex(new V(x,y,s*depth(x,y)),color,0.93+0.075*Math.sin(19*u),u,v,cloth)
        },s<0)
        for(const j of [-1,1]) piping(m,Array.from({length:18},(_,i)=>{
          const x=j*(35+10*i/17),y=378+i*8.7
          return [x,y,s*(depth(x,y)+1)]
        }),2.6,silver,cloth)
      }
      // An eight-pointed star over a divided pair of silver wings.
      const emblem=(pts:[number,number][])=>relief(m,pts,(x,y)=>depth(x,y)+1,1.3,silver,0.35,cloth)
      emblem([[0,511],[6,483],[21,475],[6,469],[0,428],[-6,469],[-21,475],[-6,483]])
      for(const s of [-1,1]) for(let i=0;i<3;i++){
        const x=s*(37-i*4),y=506-i*24
        emblem([[x,y],[x-s*4,y-16],[s*10,y-34],[s*13,y-21]])
      }
      fitWaist(m,c,h)
    },
    torso(m,joints){
      m.body([[563,31,32],[545,46,46],[527,64,54]],steel,mail,40)
      band(m,555,42,43,6,trim)
      m.body([[543,44,47],[538,57,55],[526,68,63],[519,71,66]],plate,metal,36,0.74)
      m.body([[525,72,67],[519,73,68],[517,71,66]],trim,metal,36,0.74)
      for(const s of [-1,1]) shoulderPlate(m,joints,s,85,()=>{
        for(let i=2;i>=0;i--){
          const x=s*(96+10*i), y=552-i*22, w=45-3*i
          m.body([[y,13,18,0,x],[y-5,w*0.68,w*0.8,0,x],[y-17,w*0.93,w+2,0,x],
            [y-30,w,w+7,0,x],[y-39,w,w+6,0,x]],plate,metal,32)
          m.body([[y-30,w+1,w+8,0,x],[y-36,w+2,w+9,0,x],[y-39,w,w+8,0,x]],i===0?trim:steel,metal,32)
          stud(m,x,y-33,w+8,3.5)
        }
      })
    },
  }
  const {equip,...actor}=createHumanoid('Guardia de Aethelgard',armor,m=>helm(m,captain),
    {height:captain?2:1.85,armX:85,thighX:40,idleSpread:0.29,neckColor:navy,springs:[['hair_plume',14,0.2]]})
  const visor=actor.skeleton.getBoneByName('visor')!
  function setVisor(opening:number) {
    visor.rotation.x=-1.72*Math.min(1,Math.max(0,opening))
    visor.updateWorldMatrix(true,false)
  }
  return {...actor,rank,visor,setVisor}
}
