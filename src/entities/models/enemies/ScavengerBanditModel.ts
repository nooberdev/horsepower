import { createHumanoid, face, hand, stud, leather, metal, oxide, cloth, plain, rib, skin, hide,
  dark, bone, tau, type Part, type Outfit, type Point } from '../CharacterCore.ts'
import { band, boot, breeches, fitWaist, piping, relief, shoulderPlate, sleeve } from '../CharacterDetails.ts'
import { brass, gunmetal, place, ring, rope, rust } from '../SalvageDetails.ts'

export type ScavengerGear = 'STOP_CONE' | 'PLATE_STRAINER'
const moss=0x596050, coal=0x31313c, scarf=0x963627, orange=0xf16a26, linen=0xbfa680

function scrapSign(m:Part, stop:boolean){
  if(stop){
    for(const [r,z,color] of [[56,0,gunmetal],[54,3,bone],[50,4,0xb52b26]]) {
      relief(m,Array.from({length:8},(_,i)=>[r*Math.sin((i+0.5)*tau/8),r*Math.cos((i+0.5)*tau/8)]),z,1.7,color,0.6,z?plain:oxide)
    }
    const letters: Point[][] = [
      [[-22,12,7],[-34,12,7],[-36,3,7],[-24,-1,7],[-24,-12,7],[-37,-12,7]],
      [[-18,12,7],[-3,12,7]], [[-10,12,7],[-10,-14,7]],
      [[16,9,7],[13,12,7],[6,12,7],[3,9,7],[3,-10,7],[6,-13,7],[13,-13,7],[16,-10,7],[16,9,7]],
      [[24,-14,7],[24,12,7],[35,12,7],[38,8,7],[38,2,7],[35,-1,7],[24,-1,7]],
    ]
    for(const path of letters) piping(m,path,2.35,0xfff6df,plain,1)
    for(const s of [-1,1]) stud(m,0,s*37,6,3.5)
    for(let i=0;i<6;i++) piping(m,[[-39+i*2,19+i,6],[-30+i*3,33+i,6]],0.7,rust,oxide,1)
  } else {
    m.oval([0,0,0],[60,29,5],0x292d3f,oxide,20,0.22)
    m.oval([0,0,3],[57,26,4],0xe9c763,plain,20,0.22)
    const glyphs = ['111101111101101','101101111101101','110101110100100','111101101101111','111001111100111','101101111001001']
    glyphs.forEach((bits,i)=>[...bits].forEach((bit,j)=>{
      if(bit==='1') m.oval([-46+16*i+4*(j%3),7-4.4*Math.floor(j/3),7],[2.1,2.25,1],coal,plain,8,0.27)
    }))
    for(const s of [-1,1]) for(const k of [-1,1]) stud(m,s*49,k*18,7,2.4)
  }
}

function mask(m:Part) {
  face(m,{ears:'covered',cut:'angular',brow:dark,browWidth:1.5,iris:{base:0xe69d25,light:0xffdb74,shadow:0x9a4312,rim:dark}})
  m.body([[118,12,13,-23],[108,40,43,-16],[86,51,56,-11],[69,51,57,-6],[61,49,54,-4]],coal,cloth,36,1,
    (p,a)=>{p.y+=4*Math.cos(3*a)+0.08*p.x})
  m.body([[87,45,45,-17],[56,49,43,-14],[13,48,38,-14],[-15,47,30,-18]],coal,cloth,28)
  for(const s of [-1,1]){
    m.sweep([[s*36,78,22,11,14],[s*43,46,17,9,16],[s*40,10,25,12,17],[s*31,-9,31,12,15]],coal,cloth,[0,0,1],16,5)
    piping(m,[[s*43,56,22],[s*37,34,32],[s*24,21,42],[s*13,18,47]],4,hide,leather)
  }
  m.body([[36,12,10,38],[29,29,15,33],[19,34,19,28],[0,28,17,28],[-8,15,11,24]],moss,leather,20,0.8)
  for(const s of [-1,1]){
    m.oval([s*22,16,43],[13,14,11],gunmetal,oxide,12)
    ring(m,[s*22,16,51],11,2.1,rust,oxide)
    for(let i=-1;i<=1;i++) piping(m,[[s*22-7,16+5*i,54],[s*22+7,16+5*i,54]],1.65,dark,plain)
  }
  relief(m,[[0,37],[9,29],[5,5],[0,0],[-5,5],[-9,29]],47,2,gunmetal)
}

export function createScavengerBanditModel(gear:ScavengerGear='STOP_CONE'){
  const stop=gear==='STOP_CONE'
  const outfit:Outfit={
    shirt(m,c,h){
      m.body([[553,30,29],[536,66,42],[516,78,49],[481,77,49],[453,66,47],[413,57,42],
        [385,61,45],[344,74,53],[305,80,58]],moss,cloth,36,1,(p,a)=>{
          p.y+=Math.max(0,350-p.y)*0.4*(Math.sin(a*9)+Math.cos(a*4))
          p.z+=Math.sin(a*12+p.y*0.04)*2
        })
      for(const s of [-1,1]) {
        m.sweep([[s*49,534,-26,10,4],[s*51,541,21,10,4],[s*34,496,48,11,4],
          [s*6,455,51,10,4],[-s*52,391,32,10,4]],hide,leather,[0,0,1],12,6,0.42)
        for(let j=0;j<5;j++) stud(m,s*(11+j*6),464+j*9,55-j,1.9)
      }
      ring(m,[0,459,56],13,3,brass,oxide,8)
      relief(m,[[-42,421],[-10,427],[-9,397],[-37,389]],42,1.1,scarf,0.4,cloth)
      for(let i=0;i<4;i++) piping(m,[[-40+7*i,416+i,45],[-36+7*i,423+i,45]],0.9,linen,cloth)
      fitWaist(m,c,h)
    },
    torso(m,j){
      for(let i=0;i<4;i++){
        const w=44+i*5
        m.body([[564-9*i,w,w],[551-9*i,w+4,w+3],[542-9*i,w+3,w]],i===2?0x772926:scarf,cloth,36,1,
          (p,t)=>{p.y-=Math.sin(t)*9-p.x*(i%2?-0.2:0.2)})
      }
      m.sweep([[-33,545,-32,12,5],[-58,495,-58,15,6],[-66,443,-59,15,5],[-83,408,-71,0.3]],scarf,cloth,[0,0,1],12,5)
      for(const s of [-1,1]) shoulderPlate(m,j,s,74,()=>{
        m.oval([s*83,517,0],[42,35,40],hide,leather,24)
        if(s>0) place(m,[101,512,35],1,-0.32,0.53,-0.27,()=>scrapSign(m,stop))
        else place(m,[-99,532,0],1,0,0,0.52,()=>{
          if(stop){
            m.oval([0,0,0],[41,5,41],orange,plain,16,0.33)
            m.body([[87,7,7],[77,10,10],[4,34,34]],orange,plain,28)
            for(const y of [39,69]) m.body([[y,36-y/3,36-y/3],[y-13,40.5-y/3,40.5-y/3]],bone,plain,28)
            m.body([[88,5,5],[86,5,5]],dark,plain)
          } else {
            m.body([[42,5,5],[39,17,17],[30,31,31],[16,40,40],[-3,44,44]],0xb6a794,metal,32)
            band(m,3,46,46,7,gunmetal)
            for(let i=0;i<4;i++) for(let k=0;k<14;k++){
              const t=tau*(k+i*0.5)/14,r=[43,40,35,27][i]
              m.oval([r*Math.sin(t),5+i*9,r*Math.cos(t)],[2.7,2.7,2.7],coal,plain,8)
            }
            for(const f of [-1,1]) ring(m,[f*46,5,0],10,2.2,gunmetal)
          }
          for(const f of [-1,1]) piping(m,[[f*29,14,24],[f*29,0,42],[f*21,-25,38]],3.1,linen,leather)
        })
      })
    },
    belt(m){
      m.body([[363,67,46],[335,70,44],[305,57,41],[289,32,28]],coal,cloth,24)
      for(let i=-1;i<=1;i++) rope(m,368+i*9,72,51,i*12)
      for(const s of [-1,1]){
        ring(m,[s*61,351,33],13,3,gunmetal,oxide)
        place(m,[s*69,312,37],1,0,s*0.42,s*0.3,()=>{
          if(s>0){
            ring(m,[0,27,0],9,4,rust,oxide,6)
            piping(m,[[0,16,0],[0,-36,0]],5,rust,oxide)
            relief(m,[[-5,-31],[-16,-39],[-13,-54],[-6,-41],[6,-41],[13,-54],[16,-39],[5,-31]],-3,6,rust,1,oxide)
          }else{
            piping(m,[[0,27,0],[0,-49,0]],5,hide,leather)
            m.oval([0,-41,0],[24,11,11],rust,oxide,12,0.4)
            for(const x of [-22,22])m.oval([x,-41,0],[6,12,12],gunmetal,metal,8,0.42)
          }
        })
      }
    },
    upper(m,s,e,h){ sleeve(m,s,e,h,26,moss); band(m,-63,26,28,13,coal,rib) },
    wrist(m,s){
      m.body([[14,20,22],[-22,21,23],[-70,16,17],[-98,12,13]],skin,plain,24)
      for(let i=0;i<6;i++) band(m,-12-12*i,24-i,26-i,13,s>0?hide:i%2?linen:bone,s>0?leather:cloth)
      if(s>0) for(const y of [-21,-52]) band(m,y,26,27,10,rust,oxide)
    },
    glove(m,s){ hand(m,s) },
    thigh(m,s,k,h){
      breeches(m,k,h,34,coal)
      for(const y of [-37,-62]) band(m,y,36,38,9,s>0?hide:moss,leather)
      m.oval([0,-117,25],[20,26,5],moss,cloth,12,0.75)
    },
    shin(m){
      m.body([[15,23,25],[-34,26,27],[-78,19,19],[-145,17,17]],coal,cloth,24)
      m.oval([0,-4,25],[24,27,9],rust,oxide,12,0.71)
      for(const y of [-61,-85,-111,-131]) band(m,y,y===-61?24:21,y===-61?25:22,16,hide,leather)
    },
    shoe(m){ boot(m,1,0x42332e,rust) },
  }
  const {equip,...actor}=createHumanoid('Saqueador',outfit,mask,{height:1.73,armX:74,idleSpread:0.27,
    measureAll:true,skinTone:0xbe7957,layout(j){
      j.spine.rotation.x=0.17
      j.chest.rotation.x=0.17
      j.neck.rotation.x=-0.27
      j.neck.position.z=11
    }})
  return {...actor,gear}
}
